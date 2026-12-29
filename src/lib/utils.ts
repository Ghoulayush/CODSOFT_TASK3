export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(date),
  );
}

export function formatSalary(min?: number | null, max?: number | null, currency = "USD") {
  if (!min && !max) return "Salary not specified";
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  if (min && max) return `${fmt.format(min)} - ${fmt.format(max)}`;
  if (min) return `From ${fmt.format(min)}`;
  return `Up to ${fmt.format(max as number)}`;
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function jobTypeLabel(type: string) {
  const map: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    CONTRACT: "Contract",
    INTERNSHIP: "Internship",
    REMOTE: "Remote",
  };
  return map[type] || type;
}

export function statusColor(status: string) {
  const map: Record<string, string> = {
    APPLIED: "bg-slate-100 text-slate-700",
    REVIEWING: "bg-blue-100 text-blue-700",
    INTERVIEW: "bg-amber-100 text-amber-800",
    OFFER: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-rose-100 text-rose-700",
    WITHDRAWN: "bg-gray-100 text-gray-600",
  };
  return map[status] || "bg-slate-100 text-slate-700";
}
