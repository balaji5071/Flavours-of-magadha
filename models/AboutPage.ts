import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITimelineItem {
  year: string;
  title: string;
  description: string;
}

export interface IAboutPage extends Document {
  heading: string;
  subHeading: string;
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
  story: {
    title: string;
    content: string; // rich text
  };
  history: {
    title: string;
    content: string; // rich text
  };
  founder: {
    name: string;
    role: string;
    quote: string;
    photo: string;
    bio: string;
  };
  kitchen: {
    title: string;
    description: string;
    images: string[];
  };
  chefStory: {
    title: string;
    content: string; // rich text
    image: string;
  };
  timeline: ITimelineItem[];
  cta: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TimelineItemSchema = new Schema<ITimelineItem>({
  year: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
});

const AboutPageSchema: Schema<IAboutPage> = new Schema(
  {
    heading: { type: String, default: "Heritage of Taste" },
    subHeading: { type: String, default: "Born from the sacred kitchens of Kashi and nurtured by generations of royal culinary masters, we bring you an experience that transcends dining. Every spice tells a story, every recipe is a whispered secret." },
    mission: {
      title: { type: String, default: "Our Sacred Mission" },
      description: { type: String, default: "To preserve the ancient culinary traditions of the Mahadev's land, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion." },
      image: { type: String, default: "" },
    },
    vision: {
      title: { type: String, default: "Royal Vision" },
      description: { type: String, default: "Becoming the global standard for authentic Indian gastronomy, where heritage isn't just remembered, but tasted in its most refined, contemporary form." },
      image: { type: String, default: "" },
    },
    story: {
      title: { type: String, default: "The Epicurean Journey" },
      content: { type: String, default: "<p>Our journey began with a vision to revive the lost recipes of the royal kitchens of India. We spent years researching ancient texts, collaborating with veteran chefs, and tracing spices back to their source.</p>" },
    },
    history: {
      title: { type: String, default: "Ancient Kitchen Roots" },
      content: { type: String, default: "<p>Varanasi, the cultural capital, has always been known for its rich culinary heritage. Our kitchen traces its origins back to traditional recipes that were once prepared for special royal banquets.</p>" },
    },
    founder: {
      name: { type: String, default: "Maharaj Kumar" },
      role: { type: String, default: "Founder & Master Patron" },
      quote: { type: String, default: "Food is not just sustenance; it is a sacred offering, a bridge between the physical and the divine." },
      photo: { type: String, default: "" },
      bio: { type: String, default: "A culinary historian and visionary dedicated to bringing the authentic flavours of royal tandoors and clay ovens to the modern world." },
    },
    kitchen: {
      title: { type: String, default: "State of the Art Preservation" },
      description: { type: String, default: "Combining modern temperature-controlled cooking with traditional copper handis and charcoal ovens." },
      images: [{ type: String }],
    },
    chefStory: {
      title: { type: String, default: "The Lineage of Taste" },
      content: { type: String, default: "<p>Our master chefs carry the secrets of generations. With over 30 years of experience, they blend the rigorous precision of modern gastronomy with old-world intuition.</p>" },
      image: { type: String, default: "" },
    },
    timeline: {
      type: [TimelineItemSchema],
      default: [
        { year: "1954", title: "The Royal Kitchen Setup", description: "Established as a catering kitchen for local noble gatherings." },
        { year: "1988", title: "Preserving Lost Recipes", description: "Began compiling the 'Mahadev Granth' of spices and secret blends." },
        { year: "2024", title: "Digital Rebirth", description: "Transformed into a modern cloud kitchen CMS with direct delivery." },
      ],
    },
    cta: {
      title: { type: String, default: "Join the Royal Table" },
      subtitle: { type: String, default: "Book a royal feast or order direct to your door." },
      buttonText: { type: String, default: "Order Now" },
      buttonLink: { type: String, default: "/menu" },
    },
  },
  { timestamps: true }
);

const AboutPage: Model<IAboutPage> = mongoose.models.AboutPage || mongoose.model<IAboutPage>("AboutPage", AboutPageSchema);
export default AboutPage;
