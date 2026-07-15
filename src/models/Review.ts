import { Schema, model, models, type Model } from "mongoose";
import type { IReview } from "@/types";

const reviewSchema = new Schema<IReview>(
  {
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    reviewer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewee: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// A reviewer can only leave one review per project for a given reviewee.
reviewSchema.index({ project: 1, reviewer: 1, reviewee: 1 }, { unique: true });

export const ReviewModel: Model<IReview> =
  (models.Review as Model<IReview>) || model<IReview>("Review", reviewSchema);

export default ReviewModel;
