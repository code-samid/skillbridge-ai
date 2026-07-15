"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Send, Star, CheckCircle2, Clock } from "lucide-react";
import { useApplications } from "@/hooks/useApplications";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ApplicationStatus } from "@/types";

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  [ApplicationStatus.PENDING]: "rgb(245 158 11)",
  [ApplicationStatus.ACCEPTED]: "rgb(16 185 129)",
  [ApplicationStatus.REJECTED]: "rgb(244 63 94)",
  [ApplicationStatus.WITHDRAWN]: "rgb(100 116 139)",
};

export function ProfessionalDashboard() {
  const { user } = useCurrentUser();
  const { data: applicationsData } = useApplications({ page: 1 });
  const applications = applicationsData?.data.applications ?? [];

  const pending = applications.filter((a) => a.status === ApplicationStatus.PENDING).length;
  const accepted = applications.filter((a) => a.status === ApplicationStatus.ACCEPTED).length;

  const statusCounts = Object.values(ApplicationStatus).map((status) => ({
    name: status,
    value: applications.filter((a) => a.status === status).length,
  }));
  const hasApplicationData = statusCounts.some((s) => s.value > 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <StatCard label="Applications sent" value={applications.length} icon={<Send size={20} />} />
        <StatCard label="Pending" value={pending} icon={<Clock size={20} />} />
        <StatCard label="Accepted" value={accepted} icon={<CheckCircle2 size={20} />} />
        <StatCard label="Profile" value={user ? "Active" : "—"} icon={<Star size={20} />} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Your application outcomes
          </h3>
          {hasApplicationData ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusCounts.filter((s) => s.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {statusCounts
                    .filter((s) => s.value > 0)
                    .map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name as ApplicationStatus]} />
                    ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="mt-8 text-center text-sm text-text-muted">
              Apply to a project from Explore to see your outcomes tracked here.
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Recent applications
          </h3>
          {applications.length === 0 ? (
            <p className="mt-4 text-sm text-text-muted">
              You haven't applied to any projects yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {applications.slice(0, 5).map((app) => (
                <li
                  key={app._id.toString()}
                  className="flex items-center justify-between rounded-lg border border-border p-3.5"
                >
                  <p className="text-sm font-medium text-text-primary">{app.project.title}</p>
                  <Badge
                    status={
                      app.status === ApplicationStatus.ACCEPTED
                        ? "success"
                        : app.status === ApplicationStatus.REJECTED
                        ? "danger"
                        : "warning"
                    }
                  >
                    {app.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
