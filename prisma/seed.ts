import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const acme = await prisma.company.upsert({
    where: { slug: "acme-labs" },
    update: {},
    create: {
      name: "Acme Labs",
      slug: "acme-labs",
      description: "Product studio building tools for modern teams.",
      website: "https://acme.example.com",
      location: "San Francisco, CA",
      size: "51-200",
    },
  });

  const northwind = await prisma.company.upsert({
    where: { slug: "northwind-health" },
    update: {},
    create: {
      name: "Northwind Health",
      slug: "northwind-health",
      description: "Healthcare technology company improving patient access.",
      website: "https://northwind.example.com",
      location: "Austin, TX",
      size: "201-500",
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: "recruiter@acme.com" },
    update: {},
    create: {
      name: "Riley Recruiter",
      email: "recruiter@acme.com",
      passwordHash,
      role: "RECRUITER",
      companyId: acme.id,
      headline: "Talent Lead at Acme Labs",
      location: "San Francisco, CA",
    },
  });

  await prisma.user.upsert({
    where: { email: "recruiter@northwind.com" },
    update: {},
    create: {
      name: "Jordan Hiring",
      email: "recruiter@northwind.com",
      passwordHash,
      role: "RECRUITER",
      companyId: northwind.id,
      headline: "Recruiter at Northwind Health",
      location: "Austin, TX",
    },
  });

  const candidate = await prisma.user.upsert({
    where: { email: "candidate@example.com" },
    update: {},
    create: {
      name: "Casey Candidate",
      email: "candidate@example.com",
      passwordHash,
      role: "CANDIDATE",
      headline: "Frontend Engineer",
      location: "Remote",
      bio: "Frontend engineer focused on accessible, performant product experiences.",
      skills: ["React", "TypeScript", "Next.js", "CSS"],
    },
  });

  const jobs = [
    {
      title: "Senior Frontend Engineer",
      slug: "senior-frontend-engineer-acme",
      description:
        "Build delightful product experiences in Next.js and TypeScript. You'll work closely with design and product to ship features used by thousands of teams.\n\nResponsibilities:\n- Lead UI architecture for core workflows\n- Collaborate with designers on accessible interfaces\n- Mentor engineers and review code\n\nRequirements:\n- 5+ years building web applications\n- Strong React and TypeScript skills\n- Experience with design systems",
      location: "San Francisco, CA (Hybrid)",
      type: "FULL_TIME" as const,
      salaryMin: 160000,
      salaryMax: 200000,
      skills: ["React", "TypeScript", "Next.js", "Design Systems"],
      companyId: acme.id,
      postedById: recruiter.id,
    },
    {
      title: "Product Designer",
      slug: "product-designer-acme",
      description:
        "Shape the future of our hiring tools. You'll own end-to-end design for recruiter workflows and candidate experiences.\n\nResponsibilities:\n- Run discovery and usability sessions\n- Design flows, prototypes, and UI\n- Partner with engineering to deliver quality\n\nRequirements:\n- Portfolio demonstrating product thinking\n- Experience with SaaS products\n- Comfort working in cross-functional teams",
      location: "Remote (US)",
      type: "REMOTE" as const,
      salaryMin: 130000,
      salaryMax: 170000,
      skills: ["Figma", "UX Research", "Prototyping"],
      companyId: acme.id,
      postedById: recruiter.id,
    },
    {
      title: "Backend Engineer",
      slug: "backend-engineer-northwind",
      description:
        "Help us scale secure APIs that power patient access. You'll design services, model data, and improve reliability.\n\nResponsibilities:\n- Build Node.js services and APIs\n- Design PostgreSQL schemas\n- Improve observability and performance\n\nRequirements:\n- 3+ years backend experience\n- Strong SQL and data modeling skills\n- Familiarity with cloud environments",
      location: "Austin, TX",
      type: "FULL_TIME" as const,
      salaryMin: 140000,
      salaryMax: 180000,
      skills: ["Node.js", "PostgreSQL", "APIs", "AWS"],
      companyId: northwind.id,
      postedById: recruiter.id,
    },
  ];

  for (const job of jobs) {
    await prisma.job.upsert({
      where: { slug: job.slug },
      update: job,
      create: job,
    });
  }

  const frontendJob = await prisma.job.findUnique({ where: { slug: "senior-frontend-engineer-acme" } });
  if (frontendJob) {
    await prisma.application.upsert({
      where: { jobId_candidateId: { jobId: frontendJob.id, candidateId: candidate.id } },
      update: { status: "REVIEWING", coverLetter: "I'm excited about building accessible hiring tools at Acme." },
      create: {
        jobId: frontendJob.id,
        candidateId: candidate.id,
        status: "REVIEWING",
        coverLetter: "I'm excited about building accessible hiring tools at Acme.",
        resumeUrl: "https://example.com/resume.pdf",
      },
    });
  }

  console.log("Seeded CareerHub data.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
