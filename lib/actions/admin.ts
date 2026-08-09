"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { jwtVerify } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import MenuItem from "@/models/MenuItem";
import { MenuCategoryModel } from "@/models/MenuCategory";
import Settings from "@/models/Settings";
import Homepage from "@/models/Homepage";
import SocialLink from "@/models/SocialLink";
import Seo from "@/models/Seo";
import Order from "@/models/Order";
import Contact from "@/models/Contact";
import Location from "@/models/Location";
import User from "@/models/User";
import AboutPageModel from "@/models/AboutPage";
import { hashPassword } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";
import GalleryItem from "@/models/GalleryItem";

function getSecretKey() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET environment variable is missing inside .env.local");
  }
  return new TextEncoder().encode(jwtSecret);
}

// Helper function to verify admin or staff role from JWT cookie
async function verifyAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) {
    throw new Error("Unauthorized: No session token found");
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const role = payload.role as string;
    const ALLOWED_ADMIN_ROLES = ["admin", "manager", "editor", "staff"];
    if (!ALLOWED_ADMIN_ROLES.includes(role)) {
      throw new Error("Forbidden: Authorized portal role required");
    }
    return payload;
  } catch (error) {
    console.error("JWT verify error in action:", error);
    throw new Error("Unauthorized: Invalid session token");
  }
}

// 1. Get Admin Dashboard Stats
export async function getAdminStats() {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const totalMenuItemsCount = await MenuItem.countDocuments({});

    return {
      success: true,
      stats: {
        totalMenuItemsCount,
      },
    };
  } catch (error: any) {
    console.error("Error fetching admin stats:", error);
    return { success: false, error: error?.message || "Failed to fetch dashboard stats" };
  }
}

// 2. Fetch Orders (optional filter by status)
export async function getOrders(status?: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const query: any = status && status !== "all" ? { status } : {};
    const ordersObj = await Order.find(query).sort({ createdAt: -1 }).lean();
    const orders = JSON.parse(JSON.stringify(ordersObj));

    return { success: true, orders };
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return { success: false, error: error?.message || "Failed to fetch orders" };
  }
}

// 3. Update Order Status and Payment Status
export async function updateOrderStatus(orderId: string, status: string, paymentStatus: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const updatedOrderObj = await Order.findByIdAndUpdate(
      orderId,
      { status, paymentStatus },
      { new: true }
    ).lean();

    if (!updatedOrderObj) {
      return { success: false, error: "Order not found" };
    }

    const order = JSON.parse(JSON.stringify(updatedOrderObj));
    return { success: true, order };
  } catch (error: any) {
    console.error("Error updating order status:", error);
    return { success: false, error: error?.message || "Failed to update order status" };
  }
}

// 4. Get Menu Categories & Items
export async function getMenuData() {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const categoriesObj = await MenuCategoryModel.find({}).sort({ order: 1 }).lean();
    const menuItemsObj = await MenuItem.find({}).populate("category").sort({ createdAt: -1 }).lean();

    const categories = JSON.parse(JSON.stringify(categoriesObj));
    const menuItems = JSON.parse(JSON.stringify(menuItemsObj));

    return { success: true, categories, menuItems };
  } catch (error: any) {
    console.error("Error fetching menu data:", error);
    return { success: false, error: error?.message || "Failed to fetch menu data" };
  }
}

// 5. Save Category (Create or Update)
export async function saveCategory(categoryData: {
  _id?: string;
  name: string;
  slug: string;
  order: number;
  isEnabled: boolean;
  icon: string;
  image?: string;
}) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    let category;
    if (categoryData._id) {
      category = await MenuCategoryModel.findByIdAndUpdate(
        categoryData._id,
        {
          name: categoryData.name,
          slug: categoryData.slug,
          order: categoryData.order,
          isEnabled: categoryData.isEnabled,
          icon: categoryData.icon,
          image: categoryData.image || "",
        },
        { new: true, strict: false }
      ).lean();
    } else {
      category = await MenuCategoryModel.create({
        name: categoryData.name,
        slug: categoryData.slug,
        order: categoryData.order,
        isEnabled: categoryData.isEnabled,
        icon: categoryData.icon,
        image: categoryData.image || "",
      });
      category = category.toObject();
    }

    revalidatePath("/menu");
    revalidatePath("/");
    return { success: true, category: JSON.parse(JSON.stringify(category)) };
  } catch (error: any) {
    console.error("Error saving category:", error);
    return { success: false, error: error.message || "Failed to save category" };
  }
}

// 6. Delete Category
export async function deleteCategory(id: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    // Check if category has menu items attached
    const itemsCount = await MenuItem.countDocuments({ category: id });
    if (itemsCount > 0) {
      return {
        success: false,
        error: `Cannot delete category. It contains ${itemsCount} menu item(s). Reassign them first.`,
      };
    }

    await MenuCategoryModel.findByIdAndDelete(id);
    revalidatePath("/menu");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting category:", error);
    return { success: false, error: error.message || "Failed to delete category" };
  }
}

// 7. Save Menu Item (Create or Update)
export async function saveMenuItem(menuItemData: {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  offerPrice?: number;
  category: string;
  preparationTime: number;
  ingredients: string[];
  nutrition: { calories: number; protein: number };
  images: string[];
  vegNonVeg: "veg" | "non-veg";
  bestSeller: boolean;
  chefRecommendation: boolean;
  available: boolean;
  spiceLevels: number[];
  customizations: { name: string; price: number; required?: boolean }[];
  variants?: { name: string; price: number; offerPrice?: number; available?: boolean }[];
  portionSize?: string;
  serves?: number;
}) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    let menuItem;
    if (menuItemData._id) {
      menuItem = await MenuItem.findByIdAndUpdate(
        menuItemData._id,
        {
          name: menuItemData.name,
          slug: menuItemData.slug,
          description: menuItemData.description,
          price: menuItemData.price,
          offerPrice: menuItemData.offerPrice || undefined,
          category: menuItemData.category,
          preparationTime: menuItemData.preparationTime,
          ingredients: menuItemData.ingredients,
          nutrition: menuItemData.nutrition,
          images: menuItemData.images,
          vegNonVeg: menuItemData.vegNonVeg,
          bestSeller: menuItemData.bestSeller,
          chefRecommendation: menuItemData.chefRecommendation,
          available: menuItemData.available,
          spiceLevels: menuItemData.spiceLevels,
          customizations: menuItemData.customizations,
          variants: menuItemData.variants || [],
          portionSize: menuItemData.portionSize || "",
          serves: menuItemData.serves ? Number(menuItemData.serves) : 1,
        },
        { new: true }
      ).lean();
    } else {
      menuItem = await MenuItem.create({
        name: menuItemData.name,
        slug: menuItemData.slug,
        description: menuItemData.description,
        price: menuItemData.price,
        offerPrice: menuItemData.offerPrice || undefined,
        category: menuItemData.category,
        preparationTime: menuItemData.preparationTime,
        ingredients: menuItemData.ingredients,
        nutrition: menuItemData.nutrition,
        images: menuItemData.images,
        vegNonVeg: menuItemData.vegNonVeg,
        bestSeller: menuItemData.bestSeller,
        chefRecommendation: menuItemData.chefRecommendation,
        available: menuItemData.available,
        spiceLevels: menuItemData.spiceLevels,
        customizations: menuItemData.customizations,
        variants: menuItemData.variants || [],
        portionSize: menuItemData.portionSize || "",
        serves: menuItemData.serves ? Number(menuItemData.serves) : 1,
      });
      menuItem = menuItem.toObject();
    }

    revalidatePath("/menu");
    revalidatePath("/");
    return { success: true, menuItem: JSON.parse(JSON.stringify(menuItem)) };
  } catch (error: any) {
    console.error("Error saving menu item:", error);
    return { success: false, error: error.message || "Failed to save menu item" };
  }
}

// 8. Delete Menu Item
export async function deleteMenuItem(id: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    await MenuItem.findByIdAndDelete(id);
    revalidatePath("/menu");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting menu item:", error);
    return { success: false, error: error.message || "Failed to delete menu item" };
  }
}

// 9. Get all Admin Settings configurations
export async function getAdminSettings() {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    let settingsObj = await Settings.findOne({}).lean();
    if (!settingsObj) {
      settingsObj = await Settings.create({});
      settingsObj = settingsObj.toObject();
    }

    let homepageObj = (await Homepage.findOne({}).lean()) as any;
    if (!homepageObj) {
      const created = await Homepage.create({});
      homepageObj = created.toObject();
    }
    homepageObj = {
      ...homepageObj,
      socialGallery: (homepageObj as any).socialGallery || {
        title: "#FlavoursOfMagadh",
        followLabel: "Follow us @flavours_magadh",
        followLink: "https://instagram.com/flavours.magadh",
        images: [
          "/images/hero-bg.png",
          "/images/default-dish.png",
          "/images/hero-bg.png",
          "/images/default-dish.png",
          "/images/hero-bg.png",
          "/images/default-dish.png",
        ],
      },
      storySection: (homepageObj as any).storySection || {
        badge: "Our Roots",
        mainTitle: "Flavours of Magadh",
        subtitle: "A Taste of Home, A Story of the Heart",
        block1: {
          title: "A Longing for the Authentic",
          paragraphs: [
            "Bustling heart of Pune, a corner of Bihar was quietly being missed. For our family, who had moved from the historic lands of Magadh, Pune was our new home, a city we had embraced for our work. Yet, a certain nostalgia lingered—a longing for the authentic, soul-stirring flavours we had grown up with.",
            "This longing was sharpest when we craved a dish like Mutton Champaran. We searched, we ordered, we tasted, but what we found were mere echoes of the real thing. The commercial kitchens, in their rush, had lost the patience, the tradition, and the most crucial ingredient of all: emotion. The food was just food; the soul was missing.",
            "So, we did what any family would do. We turned our own kitchen into a sanctuary. We brought out our family recipes, ground our own masalas, and let the slow, fragrant aroma of simmering mutton fill our home. We cooked not just to eat, but to remember. We cooked for ourselves the Magadh we missed.",
            "One fine day, guided by an impulse of generosity—a custom as old as our villages back home—we shared some of our homemade mutton with our neighbours. We expected nothing, but the next day, the appreciation we received was overwhelming. It wasn't just praise for a good meal; it was a heartfelt connection, a shared joy. In that moment of bonding, we found our very first customer, who trusted us to cook for their own special guests."
          ],
          image: "/images/mutton-champaran.png",
        },
        block2: {
          quote: "Achha khana pehchanna bhi ek kala hai",
          quoteAuthor: "Mr. Deepak Gupta",
          paragraphs: [
            "The soul of this kitchen is my father, Mr. Deepak Gupta. He is the guardian of our family's culinary flame. For him, every dish is a personal offering. He cooks for your family exactly as he cooks for ours—with patience, with care, and with an unspoken measure of love that you can taste in every bite. This is where the lingering flavour comes from, the one that stays with you long after the meal is over.",
            "And so, from a simple act of neighbourly love, Flavours of Magadh was born. It wasn't launched; it simply began to flow, its story travelling from one home to another, much like the warm, inviting aroma of the fresh spices that form its heart.",
            "Flavours of Magadh is more than a business. It is our way of sharing the affection we receive, of building community through food. It’s an invitation to the shoukeens—the true connoisseurs—of Pune to experience a piece of our heritage.",
            "We hope our small venture brings you not just a meal, but a memory. A taste of authentic Bihar, crafted with passion, and served with the love of a family."
          ],
          image: "/images/chef-deepak-gupta.png",
        },
      },
    };

    let socialObj = await SocialLink.findOne({}).lean();
    if (!socialObj) {
      socialObj = await SocialLink.create({});
      socialObj = socialObj.toObject();
    }

    const seoObj = await Seo.find({}).lean();

    let contactObj = await Contact.findOne({}).lean();
    if (!contactObj) {
      contactObj = await Contact.create({});
      contactObj = contactObj.toObject();
    }

    const locationsObj = await Location.find({}).sort({ createdAt: -1 }).lean();

    return {
      success: true,
      settings: JSON.parse(JSON.stringify(settingsObj)),
      homepage: JSON.parse(JSON.stringify(homepageObj)),
      socialLinks: JSON.parse(JSON.stringify(socialObj)),
      seo: JSON.parse(JSON.stringify(seoObj)),
      contact: JSON.parse(JSON.stringify(contactObj)),
      locations: JSON.parse(JSON.stringify(locationsObj)),
    };
  } catch (error: any) {
    console.error("Error fetching settings:", error);
    return { success: false, error: error?.message || "Failed to fetch settings" };
  }
}

// 10. Save Restaurant/General Settings
export async function saveSettings(settingsData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const settings = await Settings.findOneAndUpdate(
      {},
      { $set: settingsData },
      { new: true, upsert: true }
    ).lean();

    return { success: true, settings: JSON.parse(JSON.stringify(settings)) };
  } catch (error: any) {
    console.error("Error saving settings:", error);
    return { success: false, error: error.message || "Failed to save settings" };
  }
}

// 11. Save Homepage Page Structure/Content
export async function saveHomepageConfig(homepageData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const { _id: _unusedId, __v: _unusedV, ...homepageUpdate } = homepageData || {};
    await Homepage.collection.updateOne({}, { $set: homepageUpdate }, { upsert: true });
    const homepage = await Homepage.findOne({}).lean();

    return { success: true, homepage: JSON.parse(JSON.stringify(homepage)) };
  } catch (error: any) {
    console.error("Error saving homepage content:", error);
    return { success: false, error: error.message || "Failed to save homepage content" };
  }
}

// 12. Save Social Links
export async function saveSocialLinks(socialData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const socialLinks = await SocialLink.findOneAndUpdate(
      {},
      { $set: socialData },
      { new: true, upsert: true }
    ).lean();

    return { success: true, socialLinks: JSON.parse(JSON.stringify(socialLinks)) };
  } catch (error: any) {
    console.error("Error saving social links:", error);
    return { success: false, error: error.message || "Failed to save social links" };
  }
}

// 13. Save SEO Settings for Pages
export async function saveSeoConfig(page: string, seoData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const seo = await Seo.findOneAndUpdate(
      { page },
      { $set: seoData },
      { new: true, upsert: true }
    ).lean();

    return { success: true, seo: JSON.parse(JSON.stringify(seo)) };
  } catch (error: any) {
    console.error("Error saving SEO configurations:", error);
    return { success: false, error: error.message || "Failed to save SEO configurations" };
  }
}

// 14. Upload image to Cloudinary (with fallback)
export async function uploadImage(base64Data: string) {
  try {
    await verifyAdminSession();
    try {
      const res = await uploadToCloudinary(base64Data, "flavours_of_magadh");
      return { success: true, url: res.secure_url };
    } catch (cloudErr: any) {
      console.warn("Cloudinary fallback activated:", cloudErr?.message);
      return { success: true, url: base64Data };
    }
  } catch (error: any) {
    console.error("Upload error:", error);
    return { success: false, error: error.message || "Failed to upload image" };
  }
}

// 15. Save Contact Configurations
export async function saveContactConfig(contactData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const { _id: _unusedId, __v: _unusedV, createdAt: _unusedCreatedAt, updatedAt: _unusedUpdatedAt, ...rest } = contactData || {};
    const contact = await Contact.findOneAndUpdate(
      {},
      { $set: rest },
      { new: true, upsert: true }
    ).lean();

    return { success: true, contact: JSON.parse(JSON.stringify(contact)) };
  } catch (error: any) {
    console.error("Error saving contact configurations:", error);
    return { success: false, error: error.message || "Failed to save contact configurations" };
  }
}

// 16. Save or Update Location
export async function saveLocation(locationData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const { _id, ...rest } = locationData;
    let location;
    if (_id) {
      location = await Location.findByIdAndUpdate(_id, { $set: rest }, { new: true }).lean();
    } else {
      location = await Location.create(rest);
      location = location.toObject();
    }

    return { success: true, location: JSON.parse(JSON.stringify(location)) };
  } catch (error: any) {
    console.error("Error saving location:", error);
    return { success: false, error: error.message || "Failed to save location" };
  }
}

// 17. Delete Location
export async function deleteLocation(locationId: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    await Location.findByIdAndDelete(locationId);
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting location:", error);
    return { success: false, error: error.message || "Failed to delete location" };
  }
}

// 18. Get Gallery Media Items
export async function getGalleryItems() {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const items = await GalleryItem.find({}).sort({ order: 1, createdAt: -1 }).lean();
    return { success: true, items: JSON.parse(JSON.stringify(items)) };
  } catch (error: any) {
    console.error("Error fetching gallery items:", error);
    return { success: false, error: error.message || "Failed to fetch gallery items", items: [] };
  }
}

// 19. Save or Update Gallery Media Item (with 20MB video size check)
export async function saveGalleryItem(itemData: {
  _id?: string;
  title: string;
  type: "video" | "image";
  url: string;
  thumbnail?: string;
  category: "reels" | "dishes" | "kitchen" | "ambiance";
  description?: string;
  dishSlug?: string;
  order?: number;
  fileBase64?: string;
  fileSizeBytes?: number;
}) {
  try {
    await verifyAdminSession();
    await connectToDatabase();

    const MAX_VIDEO_SIZE = 20 * 1024 * 1024; // 20 MB in bytes

    // Check video size limit
    if (itemData.type === "video") {
      if (itemData.fileSizeBytes && itemData.fileSizeBytes > MAX_VIDEO_SIZE) {
        return { success: false, error: "Video file size must be under 20MB." };
      }
      if (itemData.fileBase64) {
        // Base64 size estimation
        const base64Length = itemData.fileBase64.length - (itemData.fileBase64.indexOf(",") + 1);
        const approxBytes = (base64Length * 3) / 4;
        if (approxBytes > MAX_VIDEO_SIZE) {
          return { success: false, error: "Video file size must be under 20MB." };
        }
      }
    }

    let finalUrl = itemData.url;
    const finalThumbnail = itemData.thumbnail;

    // Handle Cloudinary upload if base64 provided
    if (itemData.fileBase64) {
      try {
        const uploadRes = await uploadToCloudinary(itemData.fileBase64, "gallery_reels");
        finalUrl = uploadRes.secure_url;
      } catch (uploadErr) {
        console.warn("Cloudinary upload fallback to direct URL:", uploadErr);
      }
    }

    const payload = {
      title: itemData.title,
      type: itemData.type,
      url: finalUrl,
      thumbnail: finalThumbnail || (itemData.type === "image" ? finalUrl : undefined),
      category: itemData.category || "reels",
      description: itemData.description,
      dishSlug: itemData.dishSlug,
      order: itemData.order ?? 0,
    };

    let result;
    if (itemData._id) {
      result = await GalleryItem.findByIdAndUpdate(itemData._id, { $set: payload }, { new: true }).lean();
    } else {
      result = await GalleryItem.create(payload);
      result = result.toObject();
    }

    return { success: true, item: JSON.parse(JSON.stringify(result)) };
  } catch (error: any) {
    console.error("Error saving gallery item:", error);
    return { success: false, error: error.message || "Failed to save gallery item" };
  }
}

// 20. Delete Gallery Item
export async function deleteGalleryItem(id: string) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    await GalleryItem.findByIdAndDelete(id);
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting gallery item:", error);
    return { success: false, error: error.message || "Failed to delete gallery item" };
  }
}

// 21. Get Admin & Staff Users
export async function getAdminUsers() {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    const usersObj = await User.find({ role: { $in: ["admin", "manager", "editor", "staff"] } })
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();
    return { success: true, users: JSON.parse(JSON.stringify(usersObj)) };
  } catch (error: any) {
    console.error("Error fetching admin users:", error);
    return { success: false, error: error?.message || "Failed to fetch admin users", users: [] };
  }
}

// 22. Save or Update Admin User
export async function saveAdminUser(userData: {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  permissions?: string[];
}) {
  try {
    await verifyAdminSession();
    await connectToDatabase();

    const normalizedEmail = userData.email.trim().toLowerCase();

    // Check if email already exists on another user
    const existing = await User.findOne({
      email: normalizedEmail,
      ...(userData._id ? { _id: { $ne: userData._id } } : {}),
    });

    if (existing) {
      return { success: false, error: "A user with this email address already exists." };
    }

    let user;
    if (userData._id) {
      const updatePayload: any = {
        name: userData.name.trim(),
        email: normalizedEmail,
        role: userData.role,
        permissions: userData.permissions || ["all"],
      };

      if (userData.password && userData.password.trim() !== "") {
        updatePayload.passwordHash = hashPassword(userData.password.trim());
      }

      user = await User.findByIdAndUpdate(userData._id, { $set: updatePayload }, { new: true })
        .select("-passwordHash")
        .lean();
    } else {
      if (!userData.password || userData.password.trim() === "") {
        return { success: false, error: "Password is required for creating a new team member." };
      }

      const passwordHash = hashPassword(userData.password.trim());
      user = await User.create({
        name: userData.name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: userData.role,
        permissions: userData.permissions || ["all"],
      });
      const obj = user.toObject();
      delete (obj as any).passwordHash;
      user = obj;
    }

    return { success: true, user: JSON.parse(JSON.stringify(user)) };
  } catch (error: any) {
    console.error("Error saving admin user:", error);
    return { success: false, error: error?.message || "Failed to save admin user" };
  }
}

// 23. Delete Admin User
export async function deleteAdminUser(id: string) {
  try {
    const session = await verifyAdminSession();
    await connectToDatabase();

    if (session.userId === id) {
      return { success: false, error: "Security restriction: You cannot delete your own admin account." };
    }

    await User.findByIdAndDelete(id);
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting admin user:", error);
    return { success: false, error: error?.message || "Failed to delete admin user" };
  }
}

// 24. Get About Page Configuration
export async function getAboutPageConfig() {
  try {
    await connectToDatabase();
    let about = await AboutPageModel.findOne({}).lean();
    if (!about) {
      const created = await AboutPageModel.create({});
      about = created.toObject();
    }
    return { success: true, about: JSON.parse(JSON.stringify(about)) };
  } catch (error: any) {
    console.error("Error fetching about page config:", error);
    return { success: false, error: error?.message || "Failed to fetch about page configuration" };
  }
}

// 25. Save About Page Configuration
export async function saveAboutPageConfig(aboutData: any) {
  try {
    await verifyAdminSession();
    await connectToDatabase();
    let about = await AboutPageModel.findOne({});
    if (!about) {
      about = new AboutPageModel(aboutData);
    } else {
      Object.assign(about, aboutData);
    }
    await about.save();
    return { success: true, about: JSON.parse(JSON.stringify(about.toObject())) };
  } catch (error: any) {
    console.error("Error saving about page config:", error);
    return { success: false, error: error?.message || "Failed to save about page configuration" };
  }
}



