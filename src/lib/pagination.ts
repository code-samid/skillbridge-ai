import type { SortOrder } from "mongoose";

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: SortOrder;
}

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

/**
 * Parses `page`, `limit`, `sortBy`, `sortOrder` from a URLSearchParams
 * instance with sane defaults and hard caps, so no endpoint can be asked
 * to return an unbounded result set.
 */
export function parsePagination(
  searchParams: URLSearchParams,
  defaultSortBy = "createdAt"
): PaginationParams {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const rawLimit = Number(searchParams.get("limit")) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, rawLimit), MAX_LIMIT);
  const sortBy = searchParams.get("sortBy") || defaultSortBy;
  const sortOrderParam = (searchParams.get("sortOrder") || "desc").toLowerCase();
  const sortOrder: SortOrder = sortOrderParam === "asc" ? 1 : -1;

  return { page, limit, skip: (page - 1) * limit, sortBy, sortOrder };
}

export function buildMeta(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
