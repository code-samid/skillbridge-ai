import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { CategoryModel, ProfessionalModel, ProjectModel } from "@/models";
import { updateCategorySchema } from "@/lib/validations/category";
import { requireRole } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const category = await CategoryModel.findById(id);
    if (!category) {
      return apiError("Category not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ category });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireRole(UserRole.ADMIN);
    await connectToDatabase();

    const body = await request.json();
    const input = updateCategorySchema.parse(body);

    const category = await CategoryModel.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      return apiError("Category not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ category });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireRole(UserRole.ADMIN);
    await connectToDatabase();

    // Prevent orphaning references: block deletion while professionals or
    // projects still point at this category rather than silently breaking them.
    const [inUseByProfessional, inUseByProject] = await Promise.all([
      ProfessionalModel.exists({ categories: id }),
      ProjectModel.exists({ category: id }),
    ]);
    if (inUseByProfessional || inUseByProject) {
      return apiError(
        "This category is still in use and cannot be deleted",
        "CATEGORY_IN_USE",
        409
      );
    }

    const category = await CategoryModel.findByIdAndDelete(id);
    if (!category) {
      return apiError("Category not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
