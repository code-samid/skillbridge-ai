import { NextRequest } from "next/server";
import type { FilterQuery } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ReviewModel, ProjectModel, ProfessionalModel, UserModel } from "@/models";
import type { IReview } from "@/types";
import { NotificationType, ProjectStatus } from "@/types";
import { createReviewSchema } from "@/lib/validations/review";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { notify } from "@/lib/notify";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);
    const revieweeParam = searchParams.get("reviewee");
    const projectParam = searchParams.get("project");

    const filter: FilterQuery<IReview> = {};
    if (revieweeParam) filter.reviewee = revieweeParam;
    if (projectParam) filter.project = projectParam;

    const [reviews, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate("reviewer", "name avatarUrl")
        .populate("reviewee", "name avatarUrl")
        .populate("project", "title")
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      ReviewModel.countDocuments(filter),
    ]);

    return apiSuccess({ reviews }, buildMeta(page, limit, total));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const body = await request.json();
    const input = createReviewSchema.parse(body);

    if (input.reviewee === user.id) {
      return apiError("You cannot review yourself", "INVALID_REVIEWEE", 400);
    }

    const project = await ProjectModel.findById(input.project);
    if (!project) {
      return apiError("Project not found", "NOT_FOUND", 404);
    }
    if (project.status !== ProjectStatus.COMPLETED) {
      return apiError(
        "Reviews can only be left on completed projects",
        "PROJECT_NOT_COMPLETED",
        409
      );
    }

    const review = await ReviewModel.create({
      project: input.project,
      reviewer: user.id,
      reviewee: input.reviewee,
      rating: input.rating,
      comment: input.comment,
    });

    // Keep the professional's aggregate rating in sync. Reviews can be left
    // for either party, but only professionals carry a rating aggregate.
    const professional = await ProfessionalModel.findOne({ user: input.reviewee });
    if (professional) {
      const stats = await ReviewModel.aggregate([
        { $match: { reviewee: professional.user } },
        { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]);
      const { avg = 0, count = 0 } = stats[0] ?? {};
      professional.ratingAverage = Math.round(avg * 10) / 10;
      professional.ratingCount = count;
      await professional.save();
    }

    await notify(
      input.reviewee,
      NotificationType.NEW_REVIEW,
      `You received a new ${input.rating}-star review for "${project.title}"`,
      `/profile`
    );

    return apiSuccess({ review }, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
