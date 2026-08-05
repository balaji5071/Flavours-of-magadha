import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import MenuItem from "@/models/MenuItem";
import MenuCategory from "@/models/MenuCategory";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal, items } = await req.json();

    if (!code || subtotal === undefined) {
      return NextResponse.json(
        { valid: false, error: "Coupon code and subtotal are required." },
        { status: 400 }
      );
    }

    const codeUpper = code.toUpperCase().trim();
    
    await connectToDatabase();
    
    // Find the coupon in the database
    const coupon = await Coupon.findOne({ code: codeUpper });
    
    if (!coupon) {
      return NextResponse.json(
        { valid: false, error: "Invalid coupon code." },
        { status: 404 }
      );
    }

    if (!coupon.active) {
      return NextResponse.json(
        { valid: false, error: "This coupon is no longer active." },
        { status: 400 }
      );
    }

    const isAllCategories =
      !coupon.applicableCategories ||
      coupon.applicableCategories.length === 0 ||
      coupon.applicableCategories.includes("all");

    let eligibleSubtotal = subtotal;

    if (!isAllCategories) {
      if (!items || !Array.isArray(items) || items.length === 0) {
        return NextResponse.json(
          { valid: false, error: "Cart items are required to validate category-specific coupon." },
          { status: 400 }
        );
      }

      // Collect menuItemIds to fetch categories from DB if missing
      const itemIds = items.map((i: any) => i.menuItemId).filter(Boolean);
      const menuItemsDb = await MenuItem.find({ _id: { $in: itemIds } }).lean();
      
      const itemCategoryMap: Record<string, string> = {};
      menuItemsDb.forEach((mi: any) => {
        itemCategoryMap[mi._id.toString()] = mi.category?.toString() || "";
      });

      const applicableCats = coupon.applicableCategories || [];

      // Calculate subtotal of items in applicable categories
      eligibleSubtotal = items.reduce((sum: number, item: any) => { 
        const itemCat = item.category || itemCategoryMap[item.menuItemId] || "";
        const isEligible = applicableCats.some(
          (cat: string) => cat.toString().toLowerCase() === itemCat.toString().toLowerCase()
        );

        if (isEligible) {
          const addonCost = (item.selectedCustomizations || []).reduce(
            (aSum: number, c: any) => aSum + (c.price || 0),
            0
          );
          return sum + (item.price + addonCost) * item.qty;
        }
        return sum;
      }, 0);

      if (eligibleSubtotal <= 0) {
        // Fetch Category Names for helpful message
        const categoriesDb = await MenuCategory.find({
          _id: { $in: applicableCats },
        }).lean();
        const catNames = categoriesDb.map((c: any) => c.name).join(", ");
        const catLabel = catNames ? ` (${catNames})` : "";

        return NextResponse.json(
          {
            valid: false,
            error: `This coupon is only valid for items in applicable categories${catLabel}.`,
          },
          { status: 400 }
        );
      }
    }

    // Check minimum order amount condition against eligible subtotal or subtotal
    if (eligibleSubtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { 
          valid: false, 
          error: `Minimum order amount of ₹${coupon.minOrderAmount} in applicable category items required.` 
        },
        { status: 400 }
      );
    }

    // Calculate discount amount based on eligible items subtotal
    let discountAmount = 0;
    if (coupon.type === "flat") {
      discountAmount = Math.min(coupon.value, eligibleSubtotal);
    } else if (coupon.type === "percentage") {
      discountAmount = Math.round((eligibleSubtotal * coupon.value) / 100);
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrderAmount: coupon.minOrderAmount,
        applicableCategories: coupon.applicableCategories,
        description: coupon.description,
      },
      discountAmount,
      eligibleSubtotal,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { valid: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
