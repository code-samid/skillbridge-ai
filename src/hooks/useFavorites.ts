"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { IFavorite } from "@/types";

interface FavoritesResponse {
  success: true;
  data: { favorites: IFavorite[] };
}

export function useFavorites() {
  const { isAuthenticated } = useCurrentUser();
  return useQuery({
    queryKey: ["favorites"],
    queryFn: async () => {
      const { data } = await apiClient.get<FavoritesResponse>("/favorites", {
        params: { limit: 50 },
      });
      return data.data.favorites;
    },
    enabled: isAuthenticated,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const { data: favorites } = useFavorites();

  const addFavorite = useMutation({
    mutationFn: async (target: { professional?: string; project?: string }) => {
      await apiClient.post("/favorites", target);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  const removeFavorite = useMutation({
    mutationFn: async (favoriteId: string) => {
      await apiClient.delete(`/favorites/${favoriteId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  function isFavorited(target: { professional?: string; project?: string }): boolean {
    if (!favorites) return false;
    return favorites.some((f) => {
      const favProfessionalId =
        typeof f.professional === "string" ? f.professional : f.professional?.toString();
      const favProjectId = typeof f.project === "string" ? f.project : f.project?.toString();
      return (
        (target.professional && favProfessionalId === target.professional) ||
        (target.project && favProjectId === target.project)
      );
    });
  }

  function getFavoriteId(target: { professional?: string; project?: string }): string | null {
    if (!favorites) return null;
    const match = favorites.find((f) => {
      const favProfessionalId =
        typeof f.professional === "string" ? f.professional : f.professional?.toString();
      const favProjectId = typeof f.project === "string" ? f.project : f.project?.toString();
      return (
        (target.professional && favProfessionalId === target.professional) ||
        (target.project && favProjectId === target.project)
      );
    });
    return match ? match._id.toString() : null;
  }

  function toggle(target: { professional?: string; project?: string }) {
    const existingId = getFavoriteId(target);
    if (existingId) {
      removeFavorite.mutate(existingId);
    } else {
      addFavorite.mutate(target);
    }
  }

  return { toggle, isFavorited, isPending: addFavorite.isPending || removeFavorite.isPending };
}
