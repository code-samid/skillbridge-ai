import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { NotificationModel } from "@/models";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const notification = await NotificationModel.findById(id);
    if (!notification) {
      return apiError("Notification not found", "NOT_FOUND", 404);
    }
    if (notification.recipient.toString() !== user.id) {
      return apiError("You can only update your own notifications", "FORBIDDEN", 403);
    }

    notification.isRead = true;
    await notification.save();

    return apiSuccess({ notification });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const user = await requireAuth();
    await connectToDatabase();

    const notification = await NotificationModel.findById(id);
    if (!notification) {
      return apiError("Notification not found", "NOT_FOUND", 404);
    }
    if (notification.recipient.toString() !== user.id) {
      return apiError("You can only delete your own notifications", "FORBIDDEN", 403);
    }

    await notification.deleteOne();
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
