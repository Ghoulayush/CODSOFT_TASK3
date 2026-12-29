import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import { sessionCookieOptions, signSession } from "@/lib/auth";
import { jsonError } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid login data.", 400, parsed.error.flatten());

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return jsonError("Invalid email or password.", 401);

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return jsonError("Invalid email or password.", 401);

    const token = await signSession({ userId: user.id, role: user.role, email: user.email, name: user.name });
    const res = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    const opts = sessionCookieOptions();
    res.cookies.set({ ...opts, value: token });
    return res;
  } catch (err) {
    console.error("Login error", err);
    return jsonError("Internal server error.", 500);
  }
}
