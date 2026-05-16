const prisma = require("../lib/prisma");

async function getProjectMembership(projectId, userId) {
  return prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    include: { project: true }
  });
}

function requireProjectMember() {
  return async (req, res, next) => {
    const projectId = req.params.id || req.params.projectId;
    const membership = await getProjectMembership(projectId, req.user.id);

    if (!membership) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    req.membership = membership;
    req.project = membership.project;
    next();
  };
}

function requireProjectAdmin() {
  return async (req, res, next) => {
    const projectId = req.params.id || req.params.projectId;
    const membership = await getProjectMembership(projectId, req.user.id);

    if (!membership) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    if (membership.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access required" });
    }

    req.membership = membership;
    req.project = membership.project;
    next();
  };
}

module.exports = { getProjectMembership, requireProjectAdmin, requireProjectMember };
