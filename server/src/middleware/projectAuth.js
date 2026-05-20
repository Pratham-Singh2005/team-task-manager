const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Middleware: verify user is a member of the project
const requireProjectMember = async (req, res, next) => {
  try {
    const { projectId, id } = req.params;
    const pid = projectId || id;

    const membership = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: pid,
          userId: req.user.id,
        },
      },
    });

    if (!membership) {
      return res.status(403).json({ error: 'Access denied: not a project member' });
    }

    req.projectMembership = membership;
    next();
  } catch (err) {
    next(err);
  }
};

// Middleware: verify user is a project admin
const requireProjectAdmin = async (req, res, next) => {
  try {
    const { projectId, id } = req.params;
    const pid = projectId || id;

    const membership = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: pid,
          userId: req.user.id,
        },
      },
    });

    if (!membership || membership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied: project admin role required' });
    }

    req.projectMembership = membership;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { requireProjectMember, requireProjectAdmin };
