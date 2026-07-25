import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILocation extends Document {
  name: string; // e.g. 'Varanasi Central'
  address: string;
  deliveryRadius: number; // in kilometers
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LocationSchema: Schema<ILocation> = new Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    deliveryRadius: { type: Number, default: 10 }, // 10 km
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Location: Model<ILocation> = mongoose.models.Location || mongoose.model<ILocation>("Location", LocationSchema);
export default Location;
