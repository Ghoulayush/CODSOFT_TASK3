import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function DashboardIndex() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "RECRUITER" || session.role === "ADMIN") redirect("/dashboard/recruiter");
  redirect("/dashboard/candidate");
}
