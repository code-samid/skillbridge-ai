import { Schema, model, models, type Model } from "mongoose";
import type { IBusiness } from "@/types";

const businessSchema = new Schema<IBusiness>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    industry: { type: String, required: true, trim: true },
    website: {
      type: String,
      match: [/^https?:\/\/.+/i, "Website must be a valid URL"],
    },
    logoUrl: { type: String },
    description: { type: String, required: true, maxlength: 2000 },
    location: { type: String, required: true, index: true },
    companySize: { type: String },
  },
  { timestamps: true }
);

businessSchema.index({ companyName: "text", industry: "text", description: "text" });

export const BusinessModel: Model<IBusiness> =
  (models.Business as Model<IBusiness>) || model<IBusiness>("Business", businessSchema);

export default BusinessModel;
