"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useProfessionals, type ProfessionalFilters } from "@/hooks/useProfessionals";
import { useProjects, type ProjectFilters } from "@/hooks/useProjects";
import { TalentFilters } from "@/components/explore/TalentFilters";
import { ProjectFiltersPanel } from "@/components/explore/ProjectFiltersPanel";
import { ProfessionalCard } from "@/components/explore/ProfessionalCard";
import { ProjectCard } from "@/components/explore/ProjectCard";
import { Pagination } from "@/components/ui/Pagination";
import { CardSkeleton, EmptyState } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

type Tab = "talent" | "projects";

export default function ExplorePage() {
  const [tab, setTab] = useState<Tab>("talent");
  const [search, setSearch] = useState("");
  const [talentFilters, setTalentFilters] = useState<ProfessionalFilters>({ page: 1, q: "" });
  const [projectFilters, setProjectFilters] = useState<ProjectFilters>({ page: 1, q: "" });

  const talentQuery = useProfessionals(talentFilters);
  const projectQuery = useProjects(projectFilters);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (tab === "talent") {
      setTalentFilters((prev) => ({ ...prev, q: search, page: 1 }));
    } else {
      setProjectFilters((prev) => ({ ...prev, q: search, page: 1 }));
    }
  }

  const isLoading = tab === "talent" ? talentQuery.isLoading : projectQuery.isLoading;
  const professionals = talentQuery.data?.data.professionals ?? [];
  const projects = projectQuery.data?.data.projects ?? [];
  const meta = tab === "talent" ? talentQuery.data?.meta : projectQuery.data?.meta;

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-text-primary">
          Explore SkillBridge AI
        </h1>
        <p className="mt-2 text-text-secondary">
          Search verified professionals or browse open projects.
        </p>
      </div>

      <div className="mb-6 flex gap-2 border-b border-border">
        {(["talent", "projects"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              tab === t
                ? "border-brand text-brand"
                : "border-transparent text-text-muted hover:text-text-primary"
            )}
          >
            {t === "talent" ? "Explore Talent" : "Browse Projects"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearchSubmit} className="mb-8 flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-input bg-card px-3.5">
          <Search size={16} className="text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "talent"
                ? "Search skills, e.g. 'Next.js', 'branding'"
                : "Search projects, e.g. 'mobile app'"
            }
            className="w-full bg-transparent py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
        </div>
      </form>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          {tab === "talent" ? (
            <TalentFilters filters={talentFilters} onChange={setTalentFilters} />
          ) : (
            <ProjectFiltersPanel filters={projectFilters} onChange={setProjectFilters} />
          )}
        </aside>

        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : tab === "talent" && professionals.length === 0 ? (
            <EmptyState
              title="No professionals match those filters"
              description="Try widening your budget range or clearing a filter."
            />
          ) : tab === "projects" && projects.length === 0 ? (
            <EmptyState
              title="No open projects match those filters"
              description="Check back soon, or try a broader search."
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {tab === "talent"
                ? professionals.map((pro) => (
                    <ProfessionalCard key={pro._id.toString()} professional={pro} />
                  ))
                : projects.map((project) => (
                    <ProjectCard key={project._id.toString()} project={project} />
                  ))}
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-10">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(page) =>
                  tab === "talent"
                    ? setTalentFilters((prev) => ({ ...prev, page }))
                    : setProjectFilters((prev) => ({ ...prev, page }))
                }
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
