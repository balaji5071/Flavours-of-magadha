import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChef extends Document {
  name: string;
  role: string; // e.g. 'Executive Chef', 'Tandoor Specialist'
  photo: string;
  bio: string;
  order: number;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ChefSchema: Schema<IChef> = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    photo: { type: String, default: "" },
    bio: { type: String, required: true },
    order: { type: Number, default: 0 },
    socialLinks: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      twitter: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const Chef: Model<IChef> = mongoose.models.Chef || mongoose.model<IChef>("Chef", ChefSchema);
export default Chef;
