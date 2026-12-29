"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} disabled={loading} className="btn-ghost" title="Log out">
      <LogOut size={16} />
      <span className="hidden sm:inline">{loading ? "..." : "Log out"}</span>
    </button>
  );
}
