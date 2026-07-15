import { NextRequest } from "next/server";
import type { FilterQuery } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ProjectModel, BusinessModel } from "@/models";
import type { IProject } from "@/types";
import { ModerationStatus, ProjectStatus, UserRole } from "@/types";
import { createProjectSchema, projectQuerySchema } from "@/lib/validations/project";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { requireRole } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { getCurrentUser } from "@/lib/current-user";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const query = projectQuerySchema.parse(Object.fromEntries(searchParams));
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);

    const currentUser = await getCurrentUser();
    const filter: FilterQuery<IProject> = {};
    const mineParam = searchParams.get("mine") === "true";

    if (mineParam && currentUser?.role === UserRole.BUSINESS) {
      // Owner's management view: show every one of their own projects
      // regardless of moderation state or open/closed status.
      const business = await BusinessModel.findOne({ user: currentUser.id });
      filter.business = business?._id ?? null;
      if (query.status) filter.status = query.status;
    } else {
      const moderationParam = searchParams.get("moderationStatus");
      if (currentUser?.role === UserRole.ADMIN && moderationParam) {
        filter.moderationStatus = moderationParam as ModerationStatus;
      } else {
        filter.moderationStatus = ModerationStatus.APPROVED;
      }
      filter.status = query.status ?? ProjectStatus.OPEN;
    }

    if (query.category) filter.category = query.category;
    if (query.location) filter.location = new RegExp(query.location, "i");
    if (query.isRemote !== undefined) filter.isRemote = query.isRemote;
    if (query.minBudget !== undefined) {
      filter.budgetMax = { ...(filter.budgetMax as object), $gte: query.minBudget };
    }
    if (query.maxBudget !== undefined) {
      filter.budgetMin = { $lte: query.maxBudget };
    }
    if (query.q) {
      filter.$text = { $search: query.q };
    }

    const [projects, total] = await Promise.all([
      ProjectModel.find(filter)
        .populate("category", "name slug")
        .populate({ path: "business", select: "companyName logoUrl location" })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      ProjectModel.countDocuments(filter),
    ]);

    return apiSuccess({ projects }, buildMeta(page, limit, total));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(UserRole.BUSINESS);
    await connectToDatabase();

    const business = await BusinessModel.findOne({ user: user.id });
    if (!business) {
      return apiError(
        "Complete your business profile before posting a project",
        "BUSINESS_PROFILE_REQUIRED",
        409
      );
    }

    const body = await request.json();
    const input = createProjectSchema.parse(body);

    const project = await ProjectModel.create({
      ...input,
      business: business._id,
    });

    return apiSuccess({ project }, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
