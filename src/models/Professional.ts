import { Schema, model, models, type Model } from "mongoose";
import { ModerationStatus, EXPERIENCE_LEVELS, type IProfessional } from "@/types";

const professionalSchema = new Schema<IProfessional>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    headline: { type: String, required: true, trim: true, maxlength: 120 },
    bio: { type: String, required: true, maxlength: 3000 },
    skills: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length > 0 && arr.length <= 25,
        message: "Provide between 1 and 25 skills",
      },
    },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    hourlyRate: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "EUR" },
    location: { type: String, required: true, index: true },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      required: true,
    },
    yearsOfExperience: { type: Number, required: true, min: 0, max: 60 },
    portfolioUrls: { type: [String], default: [] },
    availability: {
      type: String,
      enum: ["available", "busy", "unavailable"],
      default: "available",
    },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    moderationStatus: {
      type: String,
      enum: Object.values(ModerationStatus),
      default: ModerationStatus.PENDING,
    },
    verifiedBadges: { type: [String], default: [] },
  },
  { timestamps: true }
);

professionalSchema.index({
  headline: "text",
  bio: "text",
  skills: "text",
});
professionalSchema.index({ hourlyRate: 1 });
professionalSchema.index({ ratingAverage: -1 });

export const ProfessionalModel: Model<IProfessional> =
  (models.Professional as Model<IProfessional>) ||
  model<IProfessional>("Professional", professionalSchema);

export default ProfessionalModel;
