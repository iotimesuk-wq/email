const WebSocket = require('ws');

let wss = null;
const subscribers = new Map(); // Map<email, Set<WebSocket>>

/**
 * Initialize WebSocket server
 */
function initializeWebSocket(port) {
  wss = new WebSocket.Server({ port });

  wss.on('connection', (ws) => {
    console.log('[WebSocket] New client connected');

    ws.isAlive = true;
    ws.subscribedTo = null;

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        handleClientMessage(ws, data);
      } catch (err) {
        console.error('[WebSocket] Invalid message:', err);
        ws.send(JSON.stringify({ error: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected');
      if (ws.subscribedTo) {
        unsubscribe(ws, ws.subscribedTo);
      }
    });

    ws.on('error', (err) => {
      console.error('[WebSocket] Error:', err);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to ZapCrest TempMail WebSocket',
      timestamp: new Date().toISOString()
    }));
  });

  // Heartbeat to detect broken connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        if (ws.subscribedTo) {
          unsubscribe(ws, ws.subscribedTo);
        }
        return ws.terminate();
      }

      ws.isAlive = false;
      ws.ping();
    });
  }, 30000); // 30 seconds

  wss.on('close', () => {
    clearInterval(interval);
  });

  console.log(`[WebSocket] Server started on port ${port}`);
}

/**
 * Handle client messages
 */
function handleClientMessage(ws, data) {
  const { type, email } = data;

  switch (type) {
    case 'subscribe':
      if (!email) {
        ws.send(JSON.stringify({ error: 'Email address required' }));
        return;
      }
      subscribe(ws, email.toLowerCase());
      ws.send(JSON.stringify({
        type: 'subscribed',
        email: email.toLowerCase(),
        message: `Subscribed to ${email.toLowerCase()}`,
        timestamp: new Date().toISOString()
      }));
      break;

    case 'unsubscribe':
      if (ws.subscribedTo) {
        unsubscribe(ws, ws.subscribedTo);
        ws.send(JSON.stringify({
          type: 'unsubscribed',
          email: ws.subscribedTo,
          timestamp: new Date().toISOString()
        }));
      }
      break;

    case 'ping':
      ws.send(JSON.stringify({
        type: 'pong',
        timestamp: new Date().toISOString()
      }));
      break;

    default:
      ws.send(JSON.stringify({ error: 'Unknown message type' }));
  }
}

/**
 * Subscribe a WebSocket to an email address
 */
function subscribe(ws, email) {
  // Unsubscribe from previous email if any
  if (ws.subscribedTo) {
    unsubscribe(ws, ws.subscribedTo);
  }

  if (!subscribers.has(email)) {
    subscribers.set(email, new Set());
  }

  subscribers.get(email).add(ws);
  ws.subscribedTo = email;

  console.log(`[WebSocket] Client subscribed to ${email}`);
}

/**
 * Unsubscribe a WebSocket from an email address
 */
function unsubscribe(ws, email) {
  if (subscribers.has(email)) {
    subscribers.get(email).delete(ws);

    // Clean up empty sets
    if (subscribers.get(email).size === 0) {
      subscribers.delete(email);
    }
  }

  ws.subscribedTo = null;
  console.log(`[WebSocket] Client unsubscribed from ${email}`);
}

/**
 * Notify all subscribers of a new email
 */
function notifyNewEmail(recipient, emailData) {
  if (!subscribers.has(recipient)) {
    return; // No subscribers for this email
  }

  const message = JSON.stringify({
    type: 'new_email',
    email: recipient,
    data: {
      id: emailData.id,
      from: emailData.from,
      subject: emailData.subject,
      date: emailData.date,
      receivedAt: emailData.receivedAt,
      hasAttachments: emailData.attachments?.length > 0
    },
    timestamp: new Date().toISOString()
  });

  let delivered = 0;
  subscribers.get(recipient).forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
      delivered++;
    }
  });

  console.log(`[WebSocket] Notified ${delivered} client(s) about new email for ${recipient}`);
}

/**
 * Get current statistics
 */
function getWebSocketStats() {
  return {
    connectedClients: wss ? wss.clients.size : 0,
    subscribedEmails: subscribers.size,
    totalSubscriptions: Array.from(subscribers.values()).reduce(
      (sum, set) => sum + set.size,
      0
    )
  };
}

module.exports = {
  initializeWebSocket,
  notifyNewEmail,
  getWebSocketStats
};
