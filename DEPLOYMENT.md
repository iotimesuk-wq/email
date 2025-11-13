# Deployment Guide - ZapCrest TempMail

Complete guide for deploying ZapCrest TempMail to production.

## Deployment Options

1. **Docker (Recommended)** - Easiest and most portable
2. **Manual Installation** - Direct installation on server
3. **Cloud Platforms** - AWS, DigitalOcean, Linode, etc.

---

## Option 1: Docker Deployment (Recommended)

### Prerequisites

- Docker & Docker Compose installed
- Server with public IP
- Domain configured (see DNS_SETUP.md)
- Ports 25, 3000, 3001, 3002 available

### Quick Start

1. **Clone repository:**
   ```bash
   git clone https://github.com/yourusername/zapcrest-tempmail.git
   cd zapcrest-tempmail
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   nano .env
   ```

   Update these values:
   ```env
   DOMAIN=zapcrest.cab
   POSTGRES_PASSWORD=your_secure_password_here
   NODE_ENV=production
   ```

3. **Start services:**
   ```bash
   docker-compose up -d
   ```

4. **Check status:**
   ```bash
   docker-compose ps
   docker-compose logs -f
   ```

5. **Access services:**
   - Frontend: http://your-server-ip:3002
   - API: http://your-server-ip:3000
   - WebSocket: ws://your-server-ip:3001
   - SMTP: Port 25

### Docker Management

```bash
# View logs
docker-compose logs -f api
docker-compose logs -f smtp

# Restart services
docker-compose restart

# Stop services
docker-compose down

# Update and rebuild
git pull
docker-compose down
docker-compose build
docker-compose up -d

# View resource usage
docker stats
```

---

## Option 2: Manual Installation

### Prerequisites

- Node.js 18+ installed
- Redis server
- PostgreSQL (optional)
- Git

### Installation Steps

1. **Install Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install Redis:**
   ```bash
   sudo apt install redis-server
   sudo systemctl enable redis-server
   sudo systemctl start redis-server
   ```

3. **Install PostgreSQL (optional):**
   ```bash
   sudo apt install postgresql postgresql-contrib
   sudo systemctl enable postgresql
   sudo systemctl start postgresql

   # Create database
   sudo -u postgres psql
   CREATE DATABASE zapcrest_tempmail;
   CREATE USER tempmail WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE zapcrest_tempmail TO tempmail;
   \q
   ```

4. **Clone and setup:**
   ```bash
   git clone https://github.com/yourusername/zapcrest-tempmail.git
   cd zapcrest-tempmail
   npm install
   ```

5. **Configure environment:**
   ```bash
   cp .env.example .env
   nano .env
   ```

6. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   npm run build
   cd ..
   ```

7. **Setup PM2 (Process Manager):**
   ```bash
   sudo npm install -g pm2

   # Start API server
   pm2 start src/server.js --name zapcrest-api

   # Start SMTP server
   pm2 start src/smtp-server.js --name zapcrest-smtp

   # Start frontend (if needed)
   cd frontend
   pm2 start "npm start" --name zapcrest-frontend

   # Save PM2 configuration
   pm2 save
   pm2 startup
   ```

8. **Verify services:**
   ```bash
   pm2 status
   pm2 logs
   ```

---

## Option 3: Cloud Platform Deployment

### DigitalOcean Droplet

1. **Create Droplet:**
   - Choose Ubuntu 22.04 LTS
   - Minimum: 2GB RAM, 1 CPU
   - Enable IPv4
   - Add SSH key

2. **Initial Setup:**
   ```bash
   ssh root@your_droplet_ip

   # Update system
   apt update && apt upgrade -y

   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh

   # Install Docker Compose
   apt install docker-compose -y
   ```

3. **Deploy Application:**
   ```bash
   git clone https://github.com/yourusername/zapcrest-tempmail.git
   cd zapcrest-tempmail
   cp .env.example .env
   nano .env  # Configure your settings
   docker-compose up -d
   ```

4. **Configure Firewall:**
   ```bash
   ufw allow 22/tcp    # SSH
   ufw allow 25/tcp    # SMTP
   ufw allow 80/tcp    # HTTP
   ufw allow 443/tcp   # HTTPS
   ufw allow 3000/tcp  # API
   ufw allow 3001/tcp  # WebSocket
   ufw allow 3002/tcp  # Frontend
   ufw enable
   ```

### AWS EC2

1. **Launch EC2 Instance:**
   - AMI: Ubuntu Server 22.04 LTS
   - Instance type: t3.small or larger
   - Security Group: Allow ports 22, 25, 80, 443, 3000, 3001, 3002

2. **Connect and Deploy:**
   ```bash
   ssh -i your-key.pem ubuntu@ec2-instance-ip
   # Follow DigitalOcean steps above
   ```

3. **Elastic IP (Recommended):**
   - Allocate Elastic IP
   - Associate with your instance
   - Update DNS records with Elastic IP

### Google Cloud Platform

1. **Create VM Instance:**
   ```bash
   gcloud compute instances create zapcrest-tempmail \
     --image-family=ubuntu-2204-lts \
     --image-project=ubuntu-os-cloud \
     --machine-type=e2-medium \
     --zone=us-central1-a
   ```

2. **Configure Firewall:**
   ```bash
   gcloud compute firewall-rules create allow-smtp \
     --allow tcp:25 \
     --source-ranges 0.0.0.0/0

   gcloud compute firewall-rules create allow-web \
     --allow tcp:80,tcp:443,tcp:3000,tcp:3001,tcp:3002 \
     --source-ranges 0.0.0.0/0
   ```

3. **SSH and Deploy:**
   ```bash
   gcloud compute ssh zapcrest-tempmail
   # Follow deployment steps
   ```

---

## Nginx Reverse Proxy (Production)

For production, use Nginx as reverse proxy with SSL.

### Install Nginx

```bash
sudo apt install nginx
sudo systemctl enable nginx
```

### Configure Nginx

Create `/etc/nginx/sites-available/zapcrest.cab`:

```nginx
# API and Frontend
server {
    listen 80;
    server_name zapcrest.cab;

    # Frontend
    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# WebSocket
server {
    listen 3001;
    server_name zapcrest.cab;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

### Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/zapcrest.cab /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d zapcrest.cab -d mail.zapcrest.cab

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Environment Variables

Complete list of environment variables:

```env
# Server Configuration
NODE_ENV=production
PORT=3000
SMTP_PORT=25
WS_PORT=3001

# Domain Configuration
DOMAIN=zapcrest.cab
ALLOWED_DOMAINS=zapcrest.cab

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
EMAIL_TTL=3600

# PostgreSQL Configuration (Optional)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=zapcrest_tempmail
POSTGRES_USER=tempmail
POSTGRES_PASSWORD=your_secure_password

# Security
API_RATE_LIMIT=100
CORS_ORIGIN=*

# Email Settings
MAX_EMAIL_SIZE=10485760
ALLOWED_RECIPIENTS_PER_EMAIL=10
```

---

## Monitoring

### PM2 Monitoring

```bash
# View dashboard
pm2 monit

# View logs
pm2 logs zapcrest-api
pm2 logs zapcrest-smtp

# Restart on crash
pm2 restart zapcrest-api
```

### Docker Monitoring

```bash
# View logs
docker-compose logs -f --tail=100

# Resource usage
docker stats

# Health checks
docker ps
curl http://localhost:3000/api/health
```

### Log Files

```bash
# Application logs
tail -f logs/app.log

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# System mail log
tail -f /var/log/mail.log
```

---

## Backup

### Backup Redis Data

```bash
# Manual backup
redis-cli SAVE
cp /var/lib/redis/dump.rdb /backup/redis-backup-$(date +%F).rdb

# Automated backup script
cat > /usr/local/bin/backup-redis.sh << 'EOF'
#!/bin/bash
DATE=$(date +%F)
redis-cli SAVE
cp /var/lib/redis/dump.rdb /backup/redis-$DATE.rdb
find /backup -name "redis-*.rdb" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-redis.sh

# Cron job (daily at 2 AM)
echo "0 2 * * * /usr/local/bin/backup-redis.sh" | crontab -
```

### Backup PostgreSQL

```bash
# Manual backup
pg_dump -U tempmail zapcrest_tempmail > backup-$(date +%F).sql

# Automated
cat > /usr/local/bin/backup-postgres.sh << 'EOF'
#!/bin/bash
DATE=$(date +%F)
pg_dump -U tempmail zapcrest_tempmail > /backup/postgres-$DATE.sql
find /backup -name "postgres-*.sql" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-postgres.sh
echo "0 3 * * * /usr/local/bin/backup-postgres.sh" | crontab -
```

---

## Performance Tuning

### Redis Optimization

Edit `/etc/redis/redis.conf`:

```conf
maxmemory 512mb
maxmemory-policy allkeys-lru
save ""
```

### Node.js Optimization

```bash
# Increase file descriptors
ulimit -n 65536

# PM2 cluster mode
pm2 start src/server.js -i max --name zapcrest-api
```

### PostgreSQL Tuning

Edit `/etc/postgresql/14/main/postgresql.conf`:

```conf
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
```

---

## Security Checklist

- [ ] Change default PostgreSQL password
- [ ] Configure firewall (UFW/iptables)
- [ ] Enable fail2ban for SSH and SMTP
- [ ] Install SSL certificates
- [ ] Set strong CORS policy
- [ ] Enable rate limiting
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity
- [ ] Backup data regularly
- [ ] Use strong passwords
- [ ] Disable root SSH login

### Fail2Ban Setup

```bash
# Install
sudo apt install fail2ban

# Configure
sudo nano /etc/fail2ban/jail.local
```

Add:
```ini
[sshd]
enabled = true
port = 22
maxretry = 3

[postfix]
enabled = true
port = smtp
maxretry = 5
```

```bash
sudo systemctl restart fail2ban
```

---

## Troubleshooting

### Port 25 Not Working

```bash
# Check if port is open
sudo netstat -tulpn | grep :25

# Check firewall
sudo ufw status

# Test SMTP
telnet localhost 25
```

### High Memory Usage

```bash
# Check processes
htop

# Redis memory
redis-cli INFO memory

# Reduce Redis max memory
redis-cli CONFIG SET maxmemory 256mb
```

### Emails Not Receiving

1. Check SMTP server logs: `docker-compose logs smtp`
2. Verify DNS: `dig MX zapcrest.cab`
3. Test SMTP: `telnet mail.zapcrest.cab 25`
4. Check firewall: `sudo ufw status`

---

## Updates

### Update Application

```bash
# Docker
git pull
docker-compose down
docker-compose build
docker-compose up -d

# Manual
git pull
npm install
pm2 restart all
```

### Update Dependencies

```bash
npm update
npm audit fix
```

---

## Scaling

### Horizontal Scaling

Use load balancer (Nginx/HAProxy) with multiple instances:

```nginx
upstream api_backend {
    server 10.0.1.10:3000;
    server 10.0.1.11:3000;
    server 10.0.1.12:3000;
}

server {
    location /api {
        proxy_pass http://api_backend;
    }
}
```

### Redis Cluster

For high availability, use Redis Cluster or Sentinel.

---

## Support

- Documentation: https://github.com/zapcrest/tempmail
- Issues: https://github.com/zapcrest/tempmail/issues
- Email: support@zapcrest.cab

---

**Your ZapCrest TempMail service is now production-ready!** 🚀
