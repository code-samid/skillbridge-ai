"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { ICategory } from "@/types";

interface CategoriesResponse {
  success: true;
  data: { categories: ICategory[] };
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await apiClient.get<CategoriesResponse>("/categories");
      return data.data.categories;
    },
    staleTime: 5 * 60 * 1000,
  });
}
