"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import type { AuthUser } from "@/types";

interface MeResponse {
  success: true;
  data: {
    user: AuthUser;
  };
}

export function useCurrentUser() {
  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const { data } = await apiClient.get<MeResponse>("/auth/me");
      return data.data.user;
    },
    retry: false,
  });

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isAuthenticated: !!query.data,
  };
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return async () => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      // Remove all cached auth data
      queryClient.removeQueries({ queryKey: ["auth", "me"] });

      // Optional but recommended
      queryClient.clear();

      // Redirect immediately
      router.replace("/login");
      router.refresh();
    }
  };
}