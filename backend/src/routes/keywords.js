import express from 'express';
import prisma from '../config/database.js';
import { analyzeKeyword } from '../services/keywordAnalyzer.js';

const router = express.Router();

// Search keywords
router.get('/search', async (req, res, next) => {
  try {
    const { q, limit = 50 } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const keywords = await prisma.keyword.findMany({
      where: {
        keyword: {
          contains: q,
          mode: 'insensitive'
        }
      },
      orderBy: { searchVolume: 'desc' },
      take: Math.min(parseInt(limit), 100)
    });

    res.json(keywords);
  } catch (error) {
    next(error);
  }
});

// Analyze keyword
router.post('/analyze', async (req, res, next) => {
  try {
    const { keyword } = req.body;

    if (!keyword) {
      return res.status(400).json({ error: 'Keyword is required' });
    }

    // Check if keyword exists in database
    let keywordData = await prisma.keyword.findFirst({
      where: { keyword: keyword.toLowerCase() }
    });

    if (!keywordData || !keywordData.serpUpdated ||
        (new Date() - new Date(keywordData.serpUpdated)) > 7 * 24 * 60 * 60 * 1000) {
      // Analyze keyword if not in DB or data is old
      keywordData = await analyzeKeyword(keyword);
    }

    // Get SERP results
    const serpResults = await prisma.serpResult.findMany({
      where: { keywordId: keywordData.id },
      orderBy: { position: 'asc' },
      take: 100
    });

    res.json({
      keyword: keywordData,
      serpResults
    });
  } catch (error) {
    next(error);
  }
});

// Add keyword to project
router.post('/projects/:projectId/keywords', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { keyword } = req.body;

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

    // Find or create keyword
    let keywordData = await prisma.keyword.findFirst({
      where: { keyword: keyword.toLowerCase() }
    });

    if (!keywordData) {
      keywordData = await analyzeKeyword(keyword);
    }

    // Link keyword to project
    await prisma.keyword.update({
      where: { id: keywordData.id },
      data: { projectId }
    });

    res.json(keywordData);
  } catch (error) {
    next(error);
  }
});

// Get keywords for project
router.get('/projects/:projectId/keywords', async (req, res, next) => {
  try {
    const { projectId } = req.params;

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

    const keywords = await prisma.keyword.findMany({
      where: { projectId },
      include: {
        rankings: {
          where: { domain: { domain: project.domain } },
          orderBy: { date: 'desc' },
          take: 1
        }
      },
      orderBy: { searchVolume: 'desc' }
    });

    res.json(keywords);
  } catch (error) {
    next(error);
  }
});

// Get keyword ideas
router.get('/ideas', async (req, res, next) => {
  try {
    const { seed, limit = 50 } = req.query;

    if (!seed) {
      return res.status(400).json({ error: 'Seed keyword is required' });
    }

    // Get related keywords
    const keywords = await prisma.keyword.findMany({
      where: {
        keyword: {
          contains: seed.toLowerCase()
        }
      },
      orderBy: { searchVolume: 'desc' },
      take: Math.min(parseInt(limit), 100)
    });

    res.json(keywords);
  } catch (error) {
    next(error);
  }
});

export default router;
