import express from 'express';
import prisma from '../config/database.js';
import { runSiteAudit } from '../services/siteAuditor.js';

const router = express.Router();

// Create new site audit
router.post('/', async (req, res, next) => {
  try {
    const { projectId } = req.body;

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

    // Create audit
    const audit = await prisma.siteAudit.create({
      data: {
        projectId,
        status: 'pending'
      }
    });

    // Start audit in background
    runSiteAudit(audit.id, project.domain).catch(console.error);

    res.status(201).json(audit);
  } catch (error) {
    next(error);
  }
});

// Get audit details
router.get('/:id', async (req, res, next) => {
  try {
    const audit = await prisma.siteAudit.findUnique({
      where: { id: req.params.id },
      include: {
        project: true,
        issues: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!audit) {
      return res.status(404).json({ error: 'Audit not found' });
    }

    // Verify ownership
    if (audit.project.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Group issues by severity
    const issuesBySeverity = await prisma.auditIssue.groupBy({
      by: ['severity'],
      where: { auditId: audit.id },
      _count: { id: true }
    });

    const issuesByCategory = await prisma.auditIssue.groupBy({
      by: ['category'],
      where: { auditId: audit.id },
      _count: { id: true }
    });

    res.json({
      ...audit,
      stats: {
        bySeverity: issuesBySeverity,
        byCategory: issuesByCategory
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get audits for project
router.get('/project/:projectId', async (req, res, next) => {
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

    const audits = await prisma.siteAudit.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { issues: true }
        }
      }
    });

    res.json(audits);
  } catch (error) {
    next(error);
  }
});

export default router;
