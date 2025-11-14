# SEO Analyzer Pro - Complete Ahrefs Clone

A comprehensive SEO analysis platform that provides powerful tools for backlink analysis, keyword research, site auditing, and rank tracking.

## Features

### Core Features
- **Site Explorer** - Analyze any domain's backlinks, organic traffic, and top-performing pages
- **Keyword Explorer** - Research keywords with search volume, difficulty scores, and SERP analysis
- **Rank Tracker** - Monitor keyword rankings over time
- **Site Audit** - Comprehensive technical SEO audits with actionable recommendations
- **Backlink Checker** - Detailed backlink analysis with anchor text distribution
- **Project Management** - Organize and track multiple SEO projects

### Technical Highlights
- Full-stack application with Node.js backend and React frontend
- PostgreSQL database with Prisma ORM
- Automated web crawler for site analysis
- Real-time data processing with Bull queue system
- Redis caching for improved performance
- RESTful API with JWT authentication
- Responsive UI built with Tailwind CSS

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Queue**: Bull (Redis-based job queue)
- **Cache**: Redis
- **Web Scraping**: Puppeteer & Cheerio
- **Authentication**: JWT

### Frontend
- **Framework**: Next.js 14 (React)
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: React Query
- **UI Components**: Headless UI
- **Icons**: Heroicons
- **Charts**: Recharts

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.js              # Express server entry point
│   │   ├── config/               # Database and Redis configuration
│   │   ├── middleware/           # Auth and error handling middleware
│   │   ├── routes/               # API route handlers
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   ├── domains.js
│   │   │   ├── keywords.js
│   │   │   ├── backlinks.js
│   │   │   ├── audits.js
│   │   │   └── rankings.js
│   │   └── services/             # Business logic
│   │       ├── crawler.js        # Web crawler
│   │       ├── crawlerQueue.js   # Job queue management
│   │       ├── keywordAnalyzer.js
│   │       └── siteAuditor.js
│   ├── prisma/
│   │   └── schema.prisma         # Database schema
│   └── package.json
│
├── frontend/
│   ├── pages/
│   │   ├── index.js              # Landing page
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── dashboard.js
│   │   ├── site-explorer.js
│   │   ├── keyword-explorer.js
│   │   ├── projects.js
│   │   └── settings.js
│   ├── components/
│   │   └── Layout.js             # Main layout component
│   ├── lib/
│   │   ├── api.js                # API client
│   │   └── store.js              # State management
│   ├── styles/
│   │   └── globals.css
│   └── package.json
│
└── package.json                  # Root package.json
```

## Installation

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd email
```

### Step 2: Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database and Redis credentials

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start the backend server
npm run dev
```

### Step 3: Frontend Setup
```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API URL

# Start the frontend development server
npm run dev
```

### Step 4: Start Both Servers
From the root directory:
```bash
npm install
npm run dev
```

## Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/seo_analyzer?schema=public"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Crawler Configuration
MAX_CONCURRENT_CRAWLS=5
CRAWL_DELAY=1000
MAX_PAGES_PER_CRAWL=1000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## API Documentation

### Authentication Endpoints

#### Register
```
POST /api/auth/register
Body: { email, password, name }
```

#### Login
```
POST /api/auth/login
Body: { email, password }
Returns: { user, token }
```

### Project Endpoints
```
GET    /api/projects           # Get all projects
GET    /api/projects/:id       # Get single project
POST   /api/projects           # Create project
PUT    /api/projects/:id       # Update project
DELETE /api/projects/:id       # Delete project
```

### Domain Analysis Endpoints
```
GET /api/domains/analyze/:domain        # Analyze domain
GET /api/domains/:domain/overview       # Get domain overview
GET /api/domains/:domain/backlinks      # Get backlinks
GET /api/domains/:domain/pages          # Get pages
```

### Keyword Research Endpoints
```
GET  /api/keywords/search               # Search keywords
POST /api/keywords/analyze              # Analyze keyword
GET  /api/keywords/ideas                # Get keyword ideas
GET  /api/keywords/projects/:id/keywords # Get project keywords
POST /api/keywords/projects/:id/keywords # Add keyword to project
```

### Backlink Endpoints
```
GET /api/backlinks                      # Get backlinks for URL
GET /api/backlinks/referring-domains    # Get referring domains
GET /api/backlinks/anchors              # Get anchor text distribution
```

### Site Audit Endpoints
```
POST /api/audits                        # Create new audit
GET  /api/audits/:id                    # Get audit details
GET  /api/audits/project/:projectId     # Get project audits
```

### Ranking Endpoints
```
GET /api/rankings                       # Get rankings
GET /api/rankings/project/:projectId    # Get project rankings
```

## Database Schema

The application uses PostgreSQL with the following main entities:

- **Users** - User accounts
- **Projects** - SEO projects
- **Domains** - Domain information and metrics
- **Pages** - Individual page data
- **Keywords** - Keyword data and metrics
- **Backlinks** - Backlink relationships
- **Rankings** - Keyword ranking history
- **SiteAudits** - Audit runs
- **AuditIssues** - Detected SEO issues
- **SerpResults** - Search engine results

## Features Deep Dive

### 1. Site Explorer
Analyze any domain to discover:
- Domain Rating (DR)
- Backlink count and referring domains
- Top-performing pages
- Organic traffic estimates
- Keyword rankings

### 2. Keyword Explorer
Research keywords with:
- Monthly search volume
- Keyword difficulty score (0-100)
- Cost per click (CPC) estimates
- Competition level
- Live SERP analysis
- Related keyword suggestions

### 3. Site Audit
Comprehensive technical SEO audit checking for:
- Missing or poorly optimized title tags
- Missing meta descriptions
- Missing H1 headings
- Thin content (low word count)
- Slow page load times
- HTTP errors
- Broken links
- Duplicate content
- HTTPS implementation

### 4. Rank Tracking
Monitor your keyword rankings:
- Track positions over time
- Historical ranking data
- Traffic estimates
- Position changes

### 5. Backlink Analysis
Detailed backlink insights:
- Complete backlink profile
- Referring domains
- Anchor text distribution
- Link types (dofollow/nofollow)
- Link discovery dates

## Development

### Running Tests
```bash
# Backend tests (when implemented)
cd backend
npm test

# Frontend tests (when implemented)
cd frontend
npm test
```

### Database Management
```bash
# View database in Prisma Studio
cd backend
npx prisma studio

# Create a new migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

### Building for Production

#### Backend
```bash
cd backend
npm run build
npm start
```

#### Frontend
```bash
cd frontend
npm run build
npm start
```

## Deployment

### Backend Deployment
1. Set up PostgreSQL and Redis instances
2. Configure environment variables
3. Run database migrations
4. Deploy to your hosting platform (Railway, Render, Heroku, etc.)

### Frontend Deployment
1. Build the Next.js application
2. Deploy to Vercel, Netlify, or any Node.js hosting platform
3. Set environment variables for production

### Recommended Hosting
- **Backend**: Railway, Render, or AWS EC2
- **Frontend**: Vercel (recommended for Next.js)
- **Database**: Railway, Supabase, or AWS RDS
- **Redis**: Redis Cloud, Upstash, or AWS ElastiCache

## Performance Optimization

### Backend
- Redis caching for frequently accessed data
- Bull queue for background job processing
- Rate limiting to prevent abuse
- Database indexing on frequently queried fields

### Frontend
- Next.js automatic code splitting
- Image optimization
- React Query caching
- Lazy loading of components

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- SQL injection prevention (Prisma ORM)
- XSS protection (Helmet.js)
- Rate limiting
- CORS configuration
- Input validation

## Limitations & Future Enhancements

### Current Limitations
- Keyword data uses estimated metrics (integrate with real APIs for production)
- Backlink discovery limited to internal crawling
- SERP data is simulated (integrate with SerpAPI for real data)

### Planned Enhancements
- Integration with Google Search Console
- Real-time SERP tracking
- Competitor analysis dashboard
- Content gap analysis
- Link building opportunities
- Email reporting
- Team collaboration features
- API rate limiting per user
- Advanced filtering and exports
- Mobile app

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue in the GitHub repository
- Email: support@seoanalyzerpro.com

## Acknowledgments

Built as a comprehensive Ahrefs clone demonstrating:
- Full-stack development with modern technologies
- Complex data relationships and analysis
- Real-time job processing
- Scalable architecture
- Production-ready code structure

---

**Note**: This is a demonstration project. For production use, integrate with real SEO data APIs (Moz, SEMrush, SerpAPI) for accurate metrics.
