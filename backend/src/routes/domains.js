import express from 'express';
import prisma from '../config/database.js';
import { addToQueue } from '../services/crawlerQueue.js';

const router = express.Router();

// Search/analyze domain
router.get('/analyze/:domain', async (req, res, next) => {
  try {
    const domainName = req.params.domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');

    // Find or create domain
    let domain = await prisma.domain.findUnique({
      where: { domain: domainName },
      include: {
        pages: {
          take: 10,
          orderBy: { organicTraffic: 'desc' }
        },
        backlinks: {
          take: 100,
          orderBy: { lastSeen: 'desc' }
        },
        _count: {
          select: {
            pages: true,
            backlinks: true,
            outgoingLinks: true
          }
        }
      }
    });

    if (!domain) {
      // Create new domain and queue for crawling
      domain = await prisma.domain.create({
        data: {
          domain: domainName,
          crawlStatus: 'pending'
        }
      });

      // Add to crawl queue
      await addToQueue(domainName);
    } else if (!domain.lastCrawled ||
               (new Date() - new Date(domain.lastCrawled)) > 7 * 24 * 60 * 60 * 1000) {
      // Re-crawl if data is older than 7 days
      await addToQueue(domainName);
    }

    res.json(domain);
  } catch (error) {
    next(error);
  }
});

// Get domain overview
router.get('/:domain/overview', async (req, res, next) => {
  try {
    const domainName = req.params.domain.toLowerCase();

    const domain = await prisma.domain.findUnique({
      where: { domain: domainName },
      include: {
        _count: {
          select: {
            pages: true,
            backlinks: true,
            outgoingLinks: true
          }
        }
      }
    });

    if (!domain) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    // Get top pages
    const topPages = await prisma.page.findMany({
      where: { domainId: domain.id },
      orderBy: { organicTraffic: 'desc' },
      take: 10
    });

    // Get top keywords
    const topKeywords = await prisma.ranking.findMany({
      where: { domainId: domain.id },
      include: { keyword: true },
      orderBy: { position: 'asc' },
      take: 10
    });

    res.json({
      domain,
      topPages,
      topKeywords,
      metrics: {
        totalPages: domain._count.pages,
        totalBacklinks: domain._count.backlinks,
        totalOutgoingLinks: domain._count.outgoingLinks
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get domain backlinks
router.get('/:domain/backlinks', async (req, res, next) => {
  try {
    const domainName = req.params.domain.toLowerCase();
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const skip = (page - 1) * limit;

    const domain = await prisma.domain.findUnique({
      where: { domain: domainName }
    });

    if (!domain) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const [backlinks, total] = await Promise.all([
      prisma.backlink.findMany({
        where: { targetDomainId: domain.id },
        include: {
          sourceDomain: true
        },
        orderBy: { lastSeen: 'desc' },
        skip,
        take: limit
      }),
      prisma.backlink.count({
        where: { targetDomainId: domain.id }
      })
    ]);

    res.json({
      backlinks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get domain pages
router.get('/:domain/pages', async (req, res, next) => {
  try {
    const domainName = req.params.domain.toLowerCase();
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const skip = (page - 1) * limit;

    const domain = await prisma.domain.findUnique({
      where: { domain: domainName }
    });

    if (!domain) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const [pages, total] = await Promise.all([
      prisma.page.findMany({
        where: { domainId: domain.id },
        orderBy: { organicTraffic: 'desc' },
        skip,
        take: limit
      }),
      prisma.page.count({
        where: { domainId: domain.id }
      })
    ]);

    res.json({
      pages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
