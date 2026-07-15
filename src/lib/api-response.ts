import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { RateLimitExceededError } from "@/lib/rate-limit";
import { ApiAuthError } from "@/lib/api-auth";

export interface PageMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export function apiSuccess<T>(data: T, meta?: PageMeta, status = 200) {
  return NextResponse.json(
    { success: true, data, ...(meta ? { meta } : {}) },
    { status }
  );
}

export function apiError(message: string, code: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { success: false, error: { message, code, ...(details ? { details } : {}) } },
    { status }
  );
}

/**
 * Central error-to-HTTP-response mapper used by every Route Handler's
 * catch block, so error shape and status codes stay consistent across
 * the entire API surface.
 */
export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError("Validation failed", "VALIDATION_ERROR", 422, error.flatten());
  }

  if (error instanceof ApiAuthError) {
    return apiError(
      error.message,
      error.status === 403 ? "FORBIDDEN" : "UNAUTHENTICATED",
      error.status
    );
  }

  if (error instanceof RateLimitExceededError) {
    return apiError(
      `Too many requests. Try again in ${error.retrySecs}s.`,
      "RATE_LIMITED",
      429
    );
  }

  if (error instanceof Error) {
    // Duplicate key error from MongoDB (unique index violation)
    if ((error as { code?: number }).code === 11000) {
      return apiError("A record with this value already exists", "DUPLICATE_KEY", 409);
    }

    // eslint-disable-next-line no-console
    console.error("[API_ERROR]", error.message);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Something went wrong",
      "INTERNAL_ERROR",
      500
    );
  }

  return apiError("Something went wrong", "UNKNOWN_ERROR", 500);
}
