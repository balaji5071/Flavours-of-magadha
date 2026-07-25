import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHomepage extends Document {
  hero: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
    backgroundImage: string;
    overlay: number; // opacity percentage (0-100)
  };
  mission: {
    title: string;
    subtitle: string;
    content: string;
    image: string;
  };
  vision: {
    title: string;
    subtitle: string;
    content: string;
    image: string;
  };
  kitchenSection: {
    title: string;
    subtitle: string;
    description: string;
    badge: string;
    images: string[];
  };
  chefSection: {
    title: string;
    subtitle: string;
    description: string;
    badge: string;
  };
  testimonialsSection: {
    title: string;
    subtitle: string;
  };
  gallerySection: {
    title: string;
    subtitle: string;
  };
  socialGallery: {
    title: string;
    followLabel: string;
    followLink: string;
    images: string[];
  };
  storySection?: {
    badge: string;
    mainTitle: string;
    subtitle: string;
    block1: {
      title: string;
      paragraphs: string[];
      image: string;
    };
    block2: {
      quote: string;
      quoteAuthor: string;
      paragraphs: string[];
      image: string;
    };
  };
  cta: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
    backgroundImage: string;
  };
  sectionOrder: string[]; // Order of the sections to render
  visibleSections: {
    hero: boolean;
    storySection?: boolean;
    mission: boolean;
    vision: boolean;
    kitchenSection: boolean;
    chefSection: boolean;
    testimonialsSection: boolean;
    gallerySection: boolean;
    cta: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const HomepageSchema: Schema<IHomepage> = new Schema(
  {
    hero: {
      title: { type: String, default: "Royal Flavours, Delivered Fresh." },
      subtitle: { type: String, default: "Experience the heritage of Mahadev's kitchen. Authentic recipes crafted with hand-picked spices and a modern full-stack ordering flow." },
      buttonText: { type: String, default: "View Menu" },
      buttonLink: { type: String, default: "/menu" },
      backgroundImage: { type: String, default: "" },
      overlay: { type: Number, default: 40 },
    },
    storySection: {
      badge: { type: String, default: "Our Roots" },
      mainTitle: { type: String, default: "Flavours of Magadh" },
      subtitle: { type: String, default: "A Taste of Home, A Story of the Heart" },
      block1: {
        title: { type: String, default: "A Longing for the Authentic" },
        paragraphs: {
          type: [String],
          default: [
            "Bustling heart of Pune, a corner of Bihar was quietly being missed. For our family, who had moved from the historic lands of Magadh, Pune was our new home, a city we had embraced for our work. Yet, a certain nostalgia lingered—a longing for the authentic, soul-stirring flavours we had grown up with.",
            "This longing was sharpest when we craved a dish like Mutton Champaran. We searched, we ordered, we tasted, but what we found were mere echoes of the real thing. The commercial kitchens, in their rush, had lost the patience, the tradition, and the most crucial ingredient of all: emotion. The food was just food; the soul was missing.",
            "So, we did what any family would do. We turned our own kitchen into a sanctuary. We brought out our family recipes, ground our own masalas, and let the slow, fragrant aroma of simmering mutton fill our home. We cooked not just to eat, but to remember. We cooked for ourselves the Magadh we missed.",
            "One fine day, guided by an impulse of generosity—a custom as old as our villages back home—we shared some of our homemade mutton with our neighbours. We expected nothing, but the next day, the appreciation we received was overwhelming. It wasn't just praise for a good meal; it was a heartfelt connection, a shared joy. In that moment of bonding, we found our very first customer, who trusted us to cook for their own special guests."
          ]
        },
        image: { type: String, default: "/images/mutton-champaran.png" }
      },
      block2: {
        quote: { type: String, default: "Achha khana pehchanna bhi ek kala hai" },
        quoteAuthor: { type: String, default: "Mr. Deepak Gupta" },
        paragraphs: {
          type: [String],
          default: [
            "The soul of this kitchen is my father, Mr. Deepak Gupta. He is the guardian of our family's culinary flame. For him, every dish is a personal offering. He cooks for your family exactly as he cooks for ours—with patience, with care, and with an unspoken measure of love that you can taste in every bite. This is where the lingering flavour comes from, the one that stays with you long after the meal is over.",
            "And so, from a simple act of neighbourly love, Flavours of Magadh was born. It wasn't launched; it simply began to flow, its story travelling from one home to another, much like the warm, inviting aroma of the fresh spices that form its heart.",
            "Flavours of Magadh is more than a business. It is our way of sharing the affection we receive, of building community through food. It’s an invitation to the shoukeens—the true connoisseurs—of Pune to experience a piece of our heritage.",
            "We hope our small venture brings you not just a meal, but a memory. A taste of authentic Bihar, crafted with passion, and served with the love of a family."
          ]
        },
        image: { type: String, default: "/images/chef-deepak-gupta.png" }
      }
    },
    mission: {
      title: { type: String, default: "Our Sacred Mission" },
      subtitle: { type: String, default: "To preserve the ancient culinary traditions of the Mahadev's land, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion." },
      content: { type: String, default: "" },
      image: { type: String, default: "" },
    },
    vision: {
      title: { type: String, default: "Royal Vision" },
      subtitle: { type: String, default: "Becoming the global standard for authentic Indian gastronomy, where heritage isn't just remembered, but tasted in its most refined, contemporary form." },
      content: { type: String, default: "" },
      image: { type: String, default: "" },
    },
    kitchenSection: {
      title: { type: String, default: "Our Sanctum of Taste" },
      subtitle: { type: String, default: "Where tradition meets technology. Our kitchens are designed to exceed global safety standards while maintaining the soul of open-fire cooking." },
      description: { type: String, default: "Every meal is prepared in a ISO certified environment, with rigorous 24-point health checks for our culinary masters." },
      badge: { type: String, default: "Zero-Touch Hygiene" },
      images: [{ type: String }],
    },
    chefSection: {
      title: { type: String, default: "Meet our Royal Chefs" },
      subtitle: { type: String, default: "Custodians of recipes passed down through lineages of the royal courts of Awadh and Benares." },
      description: { type: String, default: "" },
      badge: { type: String, default: "The Maestros" },
    },
    testimonialsSection: {
      title: { type: String, default: "What Our Patrons Say" },
      subtitle: { type: String, default: "The true measure of our craft lies in the smiles of those we serve." },
    },
    gallerySection: {
      title: { type: String, default: "The Chef's Special Gallery" },
      subtitle: { type: String, default: "Selected masterpieces prepared using heritage techniques and secret spice blends." },
    },
    socialGallery: {
      title: { type: String, default: "#FlavoursOfMahadev" },
      followLabel: { type: String, default: "Follow us @flavours_mahadev" },
      followLink: { type: String, default: "https://instagram.com/flavours.mahadev" },
      images: {
        type: [String],
        default: [
          "/images/hero-bg.png",
          "/images/default-dish.png",
          "/images/hero-bg.png",
          "/images/default-dish.png",
          "/images/hero-bg.png",
        ],
      },
    },
    cta: {
      title: { type: String, default: "Taste the Legend Tonight" },
      subtitle: { type: String, default: "Experience the royal stories from the comfort of your sanctuary. Fast delivery, impeccable hygiene, and unforgettable flavors." },
      buttonText: { type: String, default: "Order Now" },
      buttonLink: { type: String, default: "/menu" },
      backgroundImage: { type: String, default: "" },
    },
    sectionOrder: {
      type: [String],
      default: ["hero", "mission", "vision", "kitchenSection", "chefSection", "testimonialsSection", "gallerySection", "cta"],
    },
    visibleSections: {
      hero: { type: Boolean, default: true },
      mission: { type: Boolean, default: true },
      vision: { type: Boolean, default: true },
      kitchenSection: { type: Boolean, default: true },
      chefSection: { type: Boolean, default: true },
      testimonialsSection: { type: Boolean, default: true },
      gallerySection: { type: Boolean, default: true },
      cta: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const Homepage: Model<IHomepage> = mongoose.models.Homepage || mongoose.model<IHomepage>("Homepage", HomepageSchema);
export default Homepage;
