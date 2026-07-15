import { Schema, model, models, type Model } from "mongoose";
import { ProjectStatus, ModerationStatus, type IProject } from "@/types";

const projectSchema = new Schema<IProject>(
  {
    business: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (this: { budgetMin: number }, value: number) {
          return value >= this.budgetMin;
        },
        message: "budgetMax must be greater than or equal to budgetMin",
      },
    },
    currency: { type: String, required: true, default: "EUR" },
    location: { type: String, required: true },
    isRemote: { type: Boolean, default: false },
    requiredSkills: { type: [String], default: [] },
    status: {
      type: String,
      enum: Object.values(ProjectStatus),
      default: ProjectStatus.OPEN,
    },
    moderationStatus: {
      type: String,
      enum: Object.values(ModerationStatus),
      default: ModerationStatus.PENDING,
    },
    applicantCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text", requiredSkills: "text" });
projectSchema.index({ status: 1, moderationStatus: 1 });

export const ProjectModel: Model<IProject> =
  (models.Project as Model<IProject>) || model<IProject>("Project", projectSchema);

export default ProjectModel;
