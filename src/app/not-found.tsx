import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-3 max-w-md text-slate-600">The page you&apos;re looking for doesn&apos;t exist or may have been moved.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/jobs" className="btn-secondary">Browse jobs</Link>
      </div>
    </div>
  );
}
