import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { BusinessModel } from "@/models";
import { updateBusinessSchema } from "@/lib/validations/business";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const business = await BusinessModel.findById(id).populate(
      "user",
      "name avatarUrl email"
    );
    if (!business) {
      return apiError("Business not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ business });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const business = await BusinessModel.findById(id);
    if (!business) {
      return apiError("Business not found", "NOT_FOUND", 404);
    }

    const isOwner = business.user.toString() === user.id;
    if (!isOwner && user.role !== UserRole.ADMIN) {
      return apiError("You can only update your own business profile", "FORBIDDEN", 403);
    }

    const body = await request.json();
    const input = updateBusinessSchema.parse(body);

    const updated = await BusinessModel.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
    return apiSuccess({ business: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
