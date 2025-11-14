# Testing Guide - SEO Analyzer Pro

This guide will help you test all features of the SEO Analyzer Pro application.

## Prerequisites

Before testing, ensure:
1. PostgreSQL is running
2. Redis is running
3. Backend server is running on port 5000
4. Frontend server is running on port 3000

## Setup for Testing

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Setup Database

```bash
cd backend

# Create database
createdb seo_analyzer

# Run migrations
npx prisma migrate dev

# Seed database with sample data
node prisma/seed.js
```

### 3. Start Services

```bash
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start Backend
cd backend
npm run dev

# Terminal 3: Start Frontend
cd frontend
npm run dev
```

## Automated API Testing

Run the automated test suite:

```bash
# Make sure backend is running first
cd backend
npm run dev

# In another terminal
node tests/api.test.js
```

This will test all API endpoints and report results.

## Manual Testing Guide

### 1. Authentication Tests

#### Register New User
1. Navigate to http://localhost:3000/register
2. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: test123
3. Click "Sign up"
4. Expected: Redirects to dashboard, shows success message

#### Login
1. Navigate to http://localhost:3000/login
2. Fill in credentials from registration
3. Click "Sign in"
4. Expected: Redirects to dashboard

#### Login with Demo Account
- Email: demo@seoanalyzer.com
- Password: demo123

### 2. Dashboard Tests

1. Navigate to http://localhost:3000/dashboard
2. Verify displays:
   - Total projects count
   - Keywords tracked count
   - Site audits count
   - Quick action cards
3. Click on quick action cards
4. Expected: Navigates to respective pages

### 3. Project Management Tests

#### Create Project
1. Navigate to http://localhost:3000/projects
2. Click "New Project"
3. Fill in:
   - Name: My Test Website
   - Domain: testwebsite.com
4. Click "Create"
5. Expected: Project appears in list

#### View Project Details
1. Click on a project card
2. Expected: Shows project detail page with:
   - Metrics cards
   - Tabs (Overview, Keywords, Audits, Rankings)
   - Charts and visualizations

#### Add Keyword to Project
1. In project detail page
2. Go to "Keywords" tab
3. Click "Add Keyword"
4. Enter: "seo tools"
5. Click "Add"
6. Expected: Keyword appears in list with metrics

#### Run Site Audit
1. In project detail page
2. Click "Run Audit" button
3. Expected: Audit starts, shows in "Audits" tab
4. Check audit status and results

#### Delete Project
1. In projects list
2. Click trash icon on a project
3. Confirm deletion
4. Expected: Project removed from list

### 4. Site Explorer Tests

1. Navigate to http://localhost:3000/site-explorer
2. Enter domain: "example.com"
3. Click "Analyze"
4. Expected: Shows:
   - Domain Rating
   - Backlinks count
   - Referring domains
   - Organic keywords
5. Check tabs:
   - Overview: Top pages and keywords
   - Backlinks: List of backlinks with filters
   - Pages: All pages with metrics
   - Keywords: Ranking keywords

### 5. Keyword Explorer Tests

1. Navigate to http://localhost:3000/keyword-explorer
2. Enter keyword: "seo tools"
3. Click "Analyze"
4. Expected: Shows:
   - Search volume
   - Keyword difficulty
   - CPC
   - Competition level
5. Verify SERP results display (10 results)
6. Check related keywords suggestions
7. Click on related keyword
8. Expected: Analyzes that keyword

### 6. Site Audit Tests

1. From project page, run audit
2. Wait for completion (or use seeded data)
3. View audit results
4. Expected: Shows:
   - Overall health score
   - Pages crawled count
   - Issues found
   - Issues grouped by severity
   - Issues grouped by category
   - Detailed issue list with recommendations

### 7. Rankings Tests

1. In project detail
2. Go to "Rankings" tab
3. Expected: Shows:
   - Ranking trend chart
   - Historical ranking data table
   - Position changes over time

### 8. Settings Tests

1. Navigate to http://localhost:3000/settings
2. Test tabs:
   - Profile: Update name (currently read-only)
   - API: View API keys
   - Notifications: Toggle preferences
3. Save changes
4. Expected: Success message

### 9. Responsive Design Tests

Test on different screen sizes:
- Desktop (1920x1080)
- Laptop (1366x768)
- Tablet (768x1024)
- Mobile (375x667)

Check:
- Sidebar collapses on mobile
- Tables scroll horizontally on mobile
- Cards stack properly
- Forms remain usable

### 10. Error Handling Tests

#### Test Invalid Login
1. Try logging in with wrong credentials
2. Expected: Error message displayed

#### Test Expired Session
1. Clear auth token from localStorage
2. Try accessing protected page
3. Expected: Redirects to login

#### Test Invalid Domain
1. In Site Explorer, enter invalid domain
2. Expected: Appropriate error message

#### Test Network Error
1. Stop backend server
2. Try any API operation
3. Expected: User-friendly error message

### 11. Performance Tests

#### Check Page Load Times
- Dashboard: Should load < 2s
- Site Explorer: Initial load < 2s
- Keyword Explorer: Initial load < 2s

#### Check API Response Times
- Authentication: < 500ms
- Get projects: < 300ms
- Domain analysis: < 1s (first time), < 300ms (cached)
- Keyword analysis: < 800ms

#### Check Memory Usage
- Monitor browser memory
- Navigate through all pages
- Expected: No memory leaks

### 12. Data Validation Tests

#### Test Form Validation
1. Try submitting empty forms
2. Expected: Validation errors

#### Test Email Validation
1. Enter invalid email format
2. Expected: Email validation error

#### Test Password Requirements
1. Try password < 6 characters
2. Expected: Password length error

### 13. Integration Tests

#### Full User Flow
1. Register new account
2. Create project
3. Add keywords
4. Run audit
5. View results
6. Check dashboard updates
7. Analyze domain
8. Export data (if implemented)

Expected: Complete flow works without errors

## API Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Get Projects (use token from login)
```bash
curl http://localhost:5000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Analyze Domain
```bash
curl http://localhost:5000/api/domains/analyze/example.com \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Analyze Keyword
```bash
curl -X POST http://localhost:5000/api/keywords/analyze \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"seo tools"}'
```

## Database Testing

### Check Data with Prisma Studio
```bash
cd backend
npx prisma studio
```

Opens GUI at http://localhost:5555 to view/edit database

### Verify Data Integrity
```bash
cd backend

# Check users
npx prisma db execute --sql "SELECT COUNT(*) FROM \"User\""

# Check projects
npx prisma db execute --sql "SELECT COUNT(*) FROM \"Project\""

# Check keywords
npx prisma db execute --sql "SELECT COUNT(*) FROM \"Keyword\""
```

## Load Testing

### Simple Load Test with Apache Bench
```bash
# Install apache2-utils first
# sudo apt-get install apache2-utils

# Test login endpoint
ab -n 100 -c 10 -p login.json -T application/json \
  http://localhost:5000/api/auth/login
```

## Browser Testing

Test on multiple browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Accessibility Testing

1. Test keyboard navigation
2. Test screen reader compatibility
3. Check color contrast
4. Verify ARIA labels

## Security Testing

### Test XSS Prevention
1. Try entering `<script>alert('XSS')</script>` in forms
2. Expected: Properly escaped/rejected

### Test SQL Injection
1. Try entering `'; DROP TABLE users--` in forms
2. Expected: Properly escaped by Prisma

### Test CSRF Protection
1. Try API requests without proper headers
2. Expected: Rejected

## Common Issues and Solutions

### Issue: "Cannot connect to database"
- Solution: Ensure PostgreSQL is running
- Check DATABASE_URL in .env

### Issue: "Redis connection failed"
- Solution: Ensure Redis is running
- Check REDIS_HOST and REDIS_PORT in .env

### Issue: "Token expired"
- Solution: Login again to get new token
- Check JWT_EXPIRE setting

### Issue: "Port already in use"
- Solution: Kill process on port or change port
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

## Test Checklist

Use this checklist to ensure all features are tested:

- [ ] User registration
- [ ] User login
- [ ] Dashboard displays correctly
- [ ] Create project
- [ ] View project details
- [ ] Add keywords to project
- [ ] Run site audit
- [ ] View audit results
- [ ] Analyze domain in Site Explorer
- [ ] View backlinks
- [ ] Analyze keyword
- [ ] View SERP results
- [ ] Check ranking history
- [ ] Update project settings
- [ ] Delete project
- [ ] Logout
- [ ] Responsive design on mobile
- [ ] Error handling works
- [ ] All API endpoints respond correctly
- [ ] Database operations complete successfully
- [ ] Real-time updates work (if implemented)

## Reporting Issues

When reporting issues, include:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Browser/environment info
5. Console errors (if any)
6. Screenshots (if applicable)

## Performance Benchmarks

Expected performance metrics:
- API response time: < 500ms (average)
- Page load time: < 2s
- Time to Interactive: < 3s
- First Contentful Paint: < 1s

## Conclusion

After completing all tests:
1. Document any bugs found
2. Verify all critical features work
3. Check performance metrics
4. Ensure security measures are effective
5. Confirm data integrity

Your SEO Analyzer Pro application should now be fully tested and ready for production deployment!
