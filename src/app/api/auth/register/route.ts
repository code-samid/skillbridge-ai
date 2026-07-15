import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { UserModel, BusinessModel, ProfessionalModel } from "@/models";
import { registerSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/password";
import {
  signAccessToken,
  signRefreshToken,
  accessCookieOptions,
  refreshCookieOptions,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { consumeAuthRateLimit, getClientKey } from "@/lib/rate-limit";
import { UserRole } from "@/types";

export async function POST(request: NextRequest) {
  try {
    await consumeAuthRateLimit(getClientKey(request));
    await connectToDatabase();

    const body = await request.json();
    const { name, email, password, role } = registerSchema.parse(body);

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return handleApiError(
        Object.assign(new Error("An account with this email already exists"), {
          code: 11000,
        })
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await UserModel.create({ name, email, passwordHash, role });

    // Every new account gets a minimal profile shell so the "complete your
    // profile" flow always has a document to update rather than a race
    // condition on first PATCH.
    if (role === UserRole.BUSINESS) {
      await BusinessModel.create({
        user: user._id,
        companyName: name,
        industry: "Uncategorized",
        description: "Tell professionals about your business.",
        location: "Not specified",
      });
    } else if (role === UserRole.PROFESSIONAL) {
      await ProfessionalModel.create({
        user: user._id,
        headline: "New professional on SkillBridge AI",
        bio: "This professional hasn't written a bio yet.",
        skills: ["General"],
        hourlyRate: 0,
        location: "Not specified",
        experienceLevel: "entry",
        yearsOfExperience: 0,
      });
    }

    const tokenPayload = { sub: user._id.toString(), role: user.role, tokenVersion: 0 };
    const accessToken = await signAccessToken(tokenPayload);
    const refreshToken = await signRefreshToken(tokenPayload);

    const response = apiSuccess(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      undefined,
      201
    );

    response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, accessCookieOptions());
    response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, refreshCookieOptions());

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
