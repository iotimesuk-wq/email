const express = require('express');
const Joi = require('joi');
const sanitizeHtml = require('sanitize-html');
const redis = require('../utils/redis');

const router = express.Router();
const DOMAIN = process.env.DOMAIN || 'zapcrest.cab';

/**
 * Generate random email address
 * GET /api/email/generate
 */
router.get('/generate', async (req, res) => {
  try {
    const username = generateRandomUsername();
    const email = `${username}@${DOMAIN}`;

    // Create mailbox in Redis
    await redis.createMailbox(email);

    res.json({
      email: email,
      expiresAt: new Date(Date.now() + parseInt(process.env.EMAIL_TTL || 3600) * 1000).toISOString(),
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('[API] Error generating email:', err);
    res.status(500).json({ error: 'Failed to generate email address' });
  }
});

/**
 * Create custom email address
 * POST /api/email/create
 */
router.post('/create', async (req, res) => {
  try {
    // Validate input
    const schema = Joi.object({
      username: Joi.string()
        .min(3)
        .max(64)
        .pattern(/^[a-z0-9._-]+$/)
        .required()
    });

    const { error, value } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        error: 'Invalid username',
        details: error.details[0].message
      });
    }

    const email = `${value.username.toLowerCase()}@${DOMAIN}`;

    // Create mailbox in Redis
    await redis.createMailbox(email);

    res.json({
      email: email,
      expiresAt: new Date(Date.now() + parseInt(process.env.EMAIL_TTL || 3600) * 1000).toISOString(),
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('[API] Error creating email:', err);
    res.status(500).json({ error: 'Failed to create email address' });
  }
});

/**
 * Get all emails for an address
 * GET /api/email/:address
 */
router.get('/:address', async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();

    // Validate email format
    if (!address.endsWith(`@${DOMAIN}`)) {
      return res.status(400).json({ error: 'Invalid email domain' });
    }

    // Get emails from Redis
    const emails = await redis.getEmails(address);

    // Sanitize HTML content
    const sanitizedEmails = emails.map(email => ({
      ...email,
      html: email.html ? sanitizeHtml(email.html, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'style']),
        allowedAttributes: {
          ...sanitizeHtml.defaults.allowedAttributes,
          '*': ['style', 'class']
        }
      }) : null
    }));

    res.json({
      email: address,
      count: sanitizedEmails.length,
      emails: sanitizedEmails
    });
  } catch (err) {
    console.error('[API] Error getting emails:', err);
    res.status(500).json({ error: 'Failed to retrieve emails' });
  }
});

/**
 * Get single email by ID
 * GET /api/email/:address/:id
 */
router.get('/:address/:id', async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();
    const emailId = req.params.id;

    // Validate email format
    if (!address.endsWith(`@${DOMAIN}`)) {
      return res.status(400).json({ error: 'Invalid email domain' });
    }

    // Get all emails and find the specific one
    const emails = await redis.getEmails(address);
    const email = emails.find(e => e.id === emailId);

    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    // Sanitize HTML content
    const sanitizedEmail = {
      ...email,
      html: email.html ? sanitizeHtml(email.html, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'style']),
        allowedAttributes: {
          ...sanitizeHtml.defaults.allowedAttributes,
          '*': ['style', 'class']
        }
      }) : null
    };

    res.json(sanitizedEmail);
  } catch (err) {
    console.error('[API] Error getting email:', err);
    res.status(500).json({ error: 'Failed to retrieve email' });
  }
});

/**
 * Delete specific email
 * DELETE /api/email/:address/:id
 */
router.delete('/:address/:id', async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();
    const emailId = req.params.id;

    // Validate email format
    if (!address.endsWith(`@${DOMAIN}`)) {
      return res.status(400).json({ error: 'Invalid email domain' });
    }

    // Delete email from Redis
    const deleted = await redis.deleteEmail(address, emailId);

    if (!deleted) {
      return res.status(404).json({ error: 'Email not found' });
    }

    res.json({ success: true, message: 'Email deleted' });
  } catch (err) {
    console.error('[API] Error deleting email:', err);
    res.status(500).json({ error: 'Failed to delete email' });
  }
});

/**
 * Check if mailbox exists
 * GET /api/email/:address/exists
 */
router.get('/:address/exists', async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();

    // Validate email format
    if (!address.endsWith(`@${DOMAIN}`)) {
      return res.status(400).json({ error: 'Invalid email domain' });
    }

    const exists = await redis.mailboxExists(address);

    res.json({ exists });
  } catch (err) {
    console.error('[API] Error checking mailbox:', err);
    res.status(500).json({ error: 'Failed to check mailbox' });
  }
});

/**
 * Generate random username
 */
function generateRandomUsername() {
  const adjectives = ['happy', 'sunny', 'cool', 'swift', 'bright', 'smart', 'quick', 'lucky'];
  const nouns = ['panda', 'tiger', 'eagle', 'wolf', 'fox', 'bear', 'lion', 'hawk'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 9999);

  return `${adj}${noun}${num}`;
}

module.exports = router;
