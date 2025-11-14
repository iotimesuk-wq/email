import express from 'express';
import prisma from '../config/database.js';

const router = express.Router();

// Get rankings for a domain/keyword
router.get('/', async (req, res, next) => {
  try {
    const { domain, keyword, days = 30 } = req.query;

    if (!domain || !keyword) {
      return res.status(400).json({ error: 'Domain and keyword are required' });
    }

    const domainData = await prisma.domain.findUnique({
      where: { domain: domain.toLowerCase() }
    });

    const keywordData = await prisma.keyword.findFirst({
      where: { keyword: keyword.toLowerCase() }
    });

    if (!domainData || !keywordData) {
      return res.status(404).json({ error: 'Domain or keyword not found' });
    }

    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - parseInt(days));

    const rankings = await prisma.ranking.findMany({
      where: {
        domainId: domainData.id,
        keywordId: keywordData.id,
        date: { gte: dateThreshold }
      },
      orderBy: { date: 'asc' }
    });

    res.json({
      domain: domainData.domain,
      keyword: keywordData.keyword,
      rankings
    });
  } catch (error) {
    next(error);
  }
});

// Get ranking history for project
router.get('/project/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { days = 30 } = req.query;

    // Verify project ownership
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: req.user.id
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const domain = await prisma.domain.findUnique({
      where: { domain: project.domain }
    });

    if (!domain) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - parseInt(days));

    const rankings = await prisma.ranking.findMany({
      where: {
        domainId: domain.id,
        date: { gte: dateThreshold },
        keyword: {
          projectId
        }
      },
      include: {
        keyword: true
      },
      orderBy: { date: 'desc' }
    });

    res.json(rankings);
  } catch (error) {
    next(error);
  }
});

export default router;
