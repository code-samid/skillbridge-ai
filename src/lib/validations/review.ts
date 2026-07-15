import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createReviewSchema = z.object({
  project: objectId,
  reviewee: objectId,
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(1000),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
