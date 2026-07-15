"use client";

import Link from "next/link";
import { Heart, MapPin, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToggleFavorite } from "@/hooks/useFavorites";
import type { PopulatedProject } from "@/hooks/useProjects";
import { cn } from "@/lib/utils";

export function ProjectCard({ project }: { project: PopulatedProject }) {
  const { isAuthenticated } = useCurrentUser();
  const { toggle, isFavorited } = useToggleFavorite();
  const id = project._id.toString();
  const favorited = isFavorited({ project: id });

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-text-muted">{project.business.companyName}</p>
          <h3 className="mt-1 font-display text-base font-semibold text-text-primary">
            {project.title}
          </h3>
        </div>
        {isAuthenticated && (
          <button
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            onClick={() => toggle({ project: id })}
            className={cn(
              "shrink-0 transition-colors",
              favorited ? "text-cta" : "text-text-muted hover:text-cta"
            )}
          >
            <Heart size={18} fill={favorited ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-text-secondary">{project.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <MapPin size={13} />
          {project.isRemote ? "Remote" : project.location}
        </span>
        <span className="flex items-center gap-1">
          <Users size={13} />
          {project.applicantCount} applicants
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.requiredSkills.slice(0, 3).map((skill) => (
          <Badge key={skill} status="neutral">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="font-mono text-sm font-semibold text-text-primary">
          €{project.budgetMin}–{project.budgetMax}
        </span>
        <Badge status="info">{project.category.name}</Badge>
      </div>

      <Link href={`/projects/${id}`}>
        <Button variant="primary" size="sm" className="mt-4 w-full">
          View project
        </Button>
      </Link>
    </Card>
  );
}
