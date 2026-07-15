"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { BusinessDashboard } from "@/components/dashboard/BusinessDashboard";
import { ProfessionalDashboard } from "@/components/dashboard/ProfessionalDashboard";
import { UserRole } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && user?.role === UserRole.ADMIN) {
      router.replace("/dashboard/admin");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12">
        <p className="text-text-muted">Loading your dashboard…</p>
      </main>
    );
  }

  if (user.role === UserRole.ADMIN) {
    return null; // redirecting
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">
        Welcome back, {user.name.split(" ")[0]}
      </h1>
      <p className="mt-2 text-text-secondary">
        {user.role === UserRole.BUSINESS
          ? "Here's how your posted projects are performing."
          : "Here's how your applications are performing."}
      </p>

      <div className="mt-8">
        {user.role === UserRole.BUSINESS ? <BusinessDashboard /> : <ProfessionalDashboard />}
      </div>
    </main>
  );
}
