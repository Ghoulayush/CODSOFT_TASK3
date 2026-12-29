import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  headline: z.string().max(120).optional().nullable(),
  location: z.string().max(120).optional().nullable(),
  bio: z.string().max(2000).optional().nullable(),
  resumeUrl: z.string().url().optional().nullable().or(z.literal("")),
  skills: z.array(z.string().min(1).max(40)).max(30).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized.", 401);

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid profile data.", 400, parsed.error.flatten());

    const data = parsed.data;
    const update: any = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.headline !== undefined) update.headline = data.headline || null;
    if (data.location !== undefined) update.location = data.location || null;
    if (data.bio !== undefined) update.bio = data.bio || null;
    if (data.skills !== undefined) update.skills = data.skills;
    if (data.resumeUrl !== undefined) update.resumeUrl = data.resumeUrl || null;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: update,
      select: { id: true, name: true, email: true, role: true, headline: true, location: true, bio: true, resumeUrl: true, skills: true },
    });
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error", err);
    return jsonError("Internal server error.", 500);
  }
}
