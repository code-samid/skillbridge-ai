import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { FavoriteModel } from "@/models";
import { createFavoriteSchema } from "@/lib/validations/favorite";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);

    const [favorites, total] = await Promise.all([
      FavoriteModel.find({ user: user.id })
        .populate({
          path: "professional",
          populate: { path: "user", select: "name avatarUrl" },
        })
        .populate({ path: "project", select: "title budgetMin budgetMax location" })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      FavoriteModel.countDocuments({ user: user.id }),
    ]);

    return apiSuccess({ favorites }, buildMeta(page, limit, total));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const body = await request.json();
    const input = createFavoriteSchema.parse(body);

    // Idempotent: if it's already favorited, just return the existing record
    // instead of throwing a duplicate-key error on the unique index.
    const existing = await FavoriteModel.findOne({
      user: user.id,
      ...(input.professional ? { professional: input.professional } : {}),
      ...(input.project ? { project: input.project } : {}),
    });
    if (existing) {
      return apiSuccess({ favorite: existing });
    }

    const favorite = await FavoriteModel.create({ user: user.id, ...input });
    return apiSuccess({ favorite }, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
