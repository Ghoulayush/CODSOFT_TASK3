import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BriefcaseBusiness, LayoutDashboard, UserCircle2 } from "lucide-react";
import { LogoutButton } from "./logout-button";

export async function NavBar() {
  const session = await getSession();
  const user = session
    ? await prisma.user.findUnique({ where: { id: session.userId }, select: { name: true, role: true } })
    : null;

  const dashboardHref = user?.role === "RECRUITER" ? "/dashboard/recruiter" : "/dashboard/candidate";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <BriefcaseBusiness size={18} />
            </div>
            <span className="font-display text-2xl font-semibold tracking-tight text-slate-900">CareerHub</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/jobs" className="btn-ghost">
              Find jobs
            </Link>
            <Link href="/#how-it-works" className="btn-ghost">
              How it works
            </Link>
            {user?.role === "RECRUITER" && (
              <Link href="/dashboard/recruiter" className="btn-ghost">
                For recruiters
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href={dashboardHref} className="btn-secondary hidden sm:inline-flex">
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 md:flex">
                <UserCircle2 size={16} className="text-slate-500" />
                <span className="max-w-[140px] truncate font-medium">{user.name}</span>
                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                  {user.role === "RECRUITER" ? "Recruiter" : "Candidate"}
                </span>
              </div>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Log in
              </Link>
              <Link href="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
