import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/models";
import { loginSchema } from "@/lib/validations/auth";
import {
  signAccessToken,
  signRefreshToken,
  accessCookieOptions,
  refreshCookieOptions,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { consumeAuthRateLimit, getClientKey } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    await consumeAuthRateLimit(getClientKey(request));
    await connectToDatabase();

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await UserModel.findOne({ email }).select("+passwordHash");
    if (!user) {
      return apiError("Invalid email or password", "INVALID_CREDENTIALS", 401);
    }

    if (user.isRestricted) {
      return apiError(
        "This account has been restricted. Contact support for help.",
        "ACCOUNT_RESTRICTED",
        403
      );
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return apiError("Invalid email or password", "INVALID_CREDENTIALS", 401);
    }

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
      tokenVersion: user.refreshTokenVersion,
    };
    const accessToken = await signAccessToken(tokenPayload);
    const refreshToken = await signRefreshToken(tokenPayload);

    const response = apiSuccess({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
    });

    response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, accessCookieOptions());
    response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, refreshCookieOptions());

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
