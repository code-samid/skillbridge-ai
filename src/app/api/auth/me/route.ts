import { getCurrentUser } from "@/lib/current-user";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Not authenticated", "UNAUTHENTICATED", 401);
    }
    return apiSuccess({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
