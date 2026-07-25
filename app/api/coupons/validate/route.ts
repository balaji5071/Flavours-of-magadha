import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = await req.json();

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

    // Check minimum order amount condition
    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { 
          valid: false, 
          error: `Minimum order amount of ₹${coupon.minOrderAmount} is required for this coupon.` 
        },
        { status: 400 }
      );
    }

    // Calculate discount amount
    let discountAmount = 0;
    if (coupon.type === "flat") {
      discountAmount = Math.min(coupon.value, subtotal);
    } else if (coupon.type === "percentage") {
      discountAmount = (subtotal * coupon.value) / 100;
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrderAmount: coupon.minOrderAmount,
        description: coupon.description,
      },
      discountAmount,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { valid: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
