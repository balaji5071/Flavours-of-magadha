import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITestimonial extends Document {
  rating: number; // 1 to 5
  customerName: string;
  photo?: string;
  review: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema: Schema<ITestimonial> = new Schema(
  {
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    customerName: { type: String, required: true },
    photo: { type: String, default: "" },
    review: { type: String, required: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);
export default Testimonial;
