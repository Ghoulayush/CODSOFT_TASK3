# CareerHub — Job Portal (MVP)

CareerHub is a modern recruitment platform that connects job seekers and companies through job listings, applications, candidate profiles, and recruitment dashboards.

This repository contains a full-stack MVP built with **Next.js (App Router)**, **Node.js**, **PostgreSQL** (via **Prisma**), and Tailwind CSS.

## Features

### For candidates
- Browse and search jobs by keyword, location, and job type
- View job details (description, skills, salary, company)
- Create an account and log in
- Apply to jobs with a resume link and optional cover note
- Track application status in a personal dashboard
- Maintain a profile (headline, location, skills, bio, resume URL)

### For recruiters
- Create a recruiter account (with company)
- Post new job listings
- View applicants per job in a recruitment dashboard
- Update application status through a pipeline (Applied → Reviewing → Interview → Offer/Rejected)

### Platform
- Role-based auth (candidate / recruiter) with secure HTTP-only session cookies (JWT)
- PostgreSQL data model for users, companies, jobs, and applications
- Seed script with demo data

## Tech stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, lucide-react
- **Backend:** Next.js Route Handlers (Node.js runtime)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** JWT session cookie (`jose`) + bcrypt password hashing
- **Validation:** Zod

> **Cloud storage note:** The MVP accepts resume URLs (link-based). For production, swap this for real file uploads to S3/GCS/Azure Blob (an upload endpoint can store files and return a signed/public URL). A `public/uploads/` folder is included as a placeholder for local development.

## Project structure

```text
prisma/
  schema.prisma        # Database schema
  seed.ts              # Demo data
src/
  app/
    api/               # REST-style route handlers (auth, jobs, applications, profile)
    dashboard/
      candidate/       # Candidate dashboard
      recruiter/       # Recruiter dashboard (pipeline + job posting)
    jobs/              # Job listing + job detail pages
    login/ register/   # Auth pages
    page.tsx           # Landing page
  components/          # UI/client components
  lib/                 # Prisma client, auth, validators, helpers
```

## Getting started

### 1) Prerequisites
- Node.js 18+ (recommended 20+)
- PostgreSQL running locally (or a hosted Postgres URL)

### 2) Install dependencies
```bash
npm install
```

### 3) Configure environment
Copy the example env file and update values:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/careerhub?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
APP_URL="http://localhost:3000"
```

### 4) Set up the database
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

- `db:push` syncs the schema to your database (quick for local dev).
- For migration-based workflows, use `npm run db:migrate` instead.

### 5) Run the app
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts (after seeding)

| Role      | Email                    | Password     |
|-----------|--------------------------|--------------|
| Candidate | `candidate@example.com`  | `password123`|
| Recruiter | `recruiter@acme.com`     | `password123`|
| Recruiter | `recruiter@northwind.com`| `password123`|

## Key workflows

- **Candidate:** Register → browse `/jobs` → open a job → submit application → track status at `/dashboard/candidate`.
- **Recruiter:** Register as recruiter → post a job from `/dashboard/recruiter` → review applicants and update statuses in the pipeline.

## API routes (MVP)

- `POST /api/auth/register` — create account (candidate or recruiter)
- `POST /api/auth/login` — log in
- `POST /api/auth/logout` — log out
- `GET /api/auth/me` — current user
- `GET /api/jobs` — list/search jobs (`q`, `location`, `type`, `mine`)
- `POST /api/jobs` — create job (recruiter)
- `GET /api/jobs/:id` — job detail
- `PATCH /api/jobs/:id` — update job (owner recruiter)
- `POST /api/jobs/:id/apply` — apply to job (candidate)
- `PATCH /api/applications/:id/status` — update application status (recruiter owner)
- `PATCH /api/profile` — update candidate profile

## Production notes / next steps

- Replace resume URL with real uploads (S3/GCS/Azure Blob) + file type/size validation
- Add email verification, password reset, and stronger rate limiting
- Add recruiter company profile management and team members
- Add saved jobs, job alerts, and richer search (full-text / filters)
- Add pagination, server-side authorization middleware, and audit logging
- Add tests (unit + integration + e2e) and CI
- Harden security headers and CSRF protections for production deployments

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Lint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB
npm run db:migrate   # Run migrations (dev)
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
``` 

## License

MIT (for this MVP scaffold).
