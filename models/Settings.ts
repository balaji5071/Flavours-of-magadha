import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISettings extends Document {
  restaurantName: string;
  logo: string;
  favicon: string;
  themeColors: {
    primary: string;
    secondary: string;
    accent: string;
    backgroundDark: string;
    backgroundLight: string;
  };
  fonts: {
    title: string;
    body: string;
  };
  footerText: string;
  currency: string;
  taxes: number; // percentage
  deliveryCharges: number;
  minimumOrder: number;
  gstNumber: string;
  orderPrefix: string;
  whatsAppNumber: string;
  privacyPolicy: string;
  termsAndConditions: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema: Schema<ISettings> = new Schema(
  {
    restaurantName: { type: String, required: true, default: "Flavours of Magadha" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    themeColors: {
      primary: { type: String, default: "#1A0933" }, // Royal Dark Purple/Indigo
      secondary: { type: String, default: "#E6C687" }, // Gold Accent
      accent: { type: String, default: "#25D366" }, // WhatsApp green
      backgroundDark: { type: String, default: "#0F051D" },
      backgroundLight: { type: String, default: "#FAF8F5" },
    },
    fonts: {
      title: { type: String, default: "Playfair Display" },
      body: { type: String, default: "Inter" },
    },
    footerText: { type: String, default: "Honoring the heritage of Indian royal kitchens with modern precision." },
    currency: { type: String, default: "₹" },
    taxes: { type: Number, default: 5 }, // 5% standard tax
    deliveryCharges: { type: Number, default: 40 },
    minimumOrder: { type: Number, default: 200 },
    gstNumber: { type: String, default: "" },
    orderPrefix: { type: String, default: "MHD-" },
    whatsAppNumber: { type: String, default: "919999999999" },
    privacyPolicy: {
      type: String,
      default:
        "Welcome to Flavours of Magadha. We respect your privacy and are committed to protecting your personal data. When you order from our platform, we collect relevant contact and address details solely to process your orders and ensure royal service quality. We do not sell or share your personal information with unauthorized third parties.",
    },
    termsAndConditions: {
      type: String,
      default:
        "By accessing and placing orders with Flavours of Magadha, you confirm that you agree to our terms of service. All menu prices, delivery charges, and taxes are clearly indicated at checkout. Orders once confirmed and dispatched cannot be cancelled. We strive for authentic taste and timely delivery for every order.",
    },
  },
  { timestamps: true }
);

const Settings: Model<ISettings> = mongoose.models.Settings || mongoose.model<ISettings>("Settings", SettingsSchema);
export default Settings;
