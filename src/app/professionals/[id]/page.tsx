"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Heart, MapPin, Star, Clock, MessageCircle, ExternalLink } from "lucide-react";
import { useProfessional } from "@/hooks/useProfessionals";
import { useReviews } from "@/hooks/useReviews";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToggleFavorite } from "@/hooks/useFavorites";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function ProfessionalDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: professional, isLoading } = useProfessional(params.id);
  const { user } = useCurrentUser();
  const { toggle, isFavorited } = useToggleFavorite();
  const professionalUserId =
    typeof professional?.user === "object" ? (professional.user as { _id?: string })._id : undefined;
  const { data: reviews } = useReviews(professionalUserId as string | undefined);

  if (isLoading || !professional) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-text-muted">Loading profile…</p>
      </main>
    );
  }

  const favorited = isFavorited({ professional: params.id });
  const displayUser = professional.user as unknown as { name: string; avatarUrl?: string };
  const isOwnProfile = user && professionalUserId === user.id;

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Card className="p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 font-display text-xl font-semibold text-brand">
              {displayUser.name
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-text-primary">
                {displayUser.name}
              </h1>
              <p className="text-text-secondary">{professional.headline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-text-muted">
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {professional.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {professional.availability}
                </span>
                <span className="flex items-center gap-1 font-mono text-text-primary">
                  <Star size={14} className="text-cta" fill="currentColor" />
                  {professional.ratingAverage > 0
                    ? `${professional.ratingAverage.toFixed(1)} (${professional.ratingCount})`
                    : "No reviews yet"}
                </span>
              </div>
            </div>
          </div>

          {!isOwnProfile && (
            <div className="flex shrink-0 gap-2">
              {user && (
                <button
                  onClick={() => toggle({ professional: params.id })}
                  aria-label="Toggle favorite"
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg border border-border transition-colors",
                    favorited ? "text-cta" : "text-text-muted hover:text-cta"
                  )}
                >
                  <Heart size={18} fill={favorited ? "currentColor" : "none"} />
                </button>
              )}
              {user && professionalUserId && (
                <Link href={`/messages?with=${professionalUserId}`}>
                  <Button variant="primary">
                    <MessageCircle size={16} />
                    Message
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-border bg-hover-bg/50 px-5 py-4">
          <span className="text-sm text-text-secondary">Hourly rate</span>
          <span className="font-mono text-xl font-semibold text-text-primary">
            €{professional.hourlyRate}/hr
          </span>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold text-text-primary">About</h2>
          <p className="mt-2 whitespace-pre-line text-text-secondary">{professional.bio}</p>
        </section>

        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-text-primary">Skills</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {professional.skills.map((skill) => (
              <Badge key={skill} status="neutral">
                {skill}
              </Badge>
            ))}
          </div>
        </section>

        {professional.portfolioUrls.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold text-text-primary">Portfolio</h2>
            <ul className="mt-2 space-y-1.5">
              {professional.portfolioUrls.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-brand hover:underline"
                  >
                    {url}
                    <ExternalLink size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-8 border-t border-border pt-6">
          <h2 className="font-display text-lg font-semibold text-text-primary">Reviews</h2>
          {!reviews || reviews.length === 0 ? (
            <p className="mt-2 text-sm text-text-muted">No reviews yet.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.map((review) => (
                <div key={review._id.toString()} className="rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-text-primary">{review.reviewer.name}</p>
                    <span className="flex items-center gap-1 font-mono text-sm text-text-primary">
                      <Star size={13} className="text-cta" fill="currentColor" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-text-secondary">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </Card>
    </main>
  );
}
