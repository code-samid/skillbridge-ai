import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ProfessionalModel } from "@/models";
import { updateProfessionalSchema } from "@/lib/validations/professional";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole, ModerationStatus } from "@/types";
import { z } from "zod";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const professional = await ProfessionalModel.findById(id)
      .populate("categories", "name slug")
      .populate("user", "name avatarUrl email");

    if (!professional) {
      return apiError("Professional not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ professional });
  } catch (error) {
    return handleApiError(error);
  }
}

// Admins may additionally set moderationStatus when approving/rejecting a profile.
const adminModerationSchema = z.object({
  moderationStatus: z.nativeEnum(ModerationStatus).optional(),
});

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const professional = await ProfessionalModel.findById(id);
    if (!professional) {
      return apiError("Professional not found", "NOT_FOUND", 404);
    }

    const isOwner = professional.user.toString() === user.id;
    const isAdmin = user.role === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      return apiError(
        "You can only update your own professional profile",
        "FORBIDDEN",
        403
      );
    }

    const body = await request.json();
    const update = isAdmin
      ? { ...updateProfessionalSchema.parse(body), ...adminModerationSchema.parse(body) }
      : updateProfessionalSchema.parse(body);

    const updated = await ProfessionalModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("categories", "name slug");

    return apiSuccess({ professional: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const professional = await ProfessionalModel.findById(id);
    if (!professional) {
      return apiError("Professional not found", "NOT_FOUND", 404);
    }

    const isOwner = professional.user.toString() === user.id;
    const isAdmin = user.role === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      return apiError("You can only delete your own profile", "FORBIDDEN", 403);
    }

    await professional.deleteOne();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
