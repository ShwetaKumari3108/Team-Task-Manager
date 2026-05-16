const bcrypt = require("bcryptjs");
const prisma = require("../src/lib/prisma");

async function main() {
  const password = await bcrypt.hash("123456", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { name: "Admin User", password },
    create: {
      name: "Admin User",
      email: "admin@example.com",
      password
    }
  });

  const member = await prisma.user.upsert({
    where: { email: "member@example.com" },
    update: { name: "Member User", password },
    create: {
      name: "Member User",
      email: "member@example.com",
      password
    }
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project" },
    update: {
      title: "Demo Team Project",
      description: "Sample project for testing admin and member permissions."
    },
    create: {
      id: "demo-project",
      title: "Demo Team Project",
      description: "Sample project for testing admin and member permissions.",
      createdBy: admin.id
    }
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: admin.id } },
    update: { role: "ADMIN" },
    create: {
      projectId: project.id,
      userId: admin.id,
      role: "ADMIN"
    }
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: member.id } },
    update: { role: "MEMBER" },
    create: {
      projectId: project.id,
      userId: member.id,
      role: "MEMBER"
    }
  });

  const existingTask = await prisma.task.findFirst({
    where: { projectId: project.id, title: "Review project board" }
  });

  if (!existingTask) {
    await prisma.task.createMany({
      data: [
        {
          projectId: project.id,
          title: "Review project board",
          description: "Member can update this task status.",
          priority: "MEDIUM",
          status: "TODO",
          assignedTo: member.id,
          createdBy: admin.id,
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
        },
        {
          projectId: project.id,
          title: "Prepare release checklist",
          description: "Admin-owned planning task.",
          priority: "HIGH",
          status: "IN_PROGRESS",
          assignedTo: admin.id,
          createdBy: admin.id,
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
        }
      ]
    });
  }

  console.log("Seeded demo users:");
  console.log("Admin  -> admin@example.com / 123456");
  console.log("Member -> member@example.com / 123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
