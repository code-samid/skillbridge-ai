"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { Users, Briefcase, FileCheck2, Star } from "lucide-react";
import { useProfessionals, useUpdateProfessional } from "@/hooks/useProfessionals";
import { useProjects, useUpdateProject } from "@/hooks/useProjects";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Skeleton";
import { ModerationStatus } from "@/types";

export default function AdminDashboardPage() {
  const { data: approvedPros } = useProfessionals({ limit: 1, moderationStatus: ModerationStatus.APPROVED });
  const { data: pendingPros } = useProfessionals({ limit: 20, moderationStatus: ModerationStatus.PENDING });
  const { data: approvedProjects } = useProjects({ limit: 1, moderationStatus: ModerationStatus.APPROVED });
  const { data: pendingProjects } = useProjects({ limit: 20, moderationStatus: ModerationStatus.PENDING, status: undefined });

  const updateProfessional = useUpdateProfessional();
  const updateProject = useUpdateProject();

  const professionalsTotal = approvedPros?.meta.total ?? 0;
  const projectsTotal = approvedProjects?.meta.total ?? 0;
  const pendingProsList = pendingPros?.data.professionals ?? [];
  const pendingProjectsList = pendingProjects?.data.projects ?? [];

  const chartData = [
    { name: "Professionals", value: professionalsTotal },
    { name: "Projects", value: projectsTotal },
    { name: "Pending pros", value: pendingProsList.length },
    { name: "Pending projects", value: pendingProjectsList.length },
  ];

  function moderateProfessional(id: string, status: ModerationStatus) {
    updateProfessional.mutate(
      { id, input: { moderationStatus: status } },
      {
        onSuccess: () => toast.success(`Professional ${status}`),
        onError: () => toast.error("Couldn't update this profile"),
      }
    );
  }

  function moderateProject(id: string, status: ModerationStatus) {
    updateProject.mutate(
      { id, input: { moderationStatus: status } },
      {
        onSuccess: () => toast.success(`Project ${status}`),
        onError: () => toast.error("Couldn't update this project"),
      }
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Admin dashboard</h1>
      <p className="mt-2 text-text-secondary">Platform health and moderation queue.</p>

      <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
        <StatCard label="Approved professionals" value={professionalsTotal} icon={<Users size={20} />} />
        <StatCard label="Open projects" value={projectsTotal} icon={<Briefcase size={20} />} />
        <StatCard label="Pending professionals" value={pendingProsList.length} icon={<FileCheck2 size={20} />} />
        <StatCard label="Pending projects" value={pendingProjectsList.length} icon={<Star size={20} />} />
      </div>

      <Card className="mt-8 p-6">
        <h3 className="font-display text-lg font-semibold text-text-primary">Platform overview</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="rgb(var(--color-text-muted))" />
            <YAxis tick={{ fontSize: 12 }} stroke="rgb(var(--color-text-muted))" />
            <Tooltip />
            <Bar dataKey="value" fill="rgb(var(--color-teal))" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Professionals awaiting review
          </h3>
          {pendingProsList.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="All caught up" description="No professional profiles waiting for review." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {pendingProsList.map((pro) => (
                <li
                  key={pro._id.toString()}
                  className="flex items-center justify-between rounded-lg border border-border p-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">{pro.user.name}</p>
                    <p className="text-xs text-text-muted">{pro.headline}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => moderateProfessional(pro._id.toString(), ModerationStatus.APPROVED)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => moderateProfessional(pro._id.toString(), ModerationStatus.REJECTED)}
                    >
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Projects awaiting review
          </h3>
          {pendingProjectsList.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="All caught up" description="No projects waiting for review." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {pendingProjectsList.map((project) => (
                <li
                  key={project._id.toString()}
                  className="flex items-center justify-between rounded-lg border border-border p-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">{project.title}</p>
                    <p className="text-xs text-text-muted">{project.business.companyName}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => moderateProject(project._id.toString(), ModerationStatus.APPROVED)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => moderateProject(project._id.toString(), ModerationStatus.REJECTED)}
                    >
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </main>
  );
}
