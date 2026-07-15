import { Schema, model, models, type Model } from "mongoose";
import type { IMessage } from "@/types";

const messageSchema = new Schema<IMessage>(
  {
    // Deterministic id combining both participant user ids (sorted),
    // e.g. `${smallerId}_${largerId}`, so a conversation thread can be
    // queried with a single indexed field instead of an $or on two fields.
    conversationId: { type: String, required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, maxlength: 4000 },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

export const MessageModel: Model<IMessage> =
  (models.Message as Model<IMessage>) || model<IMessage>("Message", messageSchema);

export default MessageModel;
