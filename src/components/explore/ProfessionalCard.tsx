"use client";

import Link from "next/link";
import { Heart, MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToggleFavorite } from "@/hooks/useFavorites";
import type { PopulatedProfessional } from "@/hooks/useProfessionals";
import { cn } from "@/lib/utils";

export function ProfessionalCard({ professional }: { professional: PopulatedProfessional }) {
  const { isAuthenticated } = useCurrentUser();
  const { toggle, isFavorited } = useToggleFavorite();
  const id = professional._id.toString();
  const favorited = isFavorited({ professional: id });

  const initials = professional.user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 font-display text-sm font-semibold text-brand">
          {initials}
        </div>
        {isAuthenticated && (
          <button
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            onClick={() => toggle({ professional: id })}
            className={cn(
              "transition-colors",
              favorited ? "text-cta" : "text-text-muted hover:text-cta"
            )}
          >
            <Heart size={18} fill={favorited ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <h3 className="mt-4 font-display text-base font-semibold text-text-primary">
        {professional.user.name}
      </h3>
      <p className="line-clamp-1 text-sm text-text-secondary">{professional.headline}</p>

      <div className="mt-3 flex items-center gap-1 text-xs text-text-muted">
        <MapPin size={13} />
        {professional.location}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {professional.skills.slice(0, 3).map((skill) => (
          <Badge key={skill} status="neutral">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="flex items-center gap-1 font-mono text-sm font-medium text-text-primary">
          <Star size={14} className="text-cta" fill="currentColor" />
          {professional.ratingAverage > 0 ? professional.ratingAverage.toFixed(1) : "New"}
        </span>
        <span className="font-mono text-sm font-semibold text-text-primary">
          €{professional.hourlyRate}/hr
        </span>
      </div>

      <Link href={`/professionals/${id}`}>
        <Button variant="primary" size="sm" className="mt-4 w-full">
          View profile
        </Button>
      </Link>
    </Card>
  );
}
