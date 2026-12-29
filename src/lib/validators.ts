import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(["CANDIDATE", "RECRUITER"]),
  companyName: z.string().min(2).max(120).optional(),
  headline: z.string().max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const jobSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(30).max(10000),
  location: z.string().min(2).max(120),
  type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]),
  salaryMin: z.number().int().nonnegative().optional().nullable(),
  salaryMax: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().min(3).max(6).default("USD"),
  skills: z.array(z.string().min(1).max(40)).max(20).default([]),
  companyName: z.string().min(2).max(120).optional(),
});

export const applicationSchema = z.object({
  coverLetter: z.string().max(5000).optional(),
  resumeUrl: z.string().url().optional().or(z.literal("")),
});

export const applicationStatusSchema = z.object({
  status: z.enum(["APPLIED", "REVIEWING", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"]),
  notes: z.string().max(2000).optional(),
});

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}
