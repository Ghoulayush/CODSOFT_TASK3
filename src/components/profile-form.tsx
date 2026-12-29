"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Initial = {
  name: string;
  headline: string;
  location: string;
  bio: string;
  resumeUrl: string;
  skills: string;
};

export function ProfileForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function set<K extends keyof Initial>(key: K, value: Initial[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          headline: form.headline,
          location: form.location,
          bio: form.bio,
          resumeUrl: form.resumeUrl,
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not save profile." });
        return;
      }
      setMessage({ type: "ok", text: "Profile saved." });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Something went wrong." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="p-name">Name</label>
        <input id="p-name" className="input" value={form.name} onChange={(e) => set("name", e.target.value)} required />
      </div>
      <div>
        <label className="label" htmlFor="p-headline">Headline</label>
        <input id="p-headline" className="input" value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Frontend Engineer" />
      </div>
      <div>
        <label className="label" htmlFor="p-location">Location</label>
        <input id="p-location" className="input" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="City, Country" />
      </div>
      <div>
        <label className="label" htmlFor="p-skills">Skills (comma separated)</label>
        <input id="p-skills" className="input" value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="React, TypeScript, Node.js" />
      </div>
      <div>
        <label className="label" htmlFor="p-resume">Resume URL</label>
        <input id="p-resume" className="input" type="url" value={form.resumeUrl} onChange={(e) => set("resumeUrl", e.target.value)} placeholder="https://..." />
      </div>
      <div>
        <label className="label" htmlFor="p-bio">About</label>
        <textarea id="p-bio" className="input min-h-[100px] resize-y py-3" value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="A short summary about you..." />
      </div>
      {message && (
        <p className={`rounded-lg px-3 py-2 text-sm ${message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
          {message.text}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={saving}>
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
