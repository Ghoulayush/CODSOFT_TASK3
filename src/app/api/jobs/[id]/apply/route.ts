import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireRole } from "@/lib/api";
import { applicationSchema } from "@/lib/validators";

type Ctx = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Ctx) {
  const user = await requireRole(["CANDIDATE"]);
  if (!user) return jsonError("Unauthorized. Candidate account required.", 401);

  const jobId = params.id;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return jsonError("Job not found.", 404);
  if (!job.isOpen) return jsonError("This job is no longer accepting applications.", 400);

  try {
    const body = await req.json();
    const parsed = applicationSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid application data.", 400, parsed.error.flatten());

    const existing = await prisma.application.findUnique({
      where: { jobId_candidateId: { jobId, candidateId: user.id } },
    });
    if (existing) return jsonError("You have already applied to this job.", 409);

    const resumeUrl = parsed.data.resumeUrl || user.resumeUrl || null;

    const application = await prisma.application.create({
      data: {
        jobId,
        candidateId: user.id,
        coverLetter: parsed.data.coverLetter || null,
        resumeUrl,
      },
    });

    if (parsed.data.resumeUrl && !user.resumeUrl) {
      await prisma.user.update({ where: { id: user.id }, data: { resumeUrl: parsed.data.resumeUrl } });
    }

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    console.error("Apply error", err);
    return jsonError("Internal server error.", 500);
  }
}