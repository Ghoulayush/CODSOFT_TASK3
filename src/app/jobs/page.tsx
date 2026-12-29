import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatSalary, jobTypeLabel } from "@/lib/utils";
import { BriefcaseBusiness, MapPin, Search, SlidersHorizontal } from "lucide-react";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; location?: string; type?: string };

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const q = (searchParams.q || "").trim();
  const location = (searchParams.location || "").trim();
  const type = (searchParams.type || "").trim();

  const where: any = { isOpen: true };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { company: { name: { contains: q, mode: "insensitive" } } },
      { skills: { hasSome: [q] } },
    ];
  }
  if (location) {
    where.location = { contains: location, mode: "insensitive" };
  }
  if (type) {
    where.type = type;
  }

  const jobs = await prisma.job.findMany({
    where,
    include: { company: { select: { name: true, location: true } } },
    orderBy: { createdAt: "desc" },
  });

  const types = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"];

  return (
    <div className="container-page py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Find your next role</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-slate-900">Browse jobs</h1>
        <p className="mt-3 text-slate-600">
          Explore open positions from companies hiring on CareerHub. Filter by keyword, location, and job type.
        </p>
      </div>

      <div className="mt-8 card p-4 sm:p-5">
        <form className="grid gap-3 md:grid-cols-[1.4fr_1fr_0.8fr_auto]" action="/jobs" method="GET">
          <label className="relative block">
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Job title, skill, or company"
              className="input pl-10"
            />
          </label>
          <label className="relative block">
            <MapPin size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="location"
              defaultValue={location}
              placeholder="City or 'Remote'"
              className="input pl-10"
            />
          </label>
          <div className="relative">
            <SlidersHorizontal size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select name="type" defaultValue={type} className="input appearance-none pl-10">
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {jobTypeLabel(t)}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary md:self-stretch">
            Search
          </button>
        </form>
        {(q || location || type) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>Active filters:</span>
            {q && <span className="badge bg-slate-100 text-slate-700">Keyword: {q}</span>}
            {location && <span className="badge bg-slate-100 text-slate-700">Location: {location}</span>}
            {type && <span className="badge bg-slate-100 text-slate-700">{jobTypeLabel(type)}</span>}
            <Link href="/jobs" className="ml-1 font-medium text-brand-700 hover:underline">
              Clear all
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
        <p>
          <span className="font-semibold text-slate-900">{jobs.length}</span> {jobs.length === 1 ? "role" : "roles"} found
        </p>
      </div>

      <div className="mt-4 space-y-4">
        {jobs.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <BriefcaseBusiness />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No jobs match your filters</h2>
            <p className="mt-2 text-sm text-slate-600">Try broadening your search or clearing filters.</p>
            <Link href="/jobs" className="btn-secondary mt-5">
              Clear filters
            </Link>
          </div>
        ) : (
          jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="card group block p-6 transition hover:border-brand-200 hover:shadow-lg"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-display text-lg font-semibold text-white">
                    {job.company.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900 group-hover:text-brand-700">{job.title}</h2>
                    <p className="mt-1 text-sm font-medium text-slate-600">{job.company.name}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} className="text-slate-400" />
                        {job.location}
                      </span>
                      <span>{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span>
                      <span className="text-slate-400">Posted {formatDate(job.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <span className="badge bg-blue-50 text-brand-700">{jobTypeLabel(job.type)}</span>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>
              {job.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.skills.slice(0, 6).map((skill) => (
                    <span key={skill} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
