import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGalleryItem extends Document {
  title: string;
  type: "video" | "image";
  url: string;
  thumbnail?: string;
  category: "reels" | "dishes" | "kitchen" | "ambiance";
  description?: string;
  dishSlug?: string;
  likesCount?: number;
  viewsCount?: number;
  order: number;
  createdAt: Date;
}

const GalleryItemSchema = new Schema<IGalleryItem>(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["video", "image"], default: "image" },
    url: { type: String, required: true },
    thumbnail: { type: String },
    category: {
      type: String,
      enum: ["reels", "dishes", "kitchen", "ambiance"],
      default: "dishes",
    },
    description: { type: String },
    dishSlug: { type: String },
    likesCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const GalleryItem: Model<IGalleryItem> =
  mongoose.models.GalleryItem ||
  mongoose.model<IGalleryItem>("GalleryItem", GalleryItemSchema);

export default GalleryItem;
