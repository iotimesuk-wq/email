const { SMTPServer } = require('smtp-server');
const { simpleParser } = require('mailparser');
const redis = require('./utils/redis');
const { notifyNewEmail } = require('./utils/websocket-notifier');
const { logEmail } = require('./utils/db');
require('dotenv').config();

const SMTP_PORT = process.env.SMTP_PORT || 25;
const DOMAIN = process.env.DOMAIN || 'zapcrest.cab';
const MAX_EMAIL_SIZE = parseInt(process.env.MAX_EMAIL_SIZE) || 10485760; // 10MB

/**
 * SMTP Server for receiving emails
 * Listens on port 25 and stores emails in Redis
 */
const server = new SMTPServer({
  banner: `ZapCrest TempMail - ${DOMAIN}`,
  size: MAX_EMAIL_SIZE,
  authOptional: true,
  disabledCommands: ['AUTH'],

  onConnect(session, callback) {
    console.log(`[SMTP] New connection from ${session.remoteAddress}`);
    return callback();
  },

  onMailFrom(address, session, callback) {
    console.log(`[SMTP] Mail from: ${address.address}`);
    return callback();
  },

  onRcptTo(address, session, callback) {
    const recipient = address.address.toLowerCase();
    const recipientDomain = recipient.split('@')[1];

    // Validate domain
    if (recipientDomain !== DOMAIN) {
      console.log(`[SMTP] Rejected: Invalid domain ${recipientDomain}`);
      return callback(new Error(`Invalid domain. Only @${DOMAIN} emails are accepted`));
    }

    console.log(`[SMTP] Mail to: ${recipient}`);
    return callback();
  },

  onData(stream, session, callback) {
    let emailData = '';
    let chunks = [];

    stream.on('data', (chunk) => {
      chunks.push(chunk);
      emailData += chunk.toString();

      // Prevent memory overflow
      if (emailData.length > MAX_EMAIL_SIZE) {
        stream.emit('error', new Error('Email size exceeds limit'));
      }
    });

    stream.on('end', async () => {
      try {
        // Parse email
        const buffer = Buffer.concat(chunks);
        const parsed = await simpleParser(buffer);

        // Extract recipients
        const recipients = session.envelope.rcptTo.map(addr =>
          addr.address.toLowerCase()
        );

        console.log(`[SMTP] Processing email for: ${recipients.join(', ')}`);

        // Store email for each recipient
        for (const recipient of recipients) {
          const email = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            to: recipient,
            from: parsed.from?.text || 'unknown',
            subject: parsed.subject || '(No Subject)',
            text: parsed.text || '',
            html: parsed.html || '',
            date: parsed.date || new Date(),
            attachments: parsed.attachments?.map(att => ({
              filename: att.filename,
              contentType: att.contentType,
              size: att.size,
              content: att.content ? att.content.toString('base64') : null
            })) || [],
            headers: parsed.headers || {},
            receivedAt: new Date().toISOString()
          };

          // Store in Redis with TTL
          await redis.storeEmail(recipient, email);

          // Notify WebSocket clients
          notifyNewEmail(recipient, email);

          // Log to database (async, don't wait)
          logEmail(email).catch(err =>
            console.error('[SMTP] Failed to log email:', err)
          );
        }

        console.log(`[SMTP] Email stored successfully for ${recipients.length} recipient(s)`);
        callback();
      } catch (err) {
        console.error('[SMTP] Error processing email:', err);
        callback(new Error('Failed to process email'));
      }
    });

    stream.on('error', (err) => {
      console.error('[SMTP] Stream error:', err);
      callback(err);
    });
  },

  onError(err) {
    console.error('[SMTP] Server error:', err);
  }
});

// Start server
server.listen(SMTP_PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║        ZapCrest TempMail - SMTP Server Started           ║
╚═══════════════════════════════════════════════════════════╝

  📧 Domain:        ${DOMAIN}
  🔌 SMTP Port:     ${SMTP_PORT}
  📦 Max Size:      ${(MAX_EMAIL_SIZE / 1024 / 1024).toFixed(1)}MB
  🕐 Email TTL:     ${process.env.EMAIL_TTL || 3600}s

  ✅ Ready to receive emails at *@${DOMAIN}
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[SMTP] Shutting down gracefully...');
  server.close(() => {
    console.log('[SMTP] Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[SMTP] Shutting down gracefully...');
  server.close(() => {
    console.log('[SMTP] Server closed');
    process.exit(0);
  });
});
