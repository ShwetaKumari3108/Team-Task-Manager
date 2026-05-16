const express = require("express");
const { z } = require("zod");
const prisma = require("../lib/prisma");
const { requireAuth } = require("../middleware/auth");
const { getProjectMembership, requireProjectAdmin, requireProjectMember } = require("../middleware/projectAccess");
const validate = require("../middleware/validate");

const router = express.Router();

const createTaskSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  assignedTo: z.string().uuid().optional().nullable()
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(2).optional(),
  description: z.string().trim().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  assignedTo: z.string().uuid().optional().nullable()
});

router.use(requireAuth);

router.post("/projects/:id/tasks", requireProjectAdmin(), validate(createTaskSchema), async (req, res, next) => {
  try {
    if (req.body.assignedTo) {
      const assignee = await getProjectMembership(req.params.id, req.body.assignedTo);
      if (!assignee) {
        return res.status(400).json({ message: "Assignee must be a project member" });
      }
    }

    const task = await prisma.task.create({
      data: {
        ...req.body,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
        projectId: req.params.id,
        createdBy: req.user.id
      },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

router.get("/projects/:id/tasks", requireProjectMember(), async (req, res, next) => {
  try {
    const { status, priority, assignee, search, page = "1", limit = "50" } = req.query;
    const take = Math.min(Number(limit) || 50, 100);
    const skip = ((Number(page) || 1) - 1) * take;

    const where = {
      projectId: req.params.id,
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(assignee ? { assignedTo: assignee } : {}),
      ...(search ? { title: { contains: String(search), mode: "insensitive" } } : {})
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: { assignee: { select: { id: true, name: true, email: true } } },
        orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
        skip,
        take
      }),
      prisma.task.count({ where })
    ]);

    res.json({ tasks, total, page: Number(page) || 1, limit: take });
  } catch (error) {
    next(error);
  }
});

router.patch("/tasks/:taskId", validate(updateTaskSchema), async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const membership = await getProjectMembership(task.projectId, req.user.id);
    if (!membership) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    const isAdmin = membership.role === "ADMIN";
    const isOwnTask = task.assignedTo === req.user.id;

    if (!isAdmin) {
      const requestedKeys = Object.keys(req.body);
      if (!isOwnTask || requestedKeys.some((key) => key !== "status")) {
        return res.status(403).json({ message: "Members can only update status on their assigned tasks" });
      }
    }

    if (isAdmin && req.body.assignedTo) {
      const assignee = await getProjectMembership(task.projectId, req.body.assignedTo);
      if (!assignee) {
        return res.status(400).json({ message: "Assignee must be a project member" });
      }
    }

    const data = {
      ...req.body,
      dueDate: req.body.dueDate === undefined ? undefined : req.body.dueDate ? new Date(req.body.dueDate) : null
    };

    const updated = await prisma.task.update({
      where: { id: req.params.taskId },
      data,
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });

    res.json({ task: updated });
  } catch (error) {
    next(error);
  }
});

router.delete("/tasks/:taskId", async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const membership = await getProjectMembership(task.projectId, req.user.id);
    if (!membership || membership.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access required" });
    }

    await prisma.task.delete({ where: { id: req.params.taskId } });
    res.json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
