import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import { getUserFromRequest } from "@/lib/auth";

type Params = Promise<{ id: string }>;

// Protected: Update a coupon
export async function PUT(req: NextRequest, { params }: { params: Params }) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { code, type, value, minOrderAmount, applicableCategories, description, active } = body;

    await connectToDatabase();

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    if (code) {
      const uppercaseCode = code.toUpperCase().trim();
      // Check if another coupon has this code
      const duplicate = await Coupon.findOne({ code: uppercaseCode, _id: { $ne: id } });
      if (duplicate) {
        return NextResponse.json({ error: "Coupon code already exists" }, { status: 400 });
      }
      coupon.code = uppercaseCode;
    }

    if (type) coupon.type = type;
    if (value !== undefined) coupon.value = value;
    if (minOrderAmount !== undefined) coupon.minOrderAmount = minOrderAmount;
    if (applicableCategories !== undefined) {
      coupon.applicableCategories = Array.isArray(applicableCategories) && applicableCategories.length > 0 ? applicableCategories : ["all"];
    }
    if (description !== undefined) coupon.description = description;
    if (active !== undefined) coupon.active = active;

    await coupon.save();

    return NextResponse.json(coupon);
  } catch (error) {
    console.error("Failed to update coupon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Protected: Delete a coupon
export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { id } = await params;

    await connectToDatabase();

    const result = await Coupon.findByIdAndDelete(id);
    if (!result) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    console.error("Failed to delete coupon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
