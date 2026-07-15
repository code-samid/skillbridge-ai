import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { NotificationModel } from "@/models";
import { parsePagination, buildMeta } from "@/lib/pagination";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    const filter = unreadOnly
      ? { recipient: user.id, isRead: false }
      : { recipient: user.id };

    const [notifications, total, unreadCount] = await Promise.all([
      NotificationModel.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      NotificationModel.countDocuments(filter),
      NotificationModel.countDocuments({ recipient: user.id, isRead: false }),
    ]);

    return apiSuccess({ notifications, unreadCount }, buildMeta(page, limit, total));
  } catch (error) {
    return handleApiError(error);
  }
}

/** Marks every notification for the current user as read. */
export async function PATCH() {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    await NotificationModel.updateMany(
      { recipient: user.id, isRead: false },
      { $set: { isRead: true } }
    );

    return apiSuccess({ markedAllRead: true });
  } catch (error) {
    return handleApiError(error);
  }
}
