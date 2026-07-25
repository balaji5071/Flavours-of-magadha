"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import HighlightedText from "./HighlightedText";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import {
  Search,
  ArrowLeft,
  X,
  History,
  TrendingUp,
  Sparkles,
  ChevronRight,
  Star,
  Loader2,
  Utensils,
} from "lucide-react";

interface SearchSuggestion {
  _id: string;
  name: string;
  slug: string;
  price: number;
  offerPrice?: number;
  categoryName: string;
  categorySlug: string;
  image: string;
  vegNonVeg: "veg" | "non-veg";
  available: boolean;
  rating: number;
}

interface TrendingDish {
  _id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  vegNonVeg: "veg" | "non-veg";
  rating: number;
  categoryName: string;
}

interface MobileSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileSearchOverlay({ isOpen, onClose }: MobileSearchOverlayProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [trendingDishes, setTrendingDishes] = useState<TrendingDish[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useRecentSearches();

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
      fetchTrendingData();
    } else {
      setQuery("");
      setSuggestions([]);
    }
  }, [isOpen]);

  // Fetch trending data
  const fetchTrendingData = async () => {
    try {
      const res = await fetch("/api/search/trending");
      if (res.ok) {
        const data = await res.json();
        setPopularSearches(data.popularSearches || []);
        setTrendingDishes(data.trendingDishes || []);
      }
    } catch (e) {
      console.error("Failed to load trending search data", e);
    }
  };

  // Debounced suggestion fetching
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
        }
      } catch (err) {
        console.error("Failed fetching mobile search suggestions", err);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectTerm = (term: string) => {
    addRecentSearch(term);
    onClose();
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    addRecentSearch(item.name);
    onClose();
    router.push(`/dish/${item.slug}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addRecentSearch(query.trim());
    onClose();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in fade-in duration-200">
      {/* Header bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-royal-purple/10 px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="h-10 w-10 rounded-full flex items-center justify-center text-royal-purple hover:bg-cream-muted transition-colors cursor-pointer shrink-0"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>

        <form onSubmit={handleSubmit} className="flex-1 relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-text-muted/60">
            <Search size={18} />
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for delicacies, dishes, tags..."
            className="w-full rounded-full border border-royal-purple/15 bg-cream-muted/60 py-2.5 pl-10 pr-9 text-sm text-text-dark placeholder-text-muted/60 focus:border-gold-primary focus:bg-white focus:outline-none transition-all"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-3 flex items-center text-text-muted hover:text-royal-purple p-1 cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </form>
      </div>

      {/* Main Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-text-muted">
            <Loader2 size={16} className="animate-spin text-gold-primary" />
            <span>Searching royal kitchen...</span>
          </div>
        )}

        {/* When Query is Empty: History & Trending */}
        {!query.trim() && (
          <div className="space-y-6">
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-royal-purple uppercase tracking-wider flex items-center gap-1.5">
                    <History size={14} className="text-gold-primary" />
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs text-text-muted hover:text-royal-purple font-semibold cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <div
                      key={term}
                      onClick={() => handleSelectTerm(term)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cream-muted text-xs font-semibold text-royal-purple border border-royal-purple/10 cursor-pointer"
                    >
                      <span>{term}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeRecentSearch(term);
                        }}
                        className="text-text-muted hover:text-red-500 p-0.5"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Search Tags */}
            {popularSearches.length > 0 && (
              <div>
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider flex items-center gap-1.5 mb-3">
                  <TrendingUp size={14} className="text-gold-primary" />
                  Popular Searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelectTerm(term)}
                      className="px-3.5 py-1.5 rounded-full bg-white text-xs font-semibold text-royal-purple border border-royal-purple/15 shadow-2xs hover:border-gold-primary transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Sparkles size={12} className="text-gold-primary" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Trending Dishes Grid */}
            {trendingDishes.length > 0 && (
              <div>
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider flex items-center gap-1.5 mb-3">
                  <Utensils size={14} className="text-gold-primary" />
                  Trending Delicacies
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {trendingDishes.map((dish) => (
                    <div
                      key={dish._id}
                      onClick={() => handleSelectSuggestion(dish as any)}
                      className="bg-white rounded-2xl p-2.5 border border-royal-purple/10 shadow-sm flex flex-col gap-2 cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-cream-muted">
                        <Image
                          src={dish.image || "/images/default-dish.png"}
                          alt={dish.name}
                          fill
                          sizes="150px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-serif text-xs font-bold text-royal-purple line-clamp-1">
                          {dish.name}
                        </h4>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs font-serif font-bold text-royal-purple">
                            ₹{dish.price}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600">
                            <Star size={10} className="fill-current" />
                            {dish.rating}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* When Query is Typed: Suggestions List */}
        {query.trim() && (
          <div>
            {suggestions.length > 0 ? (
              <div className="divide-y divide-royal-purple/5 space-y-1">
                {suggestions.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => handleSelectSuggestion(item)}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-cream-muted/70 cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-cream-muted shrink-0 border border-royal-purple/10">
                        <Image
                          src={item.image || "/images/default-dish.png"}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`p-[2px] rounded border ${
                              item.vegNonVeg === "veg"
                                ? "border-veg-green/40 text-veg-green"
                                : "border-red-500/40 text-red-500"
                            }`}
                          >
                            <span
                              className={`block h-1.5 w-1.5 rounded-full ${
                                item.vegNonVeg === "veg" ? "bg-veg-green" : "bg-red-500"
                              }`}
                            />
                          </span>
                          <h4 className="font-serif text-sm font-bold text-royal-purple truncate">
                            <HighlightedText text={item.name} query={query} />
                          </h4>
                        </div>
                        <span className="text-xs text-text-muted font-light truncate block mt-0.5">
                          in {item.categoryName || "Main Menu"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-serif font-bold text-sm text-royal-purple">
                        ₹{item.price}
                      </span>
                      <ChevronRight size={16} className="text-text-muted" />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleSubmit as any}
                  className="w-full mt-4 py-3 bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>See all results for &quot;{query}&quot;</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            ) : (
              !isLoading && (
                <div className="p-8 text-center bg-white space-y-3">
                  <Search className="mx-auto text-gold-primary h-10 w-10 stroke-[1.5]" />
                  <h4 className="font-serif text-base font-bold text-royal-purple">No Delicacies Found</h4>
                  <p className="text-xs text-text-muted font-light max-w-xs mx-auto">
                    We couldn&apos;t find items matching &quot;{query}&quot;. Try modifying your search keywords or browsing our category menu.
                  </p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
