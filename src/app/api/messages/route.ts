import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { MessageModel, UserModel } from "@/models";
import { createMessageSchema, buildConversationId } from "@/lib/validations/message";
import { requireAuth } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { notify } from "@/lib/notify";
import { NotificationType } from "@/types";

/**
 * GET /api/messages            -> most recent message per conversation
 *                                  (an inbox-style thread list)
 * GET /api/messages?with=<id>  -> full chronological thread with that user
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const otherUserId = request.nextUrl.searchParams.get("with");

    if (otherUserId) {
      const conversationId = buildConversationId(user.id, otherUserId);
      const messages = await MessageModel.find({ conversationId })
        .sort({ createdAt: 1 })
        .limit(200);

      // Mark incoming messages as read now that the recipient has opened the thread.
      await MessageModel.updateMany(
        { conversationId, recipient: user.id, isRead: false },
        { $set: { isRead: true } }
      );

      return apiSuccess({ messages });
    }

    // Inbox view: latest message per conversation involving the current user,
    // enriched with the other participant's basic info and an unread count.
    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const threads = await MessageModel.aggregate([
      { $match: { $or: [{ sender: userObjectId }, { recipient: userObjectId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$conversationId",
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$recipient", userObjectId] }, { $eq: ["$isRead", false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $addFields: {
          otherUserId: {
            $cond: [
              { $eq: ["$lastMessage.sender", userObjectId] },
              "$lastMessage.recipient",
              "$lastMessage.sender",
            ],
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "otherUserId",
          foreignField: "_id",
          as: "otherUser",
        },
      },
      { $unwind: "$otherUser" },
      {
        $project: {
          _id: 1,
          lastMessage: 1,
          unreadCount: 1,
          otherUser: { _id: 1, name: 1, avatarUrl: 1 },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
      { $limit: 50 },
    ]);

    return apiSuccess({ threads });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectToDatabase();

    const body = await request.json();
    const input = createMessageSchema.parse(body);

    if (input.recipient === user.id) {
      return apiError("You cannot message yourself", "INVALID_RECIPIENT", 400);
    }

    const recipientUser = await UserModel.findById(input.recipient);
    if (!recipientUser) {
      return apiError("Recipient not found", "NOT_FOUND", 404);
    }

    const conversationId = buildConversationId(user.id, input.recipient);
    const message = await MessageModel.create({
      conversationId,
      sender: user.id,
      recipient: input.recipient,
      content: input.content,
    });

    await notify(
      input.recipient,
      NotificationType.NEW_MESSAGE,
      `New message from ${user.name}`,
      `/messages?with=${user.id}`
    );

    return apiSuccess({ message }, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
