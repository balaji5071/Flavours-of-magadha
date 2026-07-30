import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITimelineItem {
  year: string;
  title: string;
  description: string;
}

export interface IAboutPage extends Document {
  heading: string;
  subHeading: string;
  cookingIllustration: string;
  badge1Title: string;
  badge1Sub: string;
  badge2Title: string;
  badge2Sub: string;
  badge3Title: string;
  badge3Sub: string;
  captionText: string;
  bannerTitle: string;
  bannerImage: string;
  bannerSubTitle: string;
  bannerNarrative: string;
  whyWeDoThisTitle: string;
  whyWeDoThisContent: string;
  mission: {
    title: string;
    description: string;
    image: string;
  };
  vision: {
    title: string;
    description: string;
    image: string;
  };
  founder: {
    name: string;
    role: string;
    quote: string;
    photo: string;
    bio: string;
  };
  cta: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const AboutPageSchema: Schema<IAboutPage> = new Schema(
  {
    heading: { type: String, default: "Delicacies Just Like Home" },
    subHeading: { type: String, default: 'We grew up in homes where our kitchens weren\'t just for cooking... it was where stories were told, festivals were planned, and plates were magically refilled before you could say "Bas, ho gaya!"' },
    cookingIllustration: { type: String, default: "/images/home_style_cooking_illustration.svg" },
    badge1Title: { type: String, default: "NO PALM OIL" },
    badge1Sub: { type: String, default: "Only 100% Pure Desi Ghee & Mustard Oil" },
    badge2Title: { type: String, default: "NO MAIDA" },
    badge2Sub: { type: String, default: "Whole Grains & Hand-Ground Whole Spices" },
    badge3Title: { type: String, default: "NO PRESERVATIVES" },
    badge3Sub: { type: String, default: "Zero Chemicals • Prepared Fresh Daily" },
    captionText: { type: String, default: "At Flavours of Magadh, we believe delicacies & meals should taste just like that—comforting, familiar, and how maa used to serve them." },
    bannerTitle: { type: String, default: "Clay Pot Dum Cooking – to go back in time" },
    bannerImage: { type: String, default: "/images/heritage_handi_banner.svg" },
    bannerSubTitle: { type: String, default: "Sealed with Wheat Dough & Slow Woodfire" },
    bannerNarrative: { type: String, default: "We grew up with clay pots & earthenware handis that became a part of our daily ritual: either our grandmother's secret spice box, stationery sets, or traditional tandoor feasts. Our attempt is to help you experience that feeling again." },
    whyWeDoThisTitle: { type: String, default: "Why We Do This" },
    whyWeDoThisContent: { type: String, default: "Because we've been there... standing in front of restaurant counters, reading ingredient labels, wondering if someone could just give us our favorite authentic regional recipes prepared with pure, unadulterated ingredients." },
    mission: {
      title: { type: String, default: "Our Sacred Mission" },
      description: { type: String, default: "To preserve the ancient culinary traditions of Magadh, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion." },
      image: { type: String, default: "" },
    },
    vision: {
      title: { type: String, default: "Royal Vision" },
      description: { type: String, default: "Becoming the global standard for authentic Indian gastronomy, where heritage isn't just remembered, but tasted in its most refined, contemporary form." },
      image: { type: String, default: "" },
    },
    founder: {
      name: { type: String, default: "Maharaj Kumar" },
      role: { type: String, default: "Founder & Master Patron" },
      quote: { type: String, default: "Food is not just sustenance; it is a sacred offering, a bridge between authentic heritage and family warmth." },
      photo: { type: String, default: "" },
      bio: { type: String, default: "A culinary historian and visionary dedicated to bringing the authentic flavours of royal tandoors and clay ovens to the modern world." },
    },
    cta: {
      title: { type: String, default: "Experience Royal Flavours Today" },
      subtitle: { type: String, default: "Order authentic clay handi feasts direct to your door." },
      buttonText: { type: String, default: "Explore Menu" },
      buttonLink: { type: String, default: "/menu" },
    },
  },
  { timestamps: true }
);

const AboutPage: Model<IAboutPage> = mongoose.models.AboutPage || mongoose.model<IAboutPage>("AboutPage", AboutPageSchema);
export default AboutPage;
