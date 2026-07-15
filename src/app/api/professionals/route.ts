import { NextRequest } from "next/server";
import type { FilterQuery } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ProfessionalModel } from "@/models";
import type { IProfessional } from "@/types";
import { ModerationStatus } from "@/types";
import { professionalQuerySchema } from "@/lib/validations/professional";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getCurrentUser } from "@/lib/current-user";
import { UserRole } from "@/types";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const query = professionalQuerySchema.parse(Object.fromEntries(searchParams));
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(
      searchParams,
      "ratingAverage"
    );

    const currentUser = await getCurrentUser();
    const filter: FilterQuery<IProfessional> = {};

    // Public visitors and non-admins only ever see approved professionals;
    // admins can pass ?moderationStatus=pending to review the queue.
    const moderationParam = searchParams.get("moderationStatus");
    if (currentUser?.role === UserRole.ADMIN && moderationParam) {
      filter.moderationStatus = moderationParam as ModerationStatus;
    } else {
      filter.moderationStatus = ModerationStatus.APPROVED;
    }

    if (query.category) filter.categories = query.category;
    if (query.location) filter.location = new RegExp(query.location, "i");
    if (query.experienceLevel) filter.experienceLevel = query.experienceLevel;
    if (query.availability) filter.availability = query.availability;
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.hourlyRate = {};
      if (query.minPrice !== undefined) filter.hourlyRate.$gte = query.minPrice;
      if (query.maxPrice !== undefined) filter.hourlyRate.$lte = query.maxPrice;
    }
    if (query.minRating !== undefined) {
      filter.ratingAverage = { $gte: query.minRating };
    }
    if (query.q) {
      filter.$text = { $search: query.q };
    }

    const [professionals, total] = await Promise.all([
      ProfessionalModel.find(filter)
        .populate("categories", "name slug")
        .populate("user", "name avatarUrl")
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      ProfessionalModel.countDocuments(filter),
    ]);

    return apiSuccess({ professionals }, buildMeta(page, limit, total));
  } catch (error) {
    return handleApiError(error);
  }
}
