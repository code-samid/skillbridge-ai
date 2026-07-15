import { NotificationModel } from "@/models";
import type { NotificationType } from "@/types";
import type { Types } from "mongoose";

export async function notify(
  recipient: Types.ObjectId | string,
  type: NotificationType,
  message: string,
  link?: string
): Promise<void> {
  await NotificationModel.create({ recipient, type, message, link });
}
