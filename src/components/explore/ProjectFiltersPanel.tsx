"use client";

import { useCategories } from "@/hooks/useCategories";
import type { ProjectFilters } from "@/hooks/useProjects";

interface Props {
  filters: ProjectFilters;
  onChange: (filters: ProjectFilters) => void;
}

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-text-primary outline-none focus:border-brand";

export function ProjectFiltersPanel({ filters, onChange }: Props) {
  const { data: categories } = useCategories();

  function update(partial: Partial<ProjectFilters>) {
    onChange({ ...filters, ...partial, page: 1 });
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">Category</label>
        <select
          className={inputClass}
          value={filters.category ?? ""}
          onChange={(e) => update({ category: e.target.value || undefined })}
        >
          <option value="">All categories</option>
          {categories?.map((cat) => (
            <option key={cat._id.toString()} value={cat._id.toString()}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">Location</label>
        <input
          type="text"
          placeholder="e.g. Helsinki"
          className={inputClass}
          value={filters.location ?? ""}
          onChange={(e) => update({ location: e.target.value || undefined })}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">
          Budget (€)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            className={inputClass}
            value={filters.minBudget ?? ""}
            onChange={(e) =>
              update({ minBudget: e.target.value ? Number(e.target.value) : undefined })
            }
          />
          <span className="text-text-muted">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            className={inputClass}
            value={filters.maxBudget ?? ""}
            onChange={(e) =>
              update({ maxBudget: e.target.value ? Number(e.target.value) : undefined })
            }
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-text-primary">
        <input
          type="checkbox"
          checked={filters.isRemote ?? false}
          onChange={(e) => update({ isRemote: e.target.checked || undefined })}
          className="h-4 w-4 rounded border-input accent-brand"
        />
        Remote only
      </label>
    </div>
  );
}
