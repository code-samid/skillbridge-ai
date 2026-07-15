import { Schema, model, models, type Model } from "mongoose";
import { ApplicationStatus, type IApplication } from "@/types";

const applicationSchema = new Schema<IApplication>(
  {
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    professional: {
      type: Schema.Types.ObjectId,
      ref: "Professional",
      required: true,
      index: true,
    },
    coverLetter: { type: String, required: true, maxlength: 2000 },
    proposedRate: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.PENDING,
    },
  },
  { timestamps: true }
);

// A professional may only apply once per project.
applicationSchema.index({ project: 1, professional: 1 }, { unique: true });

export const ApplicationModel: Model<IApplication> =
  (models.Application as Model<IApplication>) ||
  model<IApplication>("Application", applicationSchema);

export default ApplicationModel;
