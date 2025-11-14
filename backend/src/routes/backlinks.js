import express from 'express';
import prisma from '../config/database.js';

const router = express.Router();

// Get backlinks for a URL
router.get('/', async (req, res, next) => {
  try {
    const { url, page = 1, limit = 50, type } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = Math.min(parseInt(limit), 100);

    // Find the target domain/page
    const cleanUrl = url.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    const [domainPart] = cleanUrl.split('/');

    const domain = await prisma.domain.findUnique({
      where: { domain: domainPart }
    });

    if (!domain) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const whereClause = {
      targetDomainId: domain.id,
      isActive: true
    };

    if (type === 'dofollow') {
      whereClause.linkType = 'dofollow';
    } else if (type === 'nofollow') {
      whereClause.linkType = 'nofollow';
    }

    const [backlinks, total] = await Promise.all([
      prisma.backlink.findMany({
        where: whereClause,
        include: {
          sourceDomain: {
            select: {
              domain: true,
              domainRating: true
            }
          }
        },
        orderBy: { lastSeen: 'desc' },
        skip,
        take
      }),
      prisma.backlink.count({ where: whereClause })
    ]);

    res.json({
      backlinks,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get referring domains
router.get('/referring-domains', async (req, res, next) => {
  try {
    const { domain } = req.query;

    if (!domain) {
      return res.status(400).json({ error: 'Domain parameter is required' });
    }

    const domainData = await prisma.domain.findUnique({
      where: { domain: domain.toLowerCase() }
    });

    if (!domainData) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const referringDomains = await prisma.backlink.groupBy({
      by: ['sourceDomainId'],
      where: {
        targetDomainId: domainData.id,
        isActive: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    });

    // Get domain details
    const domainsWithDetails = await Promise.all(
      referringDomains.map(async (rd) => {
        const domain = await prisma.domain.findUnique({
          where: { id: rd.sourceDomainId },
          select: {
            domain: true,
            domainRating: true
          }
        });
        return {
          ...domain,
          backlinksCount: rd._count.id
        };
      })
    );

    res.json({
      total: referringDomains.length,
      referringDomains: domainsWithDetails
    });
  } catch (error) {
    next(error);
  }
});

// Get anchor text distribution
router.get('/anchors', async (req, res, next) => {
  try {
    const { domain } = req.query;

    if (!domain) {
      return res.status(400).json({ error: 'Domain parameter is required' });
    }

    const domainData = await prisma.domain.findUnique({
      where: { domain: domain.toLowerCase() }
    });

    if (!domainData) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const anchors = await prisma.backlink.groupBy({
      by: ['anchorText'],
      where: {
        targetDomainId: domainData.id,
        isActive: true,
        anchorText: { not: null }
      },
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 100
    });

    res.json({
      total: anchors.length,
      anchors: anchors.map(a => ({
        text: a.anchorText,
        count: a._count.id
      }))
    });
  } catch (error) {
    next(error);
  }
});

export default router;
