import "server-only";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/models";
import { verifyAccessToken, ACCESS_TOKEN_COOKIE } from "@/lib/auth";
import type { AuthUser } from "@/types";

/**
 * Resolves the currently authenticated user from the access-token cookie.
 * Returns null rather than throwing when unauthenticated, so callers can
 * decide whether to redirect, 401, or render a logged-out state.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = cookies().get(ACCESS_TOKEN_COOKIE)?.value;
  if (!token) return null;

  try {
    const payload = await verifyAccessToken(token);
    await connectToDatabase();
    const user = await UserModel.findById(payload.sub);
    if (!user || user.isRestricted) return null;

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
    };
  } catch {
    return null;
  }
}
