import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { FavoriteModel } from "@/models";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const favorite = await FavoriteModel.findById(id);
    if (!favorite) {
      return apiError("Favorite not found", "NOT_FOUND", 404);
    }
    if (favorite.user.toString() !== user.id) {
      return apiError("You can only remove your own favorites", "FORBIDDEN", 403);
    }

    await favorite.deleteOne();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
