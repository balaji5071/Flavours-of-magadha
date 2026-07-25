/**
 * Search Utilities & Ranking Algorithm Implementation
 */

/**
 * Calculates Levenshtein Distance between two strings (typo tolerance)
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  const lenA = a.length;
  const lenB = b.length;

  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  for (let i = 0; i <= lenB; i++) matrix[i] = [i];
  for (let j = 0; j <= lenA; j++) matrix[0][j] = j;

  for (let i = 1; i <= lenB; i++) {
    for (let j = 1; j <= lenA; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1 // deletion
          )
        );
      }
    }
  }

  return matrix[lenB][lenA];
}

/**
 * Common typo dictionary for quick culinary lookup
 */
const COMMON_TYPOS: Record<string, string> = {
  chiken: "chicken",
  chickn: "chicken",
  chikn: "chicken",
  biriyani: "biryani",
  biryani: "biryani",
  birani: "biryani",
  beryani: "biryani",
  piza: "pizza",
  pisa: "pizza",
  paneer: "paneer",
  panir: "paneer",
  kebab: "kebab",
  kabab: "kebab",
  naan: "naan",
  nan: "naan",
  dal: "dal",
  daal: "dal",
  dhal: "dal",
  mutton: "mutton",
  muton: "mutton",
};

/**
 * Normalizes query string and resolves known common typos
 */
export function normalizeSearchTerm(rawQuery: string): { normalized: string; corrected?: string } {
  const clean = rawQuery.trim().toLowerCase();
  if (COMMON_TYPOS[clean]) {
    return { normalized: clean, corrected: COMMON_TYPOS[clean] };
  }
  return { normalized: clean };
}

/**
 * Calculates text relevance score between 0.0 and 1.0 based on query & item fields
 */
export function calculateTextRelevance(
  query: string,
  item: {
    name: string;
    description?: string;
    categoryName?: string;
    cuisine?: string;
    tags?: string[];
    ingredients?: string[];
  }
): { score: number; exactMatch: boolean } {
  const q = query.toLowerCase().trim();
  const name = item.name.toLowerCase();
  const desc = (item.description || "").toLowerCase();
  const cat = (item.categoryName || "").toLowerCase();
  const cuisine = (item.cuisine || "").toLowerCase();
  const tags = (item.tags || []).map((t) => t.toLowerCase());
  const ingredients = (item.ingredients || []).map((i) => i.toLowerCase());

  // 1. Exact match check (Highest priority)
  if (name === q) return { score: 1.0, exactMatch: true };
  if (cat === q) return { score: 0.95, exactMatch: true };

  // 2. Starts with query (Prefix match e.g. "chi" -> "Chicken")
  if (name.startsWith(q)) return { score: 0.9, exactMatch: false };
  if (cat.startsWith(q)) return { score: 0.85, exactMatch: false };

  // 3. Word boundaries in name
  const nameWords = name.split(/\s+/);
  if (nameWords.some((w) => w.startsWith(q))) return { score: 0.8, exactMatch: false };

  // 4. Substring in name
  if (name.includes(q)) return { score: 0.7, exactMatch: false };

  // 5. Tags / Category / Cuisine match
  if (tags.some((t) => t.includes(q) || q.includes(t))) return { score: 0.65, exactMatch: false };
  if (cuisine.includes(q)) return { score: 0.6, exactMatch: false };
  if (cat.includes(q)) return { score: 0.6, exactMatch: false };

  // 6. Ingredients or Description match
  if (ingredients.some((ing) => ing.includes(q))) return { score: 0.5, exactMatch: false };
  if (desc.includes(q)) return { score: 0.4, exactMatch: false };

  // 7. Typo Tolerance via Levenshtein Distance
  for (const word of nameWords) {
    if (Math.abs(word.length - q.length) <= 2) {
      const dist = calculateLevenshteinDistance(q, word);
      if (dist <= 2) {
        const similarity = 1 - dist / Math.max(q.length, word.length);
        return { score: Math.max(0.3, similarity * 0.6), exactMatch: false };
      }
    }
  }

  return { score: 0, exactMatch: false };
}

/**
 * 5-Tier Weighted Score Calculation Algorithm:
 * - 60% Text Relevance
 * - 20% Popularity (total orders)
 * - 10% Customer Rating
 * - 5% Featured Item
 * - 5% Availability
 * + 100 points bonus for exact matches to keep exact match on top
 */
export function calculateWeightedRankScore(
  item: {
    name: string;
    description?: string;
    categoryName?: string;
    cuisine?: string;
    tags?: string[];
    ingredients?: string[];
    orderCount?: number;
    rating?: number;
    bestSeller?: boolean;
    chefRecommendation?: boolean;
    featured?: boolean;
    available?: boolean;
  },
  query: string,
  maxOrderCount: number = 100
): number {
  const { score: relevanceScore, exactMatch } = calculateTextRelevance(query, item);

  if (relevanceScore <= 0) return 0;

  // 1. Text Relevance (60%)
  const textRelevanceComponent = relevanceScore * 60;

  // 2. Popularity (20%) - Normalized against max orders
  const orders = item.orderCount || 0;
  const popularityNorm = Math.min(1, orders / Math.max(1, maxOrderCount));
  const popularityComponent = popularityNorm * 20;

  // 3. Customer Rating (10%) - Rating out of 5
  const rating = item.rating || 4.5;
  const ratingNorm = Math.min(1, rating / 5.0);
  const ratingComponent = ratingNorm * 10;

  // 4. Featured Item (5%)
  const isFeatured = item.bestSeller || item.chefRecommendation || item.featured;
  const featuredComponent = isFeatured ? 5 : 0;

  // 5. Availability (5%)
  const availabilityComponent = item.available !== false ? 5 : 0;

  // Base Weighted Score
  let finalScore =
    textRelevanceComponent +
    popularityComponent +
    ratingComponent +
    featuredComponent +
    availabilityComponent;

  // Exact Match Rule: Exact matches ALWAYS rank above partial matches
  if (exactMatch) {
    finalScore += 100;
  }

  return Math.round(finalScore * 100) / 100;
}

/**
 * Highlights matching tokens in text for UI feedback
 */
export interface HighlightChunk {
  text: string;
  isMatch: boolean;
}

export function getHighlightedChunks(text: string, query: string): HighlightChunk[] {
  if (!text || !query.trim()) return [{ text, isMatch: false }];

  const cleanQuery = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${cleanQuery})`, "gi");
  const parts = text.split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isMatch: part.toLowerCase() === query.trim().toLowerCase(),
    }));
}
