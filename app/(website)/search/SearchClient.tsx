"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import HighlightedText from "@/components/HighlightedText";
import { useCart } from "@/hooks/useCart";
import {
  Search,
  Star,
  Plus,
  Minus,
  Info,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface SearchResultItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  offerPrice?: number;
  categoryName?: string;
  images: string[];
  vegNonVeg: "veg" | "non-veg";
  bestSeller?: boolean;
  chefRecommendation?: boolean;
  available?: boolean;
  rating?: number;
  score?: number;
  spiceLevels?: number[];
  customizations?: any[];
  variants?: { name: string; price: number; offerPrice?: number; available?: boolean }[];
}

interface SearchClientProps {
  initialQuery: string;
}

export default function SearchClient({ initialQuery }: SearchClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [diet, setDiet] = useState<"all" | "veg" | "non-veg">("all");
  const [sort, setSort] = useState<string>("relevance");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<SearchResultItem[]>([]);
  const [recommendations, setRecommendations] = useState<SearchResultItem[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    totalResults: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [correctedTerm, setCorrectedTerm] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { items: cartItems, addItem, updateQty } = useCart();

  useEffect(() => {
    fetchResults();
  }, [query, diet, sort, page]);

  const fetchResults = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        q: query,
        diet,
        sort,
        page: page.toString(),
        limit: "12",
      });
      const res = await fetch(`/api/search?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setRecommendations(data.recommendations || []);
        setPagination(
          data.pagination || {
            page: 1,
            limit: 12,
            totalResults: 0,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
        setCorrectedTerm(data.correctedTerm || null);
      }
    } catch (e) {
      console.error("Error fetching search page data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchResults();
  };

  return (
    <div className="bg-cream-bg min-h-screen pb-16">
      {/* Search Header Banner */}
      <section className="bg-royal-purple text-cream-bg py-12 px-6 border-b border-gold-primary/20">
        <div className="container-custom max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-2 text-gold-accent text-xs font-semibold uppercase tracking-wider">
            <Search size={14} /> Royal Archive Search
          </div>

          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, ingredients, tags, or cuisines..."
              className="w-full rounded-2xl border-2 border-gold-primary/30 bg-white/10 backdrop-blur-md py-4 pl-12 pr-28 text-white placeholder-cream-bg/50 focus:border-gold-accent focus:bg-royal-purple focus:outline-none transition-all text-base md:text-lg"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gold-accent/70" />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-gold-primary text-royal-purple hover:bg-gold-hover px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              Search
            </button>
          </form>

          {correctedTerm && (
            <p className="text-xs text-gold-accent font-medium">
              Showing results for &quot;<span className="italic font-bold">{correctedTerm}</span>&quot;
              (typo corrected)
            </p>
          )}

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-xs text-cream-bg/70 font-medium">Dietary:</span>
              <div className="flex bg-black/20 p-1 rounded-xl border border-white/10">
                {(["all", "veg", "non-veg"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => {
                      setDiet(filter);
                      setPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      diet === filter
                        ? "bg-gold-primary text-royal-purple shadow-sm"
                        : "text-cream-bg/75 hover:text-white"
                    }`}
                  >
                    {filter === "all" ? "All" : filter === "veg" ? "Veg" : "Non-Veg"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-cream-bg/70 font-medium">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="bg-black/20 text-cream-bg text-xs font-semibold rounded-xl border border-white/10 py-1.5 px-3 focus:outline-none focus:border-gold-accent cursor-pointer"
              >
                <option value="relevance" className="bg-royal-purple text-white">
                  Relevance (60% match + 20% order count)
                </option>
                <option value="popularity" className="bg-royal-purple text-white">
                  Popularity (Most Ordered)
                </option>
                <option value="price_asc" className="bg-royal-purple text-white">
                  Price: Low to High
                </option>
                <option value="price_desc" className="bg-royal-purple text-white">
                  Price: High to Low
                </option>
                <option value="rating" className="bg-royal-purple text-white">
                  Highest Rating
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Container */}
      <main className="container-custom py-10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-gold-primary" />
            <p className="text-xs text-text-muted font-medium">Searching royal kitchen database...</p>
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
              <span>
                Found <strong className="text-royal-purple font-serif text-sm">{pagination.totalResults}</strong>{" "}
                delicacies for &quot;{query}&quot;
              </span>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {items.map((item) => {
                const itemInCart = cartItems.find((i) => i.menuItemId === item._id);

                return (
                  <div
                    key={item._id}
                    className="bg-white rounded-2xl overflow-hidden border border-royal-purple/5 shadow-sm hover:shadow-md transition-all flex flex-col group"
                  >
                    <Link href={`/dish/${item.slug}`} className="flex flex-col flex-1">
                      <div className="relative aspect-[4/3] w-full bg-cream-muted overflow-hidden">
                        <Image
                          src={item.images?.[0] || "/images/default-dish.png"}
                          alt={item.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        {item.bestSeller && (
                          <span className="absolute top-3 left-3 bg-royal-purple text-gold-accent font-bold text-[9px] uppercase tracking-wider px-2 py-1 rounded shadow-md border border-gold-primary/20">
                            Bestseller
                          </span>
                        )}

                        <span
                          className={`absolute top-3 right-3 p-[3px] rounded bg-white shadow-md border ${
                            item.vegNonVeg === "veg" ? "border-veg-green/30" : "border-red-500/30"
                          }`}
                        >
                          <span
                            className={`block h-2 w-2 rounded-full ${
                              item.vegNonVeg === "veg" ? "bg-veg-green" : "bg-red-500"
                            }`}
                          />
                        </span>

                        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Star className="h-3 w-3 fill-gold-accent stroke-gold-accent" />
                          <span>{item.rating || 4.8}</span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-gold-primary block">
                            {item.categoryName || "Specialty"}
                          </span>
                          <h3 className="font-serif text-base font-bold text-royal-purple group-hover:text-gold-primary transition-colors">
                            <HighlightedText text={item.name} query={query} />
                          </h3>
                          <p className="text-xs text-text-muted mt-1 font-light line-clamp-2">
                            <HighlightedText text={item.description} query={query} />
                          </p>
                        </div>
                      </div>
                    </Link>

                    <div className="p-4 pt-0">
                      <div className="flex items-center justify-between pt-2 border-t border-royal-purple/5">
                        <span className="font-serif text-lg font-bold text-royal-purple">
                          ₹{item.price}
                        </span>

                        {itemInCart ? (
                          <div className="flex items-center gap-2 bg-royal-purple text-gold-accent rounded-full p-0.5">
                            <button
                              onClick={() => updateQty(itemInCart.id, itemInCart.qty - 1)}
                              className="h-6 w-6 rounded-full flex items-center justify-center hover:bg-royal-purple-light"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{itemInCart.qty}</span>
                            <button
                              onClick={() => updateQty(itemInCart.id, itemInCart.qty + 1)}
                              className="h-6 w-6 rounded-full flex items-center justify-center hover:bg-royal-purple-light"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              if ((item.variants && item.variants.length > 0) || (item.spiceLevels && item.spiceLevels.length > 0)) {
                                window.location.href = `/dish/${item.slug}`;
                              } else {
                                addItem({
                                  menuItemId: item._id,
                                  name: item.name,
                                  price: item.price,
                                  qty: 1,
                                  vegNonVeg: item.vegNonVeg,
                                  selectedCustomizations: [],
                                  image: item.images?.[0] || "/images/default-dish.png",
                                });
                              }
                            }}
                            className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                          >
                            <span>Add</span>
                            <Plus size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-8">
                <button
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-2 rounded-xl border border-royal-purple/10 bg-white text-royal-purple disabled:opacity-40 disabled:cursor-not-allowed hover:border-gold-primary transition-all"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-xl text-xs font-bold transition-all ${
                      page === p
                        ? "bg-royal-purple text-gold-accent shadow-md"
                        : "bg-white text-text-muted border border-royal-purple/10 hover:border-gold-primary"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-2 rounded-xl border border-royal-purple/10 bg-white text-royal-purple disabled:opacity-40 disabled:cursor-not-allowed hover:border-gold-primary transition-all"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* No Results + Recommendations Section */
          <div className="space-y-12 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl p-10 text-center border border-royal-purple/10 shadow-sm space-y-4">
              <Info className="mx-auto text-gold-primary h-12 w-12 stroke-[1.5]" />
              <h3 className="font-serif text-2xl font-bold text-royal-purple">
                No Delicacies Found for &quot;{query}&quot;
              </h3>
              <p className="text-sm text-text-muted max-w-md mx-auto font-light">
                We couldn&apos;t match any items with your search keywords. Please verify spelling or explore our chef-recommended options below.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => {
                    setQuery("");
                    setDiet("all");
                  }}
                  className="px-5 py-2.5 bg-royal-purple text-gold-accent rounded-xl text-xs font-bold hover:bg-royal-purple-light transition-all cursor-pointer"
                >
                  Reset Search Filters
                </button>
                <Link
                  href="/menu"
                  className="px-5 py-2.5 border border-royal-purple/20 text-royal-purple rounded-xl text-xs font-bold hover:bg-cream-muted transition-all"
                >
                  Browse Full Menu
                </Link>
              </div>
            </div>

            {/* Recommendations Grid */}
            {recommendations.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-gold-primary h-5 w-5" />
                  <h4 className="font-serif text-xl font-bold text-royal-purple">
                    Chef&apos;s Royal Recommendations
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                  {recommendations.map((rec) => (
                    <div
                      key={rec._id}
                      className="bg-white rounded-2xl overflow-hidden border border-royal-purple/10 shadow-sm flex flex-col justify-between p-3 gap-3"
                    >
                      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-cream-muted">
                        <Image
                          src={rec.images?.[0] || "/images/default-dish.png"}
                          alt={rec.name}
                          fill
                          sizes="200px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h5 className="font-serif text-sm font-bold text-royal-purple">{rec.name}</h5>
                        <p className="text-xs font-serif font-bold text-gold-primary mt-1">₹{rec.price}</p>
                      </div>
                      <Link
                        href="/menu"
                        className="w-full py-2 bg-royal-purple/5 text-royal-purple hover:bg-royal-purple hover:text-gold-accent rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1"
                      >
                        <span>View in Menu</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
