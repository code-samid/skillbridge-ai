import { z } from "zod";
import { EXPERIENCE_LEVELS } from "@/types";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const updateProfessionalSchema = z.object({
  headline: z.string().trim().min(4).max(120).optional(),
  bio: z.string().trim().min(20).max(3000).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).min(1).max(25).optional(),
  categories: z.array(objectId).max(10).optional(),
  hourlyRate: z.number().min(0).max(1000).optional(),
  currency: z.string().length(3).optional(),
  location: z.string().trim().min(2).max(120).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
  yearsOfExperience: z.number().int().min(0).max(60).optional(),
  portfolioUrls: z.array(z.string().url()).max(10).optional(),
  availability: z.enum(["available", "busy", "unavailable"]).optional(),
});

export type UpdateProfessionalInput = z.infer<typeof updateProfessionalSchema>;

export const professionalQuerySchema = z.object({
  category: objectId.optional(),
  location: z.string().trim().max(120).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
  availability: z.enum(["available", "busy", "unavailable"]).optional(),
  q: z.string().trim().max(120).optional(),
});

export type ProfessionalQuery = z.infer<typeof professionalQuerySchema>;
