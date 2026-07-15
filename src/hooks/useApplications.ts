"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ApplicationStatus, type IApplication } from "@/types";

export type PopulatedApplication = Omit<IApplication, "professional" | "project"> & {
  professional: { _id: string; user: { name: string; avatarUrl?: string } };
  project: { _id: string; title: string; business: string; status: string };
};

interface ApplicationsResponse {
  success: true;
  data: { applications: PopulatedApplication[] };
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export function useApplications(params: { page?: number; project?: string } = {}) {
  return useQuery({
    queryKey: ["applications", params],
    queryFn: async () => {
      const { data } = await apiClient.get<ApplicationsResponse>("/applications", {
        params,
      });
      return data;
    },
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { project: string; coverLetter: string; proposedRate: number }) => {
      const { data } = await apiClient.post("/applications", input);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ApplicationStatus }) => {
      const { data } = await apiClient.patch(`/applications/${id}`, { status });
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });
}
