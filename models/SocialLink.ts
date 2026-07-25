import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISocialLink extends Document {
  instagram: string;
  showInstagram: boolean;
  facebook: string;
  showFacebook: boolean;
  threads: string;
  showThreads: boolean;
  linkedIn: string;
  showLinkedIn: boolean;
  twitter: string;
  showTwitter: boolean;
  youtube: string;
  showYoutube: boolean;
  pinterest: string;
  showPinterest: boolean;
  whatsapp: string;
  showWhatsapp: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SocialLinkSchema: Schema<ISocialLink> = new Schema(
  {
    instagram: { type: String, default: "https://instagram.com" },
    showInstagram: { type: Boolean, default: true },
    facebook: { type: String, default: "https://facebook.com" },
    showFacebook: { type: Boolean, default: true },
    threads: { type: String, default: "https://threads.net" },
    showThreads: { type: Boolean, default: false },
    linkedIn: { type: String, default: "https://linkedin.com" },
    showLinkedIn: { type: Boolean, default: false },
    twitter: { type: String, default: "https://twitter.com" },
    showTwitter: { type: Boolean, default: false },
    youtube: { type: String, default: "https://youtube.com" },
    showYoutube: { type: Boolean, default: false },
    pinterest: { type: String, default: "https://pinterest.com" },
    showPinterest: { type: Boolean, default: false },
    whatsapp: { type: String, default: "https://wa.me/919999999999" },
    showWhatsapp: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const SocialLink: Model<ISocialLink> =
  mongoose.models.SocialLink || mongoose.model<ISocialLink>("SocialLink", SocialLinkSchema);
export default SocialLink;
