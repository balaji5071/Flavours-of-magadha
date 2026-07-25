import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MenuItem from "@/models/MenuItem";
import MenuCategory from "@/models/MenuCategory";
import { normalizeSearchTerm, calculateWeightedRankScore } from "@/lib/search/searchUtils";

export async function GET(request: Request) {
  const startTime = Date.now();
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    if (!q || q.trim().length === 0) {
      return NextResponse.json({
        query: "",
        suggestions: [],
        categories: [],
        responseTimeMs: Date.now() - startTime,
      });
    }

    const { normalized, corrected } = normalizeSearchTerm(q);
    const searchTerm = corrected || normalized;

    await connectToDatabase();

    // 1. Fetch matching categories
    const categories = await MenuCategory.find({
      isEnabled: true,
      name: { $regex: searchTerm, $options: "i" },
    })
      .select("_id name slug icon")
      .limit(3)
      .lean();

    // 2. Fetch candidate items using regex / text matching
    const searchRegex = new RegExp(searchTerm.split(/\s+/).join("|"), "i");
    const rawItems = await MenuItem.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
        { cuisine: searchRegex },
        { ingredients: searchRegex },
      ],
    })
      .populate("category", "name slug")
      .lean();

    // 3. Find max order count for normalization
    const maxOrders = rawItems.reduce((max, i) => Math.max(max, i.orderCount || 0), 10);

    // 4. Map & rank candidates using the 5-Tier Weighted Score Matrix
    const rankedItems = rawItems
      .map((item: any) => {
        const categoryName = item.category?.name || item.categoryName || "";
        const score = calculateWeightedRankScore(
          {
            name: item.name,
            description: item.description,
            categoryName,
            cuisine: item.cuisine,
            tags: item.tags,
            ingredients: item.ingredients,
            orderCount: item.orderCount,
            rating: item.rating,
            bestSeller: item.bestSeller,
            chefRecommendation: item.chefRecommendation,
            featured: item.featured,
            available: item.available,
          },
          searchTerm,
          maxOrders
        );

        return {
          _id: item._id,
          name: item.name,
          slug: item.slug,
          price: item.price,
          offerPrice: item.offerPrice,
          categoryName,
          categorySlug: item.category?.slug || "",
          image: item.images?.[0] || "/images/default-dish.png",
          vegNonVeg: item.vegNonVeg,
          available: item.available,
          rating: item.rating || 4.8,
          score,
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Limit to top 10 suggestions

    const responseTimeMs = Date.now() - startTime;

    return NextResponse.json({
      query: q,
      correctedTerm: corrected || null,
      suggestions: rankedItems,
      categories,
      totalMatches: rankedItems.length,
      responseTimeMs,
    });
  } catch (error: any) {
    console.error("Error in search suggestions endpoint:", error);
    return NextResponse.json({ error: "Failed to fetch suggestions", details: error.message }, { status: 500 });
  }
}
