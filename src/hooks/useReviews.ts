"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { IReview } from "@/types";

export type PopulatedReview = Omit<IReview, "reviewer" | "reviewee" | "project"> & {
  reviewer: { name: string; avatarUrl?: string };
  reviewee: { name: string };
  project: { title: string };
};

export function useReviews(revieweeId: string | undefined) {
  return useQuery({
    queryKey: ["reviews", revieweeId],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        success: true;
        data: { reviews: PopulatedReview[] };
      }>("/reviews", { params: { reviewee: revieweeId, limit: 20 } });
      return data.data.reviews;
    },
    enabled: !!revieweeId,
  });
}
