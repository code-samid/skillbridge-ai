import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createMessageSchema = z.object({
  recipient: objectId,
  content: z.string().trim().min(1).max(4000),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;

/** Deterministic conversation id: sorted user ids joined with an underscore. */
export function buildConversationId(userIdA: string, userIdB: string): string {
  return [userIdA, userIdB].sort().join("_");
}
