import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireRole } from "@/lib/api";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: {
      company: true,
      postedBy: { select: { id: true, name: true } },
      _count: { select: { applications: true } },
    },
  });
  if (!job) return jsonError("Job not found.", 404);
  return NextResponse.json({ job });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await requireRole(["RECRUITER", "ADMIN"]);
  if (!user) return jsonError("Unauthorized.", 401);

  const job = await prisma.job.findUnique({ where: { id: params.id } });
  if (!job) return jsonError("Job not found.", 404);
  if (job.postedById !== user.id && user.role !== "ADMIN") return jsonError("Forbidden.", 403);

  try {
    const body = await req.json();
    const allowed: any = {};
    if (typeof body.isOpen === "boolean") allowed.isOpen = body.isOpen;
    if (typeof body.title === "string") allowed.title = body.title;
    if (typeof body.description === "string") allowed.description = body.description;
    if (typeof body.location === "string") allowed.location = body.location;
    if (typeof body.type === "string") allowed.type = body.type;
    if (Array.isArray(body.skills)) allowed.skills = body.skills.filter((s: unknown) => typeof s === "string");

    const updated = await prisma.job.update({ where: { id: params.id }, data: allowed });
    return NextResponse.json({ job: updated });
  } catch (err) {
    console.error("Update job error", err);
    return jsonError("Internal server error.", 500);
  }
}