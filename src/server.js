const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const emailRoutes = require('./routes/email');
const statsRoutes = require('./routes/stats');
const { initializeWebSocket } = require('./utils/websocket-notifier');

const app = express();
const PORT = process.env.PORT || 3000;
const WS_PORT = process.env.WS_PORT || 3001;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.API_RATE_LIMIT) || 100,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[API] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Routes
app.use('/api/email', emailRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    domain: process.env.DOMAIN || 'zapcrest.cab',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'ZapCrest TempMail',
    domain: process.env.DOMAIN || 'zapcrest.cab',
    version: '1.0.0',
    endpoints: {
      generateEmail: 'GET /api/email/generate',
      createCustom: 'POST /api/email/create',
      getEmails: 'GET /api/email/:address',
      deleteEmail: 'DELETE /api/email/:address/:id',
      stats: 'GET /api/stats',
      health: 'GET /api/health'
    },
    websocket: `ws://localhost:${WS_PORT}`,
    documentation: '/api/docs'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[API] Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// Start HTTP server
const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║         ZapCrest TempMail - API Server Started           ║
╚═══════════════════════════════════════════════════════════╝

  🌐 API Port:      ${PORT}
  🔌 WebSocket:     ${WS_PORT}
  📧 Domain:        ${process.env.DOMAIN || 'zapcrest.cab'}
  🌍 Environment:   ${process.env.NODE_ENV || 'development'}

  📡 API Endpoints:
     GET  /api/health
     GET  /api/email/generate
     POST /api/email/create
     GET  /api/email/:address
     DELETE /api/email/:address/:id
     GET  /api/stats

  ✅ Server ready at http://localhost:${PORT}
  `);
});

// Initialize WebSocket server
initializeWebSocket(WS_PORT);

// Graceful shutdown
const shutdown = () => {
  console.log('[API] Shutting down gracefully...');
  server.close(() => {
    console.log('[API] Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
