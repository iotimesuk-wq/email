const { createClient } = require('redis');
require('dotenv').config();

const EMAIL_TTL = parseInt(process.env.EMAIL_TTL) || 3600; // 1 hour default

class RedisClient {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected) return this.client;

    try {
      this.client = createClient({
        socket: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT) || 6379
        },
        password: process.env.REDIS_PASSWORD || undefined
      });

      this.client.on('error', (err) => {
        console.error('[Redis] Error:', err);
      });

      this.client.on('connect', () => {
        console.log('[Redis] Connected successfully');
        this.isConnected = true;
      });

      this.client.on('disconnect', () => {
        console.log('[Redis] Disconnected');
        this.isConnected = false;
      });

      await this.client.connect();
      return this.client;
    } catch (err) {
      console.error('[Redis] Connection failed:', err);
      throw err;
    }
  }

  async storeEmail(recipient, emailData) {
    try {
      await this.connect();
      const key = `email:${recipient}`;

      // Store email in a list
      await this.client.lPush(key, JSON.stringify(emailData));

      // Set TTL on the key
      await this.client.expire(key, EMAIL_TTL);

      // Also store a mailbox existence marker
      await this.client.set(`mailbox:${recipient}`, '1', { EX: EMAIL_TTL });

      console.log(`[Redis] Stored email for ${recipient}, TTL: ${EMAIL_TTL}s`);
      return true;
    } catch (err) {
      console.error('[Redis] Failed to store email:', err);
      throw err;
    }
  }

  async getEmails(recipient, limit = 50) {
    try {
      await this.connect();
      const key = `email:${recipient}`;

      // Get all emails for this recipient
      const emails = await this.client.lRange(key, 0, limit - 1);

      return emails.map(email => JSON.parse(email));
    } catch (err) {
      console.error('[Redis] Failed to get emails:', err);
      return [];
    }
  }

  async deleteEmail(recipient, emailId) {
    try {
      await this.connect();
      const key = `email:${recipient}`;

      // Get all emails
      const emails = await this.client.lRange(key, 0, -1);

      // Find and remove the specific email
      for (const email of emails) {
        const parsed = JSON.parse(email);
        if (parsed.id === emailId) {
          await this.client.lRem(key, 1, email);
          console.log(`[Redis] Deleted email ${emailId} for ${recipient}`);
          return true;
        }
      }

      return false;
    } catch (err) {
      console.error('[Redis] Failed to delete email:', err);
      return false;
    }
  }

  async mailboxExists(recipient) {
    try {
      await this.connect();
      const exists = await this.client.exists(`mailbox:${recipient}`);
      return exists === 1;
    } catch (err) {
      console.error('[Redis] Failed to check mailbox:', err);
      return false;
    }
  }

  async createMailbox(recipient, ttl = EMAIL_TTL) {
    try {
      await this.connect();
      await this.client.set(`mailbox:${recipient}`, '1', { EX: ttl });
      console.log(`[Redis] Created mailbox for ${recipient}, TTL: ${ttl}s`);
      return true;
    } catch (err) {
      console.error('[Redis] Failed to create mailbox:', err);
      return false;
    }
  }

  async getStats() {
    try {
      await this.connect();

      // Get all email keys
      const emailKeys = await this.client.keys('email:*');
      const mailboxKeys = await this.client.keys('mailbox:*');

      // Count total emails
      let totalEmails = 0;
      for (const key of emailKeys) {
        const count = await this.client.lLen(key);
        totalEmails += count;
      }

      return {
        activeMailboxes: mailboxKeys.length,
        totalEmails: totalEmails,
        emailKeys: emailKeys.length
      };
    } catch (err) {
      console.error('[Redis] Failed to get stats:', err);
      return {
        activeMailboxes: 0,
        totalEmails: 0,
        emailKeys: 0
      };
    }
  }

  async close() {
    if (this.client) {
      await this.client.quit();
      this.isConnected = false;
    }
  }
}

// Export singleton instance
const redisClient = new RedisClient();
module.exports = redisClient;
