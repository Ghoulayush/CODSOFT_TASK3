import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, jobTypeLabel, statusColor } from "@/lib/utils";
import { BriefcaseBusiness, Building2, FileText, MapPin, Plus, Users } from "lucide-react";
import { PostJobForm } from "@/components/post-job-form";
import { ApplicationStatusSelect } from "@/components/application-status-select";

export const dynamic = "force-dynamic";

export default async function RecruiterDashboard() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/recruiter");
  if (session.role === "CANDIDATE") redirect("/dashboard/candidate");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { company: true },
  });
  if (!user) redirect("/login");

  const jobs = await prisma.job.findMany({
    where: { postedById: user.id },
    include: {
      company: { select: { name: true } },
      _count: { select: { applications: true } },
      applications: {
        include: { candidate: { select: { id: true, name: true, email: true, headline: true, resumeUrl: true, location: true, skills: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalApplications = jobs.reduce((sum, j) => sum + j.applications.length, 0);
  const openJobs = jobs.filter((j) => j.isOpen).length;
  const activeCandidates = jobs.reduce((sum, j) => sum + j.applications.filter((a) => ["APPLIED", "REVIEWING", "INTERVIEW"].includes(a.status)).length, 0);

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Recruiter dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-900">
            {user.company?.name ? `${user.company.name} hiring` : "Your hiring workspace"}
          </h1>
          <p className="mt-2 text-slate-600">Post roles, review applicants, and move candidates through your pipeline.</p>
        </div>
        <a href="#post-job" className="btn-primary self-start">
          <Plus size={16} />
          Post a job
        </a>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand-600"><BriefcaseBusiness size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{openJobs}</p>
              <p className="text-sm text-slate-600">Open jobs</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700"><FileText size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{totalApplications}</p>
              <p className="text-sm text-slate-600">Total applications</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><Users size={18} /></div>
            <div>
              <p className="font-display text-2xl font-semibold text-slate-900">{activeCandidates}</p>
              <p className="text-sm text-slate-600">Active in pipeline</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900">Your job postings</h2>
            <p className="mt-1 text-sm text-slate-600">Manage open roles and review incoming applications.</p>

            {jobs.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                  <Building2 />
                </div>
                <p className="mt-4 font-medium text-slate-800">No jobs posted yet.</p>
                <p className="mt-2 text-sm text-slate-600">Create your first posting to start receiving applications.</p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {jobs.map((job) => (
                  <div key={job.id} className="rounded-xl border border-slate-200 bg-slate-50/50">
                    <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/jobs/${job.id}`} className="text-lg font-semibold text-slate-900 hover:text-brand-700">
                            {job.title}
                          </Link>
                          <span className={`badge ${job.isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                            {job.isOpen ? "Open" : "Closed"}
                          </span>
                          <span className="badge bg-blue-50 text-brand-700">{jobTypeLabel(job.type)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                          <span className="inline-flex items-center gap-1"><MapPin size={14} className="text-slate-400" />{job.location}</span>
                          <span>Posted {formatDate(job.createdAt)}</span>
                          <span className="font-medium text-slate-700">{job._count.applications} {job._count.applications === 1 ? "applicant" : "applicants"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      {job.applications.length === 0 ? (
                        <p className="text-sm text-slate-500">No applications yet.</p>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Applicants</p>
                          {job.applications.map((app) => (
                            <div key={app.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-start sm:justify-between">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-medium text-slate-900">{app.candidate.name}</p>
                                  <span className={`badge ${statusColor(app.status)}`}>{app.status.toLowerCase()}</span>
                                </div>
                                <p className="mt-1 text-sm text-slate-600">{app.candidate.headline || app.candidate.email}</p>
                                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                  <span>{app.candidate.email}</span>
                                  {app.candidate.location && <span>{app.candidate.location}</span>}
                                  <span>Applied {formatDate(app.createdAt)}</span>
                                </div>
                                {app.candidate.skills.length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {app.candidate.skills.slice(0, 5).map((s) => (
                                      <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{s}</span>
                                    ))}
                                  </div>
                                )}
                                {app.coverLetter && (
                                  <details className="mt-3">
                                    <summary className="cursor-pointer text-xs font-medium text-brand-700 hover:underline">View note</summary>
                                    <p className="mt-2 whitespace-pre-line rounded-md bg-slate-50 p-3 text-sm text-slate-700">{app.coverLetter}</p>
                                  </details>
                                )}
                                {app.resumeUrl && (
                                  <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-medium text-brand-700 hover:underline">
                                    View resume
                                  </a>
                                )}
                              </div>
                              <div className="shrink-0 sm:w-44">
                                <label className="mb-1 block text-xs font-medium text-slate-500">Update status</label>
                                <ApplicationStatusSelect applicationId={app.id} currentStatus={app.status} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6" id="post-job">
            <h2 className="text-lg font-semibold text-slate-900">Post a new job</h2>
            <p className="mt-1 text-sm text-slate-600">Create a listing and start receiving applications.</p>
            <div className="mt-5">
              <PostJobForm defaultCompanyName={user.company?.name || ""} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
