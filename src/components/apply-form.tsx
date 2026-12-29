"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ApplyForm({ jobId, defaultResumeUrl }: { jobId: string; defaultResumeUrl: string }) {
  const router = useRouter();
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState(defaultResumeUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter, resumeUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit application.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="resumeUrl">Resume link (optional)</label>
        <input
          id="resumeUrl"
          className="input"
          type="url"
          placeholder="https://.../resume.pdf"
          value={resumeUrl}
          onChange={(e) => setResumeUrl(e.target.value)}
        />
        <p className="mt-1.5 text-xs text-slate-500">A public link to your resume or portfolio.</p>
      </div>
      <div>
        <label className="label" htmlFor="coverLetter">Short note to the hiring team (optional)</label>
        <textarea
          id="coverLetter"
          className="input min-h-[120px] resize-y py-3"
          placeholder="Share why you're a great fit..."
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          maxLength={5000}
        />
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Submitting..." : "Submit application"}
      </button>
      <p className="text-center text-xs text-slate-500">Your profile details will be shared with the recruiter.</p>
    </form>
  );
}
