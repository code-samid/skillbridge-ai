import { Schema, model, models, type Model } from "mongoose";
import type { ICategory } from "@/types";

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, maxlength: 240 },
    iconName: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const CategoryModel: Model<ICategory> =
  (models.Category as Model<ICategory>) || model<ICategory>("Category", categorySchema);

export default CategoryModel;
