const { Pool } = require('pg');
require('dotenv').config();

let pool = null;

/**
 * Initialize PostgreSQL connection pool
 */
function initPool() {
  if (pool) return pool;

  pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT) || 5432,
    database: process.env.POSTGRES_DB || 'zapcrest_tempmail',
    user: process.env.POSTGRES_USER || 'tempmail',
    password: process.env.POSTGRES_PASSWORD,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on('error', (err) => {
    console.error('[PostgreSQL] Unexpected error:', err);
  });

  return pool;
}

/**
 * Create tables if they don't exist
 */
async function createTables() {
  try {
    const client = await initPool().connect();

    await client.query(`
      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        email_id VARCHAR(255) NOT NULL,
        recipient VARCHAR(255) NOT NULL,
        sender VARCHAR(500),
        subject TEXT,
        size INTEGER,
        has_attachments BOOLEAN DEFAULT false,
        received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_email_logs_recipient
      ON email_logs(recipient);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_email_logs_received_at
      ON email_logs(received_at DESC);
    `);

    console.log('[PostgreSQL] Tables created/verified successfully');
    client.release();
  } catch (err) {
    // PostgreSQL might not be available, that's okay - logging is optional
    console.log('[PostgreSQL] Database not available (optional feature)');
  }
}

/**
 * Log an email to the database
 */
async function logEmail(emailData) {
  try {
    const client = await initPool().connect();

    await client.query(
      `INSERT INTO email_logs
       (email_id, recipient, sender, subject, size, has_attachments)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        emailData.id,
        emailData.to,
        emailData.from,
        emailData.subject,
        JSON.stringify(emailData).length,
        emailData.attachments?.length > 0
      ]
    );

    client.release();
  } catch (err) {
    // Silently fail - logging is optional
    console.log('[PostgreSQL] Failed to log email (optional feature)');
  }
}

/**
 * Get email statistics from database
 */
async function getEmailStats() {
  try {
    const client = await initPool().connect();

    const result = await client.query(`
      SELECT
        COUNT(*) as total_emails,
        COUNT(DISTINCT recipient) as unique_recipients,
        COUNT(*) FILTER (WHERE received_at > NOW() - INTERVAL '1 hour') as last_hour,
        COUNT(*) FILTER (WHERE received_at > NOW() - INTERVAL '24 hours') as last_24h,
        COUNT(*) FILTER (WHERE has_attachments = true) as with_attachments
      FROM email_logs
    `);

    client.release();

    return {
      totalEmails: parseInt(result.rows[0].total_emails),
      uniqueRecipients: parseInt(result.rows[0].unique_recipients),
      lastHour: parseInt(result.rows[0].last_hour),
      last24Hours: parseInt(result.rows[0].last_24h),
      withAttachments: parseInt(result.rows[0].with_attachments)
    };
  } catch (err) {
    return null; // Database not available
  }
}

/**
 * Clean up old logs (optional maintenance task)
 */
async function cleanOldLogs(daysToKeep = 7) {
  try {
    const client = await initPool().connect();

    const result = await client.query(
      `DELETE FROM email_logs
       WHERE received_at < NOW() - INTERVAL '${daysToKeep} days'`
    );

    console.log(`[PostgreSQL] Cleaned ${result.rowCount} old log entries`);
    client.release();
  } catch (err) {
    console.log('[PostgreSQL] Failed to clean old logs (optional)');
  }
}

// Initialize tables on startup
createTables();

module.exports = {
  logEmail,
  getEmailStats,
  cleanOldLogs
};
