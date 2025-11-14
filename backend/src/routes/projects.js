import express from 'express';
import prisma from '../config/database.js';

const router = express.Router();

// Get all projects for user
router.get('/', async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user.id },
      include: {
        _count: {
          select: { keywords: true, audits: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// Get single project
router.get('/:id', async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: {
        keywords: {
          take: 10,
          orderBy: { searchVolume: 'desc' }
        },
        audits: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// Create project
router.post('/', async (req, res, next) => {
  try {
    const { name, domain } = req.body;

    if (!name || !domain) {
      return res.status(400).json({ error: 'Name and domain are required' });
    }

    const project = await prisma.project.create({
      data: {
        name,
        domain: domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, ''),
        userId: req.user.id
      }
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// Update project
router.put('/:id', async (req, res, next) => {
  try {
    const { name, domain } = req.body;

    const project = await prisma.project.updateMany({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      data: {
        ...(name && { name }),
        ...(domain && { domain: domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '') })
      }
    });

    if (project.count === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const updatedProject = await prisma.project.findUnique({
      where: { id: req.params.id }
    });

    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
});

// Delete project
router.delete('/:id', async (req, res, next) => {
  try {
    const project = await prisma.project.deleteMany({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (project.count === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
