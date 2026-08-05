import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MenuCategory from "@/models/MenuCategory";

// Public/Admin: Get all active menu categories
export async function GET() {
  try {
    await connectToDatabase();
    const categories = await MenuCategory.find({ isEnabled: true }).sort({ order: 1 }).lean();
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
