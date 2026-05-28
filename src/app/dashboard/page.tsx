"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useIdentity } from "@/contexts/IdentityContext";

/**
 * /dashboard — Role-based redirect.
 * Detects user role and redirects to /client or /freelancer dashboard.
 * Defaults to /freelancer for guests.
 */
export default function DashboardRedirect() {
  const router = useRouter();
  const { role } = useIdentity();

  useEffect(() => {
    if (role === "client") {
      router.replace("/client");
    } else {
      router.replace("/freelancer");
    }
  }, [role, router]);

  return (
    <div className="min-h-screen bg-[--color-bg] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-[--color-accent] border-t-transparent rounded-full animate-spin-slow" />
        <p className="text-sm text-[--color-text-muted]">
          Loading your dashboard...
        </p>
      </div>
    </div>
  );
}
