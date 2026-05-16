const express = require("express");
const { z } = require("zod");
const prisma = require("../lib/prisma");
const { requireAuth } = require("../middleware/auth");
const { requireProjectAdmin, requireProjectMember } = require("../middleware/projectAccess");
const validate = require("../middleware/validate");

const router = express.Router();

const createProjectSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional().nullable()
});

const addMemberSchema = z.object({
  email: z.string().trim().email().toLowerCase()
});

router.use(requireAuth);

router.post("/", validate(createProjectSchema), async (req, res, next) => {
  try {
    const project = await prisma.project.create({
      data: {
        title: req.body.title,
        description: req.body.description,
        createdBy: req.user.id,
        members: {
          create: { userId: req.user.id, role: "ADMIN" }
        }
      },
      include: { members: { include: { user: true } } }
    });

    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { members: { some: { userId: req.user.id } } },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        _count: { select: { tasks: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireProjectMember(), async (req, res, next) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
          orderBy: { role: "asc" }
        },
        _count: { select: { tasks: true } }
      }
    });

    res.json({ project, myRole: req.membership.role });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/members", requireProjectAdmin(), validate(addMemberSchema), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { email: req.body.email },
      select: { id: true, name: true, email: true }
    });

    if (!user) {
      return res.status(404).json({ message: "No user found with that email" });
    }

    const member = await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: req.params.id, userId: user.id } },
      update: {},
      create: { projectId: req.params.id, userId: user.id, role: "MEMBER" },
      include: { user: true }
    });

    res.status(201).json({ member });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id/members/:userId", requireProjectAdmin(), async (req, res, next) => {
  try {
    if (req.params.userId === req.project.createdBy) {
      return res.status(400).json({ message: "Project creator cannot be removed" });
    }

    await prisma.projectMember.delete({
      where: { projectId_userId: { projectId: req.params.id, userId: req.params.userId } }
    });

    await prisma.task.updateMany({
      where: { projectId: req.params.id, assignedTo: req.params.userId },
      data: { assignedTo: null }
    });

    res.json({ message: "Member removed" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
