import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createFavoriteSchema = z
  .object({
    professional: objectId.optional(),
    project: objectId.optional(),
  })
  .refine((data) => !!data.professional !== !!data.project, {
    message: "Provide exactly one of `professional` or `project`",
  });

export type CreateFavoriteInput = z.infer<typeof createFavoriteSchema>;
