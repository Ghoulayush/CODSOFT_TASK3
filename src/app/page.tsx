import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatSalary, jobTypeLabel } from "@/lib/utils";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  Sparkles,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [jobs, stats] = await Promise.all([
    prisma.job.findMany({
      where: { isOpen: true },
      include: { company: true, _count: { select: { applications: true } } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    Promise.all([
      prisma.job.count({ where: { isOpen: true } }),
      prisma.company.count(),
      prisma.application.count(),
    ]).then(([openJobs, companies, applications]) => ({ openJobs, companies, applications })),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/70">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <Sparkles size={14} />
              The modern hiring platform
            </div>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find work that fits.
              <span className="block text-brand-600">Hire people who do.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              CareerHub brings candidates and recruiters together in one clear workflow. Discover
              roles, apply with confidence, and manage hiring without the chaos.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/jobs" className="btn-primary px-6 py-3 text-base">
                Browse open roles
                <ArrowRight size={18} />
              </Link>
              <Link href="/register?role=RECRUITER" className="btn-secondary px-6 py-3 text-base">
                Post a job
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                Free for candidates
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                Track every application
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                Built for real hiring teams
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="card relative overflow-hidden p-6 sm:p-8">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-100/70 blur-2xl" />
              <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full bg-teal-100/70 blur-2xl" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Your hiring pipeline</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-slate-900">A clear view of progress</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Live
                  </span>
                </div>
                <div className="mt-6 space-y-3">
                  {[
                    { label: "New applications", value: "24", color: "bg-blue-500" },
                    { label: "In review", value: "12", color: "bg-amber-500" },
                    { label: "Interviews", value: "6", color: "bg-violet-500" },
                    { label: "Offers sent", value: "2", color: "bg-emerald-500" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
                      <span className="flex-1 text-sm font-medium text-slate-700">{row.label}</span>
                      <span className="font-display text-xl font-semibold text-slate-900">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 rounded-xl bg-slate-900 p-4 text-white">
                  <p className="text-sm text-slate-300">This week</p>
                  <p className="mt-1 text-lg font-semibold">Time-to-hire down 32% with a shared pipeline.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200/70 bg-white/60">
        <div className="container-page grid grid-cols-1 gap-6 py-10 sm:grid-cols-3">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-brand-600">
              <BriefcaseBusiness />
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900">{stats.openJobs}+</p>
              <p className="text-sm text-slate-600">Open positions</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Building2 />
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900">{stats.companies}+</p>
              <p className="text-sm text-slate-600">Companies hiring</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Users />
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900">{stats.applications}+</p>
              <p className="text-sm text-slate-600">Applications managed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      <section className="container-page py-16 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Open roles</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Latest opportunities
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Fresh roles from teams hiring now. Apply in minutes and keep track of every step.
            </p>
          </div>
          <Link href="/jobs" className="btn-secondary self-start">
            View all jobs
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {jobs.length === 0 ? (
            <div className="card p-10 text-center text-slate-600 md:col-span-2">
              <p className="font-medium text-slate-800">No jobs posted yet.</p>
              <p className="mt-2 text-sm">Run the seed script or post the first role as a recruiter.</p>
            </div>
          ) : (
            jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="card group block p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-display text-lg font-semibold text-white">
                      {job.company.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 group-hover:text-brand-700">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-600">{job.company.name}</p>
                    </div>
                  </div>
                  <span className="badge bg-blue-50 text-brand-700">{jobTypeLabel(job.type)}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} className="text-slate-400" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={15} className="text-slate-400" />
                    Posted {formatDate(job.createdAt)}
                  </span>
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>
                <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-slate-800">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-700">
                    View role <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-slate-200/70 bg-white/70">
        <div className="container-page py-16 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">How it works</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Hiring, without the runaround
            </h2>
            <p className="mt-4 text-slate-600">
              A simple flow for both sides of the table, so everyone knows what happens next.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "Discover the right fit",
                body: "Search roles by keyword, location, and type. Clear job pages give candidates the context they need to apply with confidence.",
                for: "For candidates",
              },
              {
                icon: BriefcaseBusiness,
                title: "Apply and track progress",
                body: "Submit applications in a few clicks and follow each stage from applied to offer in a personal dashboard.",
                for: "For candidates",
              },
              {
                icon: Building2,
                title: "Manage a real pipeline",
                body: "Post roles, review applicants, and move candidates through stages with a recruiter dashboard built for focus.",
                for: "For recruiters",
              },
            ].map((item) => (
              <div key={item.title} className="card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <item.icon />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">{item.for}</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-16 lg:py-20">
        <div className="card overflow-hidden bg-slate-900 px-8 py-12 text-white sm:px-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to make your next hire feel easier?
              </h2>
              <p className="mt-4 max-w-xl text-slate-300">
                Create a profile in minutes. Candidates can start applying today, and recruiters can
                post a role and manage applicants from one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/register?role=CANDIDATE" className="btn bg-white text-slate-900 hover:bg-slate-100">
                I'm looking for a job
              </Link>
              <Link href="/register?role=RECRUITER" className="btn border border-slate-600 bg-transparent text-white hover:bg-slate-800">
                I'm hiring
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
