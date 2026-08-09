import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICustomization {
  name: string;
  price: number;
  required?: boolean;
}

export interface IItemVariant {
  _id?: string;
  name: string; // e.g. "Half", "Full", "250g", "500g", "1 kg", "Small", "Medium", "Large"
  price: number;
  offerPrice?: number;
  available?: boolean;
}

export interface IMenuItem extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  offerPrice?: number;
  category: mongoose.Types.ObjectId | string;
  categoryName?: string;
  preparationTime: number; // in minutes
  ingredients: string[];
  nutrition: {
    calories: number;
    protein: number;
  };
  images: string[]; // Cloudinary URLs
  vegNonVeg: "veg" | "non-veg";
  bestSeller: boolean;
  chefRecommendation: boolean;
  featured: boolean;
  available: boolean;
  orderCount: number;
  rating: number;
  ratingCount: number;
  cuisine: string;
  tags: string[];
  spiceLevels: number[]; // e.g. [1, 2, 3] representing Mild, Medium, Spicy
  customizations: ICustomization[];
  variants: IItemVariant[];
  portionSize?: string; // e.g. "500g", "1 kg", "250g"
  serves?: number; // e.g. 1, 2, 4 people
  createdAt: Date;
  updatedAt: Date;
}

const CustomizationSchema = new Schema<ICustomization>({
  name: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  required: { type: Boolean, default: false },
});

const VariantSchema = new Schema<IItemVariant>({
  name: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  offerPrice: { type: Number },
  available: { type: Boolean, default: true },
});

const MenuItemSchema: Schema<IMenuItem> = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    offerPrice: { type: Number },
    category: { type: Schema.Types.ObjectId, ref: "MenuCategory", required: true, index: true },
    categoryName: { type: String, default: "" },
    preparationTime: { type: Number, required: true, default: 15 },
    ingredients: [{ type: String }],
    nutrition: {
      calories: { type: Number, required: true, default: 0 },
      protein: { type: Number, required: true, default: 0 },
    },
    images: [{ type: String }],
    vegNonVeg: { type: String, required: true, enum: ["veg", "non-veg"], default: "veg" },
    bestSeller: { type: Boolean, default: false },
    chefRecommendation: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    orderCount: { type: Number, default: 0, index: true },
    rating: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
    cuisine: { type: String, default: "North Indian", index: true },
    tags: [{ type: String, index: true }],
    spiceLevels: [{ type: Number }], // e.g. [1, 2, 3] for Mild, Medium, Hot
    customizations: [CustomizationSchema],
    variants: [VariantSchema],
    portionSize: { type: String, default: "" },
    serves: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// Create compound text index for search
MenuItemSchema.index(
  {
    name: "text",
    description: "text",
    tags: "text",
    cuisine: "text",
    ingredients: "text",
    categoryName: "text",
  },
  {
    weights: {
      name: 10,
      tags: 5,
      categoryName: 5,
      cuisine: 3,
      description: 1,
      ingredients: 1,
    },
    name: "MenuItemTextIndex",
  }
);

// Helper to delete cached model so schema changes are applied cleanly in dev HMR
if (mongoose.models.MenuItem) {
  delete mongoose.models.MenuItem;
}

const MenuItem: Model<IMenuItem> = mongoose.model<IMenuItem>("MenuItem", MenuItemSchema);
export default MenuItem;
