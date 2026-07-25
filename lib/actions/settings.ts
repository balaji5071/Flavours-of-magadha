import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import SocialLink from "@/models/SocialLink";
import Seo from "@/models/Seo";
import { MenuCategoryModel } from "@/models/MenuCategory";
import MenuItem from "@/models/MenuItem";

export async function getGlobalData() {
  try {
    await connectToDatabase();

    const settingsObj = await Settings.findOne({}).lean();
    const socialObj = await SocialLink.findOne({}).lean();
    const seoObj = await Seo.find({}).lean();

    // Convert MongoDB objects to standard JS objects for safety
    const settings = settingsObj
      ? JSON.parse(JSON.stringify(settingsObj))
      : {
          restaurantName: "FLAVOURS OF महादेव",
          footerText: "Preserving the culinary secrets of the royal Indian kitchens, delivered to your modern doorstep.",
          currency: "₹",
          taxes: 5,
          deliveryCharges: 40,
          minimumOrder: 200,
          orderPrefix: "MHD-",
          whatsAppNumber: "",
        };

    const socialLinks = socialObj
      ? JSON.parse(JSON.stringify(socialObj))
      : {
          instagram: "",
          facebook: "",
          whatsapp: "",
        };

    const seo = seoObj ? JSON.parse(JSON.stringify(seoObj)) : [];

    return { settings, socialLinks, seo };
  } catch (error) {
    console.error("Error fetching global data:", error);
    return {
      settings: {
        restaurantName: "FLAVOURS OF महादेव",
        footerText: "Preserving the culinary secrets of the royal Indian kitchens.",
        currency: "₹",
        taxes: 5,
        deliveryCharges: 40,
        minimumOrder: 200,
        orderPrefix: "MHD-",
        whatsAppNumber: "",
      },
      socialLinks: {
        instagram: "",
        facebook: "",
        whatsapp: "",
      },
      seo: [],
    };
  }
}

export async function getPublicMenuData() {
  try {
    await connectToDatabase();
    const categories = await MenuCategoryModel.find({ isEnabled: true }).sort({ order: 1 }).lean();
    const items = await MenuItem.find({ available: true }).lean();

    return {
      success: true,
      categories: JSON.parse(JSON.stringify(categories)),
      items: JSON.parse(JSON.stringify(items)),
    };
  } catch (error: any) {
    console.error("Error fetching public menu data:", error);
    return { success: false, error: error.message || "Failed to fetch menu data" };
  }
}
