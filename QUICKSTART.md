# Quick Start Guide - SEO Analyzer Pro

Get your SEO Analyzer Pro up and running in 5 minutes!

## Prerequisites

Ensure you have installed:
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **Redis** 6+ ([Download](https://redis.io/download))

## 5-Minute Setup

### Step 1: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd email

# Install all dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### Step 2: Setup Environment (1 minute)

```bash
# Backend environment
cd backend
cp .env.example .env
```

Edit `backend/.env` with your settings:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:password@localhost:5432/seo_analyzer?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-random-secret-key-here
```

```bash
# Frontend environment
cd ../frontend
cp .env.example .env.local
```

The default frontend `.env.local` should work:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Step 3: Setup Database (1 minute)

```bash
cd ../backend

# Create database
createdb seo_analyzer

# Run migrations and seed data
npm run setup
```

This will:
- Install dependencies
- Generate Prisma client
- Run database migrations
- Seed with sample data

### Step 4: Start Services (1 minute)

Open 3 terminal windows:

**Terminal 1 - Redis:**
```bash
redis-server
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Access the Application

Open your browser and go to:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Prisma Studio:** Run `cd backend && npm run prisma:studio` (http://localhost:5555)

## Demo Credentials

Use these credentials to login immediately:

```
Email: demo@seoanalyzer.com
Password: demo123
```

The demo account includes:
- 1 sample project
- 5 tracked keywords
- Sample ranking data
- Completed site audit
- 50 backlinks
- Multiple pages crawled

## What You Can Do Now

### 1. Explore the Dashboard
- View project metrics
- See keyword rankings
- Check site health scores

### 2. Analyze Any Website
Go to **Site Explorer** and enter any domain:
- `example.com`
- `your-website.com`

View:
- Backlinks
- Top pages
- Organic keywords
- Domain rating

### 3. Research Keywords
Go to **Keyword Explorer** and search:
- `seo tools`
- `keyword research`
- `backlink checker`

Get:
- Search volume
- Difficulty scores
- SERP analysis
- Related keywords

### 4. Run Site Audit
1. Go to **Projects**
2. Click on "My SEO Project"
3. Click "Run Audit"
4. View technical SEO issues

### 5. Track Rankings
Add keywords to your project and monitor positions over time.

## Quick Commands

```bash
# Start everything
npm run dev                    # From root (starts both)

# Backend commands
cd backend
npm run dev                    # Start development server
npm run start                  # Start production server
npm run prisma:studio          # Open database GUI
npm run prisma:seed            # Reseed database
npm run test                   # Run API tests

# Frontend commands
cd frontend
npm run dev                    # Start development server
npm run build                  # Build for production
npm start                      # Start production server

# Database commands
cd backend
npx prisma migrate dev         # Create new migration
npx prisma migrate reset       # Reset database
npx prisma generate            # Regenerate Prisma client
npx prisma studio              # Open database GUI
```

## Testing the Application

### Run Automated Tests
```bash
cd backend
npm test
```

### Manual Testing
1. Register a new account
2. Create a project
3. Add keywords
4. Run site audit
5. Explore domain analysis

See [TEST_GUIDE.md](TEST_GUIDE.md) for comprehensive testing.

## Project Structure

```
email/
├── backend/           # Node.js API server
│   ├── src/
│   │   ├── routes/   # API endpoints
│   │   ├── services/ # Business logic
│   │   ├── config/   # Configuration
│   │   └── middleware/
│   ├── prisma/       # Database schema & migrations
│   └── tests/        # API tests
├── frontend/         # Next.js React app
│   ├── pages/        # Page components
│   ├── components/   # Reusable components
│   ├── lib/          # Utilities & API client
│   └── styles/       # Global styles
└── docs/            # Documentation
```

## Common Issues

### "Port already in use"
```bash
# Kill process on port 5000
lsof -i :5000
kill -9 <PID>

# Or use different port in backend/.env
PORT=5001
```

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
pg_isready

# Restart PostgreSQL
brew services restart postgresql  # macOS
sudo service postgresql restart   # Linux
```

### "Redis connection error"
```bash
# Check Redis is running
redis-cli ping

# Start Redis
redis-server

# Or on macOS
brew services start redis
```

### "Prisma Client not generated"
```bash
cd backend
npx prisma generate
```

## Default Ports

- **Frontend:** 3000
- **Backend:** 5000
- **PostgreSQL:** 5432
- **Redis:** 6379
- **Prisma Studio:** 5555

## Next Steps

1. **Customize**: Update branding, colors, features
2. **Deploy**: Follow [DEPLOYMENT.md](DEPLOYMENT.md)
3. **Integrate APIs**: Add real SEO data providers
4. **Extend**: Add new features and analytics

## Features Available

✅ User Authentication (JWT)
✅ Project Management
✅ Keyword Research & Tracking
✅ Site Explorer (Domain Analysis)
✅ Backlink Checker
✅ Site Audit (Technical SEO)
✅ Rank Tracking
✅ SERP Analysis
✅ Responsive Dashboard
✅ Data Visualization (Charts)

## Need Help?

- **Documentation:** See [README.md](README.md)
- **API Docs:** Visit http://localhost:5000/api after starting backend
- **Testing Guide:** See [TEST_GUIDE.md](TEST_GUIDE.md)
- **Deployment:** See [DEPLOYMENT.md](DEPLOYMENT.md)

## Development Tips

### Hot Reload
Both frontend and backend have hot reload:
- Make changes to code
- Save the file
- Changes reflect immediately

### Debug Mode
Add to backend code:
```javascript
console.log('Debug:', variable);
```

View in backend terminal.

### Database Changes
1. Modify `backend/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name your_migration`
3. Prisma Client updates automatically

### API Testing
Use the included test script:
```bash
cd backend
npm test
```

Or test with cURL:
```bash
curl http://localhost:5000/health
```

## Production Ready Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random value
- [ ] Update DATABASE_URL to production database
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up proper logging
- [ ] Enable rate limiting
- [ ] Backup database regularly
- [ ] Monitor application performance
- [ ] Set up error tracking (Sentry)

## Support

For issues:
1. Check this guide
2. Review [TEST_GUIDE.md](TEST_GUIDE.md)
3. Check console for errors
4. Review logs in terminal

---

**Congratulations! Your SEO Analyzer Pro is now running! 🎉**

Start exploring by visiting http://localhost:3000 and logging in with the demo account.
