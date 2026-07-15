"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Search } from "lucide-react";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/Skeleton";
import { ProjectStatus, ModerationStatus } from "@/types";

function statusBadge(status: ProjectStatus) {
  const map: Record<ProjectStatus, { label: string; tone: "success" | "info" | "neutral" | "danger" }> = {
    [ProjectStatus.OPEN]: { label: "Open", tone: "success" },
    [ProjectStatus.IN_PROGRESS]: { label: "In progress", tone: "info" },
    [ProjectStatus.COMPLETED]: { label: "Completed", tone: "neutral" },
    [ProjectStatus.CANCELLED]: { label: "Cancelled", tone: "danger" },
  };
  return map[status];
}

function moderationBadge(status: ModerationStatus) {
  const map: Record<ModerationStatus, { label: string; tone: "success" | "warning" | "danger" }> = {
    [ModerationStatus.APPROVED]: { label: "Approved", tone: "success" },
    [ModerationStatus.PENDING]: { label: "Pending review", tone: "warning" },
    [ModerationStatus.REJECTED]: { label: "Rejected", tone: "danger" },
  };
  return map[status];
}

export default function ManageServicesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const { data, isLoading } = useProjects({ mine: true, page, q: query, limit: 10 });
  const deleteProject = useDeleteProject();

  const projects = data?.data.projects ?? [];
  const meta = data?.meta;

  function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
    deleteProject.mutate(id, {
      onSuccess: () => toast.success("Project deleted"),
      onError: () => toast.error("Couldn't delete this project"),
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-text-primary">
            Manage projects
          </h1>
          <p className="mt-2 text-text-secondary">
            Every project you've posted, and its current review status.
          </p>
        </div>
        <Link href="/services/add">
          <Button variant="cta">
            <Plus size={16} />
            Post a project
          </Button>
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search);
          setPage(1);
        }}
        className="mb-6 flex max-w-sm items-center gap-2 rounded-lg border border-input bg-card px-3.5"
      >
        <Search size={16} className="text-text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your projects"
          className="w-full bg-transparent py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
        />
      </form>

      {isLoading ? (
        <p className="text-text-muted">Loading…</p>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Post your first project to start receiving applications."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl2 border border-border bg-card shadow-soft">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-text-muted">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Budget</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Review</th>
                <th className="px-5 py-3 font-medium">Applicants</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => {
                const id = project._id.toString();
                const sBadge = statusBadge(project.status);
                const mBadge = moderationBadge(project.moderationStatus);
                return (
                  <tr key={id} className="border-b border-border last:border-0">
                    <td className="px-5 py-3.5 font-medium text-text-primary">
                      {project.title}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-text-secondary">
                      €{project.budgetMin}–{project.budgetMax}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge status={sBadge.tone}>{sBadge.label}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge status={mBadge.tone}>{mBadge.label}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-text-secondary">{project.applicantCount}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Link href={`/services/manage/${id}/edit`}>
                          <button
                            aria-label="Edit project"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-hover-bg hover:text-text-primary"
                          >
                            <Pencil size={15} />
                          </button>
                        </Link>
                        <button
                          aria-label="Delete project"
                          onClick={() => handleDelete(id, project.title)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-danger-bg/15 hover:text-danger"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-8">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </main>
  );
}
