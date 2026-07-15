import { z } from "zod";

export const updateBusinessSchema = z.object({
  companyName: z.string().trim().min(2).max(120).optional(),
  industry: z.string().trim().min(2).max(80).optional(),
  website: z.string().url().optional(),
  logoUrl: z.string().url().optional(),
  description: z.string().trim().min(20).max(2000).optional(),
  location: z.string().trim().min(2).max(120).optional(),
  companySize: z.string().trim().max(40).optional(),
});

export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;
