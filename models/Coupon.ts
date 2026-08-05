import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  type: "flat" | "percentage";
  value: number;
  minOrderAmount: number;
  applicableCategories?: string[]; // Array of category IDs, slugs, or ["all"]
  description?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema: Schema<ICoupon> = new Schema(
  {
    code: { 
      type: String, 
      required: true, 
      unique: true, 
      uppercase: true, 
      trim: true, 
      index: true 
    },
    type: { 
      type: String, 
      required: true, 
      enum: ["flat", "percentage"], 
      default: "percentage" 
    },
    value: { 
      type: Number, 
      required: true, 
      min: 0 
    },
    minOrderAmount: { 
      type: Number, 
      required: true, 
      default: 0, 
      min: 0 
    },
    applicableCategories: {
      type: [String],
      default: ["all"],
    },
    description: { 
      type: String, 
      default: "" 
    },
    active: { 
      type: Boolean, 
      default: true, 
      index: true 
    },
  },
  { timestamps: true }
);

if (mongoose.models.Coupon) {
  delete mongoose.models.Coupon;
}

const Coupon: Model<ICoupon> = mongoose.model<ICoupon>("Coupon", CouponSchema);
export default Coupon;
