import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api";
import { jobSchema, slugify } from "@/lib/validators";
import { jsonError } from "@/lib/api";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const location = searchParams.get("location")?.trim();
  const type = searchParams.get("type")?.trim();
  const mine = searchParams.get("mine") === "true";

  const where: any = {};
  if (!mine) where.isOpen = true;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { company: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (location) where.location = { contains: location, mode: "insensitive" };
  if (type) where.type = type;

  if (mine) {
    const user = await requireRole(["RECRUITER", "ADMIN"]);
    if (!user) return jsonError("Unauthorized.", 401);
    where.postedById = user.id;
  }

  const jobs = await prisma.job.findMany({
    where,
    include: {
      company: { select: { id: true, name: true, slug: true, location: true, logoUrl: true } },
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ jobs });
}

export async function POST(req: NextRequest) {
  const user = await requireRole(["RECRUITER", "ADMIN"]);
  if (!user) return jsonError("Unauthorized. Recruiter account required.", 401);

  try {
    const body = await req.json();
    const parsed = jobSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid job data.", 400, parsed.error.flatten());

    const data = parsed.data;

    let companyId = user.companyId;
    if (!companyId) {
      if (!data.companyName) return jsonError("Company name is required.", 400);
      const baseSlug = slugify(data.companyName) || "company";
      let slug = baseSlug;
      let i = 1;
      while (await prisma.company.findUnique({ where: { slug } })) slug = `${baseSlug}-${i++}`;
      const company = await prisma.company.create({ data: { name: data.companyName, slug } });
      companyId = company.id;
      await prisma.user.update({ where: { id: user.id }, data: { companyId } });
    }

    const baseSlug = slugify(data.title) || "job";
    let slug = `${baseSlug}-${Date.now().toString(36).slice(-5)}`;
    while (await prisma.job.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 4)}`;
    }

    const job = await prisma.job.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        location: data.location,
        type: data.type,
        salaryMin: data.salaryMin ?? null,
        salaryMax: data.salaryMax ?? null,
        currency: data.currency || "USD",
        skills: data.skills || [],
        companyId,
        postedById: user.id,
      },
      include: { company: true },
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    console.error("Create job error", err);
    return jsonError("Internal server error.", 500);
  }
}
