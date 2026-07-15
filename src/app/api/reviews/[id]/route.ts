import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ReviewModel, ProfessionalModel } from "@/models";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const review = await ReviewModel.findById(id);
    if (!review) {
      return apiError("Review not found", "NOT_FOUND", 404);
    }

    const isReviewer = review.reviewer.toString() === user.id;
    if (!isReviewer && user.role !== UserRole.ADMIN) {
      return apiError("You can only delete your own review", "FORBIDDEN", 403);
    }

    const revieweeId = review.reviewee;
    await review.deleteOne();

    const professional = await ProfessionalModel.findOne({ user: revieweeId });
    if (professional) {
      const stats = await ReviewModel.aggregate([
        { $match: { reviewee: revieweeId } },
        { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]);
      const { avg = 0, count = 0 } = stats[0] ?? {};
      professional.ratingAverage = Math.round(avg * 10) / 10;
      professional.ratingCount = count;
      await professional.save();
    }

    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
