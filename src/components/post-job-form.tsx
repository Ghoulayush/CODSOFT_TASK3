"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PostJobForm({ defaultCompanyName }: { defaultCompanyName: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    title: "",
    location: "",
    type: "FULL_TIME",
    salaryMin: "",
    salaryMax: "",
    currency: "USD",
    skills: "",
    description: "",
    companyName: defaultCompanyName,
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          location: form.location,
          type: form.type,
          salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
          salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
          currency: form.currency || "USD",
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
          companyName: form.companyName || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create job.");
        return;
      }
      setSuccess(true);
      setForm((f) => ({ ...f, title: "", location: "", salaryMin: "", salaryMax: "", skills: "", description: "" }));
      router.refresh();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {!defaultCompanyName && (
        <div>
          <label className="label" htmlFor="j-company">Company name</label>
          <input id="j-company" className="input" value={form.companyName} onChange={(e) => set("companyName", e.target.value)} required />
        </div>
      )}
      <div>
        <label className="label" htmlFor="j-title">Job title</label>
        <input id="j-title" className="input" value={form.title} onChange={(e) => set("title", e.target.value)} required placeholder="e.g. Senior Frontend Engineer" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="j-location">Location</label>
          <input id="j-location" className="input" value={form.location} onChange={(e) => set("location", e.target.value)} required placeholder="Remote / City" />
        </div>
        <div>
          <label className="label" htmlFor="j-type">Type</label>
          <select id="j-type" className="input" value={form.type} onChange={(e) => set("type", e.target.value)}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="REMOTE">Remote</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label" htmlFor="j-min">Salary min</label>
          <input id="j-min" className="input" type="number" min="0" value={form.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} placeholder="80000" />
        </div>
        <div>
          <label className="label" htmlFor="j-max">Salary max</label>
          <input id="j-max" className="input" type="number" min="0" value={form.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} placeholder="120000" />
        </div>
        <div>
          <label className="label" htmlFor="j-currency">Currency</label>
          <input id="j-currency" className="input" value={form.currency} onChange={(e) => set("currency", e.target.value)} placeholder="USD" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="j-skills">Skills (comma separated)</label>
        <input id="j-skills" className="input" value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="React, Node.js, SQL" />
      </div>
      <div>
        <label className="label" htmlFor="j-desc">Description</label>
        <textarea id="j-desc" className="input min-h-[160px] resize-y py-3" value={form.description} onChange={(e) => set("description", e.target.value)} required placeholder="Describe the role, responsibilities, and requirements..." />
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Job posted successfully.</p>}
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Posting..." : "Post job"}
      </button>
    </form>
  );
}
