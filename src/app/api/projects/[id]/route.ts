import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ProjectModel, BusinessModel } from "@/models";
import { updateProjectSchema } from "@/lib/validations/project";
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
    const project = await ProjectModel.findById(id)
      .populate("category", "name slug")
      .populate({ path: "business", select: "companyName logoUrl location industry" });

    if (!project) {
      return apiError("Project not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ project });
  } catch (error) {
    return handleApiError(error);
  }
}

const adminModerationSchema = z.object({
  moderationStatus: z.nativeEnum(ModerationStatus).optional(),
});

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const project = await ProjectModel.findById(id);
    if (!project) {
      return apiError("Project not found", "NOT_FOUND", 404);
    }

    const isAdmin = user.role === UserRole.ADMIN;
    let isOwner = false;
    if (!isAdmin) {
      const business = await BusinessModel.findOne({ user: user.id });
      isOwner = !!business && business._id.toString() === project.business.toString();
    }

    if (!isOwner && !isAdmin) {
      return apiError("You can only update your own projects", "FORBIDDEN", 403);
    }

    const body = await request.json();
    const update = isAdmin
      ? { ...updateProjectSchema.parse(body), ...adminModerationSchema.parse(body) }
      : updateProjectSchema.parse(body);

    const updated = await ProjectModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("category", "name slug");

    return apiSuccess({ project: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const project = await ProjectModel.findById(id);
    if (!project) {
      return apiError("Project not found", "NOT_FOUND", 404);
    }

    const isAdmin = user.role === UserRole.ADMIN;
    let isOwner = false;
    if (!isAdmin) {
      const business = await BusinessModel.findOne({ user: user.id });
      isOwner = !!business && business._id.toString() === project.business.toString();
    }

    if (!isOwner && !isAdmin) {
      return apiError("You can only delete your own projects", "FORBIDDEN", 403);
    }

    await project.deleteOne();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
