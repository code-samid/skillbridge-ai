"use client";

import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { IProfessional, ICategory } from "@/types";

export interface ProfessionalFilters {
  page?: number;
  limit?: number;
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  experienceLevel?: string;
  availability?: string;
  moderationStatus?: string;
  q?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export type PopulatedProfessional = Omit<IProfessional, "categories" | "user"> & {
  categories: ICategory[];
  user: { name: string; avatarUrl?: string };
};

interface ProfessionalsResponse {
  success: true;
  data: { professionals: PopulatedProfessional[] };
  meta: { page: number; limit: number; total: number; totalPages: number };
}

function toQueryParams(filters: ProfessionalFilters): Record<string, string> {
  const params: Record<string, string> = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      params[key] = String(value);
    }
  });
  return params;
}

export function useProfessionals(filters: ProfessionalFilters) {
  return useQuery({
    queryKey: ["professionals", filters],
    queryFn: async () => {
      const { data } = await apiClient.get<ProfessionalsResponse>("/professionals", {
        params: toQueryParams(filters),
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useProfessional(id: string | undefined) {
  return useQuery({
    queryKey: ["professional", id],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        success: true;
        data: { professional: PopulatedProfessional };
      }>(`/professionals/${id}`);
      return data.data.professional;
    },
    enabled: !!id,
  });
}

export function useUpdateProfessional() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Record<string, unknown> }) => {
      const { data } = await apiClient.patch(`/professionals/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professionals"] });
    },
  });
}
