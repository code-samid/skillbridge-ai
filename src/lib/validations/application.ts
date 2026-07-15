import { z } from "zod";
import { ApplicationStatus } from "@/types";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createApplicationSchema = z.object({
  project: objectId,
  coverLetter: z.string().trim().min(20).max(2000),
  proposedRate: z.number().min(0),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;

export const updateApplicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
});

export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
