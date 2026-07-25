import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MenuItem from "@/models/MenuItem";
import SearchQuery from "@/models/SearchQuery";

export async function GET() {
  try {
    await connectToDatabase();

    // Fetch top 6 popular search queries from DB
    const popularQueries = await SearchQuery.find({ count: { $gt: 0 } })
      .sort({ count: -1, lastSearchedAt: -1 })
      .limit(8)
      .select("query count")
      .lean();

    // Default fallback popular queries if DB has few queries initially
    const defaultPopular = [
      "Chicken Biryani",
      "Paneer Butter Masala",
      "Litti Chokha",
      "Mutton Champaran",
      "Gulab Jamun",
      "Kebab Platter",
    ];

    const popularTerms =
      popularQueries.length > 0
        ? popularQueries.map((q) => q.query)
        : defaultPopular;

    // Fetch top 6 trending dishes (bestsellers / highest ordered)
    const trendingDishes = await MenuItem.find({ available: true })
      .sort({ bestSeller: -1, orderCount: -1, rating: -1 })
      .populate("category", "name slug")
      .limit(6)
      .select("_id name slug price images vegNonVeg rating bestSeller category")
      .lean();

    return NextResponse.json({
      popularSearches: popularTerms,
      trendingDishes: trendingDishes.map((item: any) => ({
        _id: item._id,
        name: item.name,
        slug: item.slug,
        price: item.price,
        image: item.images?.[0] || "/images/default-dish.png",
        vegNonVeg: item.vegNonVeg,
        rating: item.rating || 4.8,
        categoryName: item.category?.name || "Specialty",
      })),
    });
  } catch (error: any) {
    console.error("Error in trending search endpoint:", error);
    return NextResponse.json(
      {
        popularSearches: ["Chicken Biryani", "Paneer Butter Masala", "Litti Chokha"],
        trendingDishes: [],
      },
      { status: 500 }
    );
  }
}
