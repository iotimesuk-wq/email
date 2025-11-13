# ZapCrest TempMail - Professional Disposable Email Service

🚀 **Production-ready temporary email service for zapcrest.cab**

## ✨ Features

- ✅ **Instant Email Generation** - No registration required
- ✅ **Real-time Updates** - WebSocket for instant email delivery
- ✅ **Custom Aliases** - Create your own email addresses
- ✅ **Auto-delete** - Emails automatically expire after 1 hour
- ✅ **API Access** - RESTful API for developers
- ✅ **Modern UI** - Clean, responsive interface
- ✅ **Secure** - Rate limiting, sanitization, and security headers
- ✅ **Docker Ready** - Easy deployment with Docker Compose
- ✅ **Attachment Support** - View and download attachments
- ✅ **HTML Emails** - Beautiful email rendering

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   Internet  │─────▶│ SMTP Server  │─────▶│    Redis    │
│   (Port 25) │      │   (Port 25)  │      │  (Temp DB)  │
└─────────────┘      └──────────────┘      └─────────────┘
                             │                      │
                             ▼                      ▼
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   Browser   │◀────▶│  API Server  │─────▶│  PostgreSQL │
│             │      │  (Port 3000) │      │   (Logs)    │
└─────────────┘      └──────────────┘      └─────────────┘
       │                     │
       └─────WebSocket───────┘
           (Port 3001)
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or Docker
- Redis server
- PostgreSQL (optional, for logging)
- Domain with DNS access (zapcrest.cab)

### Installation

1. **Clone and Install**
```bash
npm install
cp .env.example .env
# Edit .env with your configuration
```

2. **Start Services**
```bash
# With Docker (Recommended)
docker-compose up -d

# Or manually
npm run dev:all
```

3. **Configure DNS** (See DNS_SETUP.md)

## 📋 DNS Configuration

To receive emails at `@zapcrest.cab`, add these DNS records:

### MX Record
```
Type: MX
Name: @
Priority: 10
Value: mail.zapcrest.cab
```

### A Record (for mail server)
```
Type: A
Name: mail
Value: YOUR_SERVER_IP
```

### SPF Record
```
Type: TXT
Name: @
Value: v=spf1 a mx ip4:YOUR_SERVER_IP ~all
```

### DMARC Record
```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=none; rua=mailto:admin@zapcrest.cab
```

**Full setup guide:** See [DNS_SETUP.md](./DNS_SETUP.md)

## 📡 API Documentation

### Generate Random Email
```bash
GET /api/email/generate
Response: { "email": "random123@zapcrest.cab", "expiresAt": "2024-01-01T12:00:00Z" }
```

### Create Custom Email
```bash
POST /api/email/create
Body: { "username": "myalias" }
Response: { "email": "myalias@zapcrest.cab", "expiresAt": "2024-01-01T12:00:00Z" }
```

### Get Emails
```bash
GET /api/email/:address
Response: { "emails": [...] }
```

### WebSocket (Real-time)
```javascript
const ws = new WebSocket('ws://localhost:3001');
ws.send(JSON.stringify({ type: 'subscribe', email: 'test@zapcrest.cab' }));
```

**Full API docs:** See [API.md](./API.md)

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔧 Configuration

Edit `.env` file:

- `DOMAIN` - Your domain (zapcrest.cab)
- `EMAIL_TTL` - Email lifetime in seconds (default: 3600 = 1 hour)
- `MAX_EMAIL_SIZE` - Maximum email size in bytes (default: 10MB)
- `API_RATE_LIMIT` - API requests per minute (default: 100)

## 🔒 Security Features

- Rate limiting on all endpoints
- HTML sanitization for emails
- CORS protection
- Helmet security headers
- Input validation with Joi
- Automatic email expiration
- No personal data storage

## 📊 Monitoring

- **Health Check:** `GET /api/health`
- **Stats:** `GET /api/stats`
- **Logs:** Stored in PostgreSQL

## 🛠️ Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev:all

# Run only API server
npm run dev

# Run only SMTP server
npm run dev:smtp
```

## 📝 License

MIT License - Feel free to use for any purpose

## 🤝 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ for zapcrest.cab**
