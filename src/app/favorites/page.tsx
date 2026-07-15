"use client";

import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Skeleton";
import { Star, MapPin } from "lucide-react";

export default function FavoritesPage() {
  const { data: favorites, isLoading } = useFavorites();

  const professionalFavorites = favorites?.filter((f) => f.professional) ?? [];
  const projectFavorites = favorites?.filter((f) => f.project) ?? [];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Your favorites</h1>
      <p className="mt-2 text-text-secondary">Professionals and projects you've saved.</p>

      {isLoading ? (
        <p className="mt-8 text-text-muted">Loading…</p>
      ) : !favorites || favorites.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No favorites yet"
            description="Tap the heart icon on a professional or project in Explore to save it here."
          />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {professionalFavorites.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-xl font-semibold text-text-primary">
                Saved professionals
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {professionalFavorites.map((fav: any) => (
                  <Card key={fav._id.toString()} className="p-5">
                    <p className="font-display text-base font-semibold text-text-primary">
                      {fav.professional?.user?.name ?? "Professional"}
                    </p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {fav.professional?.headline}
                    </p>
                    <div className="mt-3 flex items-center gap-1 text-xs text-text-muted">
                      <MapPin size={13} />
                      {fav.professional?.location}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <span className="flex items-center gap-1 font-mono text-sm text-text-primary">
                        <Star size={13} className="text-cta" fill="currentColor" />
                        {fav.professional?.ratingAverage?.toFixed(1) ?? "New"}
                      </span>
                      <Link href={`/professionals/${fav.professional?._id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {projectFavorites.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-xl font-semibold text-text-primary">
                Saved projects
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {projectFavorites.map((fav: any) => (
                  <Card key={fav._id.toString()} className="p-5">
                    <p className="font-display text-base font-semibold text-text-primary">
                      {fav.project?.title}
                    </p>
                    <p className="mt-1 font-mono text-sm text-text-secondary">
                      €{fav.project?.budgetMin}–{fav.project?.budgetMax}
                    </p>
                    <div className="mt-4 flex justify-end border-t border-border pt-4">
                      <Link href={`/projects/${fav.project?._id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
