"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { Briefcase, Users, Clock, CheckCircle2 } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useApplications, useUpdateApplicationStatus } from "@/hooks/useApplications";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ApplicationStatus, ProjectStatus } from "@/types";

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  [ApplicationStatus.PENDING]: "rgb(245 158 11)",
  [ApplicationStatus.ACCEPTED]: "rgb(16 185 129)",
  [ApplicationStatus.REJECTED]: "rgb(244 63 94)",
  [ApplicationStatus.WITHDRAWN]: "rgb(100 116 139)",
};

export function BusinessDashboard() {
  const { data: projectsData } = useProjects({ mine: true, limit: 100 });
  const { data: applicationsData } = useApplications({ page: 1 });
  const updateStatus = useUpdateApplicationStatus();

  const projects = projectsData?.data.projects ?? [];
  const applications = applicationsData?.data.applications ?? [];

  const openProjects = projects.filter((p) => p.status === ProjectStatus.OPEN).length;
  const totalApplicants = projects.reduce((sum, p) => sum + p.applicantCount, 0);

  const statusCounts = Object.values(ApplicationStatus).map((status) => ({
    name: status,
    value: applications.filter((a) => a.status === status).length,
  }));
  const hasApplicationData = statusCounts.some((s) => s.value > 0);

  function handleDecision(id: string, status: ApplicationStatus) {
    updateStatus.mutate(
      { id, status },
      {
        onSuccess: () => toast.success(`Application ${status}`),
        onError: () => toast.error("Couldn't update this application"),
      }
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <StatCard label="Projects posted" value={projects.length} icon={<Briefcase size={20} />} />
        <StatCard label="Open projects" value={openProjects} icon={<Clock size={20} />} />
        <StatCard label="Total applicants" value={totalApplicants} icon={<Users size={20} />} />
        <StatCard
          label="Accepted applications"
          value={applications.filter((a) => a.status === ApplicationStatus.ACCEPTED).length}
          icon={<CheckCircle2 size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Application status breakdown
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
              No applications yet — once professionals apply, the breakdown appears here.
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Recent applications
          </h3>
          {applications.length === 0 ? (
            <p className="mt-4 text-sm text-text-muted">No applications received yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {applications.slice(0, 5).map((app) => (
                <li
                  key={app._id.toString()}
                  className="flex flex-col gap-2 rounded-lg border border-border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {app.professional.user.name}
                    </p>
                    <p className="text-xs text-text-muted">for &ldquo;{app.project.title}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-2">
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
                    {app.status === ApplicationStatus.PENDING && (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleDecision(app._id.toString(), ApplicationStatus.ACCEPTED)}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDecision(app._id.toString(), ApplicationStatus.REJECTED)}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
