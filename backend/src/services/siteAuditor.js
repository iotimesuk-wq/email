import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import prisma from '../config/database.js';

export async function runSiteAudit(auditId, domain) {
  try {
    console.log(`Starting site audit for: ${domain}`);

    await prisma.siteAudit.update({
      where: { id: auditId },
      data: {
        status: 'running',
        startedAt: new Date()
      }
    });

    const domainData = await prisma.domain.findUnique({
      where: { domain },
      include: {
        pages: true
      }
    });

    if (!domainData || domainData.pages.length === 0) {
      throw new Error('Domain not found or has no pages crawled');
    }

    const issues = [];
    let pagesCrawled = 0;

    // Analyze each page
    for (const page of domainData.pages) {
      const pageIssues = await analyzePage(page, domainData);
      issues.push(...pageIssues);
      pagesCrawled++;
    }

    // Site-wide checks
    const siteWideIssues = await analyzeSiteWide(domainData);
    issues.push(...siteWideIssues);

    // Save issues to database
    for (const issue of issues) {
      await prisma.auditIssue.create({
        data: {
          auditId,
          pageId: issue.pageId,
          type: issue.type,
          severity: issue.severity,
          category: issue.category,
          title: issue.title,
          description: issue.description,
          recommendation: issue.recommendation
        }
      });
    }

    // Calculate health score
    const criticalCount = issues.filter(i => i.severity === 'critical').length;
    const warningCount = issues.filter(i => i.severity === 'warning').length;

    const score = Math.max(0, 100 - (criticalCount * 10) - (warningCount * 2));

    // Update audit
    await prisma.siteAudit.update({
      where: { id: auditId },
      data: {
        status: 'completed',
        completedAt: new Date(),
        pagesCrawled,
        issuesFound: issues.length,
        score
      }
    });

    console.log(`✅ Audit completed for ${domain}: ${issues.length} issues found`);
    return { pagesCrawled, issuesFound: issues.length, score };
  } catch (error) {
    console.error(`❌ Audit failed for ${domain}:`, error);

    await prisma.siteAudit.update({
      where: { id: auditId },
      data: {
        status: 'failed',
        completedAt: new Date()
      }
    });

    throw error;
  }
}

async function analyzePage(page, domain) {
  const issues = [];

  // Missing title
  if (!page.title || page.title.length === 0) {
    issues.push({
      pageId: page.id,
      type: 'missing-title',
      severity: 'critical',
      category: 'content',
      title: 'Missing Page Title',
      description: `The page ${page.url} is missing a title tag.`,
      recommendation: 'Add a descriptive title tag to this page (50-60 characters).'
    });
  }

  // Title too short or too long
  if (page.title && (page.title.length < 30 || page.title.length > 65)) {
    issues.push({
      pageId: page.id,
      type: 'title-length',
      severity: 'warning',
      category: 'content',
      title: 'Title Length Issue',
      description: `The title is ${page.title.length} characters. Optimal length is 50-60 characters.`,
      recommendation: 'Adjust the title length to 50-60 characters for better display in search results.'
    });
  }

  // Missing meta description
  if (!page.metaDescription || page.metaDescription.length === 0) {
    issues.push({
      pageId: page.id,
      type: 'missing-meta-description',
      severity: 'warning',
      category: 'content',
      title: 'Missing Meta Description',
      description: `The page ${page.url} is missing a meta description.`,
      recommendation: 'Add a compelling meta description (150-160 characters).'
    });
  }

  // Meta description length
  if (page.metaDescription && (page.metaDescription.length < 120 || page.metaDescription.length > 160)) {
    issues.push({
      pageId: page.id,
      type: 'meta-description-length',
      severity: 'info',
      category: 'content',
      title: 'Meta Description Length',
      description: `Meta description is ${page.metaDescription.length} characters. Optimal is 150-160.`,
      recommendation: 'Adjust meta description to 150-160 characters.'
    });
  }

  // Missing H1
  if (!page.h1 || page.h1.length === 0) {
    issues.push({
      pageId: page.id,
      type: 'missing-h1',
      severity: 'critical',
      category: 'content',
      title: 'Missing H1 Tag',
      description: `The page ${page.url} is missing an H1 heading.`,
      recommendation: 'Add a single, descriptive H1 heading to this page.'
    });
  }

  // Low word count
  if (page.wordCount && page.wordCount < 300) {
    issues.push({
      pageId: page.id,
      type: 'low-word-count',
      severity: 'warning',
      category: 'content',
      title: 'Thin Content',
      description: `This page has only ${page.wordCount} words.`,
      recommendation: 'Expand content to at least 300 words for better SEO value.'
    });
  }

  // Slow page load
  if (page.loadTime && page.loadTime > 3000) {
    issues.push({
      pageId: page.id,
      type: 'slow-page',
      severity: 'warning',
      category: 'performance',
      title: 'Slow Page Load Time',
      description: `Page load time is ${(page.loadTime / 1000).toFixed(2)}s.`,
      recommendation: 'Optimize images, enable compression, and minimize CSS/JS to improve load time.'
    });
  }

  // Non-200 status code
  if (page.statusCode && page.statusCode !== 200) {
    issues.push({
      pageId: page.id,
      type: 'http-error',
      severity: 'critical',
      category: 'technical',
      title: `HTTP ${page.statusCode} Error`,
      description: `This page returns a ${page.statusCode} status code.`,
      recommendation: 'Fix the page to return a 200 status code or implement proper redirects.'
    });
  }

  return issues;
}

async function analyzeSiteWide(domain) {
  const issues = [];

  // Check for HTTPS
  if (domain.protocol !== 'https') {
    issues.push({
      pageId: null,
      type: 'no-https',
      severity: 'critical',
      category: 'security',
      title: 'Site Not Using HTTPS',
      description: 'The website is not using HTTPS encryption.',
      recommendation: 'Install an SSL certificate and redirect all HTTP traffic to HTTPS.'
    });
  }

  // Check for duplicate titles
  const titleGroups = {};
  domain.pages.forEach(page => {
    if (page.title) {
      if (!titleGroups[page.title]) {
        titleGroups[page.title] = [];
      }
      titleGroups[page.title].push(page);
    }
  });

  Object.entries(titleGroups).forEach(([title, pages]) => {
    if (pages.length > 1) {
      issues.push({
        pageId: null,
        type: 'duplicate-titles',
        severity: 'warning',
        category: 'content',
        title: 'Duplicate Page Titles',
        description: `${pages.length} pages share the same title: "${title}"`,
        recommendation: 'Ensure each page has a unique, descriptive title.'
      });
    }
  });

  // Check for broken internal links
  const allUrls = new Set(domain.pages.map(p => p.url));
  const brokenLinks = domain.pages.filter(page =>
    page.statusCode && page.statusCode >= 400
  );

  if (brokenLinks.length > 0) {
    issues.push({
      pageId: null,
      type: 'broken-links',
      severity: 'critical',
      category: 'technical',
      title: 'Broken Internal Links',
      description: `Found ${brokenLinks.length} broken internal links.`,
      recommendation: 'Fix or remove all broken links to improve user experience and crawlability.'
    });
  }

  return issues;
}
