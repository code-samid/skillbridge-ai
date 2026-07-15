import "server-only";
import { cookies } from "next/headers";
import { verifyAccessToken, ACCESS_TOKEN_COOKIE } from "@/lib/auth";
import { UserModel } from "@/models";
import { UserRole, type AuthUser } from "@/types";

export class ApiAuthError extends Error {
  constructor(message: string, public status: 401 | 403 = 401) {
    super(message);
    this.name = "ApiAuthError";
  }
}

/**
 * Resolves + validates the current user for use inside a Route Handler.
 * Throws ApiAuthError (caught by handleApiError) rather than returning
 * null, so every protected route can just `const user = await requireAuth()`
 * without repeating the same null-check/401 boilerplate everywhere.
 */
export async function requireAuth(): Promise<AuthUser & { tokenVersion: number }> {
  const token = cookies().get(ACCESS_TOKEN_COOKIE)?.value;
  if (!token) {
    throw new ApiAuthError("Authentication required");
  }

  let payload;
  try {
    payload = await verifyAccessToken(token);
  } catch {
    throw new ApiAuthError("Session expired, please log in again");
  }

  const user = await UserModel.findById(payload.sub);
  if (!user || user.isRestricted) {
    throw new ApiAuthError("Account is unavailable", 403);
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    tokenVersion: user.refreshTokenVersion,
  };
}

/** Convenience wrapper: requireAuth() + assert the user's role is allowed. */
export async function requireRole(
  ...roles: UserRole[]
): Promise<AuthUser & { tokenVersion: number }> {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    throw new ApiAuthError(
      `This action requires one of the following roles: ${roles.join(", ")}`,
      403
    );
  }
  return user;
}
