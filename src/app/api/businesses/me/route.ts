import { connectToDatabase } from "@/lib/db";
import { BusinessModel } from "@/models";
import { requireRole } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { UserRole } from "@/types";

export async function GET() {
  try {
    const user = await requireRole(UserRole.BUSINESS);
    await connectToDatabase();

    const business = await BusinessModel.findOne({ user: user.id });
    if (!business) {
      return apiError("Business profile not found", "NOT_FOUND", 404);
    }
    return apiSuccess({ business });
  } catch (error) {
    return handleApiError(error);
  }
}
