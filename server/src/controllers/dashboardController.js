const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all project IDs the user is a member of
    const memberships = await prisma.projectMember.findMany({
      where: { userId },
      select: { projectId: true },
    });
    const projectIds = memberships.map((m) => m.projectId);

    // Parallel queries
    const [
      totalProjects,
      totalTasks,
      tasksByStatus,
      myTasks,
      overdueTasks,
      recentTasks,
    ] = await Promise.all([
      // Total projects
      prisma.project.count({
        where: { id: { in: projectIds }, status: 'ACTIVE' },
      }),

      // Total tasks across all projects
      prisma.task.count({
        where: { projectId: { in: projectIds } },
      }),

      // Tasks grouped by status
      prisma.task.groupBy({
        by: ['status'],
        where: { projectId: { in: projectIds } },
        _count: { status: true },
      }),

      // My assigned tasks
      prisma.task.count({
        where: { assigneeId: userId, projectId: { in: projectIds } },
      }),

      // Overdue tasks (due date in the past, not done)
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          dueDate: { lt: new Date() },
          status: { not: 'DONE' },
        },
      }),

      // Recent tasks (last 5)
      prisma.task.findMany({
        where: { projectId: { in: projectIds } },
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    const statusMap = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    tasksByStatus.forEach((item) => {
      statusMap[item.status] = item._count.status;
    });

    res.json({
      stats: {
        totalProjects,
        totalTasks,
        myTasks,
        overdueTasks,
        tasksByStatus: statusMap,
      },
      recentTasks,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const memberships = await prisma.projectMember.findMany({
      where: { userId: req.user.id },
      select: { projectId: true },
    });
    const projectIds = memberships.map((m) => m.projectId);

    const tasks = await prisma.task.findMany({
      where: {
        assigneeId: req.user.id,
        projectId: { in: projectIds },
        status: { not: 'DONE' },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
    });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch my tasks' });
  }
};

const getOverdueTasks = async (req, res) => {
  try {
    const memberships = await prisma.projectMember.findMany({
      where: { userId: req.user.id },
      select: { projectId: true },
    });
    const projectIds = memberships.map((m) => m.projectId);

    const tasks = await prisma.task.findMany({
      where: {
        projectId: { in: projectIds },
        dueDate: { lt: new Date() },
        status: { not: 'DONE' },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { dueDate: 'asc' },
    });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch overdue tasks' });
  }
};

module.exports = { getDashboardStats, getMyTasks, getOverdueTasks };
