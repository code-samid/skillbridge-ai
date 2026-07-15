"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Heart, MapPin, Users, Building2 } from "lucide-react";
import { useProject } from "@/hooks/useProjects";
import { useCreateApplication } from "@/hooks/useApplications";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToggleFavorite } from "@/hooks/useFavorites";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/get-error-message";
import { UserRole } from "@/types";
import { cn } from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: project, isLoading } = useProject(params.id);
  const { user } = useCurrentUser();
  const { toggle, isFavorited } = useToggleFavorite();
  const createApplication = useCreateApplication();

  const [coverLetter, setCoverLetter] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [applied, setApplied] = useState(false);

  if (isLoading || !project) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-text-muted">Loading project…</p>
      </main>
    );
  }

  const favorited = isFavorited({ project: params.id });

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createApplication.mutateAsync({
        project: params.id,
        coverLetter,
        proposedRate: Number(proposedRate),
      });
      toast.success("Application submitted!");
      setApplied(true);
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't submit your application"));
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Card className="p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-text-muted">
              <Building2 size={14} />
              {project.business.companyName}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-text-primary">
              {project.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-text-muted">
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {project.isRemote ? "Remote" : project.location}
              </span>
              <span className="flex items-center gap-1">
                <Users size={14} />
                {project.applicantCount} applicants
              </span>
              <Badge status="info">{project.category.name}</Badge>
            </div>
          </div>

          {user && (
            <button
              onClick={() => toggle({ project: params.id })}
              aria-label="Toggle favorite"
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border transition-colors",
                favorited ? "text-cta" : "text-text-muted hover:text-cta"
              )}
            >
              <Heart size={18} fill={favorited ? "currentColor" : "none"} />
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-border bg-hover-bg/50 px-5 py-4">
          <span className="text-sm text-text-secondary">Budget</span>
          <span className="font-mono text-xl font-semibold text-text-primary">
            €{project.budgetMin}–{project.budgetMax}
          </span>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold text-text-primary">Description</h2>
          <p className="mt-2 whitespace-pre-line text-text-secondary">{project.description}</p>
        </section>

        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-text-primary">Required skills</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.requiredSkills.map((skill) => (
              <Badge key={skill} status="neutral">
                {skill}
              </Badge>
            ))}
          </div>
        </section>

        {user?.role === UserRole.PROFESSIONAL && (
          <section className="mt-8 border-t border-border pt-6">
            <h2 className="font-display text-lg font-semibold text-text-primary">
              Apply to this project
            </h2>
            {applied ? (
              <p className="mt-3 text-sm text-success">
                Your application has been submitted. You can track its status from your dashboard.
              </p>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-text-primary">
                    Cover letter
                  </label>
                  <textarea
                    required
                    minLength={20}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    className="min-h-[120px] w-full resize-y rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand"
                    placeholder="Explain why you're a good fit for this project."
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-text-primary">
                    Your proposed rate (€/hr)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={proposedRate}
                    onChange={(e) => setProposedRate(e.target.value)}
                    className="w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand"
                  />
                </div>
                <Button type="submit" variant="cta" disabled={createApplication.isPending} className="w-full">
                  {createApplication.isPending ? "Submitting…" : "Submit application"}
                </Button>
              </form>
            )}
          </section>
        )}
      </Card>
    </main>
  );
}
