import mongoose, { Schema } from "mongoose";
import type { Document, Model } from "mongoose";

export interface IMenuCategory extends Document {
  name: string;
  slug: string;
  order: number;
  isEnabled: boolean;
  icon: string; // Tailwind icon class name or visual indicator
  image?: string; // Cloudinary URL for category thumbnail
  createdAt: Date;
  updatedAt: Date;
}

const MenuCategorySchema: Schema<IMenuCategory> = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    order: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true },
    icon: { type: String, default: "Utensils" },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

// Delete the cached model so schema changes (like adding new fields) are always picked up.
// Without this, Next.js dev hot-reload can keep the old schema without the new field,
// causing Mongoose's strict mode to silently drop the new field on save.
export const MenuCategoryModel: Model<IMenuCategory> =
  mongoose.models.MenuCategory || mongoose.model<IMenuCategory>("MenuCategory", MenuCategorySchema);

export default MenuCategoryModel;

