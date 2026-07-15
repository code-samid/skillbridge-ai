"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, type IBusiness, type ICategory, type IProfessional } from "@/types";

type PopulatedMyProfessional = Omit<IProfessional, "categories"> & { categories: ICategory[] };

export function useMyProfessional() {
  const { user } = useCurrentUser();
  return useQuery({
    queryKey: ["professionals", "me"],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        success: true;
        data: { professional: PopulatedMyProfessional };
      }>("/professionals/me");
      return data.data.professional;
    },
    enabled: user?.role === UserRole.PROFESSIONAL,
  });
}

export function useMyBusiness() {
  const { user } = useCurrentUser();
  return useQuery({
    queryKey: ["businesses", "me"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: true; data: { business: IBusiness } }>(
        "/businesses/me"
      );
      return data.data.business;
    },
    enabled: user?.role === UserRole.BUSINESS,
  });
}

export function useUpdateMyProfessional() {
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

export function useUpdateMyBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Record<string, unknown> }) => {
      const { data } = await apiClient.patch(`/businesses/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
}
