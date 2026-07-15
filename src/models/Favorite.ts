import { Schema, model, models, type Model } from "mongoose";
import type { IFavorite } from "@/types";

const favoriteSchema = new Schema<IFavorite>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    professional: { type: Schema.Types.ObjectId, ref: "Professional" },
    project: { type: Schema.Types.ObjectId, ref: "Project" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

favoriteSchema.pre("validate", function (next) {
  if (!this.professional && !this.project) {
    next(new Error("A favorite must reference either a professional or a project"));
    return;
  }
  if (this.professional && this.project) {
    next(new Error("A favorite cannot reference both a professional and a project"));
    return;
  }
  next();
});

favoriteSchema.index({ user: 1, professional: 1 }, { unique: true, sparse: true });
favoriteSchema.index({ user: 1, project: 1 }, { unique: true, sparse: true });

export const FavoriteModel: Model<IFavorite> =
  (models.Favorite as Model<IFavorite>) || model<IFavorite>("Favorite", favoriteSchema);

export default FavoriteModel;
