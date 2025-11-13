const express = require('express');
const redis = require('../utils/redis');
const { getEmailStats } = require('../utils/db');
const { getWebSocketStats } = require('../utils/websocket-notifier');

const router = express.Router();

/**
 * Get system statistics
 * GET /api/stats
 */
router.get('/', async (req, res) => {
  try {
    // Get Redis stats
    const redisStats = await redis.getStats();

    // Get database stats (if available)
    const dbStats = await getEmailStats();

    // Get WebSocket stats
    const wsStats = getWebSocketStats();

    res.json({
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      domain: process.env.DOMAIN || 'zapcrest.cab',
      redis: redisStats,
      websocket: wsStats,
      database: dbStats || { available: false },
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
          unit: 'MB'
        }
      }
    });
  } catch (err) {
    console.error('[API] Error getting stats:', err);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
});

module.exports = router;
