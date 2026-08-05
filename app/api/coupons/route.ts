import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import { getUserFromRequest } from "@/lib/auth";

// Public/Admin: Get coupons (returns active coupons for public, all for admin)
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const payload = getUserFromRequest(req);
    const isAdmin = payload && payload.role === "admin";

    const filter = isAdmin ? {} : { active: true };
    const coupons = await Coupon.find(filter).sort({ createdAt: -1 }).lean();
    
    return NextResponse.json(coupons);
  } catch (error) {
    console.error("Failed to fetch coupons:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Protected: Create a coupon
export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { code, type, value, minOrderAmount, applicableCategories, description, active } = body;

    if (!code || !type || value === undefined) {
      return NextResponse.json({ error: "Code, type and value are required" }, { status: 400 });
    }

    await connectToDatabase();

    // Check if code already exists
    const uppercaseCode = code.toUpperCase().trim();
    const existing = await Coupon.findOne({ code: uppercaseCode });
    if (existing) {
      return NextResponse.json({ error: "Coupon code already exists" }, { status: 400 });
    }

    const newCoupon = await Coupon.create({
      code: uppercaseCode,
      type,
      value,
      minOrderAmount: minOrderAmount || 0,
      applicableCategories: Array.isArray(applicableCategories) && applicableCategories.length > 0 ? applicableCategories : ["all"],
      description: description || "",
      active: active !== undefined ? active : true,
    });

    return NextResponse.json(newCoupon, { status: 201 });
  } catch (error) {
    console.error("Failed to create coupon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
