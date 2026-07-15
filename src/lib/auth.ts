import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { AccessTokenPayload, UserRole } from "@/types";

const ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET ?? ""
);
const REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET ?? ""
);

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN ?? "15m";
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN ?? "30d";

if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
  // Fail loudly at boot rather than silently signing tokens with an empty key.
  throw new Error(
    "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in the environment."
  );
}

export async function signAccessToken(payload: AccessTokenPayload): Promise<string> {
  return new SignJWT({ role: payload.role, tokenVersion: payload.tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(ACCESS_EXPIRES_IN)
    .sign(ACCESS_SECRET);
}

export async function signRefreshToken(payload: AccessTokenPayload): Promise<string> {
  return new SignJWT({ role: payload.role, tokenVersion: payload.tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(REFRESH_EXPIRES_IN)
    .sign(REFRESH_SECRET);
}

export interface VerifiedAccessToken extends JWTPayload {
  sub: string;
  role: UserRole;
  tokenVersion: number;
}

export async function verifyAccessToken(token: string): Promise<VerifiedAccessToken> {
  const { payload } = await jwtVerify(token, ACCESS_SECRET);
  return payload as VerifiedAccessToken;
}

export async function verifyRefreshToken(token: string): Promise<VerifiedAccessToken> {
  const { payload } = await jwtVerify(token, REFRESH_SECRET);
  return payload as VerifiedAccessToken;
}

export const ACCESS_TOKEN_COOKIE = "sb_access_token";
export const REFRESH_TOKEN_COOKIE = "sb_refresh_token";

/** Cookie options shared by login, refresh, and logout routes. */
export function accessCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 15 * 60, // 15 minutes, keep in sync with JWT_ACCESS_EXPIRES_IN
  };
}

export function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/api/auth",
    maxAge: 30 * 24 * 60 * 60, // 30 days, keep in sync with JWT_REFRESH_EXPIRES_IN
  };
}
