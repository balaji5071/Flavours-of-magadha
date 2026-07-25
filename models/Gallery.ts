import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGallery extends Document {
  url: string;
  publicId?: string; // Cloudinary resource ID
  category: string; // e.g., 'biryani', 'interior', 'kitchen'
  altText: string;
  seoTitle?: string;
  seoDescription?: string;
  type: "image" | "video";
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const GallerySchema: Schema<IGallery> = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    category: { type: String, required: true, default: "uncategorized" },
    altText: { type: String, required: true, default: "Royal Culinary Delight" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    type: { type: String, required: true, enum: ["image", "video"], default: "image" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Gallery: Model<IGallery> = mongoose.models.Gallery || mongoose.model<IGallery>("Gallery", GallerySchema);
export default Gallery;
