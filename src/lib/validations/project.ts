import { z } from "zod";
import { ProjectStatus } from "@/types";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createProjectSchema = z
  .object({
    title: z.string().trim().min(5).max(140),
    description: z.string().trim().min(30).max(5000),
    category: objectId,
    budgetMin: z.number().min(0),
    budgetMax: z.number().min(0),
    currency: z.string().length(3).default("EUR"),
    location: z.string().trim().min(2).max(120),
    isRemote: z.boolean().default(false),
    requiredSkills: z.array(z.string().trim().min(1).max(40)).max(25).default([]),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: "budgetMax must be greater than or equal to budgetMin",
    path: ["budgetMax"],
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  title: z.string().trim().min(5).max(140).optional(),
  description: z.string().trim().min(30).max(5000).optional(),
  category: objectId.optional(),
  budgetMin: z.number().min(0).optional(),
  budgetMax: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
  location: z.string().trim().min(2).max(120).optional(),
  isRemote: z.boolean().optional(),
  requiredSkills: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
  status: z.nativeEnum(ProjectStatus).optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const projectQuerySchema = z.object({
  category: objectId.optional(),
  location: z.string().trim().max(120).optional(),
  minBudget: z.coerce.number().min(0).optional(),
  maxBudget: z.coerce.number().min(0).optional(),
  isRemote: z.coerce.boolean().optional(),
  status: z.nativeEnum(ProjectStatus).optional(),
  q: z.string().trim().max(120).optional(),
});

export type ProjectQuery = z.infer<typeof projectQuerySchema>;
