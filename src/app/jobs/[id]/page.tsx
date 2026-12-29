import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatDate, formatSalary, jobTypeLabel } from "@/lib/utils";
import { ApplyForm } from "@/components/apply-form";
import { ArrowLeft, Building2, CalendarDays, CheckCircle2, MapPin, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export default async function JobDetailPage({ params }: Props) {
  const { id } = params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      company: true,
      postedBy: { select: { name: true } },
      _count: { select: { applications: true } },
    },
  });

  if (!job) notFound();

  const session = await getSession();
  const user = session
    ? await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, role: true, name: true, email: true, resumeUrl: true },
      })
    : null;

  const existingApplication = user
    ? await prisma.application.findUnique({
        where: { jobId_candidateId: { jobId: job.id, candidateId: user.id } },
        select: { id: true, status: true, createdAt: true },
      })
    : null;

  const paragraphs = job.description.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="container-page py-10">
      <Link href="/jobs" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 font-display text-xl font-semibold text-white">
                  {job.company.name.charAt(0)}
                </div>
                <div>
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">{job.title}</h1>
                  <p className="mt-1 text-base font-medium text-slate-700">{job.company.name}</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5"><MapPin size={15} className="text-slate-400" />{job.location}</span>
                    <span className="inline-flex items-center gap-1.5"><Wallet size={15} className="text-slate-400" />{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span>
                    <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} className="text-slate-400" />Posted {formatDate(job.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-blue-50 text-brand-700">{jobTypeLabel(job.type)}</span>
                {job.isOpen ? <span className="badge bg-emerald-50 text-emerald-700">Open</span> : <span className="badge bg-slate-100 text-slate-600">Closed</span>}
              </div>
            </div>
            {job.skills.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                {job.skills.map((skill) => (
                  <span key={skill} className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">{skill}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-slate-900">About the role</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-7 text-slate-700">
              {paragraphs.map((para, i) => {
                const lines = para.split("\n");
                const isList = lines.length > 0 && lines.every((l) => l.trim().startsWith("- ") || l.trim() === "");
                if (isList) {
                  return (
                    <ul key={i} className="list-disc space-y-2 pl-5 text-slate-700">
                      {lines.filter((l) => l.trim().startsWith("- ")).map((l, j) => <li key={j}>{l.replace(/^-\s*/, "")}</li>)}
                    </ul>
                  );
                }
                if (lines.length > 1 && lines[0].endsWith(":")) {
                  return (
                    <div key={i}>
                      <h3 className="mb-2 font-semibold text-slate-900">{lines[0]}</h3>
                      <ul className="list-disc space-y-2 pl-5 text-slate-700">
                        {lines.slice(1).filter((l) => l.trim().startsWith("- ")).map((l, j) => <li key={j}>{l.replace(/^-\s*/, "")}</li>)}
                        {lines.slice(1).filter((l) => l.trim() && !l.trim().startsWith("- ")).map((l, j) => <p key={`p-${j}`}>{l}</p>)}
                      </ul>
                    </div>
                  );
                }
                return <p key={i} className="whitespace-pre-line">{para}</p>;
              })}
            </div>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-slate-900">About {job.company.name}</h2>
            <p className="mt-4 leading-7 text-slate-700">{job.company.description || "This company is hiring on CareerHub."}</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-600">
              {job.company.location && <span className="inline-flex items-center gap-1.5"><MapPin size={15} className="text-slate-400" />{job.company.location}</span>}
              {job.company.website && <a href={job.company.website} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">Visit website</a>}
              {job.company.size && <span className="inline-flex items-center gap-1.5"><Building2 size={15} className="text-slate-400" />{job.company.size} employees</span>}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold text-slate-900">Apply for this role</h2>
            <p className="mt-1 text-sm text-slate-600">{job._count.applications} {job._count.applications === 1 ? "applicant" : "applicants"} so far.</p>
            <div className="mt-5">
              {!job.isOpen ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">This position is no longer accepting applications.</div>
              ) : !user ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Sign in as a candidate to apply and track your application.</p>
                  <Link href={`/login?next=/jobs/${job.id}`} className="btn-primary w-full">Log in to apply</Link>
                  <p className="text-center text-sm text-slate-600">New here? <Link href={`/register?role=CANDIDATE&next=/jobs/${job.id}`} className="font-medium text-brand-700 hover:underline">Create an account</Link></p>
                </div>
              ) : user.role !== "CANDIDATE" ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">You&apos;re signed in as a recruiter. Switch to a candidate account to apply for jobs.</div>
              ) : existingApplication ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 text-emerald-600" size={18} />
                    <div>
                      <p className="font-medium text-emerald-900">Application submitted</p>
                      <p className="mt-1 text-sm text-emerald-800">Applied on {formatDate(existingApplication.createdAt)}. Current status: <span className="font-semibold">{existingApplication.status.toLowerCase()}</span>.</p>
                      <Link href="/dashboard/candidate" className="mt-3 inline-block text-sm font-medium text-emerald-800 underline">View in dashboard</Link>
                    </div>
                  </div>
                </div>
              ) : (
                <ApplyForm jobId={job.id} defaultResumeUrl={user.resumeUrl || ""} />
              )}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-900">Hiring at a glance</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Job type</dt><dd className="font-medium text-slate-800">{jobTypeLabel(job.type)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Location</dt><dd className="font-medium text-slate-800 text-right">{job.location}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Compensation</dt><dd className="font-medium text-slate-800 text-right">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Posted by</dt><dd className="font-medium text-slate-800">{job.postedBy.name}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
