"use client";

import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { IProject, ICategory } from "@/types";

export interface ProjectFilters {
  page?: number;
  limit?: number;
  category?: string;
  location?: string;
  minBudget?: number;
  maxBudget?: number;
  isRemote?: boolean;
  status?: string;
  moderationStatus?: string;
  mine?: boolean;
  q?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export type PopulatedProject = Omit<IProject, "category" | "business"> & {
  category: ICategory;
  business: { companyName: string; logoUrl?: string; location: string };
};

interface ProjectsResponse {
  success: true;
  data: { projects: PopulatedProject[] };
  meta: { page: number; limit: number; total: number; totalPages: number };
}

function toQueryParams(filters: ProjectFilters): Record<string, string> {
  const params: Record<string, string> = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      params[key] = String(value);
    }
  });
  return params;
}

export function useProjects(filters: ProjectFilters) {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: async () => {
      const { data } = await apiClient.get<ProjectsResponse>("/projects", {
        params: toQueryParams(filters),
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: true; data: { project: PopulatedProject } }>(
        `/projects/${id}`
      );
      return data.data.project;
    },
    enabled: !!id,
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Record<string, unknown> }) => {
      const { data } = await apiClient.patch(`/projects/${id}`, input);
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", variables.id] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (projectId: string) => {
      await apiClient.delete(`/projects/${projectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
