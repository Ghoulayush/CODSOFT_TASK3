import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireRole } from "@/lib/api";
import { applicationStatusSchema } from "@/lib/validators";

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await requireRole(["RECRUITER", "ADMIN"]);
  if (!user) return jsonError("Unauthorized.", 401);

  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: { job: true },
  });
  if (!application) return jsonError("Application not found.", 404);
  if (application.job.postedById !== user.id && user.role !== "ADMIN") {
    return jsonError("Forbidden.", 403);
  }

  try {
    const body = await req.json();
    const parsed = applicationStatusSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid status.", 400, parsed.error.flatten());

    const updated = await prisma.application.update({
      where: { id: params.id },
      data: { status: parsed.data.status, notes: parsed.data.notes ?? application.notes },
    });
    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("Update application status error", err);
    return jsonError("Internal server error.", 500);
  }
}