import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, jobTypeLabel, statusColor } from "@/lib/utils";
import { BriefcaseBusiness, Clock3, FileText, MapPin, UserRound } from "lucide-react";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function CandidateDashboard() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/candidate");
  if (session.role === "RECRUITER") redirect("/dashboard/recruiter");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      applications: {
        include: { job: { include: { company: { select: { name: true } } } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) redirect("/login");

  const counts = {
    total: user.applications.length,
    active: user.applications.filter((a) => ["APPLIED", "REVIEWING", "INTERVIEW"].includes(a.status)).length,
    offers: user.applications.filter((a) => a.status === "OFFER").length,
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Candidate dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-900">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-slate-600">Track your applications and keep your profile ready for recruiters.</p>
        </div>
        <Link href="/jobs" className="btn-primary self-start">
          <BriefcaseBusiness size={16} />
          Browse jobs
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand-600"><FileText size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{counts.total}</p>
              <p className="text-sm text-slate-600">Total applications</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><Clock3 size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{counts.active}</p>
              <p className="text-sm text-slate-600">In progress</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><UserRound size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{counts.offers}</p>
              <p className="text-sm text-slate-600">Offers</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Your applications</h2>
              <p className="mt-1 text-sm text-slate-600">See where each application stands.</p>
            </div>
          </div>

          {user.applications.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="font-medium text-slate-800">You haven't applied to any jobs yet.</p>
              <p className="mt-2 text-sm text-slate-600">When you apply, your applications will show up here.</p>
              <Link href="/jobs" className="btn-primary mt-5">Find a role</Link>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 pr-4 font-medium">Role</th>
                    <th className="pb-3 pr-4 font-medium">Company</th>
                    <th className="pb-3 pr-4 font-medium">Applied</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {user.applications.map((app) => (
                    <tr key={app.id} className="align-middle">
                      <td className="py-4 pr-4">
                        <p className="font-medium text-slate-900">{app.job.title}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} /> {app.job.location}
                        </p>
                      </td>
                      <td className="py-4 pr-4 text-slate-700">{app.job.company.name}</td>
                      <td className="py-4 pr-4 text-slate-600">{formatDate(app.createdAt)}</td>
                      <td className="py-4 pr-4">
                        <span className={`badge ${statusColor(app.status)}`}>{app.status.toLowerCase()}</span>
                      </td>
                      <td className="py-4 text-right">
                        <Link href={`/jobs/${app.job.id}`} className="font-medium text-brand-700 hover:underline">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900">Your profile</h2>
            <p className="mt-1 text-sm text-slate-600">This information is shared with recruiters when you apply.</p>
            <div className="mt-5">
              <ProfileForm
                initial={{
                  name: user.name,
                  headline: user.headline || "",
                  location: user.location || "",
                  bio: user.bio || "",
                  resumeUrl: user.resumeUrl || "",
                  skills: user.skills.join(", "),
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
