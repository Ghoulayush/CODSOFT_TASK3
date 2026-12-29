import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 200 });
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, headline: true, location: true, bio: true, resumeUrl: true, skills: true, companyId: true, company: { select: { id: true, name: true, slug: true } } },
  });
  return NextResponse.json({ user });
}
