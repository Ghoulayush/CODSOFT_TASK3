import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema, slugify } from "@/lib/validators";
import { sessionCookieOptions, signSession } from "@/lib/auth";
import { jsonError } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Invalid registration data.", 400, parsed.error.flatten());
    }

    const { name, email, password, role, companyName, headline } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let companyId: string | undefined;
    if (role === "RECRUITER") {
      if (!companyName) return jsonError("Company name is required for recruiter accounts.", 400);
      const baseSlug = slugify(companyName) || "company";
      let slug = baseSlug;
      let i = 1;
      while (await prisma.company.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${i++}`;
      }
      const company = await prisma.company.create({
        data: { name: companyName, slug },
      });
      companyId = company.id;
    }

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
        companyId,
        headline: headline || null,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = await signSession({ userId: user.id, role: user.role, email: user.email, name: user.name });
    const res = NextResponse.json({ user });
    const opts = sessionCookieOptions();
    res.cookies.set({ ...opts, value: token });
    return res;
  } catch (err) {
    console.error("Register error", err);
    return jsonError("Internal server error.", 500);
  }
}
