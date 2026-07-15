"use client";

import { useCategories } from "@/hooks/useCategories";
import type { ProfessionalFilters } from "@/hooks/useProfessionals";
import { EXPERIENCE_LEVELS } from "@/types";

interface Props {
  filters: ProfessionalFilters;
  onChange: (filters: ProfessionalFilters) => void;
}

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-text-primary outline-none focus:border-brand";

export function TalentFilters({ filters, onChange }: Props) {
  const { data: categories } = useCategories();

  function update(partial: Partial<ProfessionalFilters>) {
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
          Hourly rate (€)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            className={inputClass}
            value={filters.minPrice ?? ""}
            onChange={(e) =>
              update({ minPrice: e.target.value ? Number(e.target.value) : undefined })
            }
          />
          <span className="text-text-muted">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            className={inputClass}
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              update({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
            }
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">
          Minimum rating
        </label>
        <select
          className={inputClass}
          value={filters.minRating ?? ""}
          onChange={(e) =>
            update({ minRating: e.target.value ? Number(e.target.value) : undefined })
          }
        >
          <option value="">Any rating</option>
          {[4.5, 4, 3.5, 3].map((r) => (
            <option key={r} value={r}>
              {r}+ stars
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">Experience</label>
        <select
          className={inputClass}
          value={filters.experienceLevel ?? ""}
          onChange={(e) => update({ experienceLevel: e.target.value || undefined })}
        >
          <option value="">Any level</option>
          {EXPERIENCE_LEVELS.map((level) => (
            <option key={level} value={level} className="capitalize">
              {level}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-primary">
          Availability
        </label>
        <select
          className={inputClass}
          value={filters.availability ?? ""}
          onChange={(e) => update({ availability: e.target.value || undefined })}
        >
          <option value="">Any</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>
    </div>
  );
}
