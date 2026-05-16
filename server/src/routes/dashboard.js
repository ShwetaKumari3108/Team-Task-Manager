const express = require("express");
const prisma = require("../lib/prisma");
const { requireAuth } = require("../middleware/auth");
const { getProjectMembership } = require("../middleware/projectAccess");

const router = express.Router();

router.use(requireAuth);

router.get("/stats", async (req, res, next) => {
  try {
    const { projectId } = req.query;

    if (projectId) {
      const membership = await getProjectMembership(String(projectId), req.user.id);
      if (!membership) {
        return res.status(403).json({ message: "You are not a member of this project" });
      }
    }

    const projectFilter = projectId
      ? { projectId: String(projectId) }
      : { project: { members: { some: { userId: req.user.id } } } };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalTasks, done, inProgress, todo, overdue, grouped] = await Promise.all([
      prisma.task.count({ where: projectFilter }),
      prisma.task.count({ where: { ...projectFilter, status: "DONE" } }),
      prisma.task.count({ where: { ...projectFilter, status: "IN_PROGRESS" } }),
      prisma.task.count({ where: { ...projectFilter, status: "TODO" } }),
      prisma.task.count({ where: { ...projectFilter, dueDate: { lt: today }, status: { not: "DONE" } } }),
      prisma.task.groupBy({
        by: ["assignedTo"],
        where: projectFilter,
        _count: { _all: true }
      })
    ]);

    const userIds = grouped.map((item) => item.assignedTo).filter(Boolean);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true }
    });
    const userMap = new Map(users.map((user) => [user.id, user]));

    const tasksPerUser = grouped.map((item) => {
      const user = item.assignedTo ? userMap.get(item.assignedTo) : null;
      return {
        userId: item.assignedTo,
        name: user?.name || "Unassigned",
        email: user?.email || null,
        count: item._count._all
      };
    });

    res.json({
      totalTasks,
      done,
      inProgress,
      todo,
      overdue,
      tasksPerUser
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
