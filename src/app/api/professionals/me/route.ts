import { connectToDatabase } from "@/lib/db";
import { ProfessionalModel } from "@/models";
import { requireRole } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

export async function GET() {
  try {
    const user = await requireRole(UserRole.PROFESSIONAL);
    await connectToDatabase();

    const professional = await ProfessionalModel.findOne({ user: user.id }).populate(
      "categories",
      "name slug"
    );
    if (!professional) {
      return apiError("Professional profile not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ professional });
  } catch (error) {
    return handleApiError(error);
  }
}
