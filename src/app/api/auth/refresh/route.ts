import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/models";
import {
  verifyRefreshToken,
  signAccessToken,
  accessCookieOptions,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    if (!refreshToken) {
      return apiError("No refresh token provided", "NO_REFRESH_TOKEN", 401);
    }

    const payload = await verifyRefreshToken(refreshToken);

    await connectToDatabase();
    const user = await UserModel.findById(payload.sub);

    if (!user || user.isRestricted) {
      return apiError("Session is no longer valid", "SESSION_INVALID", 401);
    }

    // If refreshTokenVersion was bumped (e.g. password change, forced logout
    // on all devices), a stale refresh token must be rejected even if its
    // signature and expiry are still valid.
    if (user.refreshTokenVersion !== payload.tokenVersion) {
      return apiError("Session has been revoked", "SESSION_REVOKED", 401);
    }

    const newAccessToken = await signAccessToken({
      sub: user._id.toString(),
      role: user.role,
      tokenVersion: user.refreshTokenVersion,
    });

    const response = apiSuccess({ refreshed: true });
    response.cookies.set(ACCESS_TOKEN_COOKIE, newAccessToken, accessCookieOptions());

    return response;
  } catch (error) {
    // A jose verification failure (bad signature / expired) lands here.
    if (error instanceof Error && error.name.startsWith("JWT")) {
      return apiError("Invalid or expired refresh token", "REFRESH_INVALID", 401);
    }
    return handleApiError(error);
  }
}
