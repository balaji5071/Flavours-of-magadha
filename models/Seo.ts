import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISeo extends Document {
  page: string; // e.g. 'home', 'menu', 'about', 'gallery', 'contact', 'checkout'
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl?: string;
  ogImage?: string;
  structuredData?: string; // JSON-LD structured string
  createdAt: Date;
  updatedAt: Date;
}

const SeoSchema: Schema<ISeo> = new Schema(
  {
    page: { type: String, required: true, unique: true, index: true },
    metaTitle: { type: String, required: true },
    metaDescription: { type: String, required: true },
    keywords: [{ type: String }],
    canonicalUrl: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    structuredData: { type: String, default: "" },
  },
  { timestamps: true }
);

const Seo: Model<ISeo> = mongoose.models.Seo || mongoose.model<ISeo>("Seo", SeoSchema);
export default Seo;
