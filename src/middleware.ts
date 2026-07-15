import { NextResponse, type NextRequest } from "next/server";
import { verifyAccessToken, ACCESS_TOKEN_COOKIE } from "@/lib/auth";
import { UserRole } from "@/types";

/**
 * Routes that require *any* authenticated user.
 */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/services/add",
  "/services/manage",
  "/favorites",
  "/profile",
  "/messages",
];

/**
 * Routes restricted to a specific role. Checked after the generic
 * authentication check above.
 */
const ROLE_RESTRICTED_PREFIXES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/dashboard/admin", roles: [UserRole.ADMIN] },
  { prefix: "/services/add", roles: [UserRole.BUSINESS] },
  { prefix: "/services/manage", roles: [UserRole.BUSINESS] },
];

/** Routes an already-authenticated user shouldn't land on again. */
const AUTH_ONLY_PAGES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;

  let role: UserRole | null = null;
  let isAuthenticated = false;

  if (token) {
    try {
      const payload = await verifyAccessToken(token);
      role = payload.role;
      isAuthenticated = true;
    } catch {
      // Expired/invalid access token — treat as logged out; the client is
      // expected to call /api/auth/refresh and retry before hitting this again.
      isAuthenticated = false;
    }
  }

  if (isAuthenticated && AUTH_ONLY_PAGES.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const roleRule = ROLE_RESTRICTED_PREFIXES.find((r) => pathname.startsWith(r.prefix));
  if (roleRule && (!role || !roleRule.roles.includes(role))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/services/:path*",
    "/favorites/:path*",
    "/profile/:path*",
    "/messages/:path*",
    "/login",
    "/register",
  ],
};
