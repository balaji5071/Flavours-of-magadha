import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Settings from "@/models/Settings";
import Homepage from "@/models/Homepage";
import AboutPage from "@/models/AboutPage";
import Contact from "@/models/Contact";
import { MenuCategoryModel } from "@/models/MenuCategory";
import MenuItem from "@/models/MenuItem";
import SocialLink from "@/models/SocialLink";
import Seo from "@/models/Seo";
import { hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    // 1. Seed Admin User
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
      return NextResponse.json({
        success: false,
        error: "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are not configured inside .env.local"
      }, { status: 500 });
    }
    const passwordHash = hashPassword(adminPassword);

    const existingAdmin = await User.findOne({ role: "admin" });
    const authHeader = req.headers.get("authorization");
    const isAuthorizedSecret = process.env.SETUP_SECRET && authHeader === `Bearer ${process.env.SETUP_SECRET}`;

    if (existingAdmin && !isAuthorizedSecret) {
      return NextResponse.json({
        success: true,
        message: "System setup has already been completed.",
      });
    }

    if (!existingAdmin) {
      await User.create({
        name: "मगध Admin",
        email: adminEmail,
        passwordHash,
        role: "admin",
        permissions: ["all"],
      });
    } else if (isAuthorizedSecret) {
      existingAdmin.email = adminEmail;
      existingAdmin.passwordHash = passwordHash;
      await existingAdmin.save();
    }

    // 2. Seed Settings
    let settings = await Settings.findOne({});
    if (!settings) {
      settings = await Settings.create({
        restaurantName: "FLAVOURS OF मगध",
        logo: "",
        favicon: "",
        themeColors: {
          primary: "#1d0f3a", // Rich royal purple
          secondary: "#E6C687", // Gold
          accent: "#25D366",
          backgroundDark: "#0F051D",
          backgroundLight: "#FAF8F5",
        },
        fonts: {
          title: "Playfair Display",
          body: "Inter",
        },
        footerText: "Preserving the culinary secrets of the royal Indian kitchens, delivered to your modern doorstep.",
        currency: "₹",
        taxes: 5,
        deliveryCharges: 40,
        minimumOrder: 200,
        gstNumber: "09ABCDE1234F1Z5",
        orderPrefix: "MHD-",
        whatsAppNumber: "919876543210",
      });
    }

    // 3. Seed Social Links
    let socialLinks = await SocialLink.findOne({});
    if (!socialLinks) {
      socialLinks = await SocialLink.create({
        instagram: "https://instagram.com/flavours-magadha",
        facebook: "https://facebook.com/flavours-magadha",
        threads: "https://threads.net/flavours-magadha",
        linkedIn: "https://linkedin.com/company/flavours-magadha",
        twitter: "https://twitter.com/flavours-magadha",
        youtube: "https://youtube.com/flavoursmagadha",
        pinterest: "https://pinterest.com/flavours-magadha",
        whatsapp: "https://wa.me/919876543210",
      });
    }

    // 4. Seed SEO settings for pages
    const pages = ["home", "menu", "about", "gallery", "contact"];
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!appUrl) {
      return NextResponse.json({
        success: false,
        error: "NEXT_PUBLIC_APP_URL environment variable is not configured inside .env.local"
      }, { status: 500 });
    }
    for (const page of pages) {
      const existingSeo = await Seo.findOne({ page });
      if (!existingSeo) {
        await Seo.create({
          page,
          metaTitle: `Flavours of मगध | Authentic Royal Cuisine`,
          metaDescription: `Savor the rich culinary heritage of India at Flavours of मगध. Prepared using ancient secret recipes and delivered fresh.`,
          keywords: ["royal kitchen", "indian food", "cloud kitchen", "biryani", "varanasi food"],
          canonicalUrl: `${appUrl}/${page === "home" ? "" : page}`,
          ogImage: "",
          structuredData: "{}",
        });
      }
    }

    // 5. Seed Homepage
    let homepage = await Homepage.findOne({});
    if (!homepage) {
      homepage = await Homepage.create({
        hero: {
          title: "Royal Flavours, Delivered Fresh.",
          subtitle: "Experience the heritage of मगध's kitchen. Authentic recipes crafted with hand-picked spices and a modern full-stack ordering flow.",
          buttonText: "View Menu",
          buttonLink: "/menu",
          backgroundImage: "",
          overlay: 40,
        },
        mission: {
          title: "Our Sacred Mission",
          subtitle: "To preserve the ancient culinary traditions of the मगध's land, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion.",
          content: "Preserving the culinary secrets of the royal Indian kitchens, delivered to your modern doorstep.",
          image: "",
        },
        vision: {
          title: "Royal Vision",
          subtitle: "Becoming the global standard for authentic Indian gastronomy, where heritage isn't just remembered, but tasted in its most refined, contemporary form.",
          content: "To bring royal taste to every home.",
          image: "",
        },
        kitchenSection: {
          title: "Our Sanctum of Taste",
          subtitle: "Where tradition meets technology. Our kitchens are designed to exceed global safety standards while maintaining the soul of open-fire cooking.",
          description: "Every meal is prepared in a ISO certified environment, with rigorous 24-point health checks for our culinary masters.",
          badge: "Zero-Touch Hygiene",
          images: [],
        },
        chefSection: {
          title: "Meet our Royal Chefs",
          subtitle: "Custodians of recipes passed down through lineages of the royal courts of Awadh and Benares.",
          description: "Curators of recipes passed down through lineages of the royal courts of Awadh and Benares.",
          badge: "The Maestros",
        },
      });
    }

    // 6. Seed AboutPage
    let aboutPage = await AboutPage.findOne({});
    if (!aboutPage) {
      aboutPage = await AboutPage.create({});
    }

    // 7. Seed Contact Page
    let contact = await Contact.findOne({});
    if (!contact) {
      contact = await Contact.create({});
    }

    // 8. Seed Menu Categories and Items
    const categorySeeds = [
      { id: "biryani", name: "Biryani", icon: "Utensils", order: 1 },
      { id: "kebabs", name: "Kebabs", icon: "Flame", order: 2 },
      { id: "curries", name: "Curries", icon: "Soup", order: 3 },
      { id: "breads", name: "Breads", icon: "ChefHat", order: 4 },
      { id: "desserts", name: "Desserts", icon: "Cake", order: 5 },
      { id: "beverages", name: "Beverages", icon: "Coffee", order: 6 },
    ];

    const seededCategories = [];
    for (const catSeed of categorySeeds) {
      let cat = await MenuCategoryModel.findOne({ slug: catSeed.id });
      if (!cat) {
        cat = await MenuCategoryModel.create({
          name: catSeed.name,
          slug: catSeed.id,
          order: catSeed.order,
          isEnabled: true,
          icon: catSeed.icon,
        });
      }
      seededCategories.push(cat);
    }

    const categoryMap: { [key: string]: string } = {};
    seededCategories.forEach((c) => {
      categoryMap[c.slug] = c._id.toString();
    });

    const itemSeeds = [
      {
        slug: "shahi-awadhi-dum-biryani",
        name: "Shahi Awadhi Dum Biryani",
        price: 549,
        description: "Slow-cooked basmati rice layered with seasonal vegetables, saffron, and direct-fired spices.",
        categorySlug: "biryani",
        vegNonVeg: "veg",
        spiceLevels: [1, 2, 3],
        bestSeller: true,
        chefRecommendation: true,
        ingredients: ["Aged Basmati Rice", "Saffron", "Rose Water", "Ghee", "Aromatic Spices"],
        nutrition: { calories: 450, protein: 12 },
        customizations: [
          { name: "Extra Mirchi ka Salan", price: 45 },
          { name: "Burani Raita", price: 65 },
          { name: "Golden Fried Onions (Extra)", price: 30 },
        ],
      },
      {
        slug: "nizami-mutton-dum",
        name: "Nizami Mutton Dum",
        price: 689,
        description: "Tender mutton, saffron rice, and aromatic herbs sealed in a clay handi for royal depth.",
        categorySlug: "biryani",
        vegNonVeg: "non-veg",
        spiceLevels: [2, 3],
        bestSeller: false,
        chefRecommendation: true,
        ingredients: ["Mutton", "Basmati Rice", "Mints", "Fried Onion", "Saffron"],
        nutrition: { calories: 680, protein: 32 },
        customizations: [{ name: "Extra Gravy", price: 50 }],
      },
      {
        slug: "subz-e-gulzar-biryani",
        name: "Subz-e-Gulzar Biryani",
        price: 429,
        description: "A bright medley of seasonal vegetables with long-grain basmati and mellow spices.",
        categorySlug: "biryani",
        vegNonVeg: "veg",
        spiceLevels: [1, 2],
        bestSeller: false,
        chefRecommendation: false,
        ingredients: ["Basmati Rice", "Carrots", "Beans", "Paneer", "Mellow Spices"],
        nutrition: { calories: 390, protein: 10 },
        customizations: [],
      },
      {
        slug: "melt-in-mouth-galouti",
        name: "Melt-in-mouth Galouti",
        price: 489,
        description: "Finely ground lamb smoked with cloves and cardamom, pan-fried until impossibly soft.",
        categorySlug: "kebabs",
        vegNonVeg: "non-veg",
        spiceLevels: [2],
        bestSeller: true,
        chefRecommendation: true,
        ingredients: ["Minced Lamb", "Raw Papaya", "Cloves", "Cardamom", "Rose Water"],
        nutrition: { calories: 350, protein: 24 },
        customizations: [{ name: "Mint Chutney Extra", price: 15 }],
      },
      {
        slug: "murgh-malai-tikka",
        name: "Murgh Malai Tikka",
        price: 420,
        description: "Boneless chicken marinated in cream, cheese, cardamom, and grilled in the clay oven.",
        categorySlug: "kebabs",
        vegNonVeg: "non-veg",
        spiceLevels: [1],
        bestSeller: false,
        chefRecommendation: false,
        ingredients: ["Chicken Breasts", "Fresh Cream", "Cheese", "Cardamom"],
        nutrition: { calories: 410, protein: 28 },
        customizations: [],
      },
      {
        slug: "shahi-paneer-lazeez",
        name: "Shahi Paneer Lazeez",
        price: 640,
        description: "Paneer cubes cooked in a rich tomato-cashew gravy with cardamom and royal spices.",
        categorySlug: "curries",
        vegNonVeg: "veg",
        spiceLevels: [1],
        bestSeller: true,
        chefRecommendation: false,
        ingredients: ["Paneer", "Cashews", "Tomato Gravy", "Royal Spices"],
        nutrition: { calories: 510, protein: 18 },
        customizations: [],
      },
      {
        slug: "magadhavi-murgh-korma",
        name: "Magadhavi Murgh Korma",
        price: 690,
        description: "Tender chicken simmered in an almond-onion paste gravy with ground royal masalas.",
        categorySlug: "curries",
        vegNonVeg: "non-veg",
        spiceLevels: [2],
        bestSeller: false,
        chefRecommendation: true,
        ingredients: ["Chicken", "Almonds", "Fried Onion Paste", "Muglai Spices"],
        nutrition: { calories: 580, protein: 30 },
        customizations: [],
      },
    ];

    const seededItems = [];
    for (const itemSeed of itemSeeds) {
      let item = await MenuItem.findOne({ slug: itemSeed.slug });
      if (!item) {
        item = await MenuItem.create({
          name: itemSeed.name,
          slug: itemSeed.slug,
          description: itemSeed.description,
          price: itemSeed.price,
          category: categoryMap[itemSeed.categorySlug],
          vegNonVeg: itemSeed.vegNonVeg as "veg" | "non-veg",
          spiceLevels: itemSeed.spiceLevels,
          bestSeller: itemSeed.bestSeller,
          chefRecommendation: itemSeed.chefRecommendation,
          available: true,
          ingredients: itemSeed.ingredients,
          nutrition: itemSeed.nutrition,
          customizations: itemSeed.customizations,
          preparationTime: 20,
        });
      }
      seededItems.push(item);
    }

    return NextResponse.json({
      success: true,
      message: "Database setup completed successfully! Admin credentials have been configured from the environment variables.",
      adminCreated: !existingAdmin,
      categoriesCount: seededCategories.length,
      itemsCount: seededItems.length,
    });
  } catch (error) {
    console.error("Setup error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
