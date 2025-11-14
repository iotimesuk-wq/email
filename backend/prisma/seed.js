import prisma from '../src/config/database.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Starting database seed...');

  try {
    // Clean existing data (optional - comment out if you want to keep existing data)
    console.log('Cleaning existing data...');
    await prisma.serpResult.deleteMany();
    await prisma.ranking.deleteMany();
    await prisma.auditIssue.deleteMany();
    await prisma.siteAudit.deleteMany();
    await prisma.backlink.deleteMany();
    await prisma.page.deleteMany();
    await prisma.keyword.deleteMany();
    await prisma.project.deleteMany();
    await prisma.domain.deleteMany();
    await prisma.apiKey.deleteMany();
    await prisma.user.deleteMany();

    // Create demo user
    console.log('Creating demo user...');
    const hashedPassword = await bcrypt.hash('demo123', 10);
    const user = await prisma.user.create({
      data: {
        email: 'demo@seoanalyzer.com',
        password: hashedPassword,
        name: 'Demo User',
      },
    });
    console.log(`✅ Created user: ${user.email}`);

    // Create domains
    console.log('Creating domains...');
    const domain1 = await prisma.domain.create({
      data: {
        domain: 'example.com',
        protocol: 'https',
        domainRating: 75,
        organicTraffic: 50000,
        organicKeywords: 1250,
        backlinksCount: 8500,
        referringDomains: 350,
        crawlStatus: 'completed',
        lastCrawled: new Date(),
      },
    });

    const domain2 = await prisma.domain.create({
      data: {
        domain: 'competitor.com',
        protocol: 'https',
        domainRating: 82,
        organicTraffic: 85000,
        organicKeywords: 2100,
        backlinksCount: 15000,
        referringDomains: 580,
        crawlStatus: 'completed',
        lastCrawled: new Date(),
      },
    });
    console.log(`✅ Created domains: ${domain1.domain}, ${domain2.domain}`);

    // Create pages
    console.log('Creating pages...');
    const pages = [];
    for (let i = 1; i <= 5; i++) {
      const page = await prisma.page.create({
        data: {
          domainId: domain1.id,
          url: `https://example.com/page-${i}`,
          path: `/page-${i}`,
          title: `Example Page ${i} - SEO Optimized Title`,
          metaDescription: `This is the meta description for page ${i}. It contains relevant keywords and is optimized for search engines.`,
          h1: `Main Heading for Page ${i}`,
          wordCount: 500 + i * 100,
          organicTraffic: 1000 + i * 500,
          organicKeywords: 20 + i * 5,
          backlinksCount: 50 + i * 10,
          pageRating: 60 + i * 2,
          statusCode: 200,
          loadTime: 1200 + i * 100,
          contentType: 'text/html',
          lastCrawled: new Date(),
        },
      });
      pages.push(page);
    }
    console.log(`✅ Created ${pages.length} pages`);

    // Create keywords
    console.log('Creating keywords...');
    const keywordData = [
      { keyword: 'seo tools', volume: 12000, difficulty: 65, cpc: 8.5 },
      { keyword: 'keyword research', volume: 8500, difficulty: 58, cpc: 6.2 },
      { keyword: 'backlink checker', volume: 5200, difficulty: 52, cpc: 5.8 },
      { keyword: 'site audit tool', volume: 3800, difficulty: 48, cpc: 7.1 },
      { keyword: 'rank tracker', volume: 4200, difficulty: 55, cpc: 6.9 },
      { keyword: 'seo analysis', volume: 9500, difficulty: 62, cpc: 7.8 },
      { keyword: 'competitor analysis', volume: 6200, difficulty: 59, cpc: 8.2 },
      { keyword: 'content optimization', volume: 4800, difficulty: 51, cpc: 6.5 },
    ];

    const keywords = [];
    for (const kw of keywordData) {
      const keyword = await prisma.keyword.create({
        data: {
          keyword: kw.keyword,
          searchVolume: kw.volume,
          difficulty: kw.difficulty,
          cpc: kw.cpc,
          competition: 0.5 + Math.random() * 0.4,
          serpUpdated: new Date(),
        },
      });
      keywords.push(keyword);

      // Create SERP results for each keyword
      for (let pos = 1; pos <= 10; pos++) {
        await prisma.serpResult.create({
          data: {
            keywordId: keyword.id,
            position: pos,
            url: `https://serp-result-${pos}.com/${kw.keyword.replace(/\s+/g, '-')}`,
            title: `${kw.keyword} - Result ${pos}`,
            description: `Comprehensive guide to ${kw.keyword}. Learn everything you need to know about ${kw.keyword}.`,
            domain: `serp-result-${pos}.com`,
          },
        });
      }
    }
    console.log(`✅ Created ${keywords.length} keywords with SERP data`);

    // Create project
    console.log('Creating project...');
    const project = await prisma.project.create({
      data: {
        name: 'My SEO Project',
        domain: 'example.com',
        userId: user.id,
      },
    });
    console.log(`✅ Created project: ${project.name}`);

    // Link keywords to project and create rankings
    console.log('Creating rankings...');
    for (const keyword of keywords.slice(0, 5)) {
      await prisma.keyword.update({
        where: { id: keyword.id },
        data: { projectId: project.id },
      });

      // Create ranking history for the last 30 days
      for (let day = 30; day >= 0; day--) {
        const date = new Date();
        date.setDate(date.getDate() - day);
        const position = Math.floor(5 + Math.random() * 10);

        await prisma.ranking.create({
          data: {
            keywordId: keyword.id,
            domainId: domain1.id,
            pageId: pages[0].id,
            position,
            url: pages[0].url,
            date,
            estimatedTraffic: Math.floor(keyword.searchVolume * (0.3 / position)),
          },
        });
      }
    }
    console.log('✅ Created ranking history');

    // Create backlinks
    console.log('Creating backlinks...');
    for (let i = 0; i < 50; i++) {
      await prisma.backlink.create({
        data: {
          sourceDomainId: domain2.id,
          sourceUrl: `https://competitor.com/article-${i}`,
          targetDomainId: domain1.id,
          targetUrl: pages[i % pages.length].url,
          targetPageId: pages[i % pages.length].id,
          anchorText: `Link to ${pages[i % pages.length].title}`,
          linkType: i % 3 === 0 ? 'nofollow' : 'dofollow',
          isInternal: false,
          isActive: true,
          firstSeen: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          lastSeen: new Date(),
        },
      });
    }
    console.log('✅ Created 50 backlinks');

    // Create site audit
    console.log('Creating site audit...');
    const audit = await prisma.siteAudit.create({
      data: {
        projectId: project.id,
        score: 78,
        pagesCrawled: 25,
        issuesFound: 12,
        status: 'completed',
        startedAt: new Date(Date.now() - 60 * 60 * 1000),
        completedAt: new Date(),
      },
    });

    // Create audit issues
    const issueData = [
      {
        type: 'missing-meta-description',
        severity: 'warning',
        category: 'content',
        title: 'Missing Meta Descriptions',
        description: '3 pages are missing meta descriptions',
        recommendation: 'Add descriptive meta descriptions to all pages',
      },
      {
        type: 'slow-page',
        severity: 'warning',
        category: 'performance',
        title: 'Slow Page Load Times',
        description: '5 pages have load times over 3 seconds',
        recommendation: 'Optimize images and enable compression',
      },
      {
        type: 'low-word-count',
        severity: 'info',
        category: 'content',
        title: 'Thin Content',
        description: '2 pages have less than 300 words',
        recommendation: 'Expand content to provide more value',
      },
      {
        type: 'broken-links',
        severity: 'critical',
        category: 'technical',
        title: 'Broken Internal Links',
        description: '2 broken internal links found',
        recommendation: 'Fix or remove broken links',
      },
    ];

    for (const issue of issueData) {
      await prisma.auditIssue.create({
        data: {
          auditId: audit.id,
          pageId: pages[0].id,
          ...issue,
        },
      });
    }
    console.log(`✅ Created site audit with ${issueData.length} issues`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📝 Demo credentials:');
    console.log('   Email: demo@seoanalyzer.com');
    console.log('   Password: demo123\n');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
