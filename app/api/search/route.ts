import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MenuItem from "@/models/MenuItem";
import MenuCategory from "@/models/MenuCategory";
import SearchQuery from "@/models/SearchQuery";
import { normalizeSearchTerm, calculateWeightedRankScore } from "@/lib/search/searchUtils";

export async function GET(request: Request) {
  const startTime = Date.now();
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "";
    const diet = searchParams.get("diet") || "all"; // all, veg, non-veg
    const sortBy = searchParams.get("sort") || "relevance"; // relevance, popularity, price_asc, price_desc, rating
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);

    await connectToDatabase();

    // Track user search query asynchronously if non-empty
    if (q.trim().length >= 2) {
      const normalizedQ = q.trim().toLowerCase();
      SearchQuery.updateOne(
        { normalizedQuery: normalizedQ },
        {
          $inc: { count: 1 },
          $set: { query: q.trim(), lastSearchedAt: new Date() },
        },
        { upsert: true }
      ).catch((err) => console.error("Error logging search query:", err));
    }

    const { normalized, corrected } = normalizeSearchTerm(q);
    const searchTerm = corrected || normalized;

    // Filter conditions
    const queryFilter: any = {};

    if (diet !== "all") {
      queryFilter.vegNonVeg = diet;
    }

    if (category) {
      const catObj = await MenuCategory.findOne({ slug: category });
      if (catObj) {
        queryFilter.category = catObj._id;
      }
    }

    if (searchTerm) {
      const searchRegex = new RegExp(searchTerm.split(/\s+/).join("|"), "i");
      queryFilter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
        { cuisine: searchRegex },
        { ingredients: searchRegex },
      ];
    }

    const rawItems = await MenuItem.find(queryFilter)
      .populate("category", "name slug")
      .lean();

    const maxOrders = rawItems.reduce((max, i) => Math.max(max, i.orderCount || 0), 10);

    // Calculate ranking scores
    let processedItems = rawItems.map((item: any) => {
      const categoryName = item.category?.name || item.categoryName || "";
      const score = searchTerm
        ? calculateWeightedRankScore(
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
          )
        : 100;

      return {
        ...item,
        categoryName,
        categorySlug: item.category?.slug || "",
        score,
      };
    });

    // Filter out items with 0 score when explicit query provided
    if (searchTerm) {
      processedItems = processedItems.filter((i) => i.score > 0);
    }

    // Sort items
    if (sortBy === "popularity") {
      processedItems.sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0));
    } else if (sortBy === "price_asc") {
      processedItems.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      processedItems.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      processedItems.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      // Default: relevance weighted score
      processedItems.sort((a, b) => b.score - a.score);
    }

    // Pagination
    const totalResults = processedItems.length;
    const totalPages = Math.ceil(totalResults / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = processedItems.slice(startIndex, startIndex + limit);

    // Recommendations if no items found
    let recommendations: any[] = [];
    if (totalResults === 0) {
      recommendations = await MenuItem.find({ available: true, $or: [{ bestSeller: true }, { chefRecommendation: true }] })
        .populate("category", "name slug")
        .limit(4)
        .lean();
    }

    const responseTimeMs = Date.now() - startTime;

    return NextResponse.json({
      query: q,
      correctedTerm: corrected || null,
      items: paginatedItems,
      recommendations,
      pagination: {
        page,
        limit,
        totalResults,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      responseTimeMs,
    });
  } catch (error: any) {
    console.error("Error in full search endpoint:", error);
    return NextResponse.json({ error: "Search failed", details: error.message }, { status: 500 });
  }
}
