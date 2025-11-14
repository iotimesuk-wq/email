import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import prisma from '../config/database.js';

const MAX_PAGES = parseInt(process.env.MAX_PAGES_PER_CRAWL) || 1000;
const CRAWL_DELAY = parseInt(process.env.CRAWL_DELAY) || 1000;

export async function crawlDomain(domainName) {
  try {
    console.log(`Starting crawl for: ${domainName}`);

    // Update domain status
    let domain = await prisma.domain.findUnique({
      where: { domain: domainName }
    });

    if (!domain) {
      domain = await prisma.domain.create({
        data: { domain: domainName, crawlStatus: 'crawling' }
      });
    } else {
      await prisma.domain.update({
        where: { id: domain.id },
        data: { crawlStatus: 'crawling' }
      });
    }

    const baseUrl = `https://${domainName}`;
    const visitedUrls = new Set();
    const urlsToCrawl = [baseUrl];
    let pagesCrawled = 0;

    const allBacklinks = [];
    const allPages = [];

    while (urlsToCrawl.length > 0 && pagesCrawled < MAX_PAGES) {
      const currentUrl = urlsToCrawl.shift();

      if (visitedUrls.has(currentUrl)) continue;
      visitedUrls.add(currentUrl);

      try {
        const pageData = await crawlPage(currentUrl, domainName);

        if (pageData) {
          allPages.push(pageData.page);
          allBacklinks.push(...pageData.backlinks);

          // Add discovered links to queue
          pageData.links.forEach(link => {
            if (!visitedUrls.has(link) && urlsToCrawl.length < MAX_PAGES) {
              urlsToCrawl.push(link);
            }
          });
        }

        pagesCrawled++;

        // Delay between requests
        await new Promise(resolve => setTimeout(resolve, CRAWL_DELAY));
      } catch (error) {
        console.error(`Error crawling ${currentUrl}:`, error.message);
      }
    }

    // Save pages to database
    for (const pageData of allPages) {
      await prisma.page.upsert({
        where: { url: pageData.url },
        update: pageData,
        create: { ...pageData, domainId: domain.id }
      });
    }

    // Calculate domain metrics
    const backlinksCount = await prisma.backlink.count({
      where: { targetDomainId: domain.id }
    });

    const referringDomains = await prisma.backlink.groupBy({
      by: ['sourceDomainId'],
      where: { targetDomainId: domain.id }
    });

    // Update domain with metrics
    await prisma.domain.update({
      where: { id: domain.id },
      data: {
        crawlStatus: 'completed',
        lastCrawled: new Date(),
        backlinksCount,
        referringDomains: referringDomains.length,
        organicKeywords: 0, // Will be updated by rank tracker
        organicTraffic: 0 // Will be updated by rank tracker
      }
    });

    console.log(`✅ Crawl completed for ${domainName}: ${pagesCrawled} pages`);
    return { pagesCrawled, backlinksCount };
  } catch (error) {
    console.error(`❌ Crawl failed for ${domainName}:`, error);

    await prisma.domain.updateMany({
      where: { domain: domainName },
      data: { crawlStatus: 'failed' }
    });

    throw error;
  }
}

async function crawlPage(url, baseDomain) {
  try {
    const startTime = Date.now();

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SEOBot/1.0)'
      },
      maxRedirects: 5
    });

    const loadTime = Date.now() - startTime;
    const $ = cheerio.load(response.data);

    // Extract page data
    const title = $('title').text().trim();
    const metaDescription = $('meta[name="description"]').attr('content') || '';
    const h1 = $('h1').first().text().trim();
    const canonical = $('link[rel="canonical"]').attr('href') || '';

    // Count words
    const bodyText = $('body').text();
    const wordCount = bodyText.split(/\s+/).filter(word => word.length > 0).length;

    // Extract all links
    const links = [];
    const backlinks = [];

    $('a[href]').each((i, elem) => {
      const href = $(elem).attr('href');
      const anchorText = $(elem).text().trim();
      const rel = $(elem).attr('rel') || '';

      if (!href) return;

      try {
        const absoluteUrl = new URL(href, url).href;
        const linkDomain = new URL(absoluteUrl).hostname.replace(/^www\./, '');
        const isInternal = linkDomain === baseDomain;

        if (isInternal) {
          links.push(absoluteUrl);
        }

        // Record as potential backlink data
        backlinks.push({
          sourceUrl: url,
          targetUrl: absoluteUrl,
          anchorText,
          linkType: rel.includes('nofollow') ? 'nofollow' : 'dofollow',
          isInternal
        });
      } catch (e) {
        // Invalid URL, skip
      }
    });

    const parsedUrl = new URL(url);

    return {
      page: {
        url,
        path: parsedUrl.pathname,
        title,
        metaDescription,
        h1,
        canonical,
        wordCount,
        statusCode: response.status,
        loadTime,
        contentType: response.headers['content-type'],
        lastCrawled: new Date()
      },
      links: Array.from(new Set(links)),
      backlinks
    };
  } catch (error) {
    console.error(`Error crawling page ${url}:`, error.message);
    return null;
  }
}

export async function discoverBacklinks(domainName) {
  // In a real implementation, this would use external APIs or sources
  // to discover backlinks from other domains
  // For now, it's a placeholder for the architecture

  console.log(`Discovering backlinks for: ${domainName}`);

  // This would typically:
  // 1. Query external backlink APIs (Moz, Majestic, etc.)
  // 2. Cross-reference with our own crawl data
  // 3. Store discovered backlinks in the database

  return [];
}
