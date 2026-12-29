"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, Building2, UserRound } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "";
  const roleParam = search.get("role");
  const [role, setRole] = useState<"CANDIDATE" | "RECRUITER">(roleParam === "RECRUITER" ? "RECRUITER" : "CANDIDATE");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [headline, setHeadline] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (roleParam === "RECRUITER" || roleParam === "CANDIDATE") setRole(roleParam);
  }, [roleParam]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, companyName: companyName || undefined, headline: headline || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      const dest = next || (role === "RECRUITER" ? "/dashboard/recruiter" : "/dashboard/candidate");
      router.push(dest);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page flex min-h-[calc(100vh-140px)] items-center justify-center py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <BriefcaseBusiness size={20} />
            </div>
            <span className="font-display text-2xl font-semibold text-slate-900">CareerHub</span>
          </Link>
          <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-slate-900">Create your account</h1>
          <p className="mt-2 text-slate-600">Start applying or hiring in a few minutes.</p>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("CANDIDATE")}
              className={`rounded-xl border p-4 text-left transition ${role === "CANDIDATE" ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <UserRound className={role === "CANDIDATE" ? "text-brand-600" : "text-slate-500"} size={20} />
              <p className="mt-2 font-semibold text-slate-900">Candidate</p>
              <p className="mt-1 text-xs text-slate-600">Find jobs and track applications</p>
            </button>
            <button
              type="button"
              onClick={() => setRole("RECRUITER")}
              className={`rounded-xl border p-4 text-left transition ${role === "RECRUITER" ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <Building2 className={role === "RECRUITER" ? "text-brand-600" : "text-slate-500"} size={20} />
              <p className="mt-2 font-semibold text-slate-900">Recruiter</p>
              <p className="mt-1 text-xs text-slate-600">Post roles and manage candidates</p>
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Alex Morgan" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
            </div>
            {role === "RECRUITER" ? (
              <div>
                <label className="label" htmlFor="companyName">Company name</label>
                <input id="companyName" className="input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Acme Inc." required />
              </div>
            ) : (
              <div>
                <label className="label" htmlFor="headline">Professional headline (optional)</label>
                <input id="headline" className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Frontend Engineer" />
              </div>
            )}
            {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
          <p className="mt-4 text-xs leading-5 text-slate-500">By creating an account you agree to use CareerHub responsibly. This is a demo MVP (no email verification).</p>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-center text-slate-600">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}


