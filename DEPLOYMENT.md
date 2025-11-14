# Deployment Guide - SEO Analyzer Pro

This guide will walk you through deploying the SEO Analyzer Pro application to production.

## Prerequisites

- GitHub account
- Railway account (or Render/Heroku)
- Vercel account (for frontend)
- Domain name (optional)

## Quick Start Deployment

### Option 1: Railway (Recommended for Backend)

#### 1. Deploy Database
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Create new project
railway init

# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis

# Get database URL
railway variables
```

#### 2. Deploy Backend
```bash
# Navigate to backend directory
cd backend

# Link to Railway project
railway link

# Set environment variables
railway variables set PORT=5000
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your-production-secret

# Deploy
railway up
```

### Option 2: Vercel (Frontend)

#### 1. Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to frontend
cd frontend

# Deploy
vercel

# Follow the prompts
# Set environment variables when prompted:
# NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app/api
```

## Detailed Deployment Steps

### Step 1: Prepare Your Application

#### Backend Preparation
1. Update `backend/.env` for production:
```env
NODE_ENV=production
DATABASE_URL=<production-database-url>
REDIS_HOST=<production-redis-host>
REDIS_PORT=<production-redis-port>
JWT_SECRET=<strong-random-secret>
```

2. Ensure all dependencies are listed in `package.json`

3. Test locally:
```bash
cd backend
npm install
npm start
```

#### Frontend Preparation
1. Update `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

2. Test production build:
```bash
cd frontend
npm run build
npm start
```

### Step 2: Deploy PostgreSQL Database

#### Option A: Railway
1. Go to Railway.app
2. Create new project
3. Add PostgreSQL plugin
4. Copy the connection string
5. Update your backend `.env`

#### Option B: Supabase
1. Go to Supabase.com
2. Create new project
3. Get connection string from Settings > Database
4. Update your backend `.env`

#### Option C: AWS RDS
1. Create RDS PostgreSQL instance
2. Configure security groups
3. Get connection string
4. Update your backend `.env`

### Step 3: Deploy Redis

#### Option A: Railway
1. Add Redis plugin to your Railway project
2. Copy Redis connection details

#### Option B: Upstash
1. Go to Upstash.com
2. Create new Redis database
3. Get connection details
4. Update your backend `.env`

#### Option C: Redis Cloud
1. Go to Redis.com
2. Create free database
3. Get connection details

### Step 4: Run Database Migrations

```bash
cd backend

# Set production database URL
export DATABASE_URL="your-production-database-url"

# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

### Step 5: Deploy Backend to Railway

1. Connect your GitHub repository to Railway
2. Add PostgreSQL and Redis services
3. Configure environment variables:
   - `PORT`: 5000
   - `NODE_ENV`: production
   - `DATABASE_URL`: (auto-set by Railway)
   - `REDIS_HOST`: (auto-set by Railway)
   - `JWT_SECRET`: your-secret-key
   - `JWT_EXPIRE`: 7d
   - `MAX_PAGES_PER_CRAWL`: 1000
   - `CRAWL_DELAY`: 1000
   - `RATE_LIMIT_WINDOW_MS`: 900000
   - `RATE_LIMIT_MAX_REQUESTS`: 100

4. Deploy:
```bash
railway up
```

5. Get your deployment URL from Railway dashboard

### Step 6: Deploy Frontend to Vercel

#### Option A: Vercel Dashboard
1. Go to Vercel.com
2. Import your Git repository
3. Select the `frontend` directory as the root
4. Configure environment variables:
   - `NEXT_PUBLIC_API_URL`: https://your-backend.railway.app/api
5. Deploy

#### Option B: Vercel CLI
```bash
cd frontend
vercel --prod

# When prompted, set:
# - Project name
# - Framework preset: Next.js
# - Build command: npm run build
# - Output directory: .next
# - Environment variables: NEXT_PUBLIC_API_URL
```

### Step 7: Configure CORS

Update `backend/src/index.js`:
```javascript
app.use(cors({
  origin: [
    'https://your-frontend.vercel.app',
    'https://your-custom-domain.com'
  ],
  credentials: true
}));
```

### Step 8: Set Up Custom Domains (Optional)

#### Backend Domain
1. In Railway dashboard:
   - Go to Settings
   - Add custom domain
   - Update DNS records

#### Frontend Domain
1. In Vercel dashboard:
   - Go to Settings > Domains
   - Add custom domain
   - Update DNS records

### Step 9: Environment Variables Checklist

#### Backend Environment Variables
- ✅ `PORT`
- ✅ `NODE_ENV`
- ✅ `DATABASE_URL`
- ✅ `REDIS_HOST`
- ✅ `REDIS_PORT`
- ✅ `JWT_SECRET`
- ✅ `JWT_EXPIRE`
- ✅ `MAX_PAGES_PER_CRAWL`
- ✅ `CRAWL_DELAY`
- ✅ `RATE_LIMIT_WINDOW_MS`
- ✅ `RATE_LIMIT_MAX_REQUESTS`

#### Frontend Environment Variables
- ✅ `NEXT_PUBLIC_API_URL`

### Step 10: Post-Deployment Verification

1. Test user registration:
```bash
curl -X POST https://your-api.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'
```

2. Test login:
```bash
curl -X POST https://your-api.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

3. Visit your frontend URL and test:
   - User registration
   - Login
   - Dashboard access
   - Site Explorer
   - Keyword Explorer
   - Project creation

### Step 11: Monitoring & Maintenance

#### Set Up Monitoring
1. **Railway**: Built-in metrics dashboard
2. **Vercel**: Analytics dashboard
3. **Sentry**: Error tracking
```bash
npm install @sentry/node @sentry/nextjs
```

#### Database Backups
1. Railway: Automatic backups enabled
2. Manual backup:
```bash
pg_dump $DATABASE_URL > backup.sql
```

#### Log Management
- Railway: View logs in dashboard
- Vercel: View function logs

### Step 12: Security Checklist

- ✅ Strong JWT secret in production
- ✅ HTTPS enabled
- ✅ CORS properly configured
- ✅ Rate limiting enabled
- ✅ Environment variables not committed to Git
- ✅ Database credentials secure
- ✅ API keys for external services secured

## Scaling Considerations

### Horizontal Scaling
- Use Railway's autoscaling features
- Deploy multiple backend instances
- Use load balancer

### Database Optimization
- Enable connection pooling
- Add database indexes
- Use Redis for caching

### Performance Monitoring
- Set up APM (Application Performance Monitoring)
- Monitor API response times
- Track error rates

## Troubleshooting

### Common Issues

#### Database Connection Errors
```bash
# Check DATABASE_URL is correctly set
railway variables get DATABASE_URL

# Test connection
psql $DATABASE_URL
```

#### Redis Connection Errors
```bash
# Check Redis is running
railway logs redis

# Test connection
redis-cli -h <redis-host> -p <redis-port>
```

#### Build Failures
```bash
# Check logs
railway logs

# Rebuild
railway up --force
```

#### CORS Errors
- Ensure frontend URL is in CORS whitelist
- Check API_URL environment variable

### Getting Help
- Check Railway logs: `railway logs`
- Check Vercel function logs in dashboard
- Review error messages in browser console

## Cost Estimation

### Railway (Backend + DB + Redis)
- Hobby Plan: $5/month
- Starter Plan: $20/month

### Vercel (Frontend)
- Hobby: Free (limited)
- Pro: $20/month

### Total Monthly Cost
- Development: Free (using free tiers)
- Production: $25-40/month

## Continuous Deployment

### Set Up GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
        run: |
          npm install -g @railway/cli
          railway up
```

## Rollback Procedure

### Railway
```bash
# List deployments
railway deployments

# Rollback to previous
railway rollback <deployment-id>
```

### Vercel
```bash
# List deployments
vercel ls

# Rollback via dashboard or CLI
vercel rollback <deployment-url>
```

## Backup & Recovery

### Database Backup
```bash
# Create backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restore backup
psql $DATABASE_URL < backup_20231215.sql
```

### Application Backup
- All code is in Git
- Redeploy from any commit

## Conclusion

Your SEO Analyzer Pro application should now be:
- ✅ Deployed to production
- ✅ Accessible via public URLs
- ✅ Using production databases
- ✅ Properly secured
- ✅ Monitored

For support, refer to:
- Railway docs: https://docs.railway.app
- Vercel docs: https://vercel.com/docs
- Prisma docs: https://www.prisma.io/docs
