import { NextResponse } from "next/server";
import { getSession } from "./auth";
import { prisma } from "./prisma";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function requireUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { company: true },
  });
  return user;
}

export async function requireRole(roles: Array<"CANDIDATE" | "RECRUITER" | "ADMIN">) {
  const user = await requireUser();
  if (!user || !roles.includes(user.role)) return null;
  return user;
}
