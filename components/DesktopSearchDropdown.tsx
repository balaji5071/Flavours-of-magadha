"use client";

import React from "react";
import Image from "next/image";
import HighlightedText from "./HighlightedText";
import { Search, History, TrendingUp, X, ChevronRight, Loader2, Utensils, Star, Sparkles } from "lucide-react";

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

interface CategorySuggestion {
  _id: string;
  name: string;
  slug: string;
  icon: string;
}

interface DesktopSearchDropdownProps {
  query: string;
  suggestions: SearchSuggestion[];
  categories: CategorySuggestion[];
  isLoading: boolean;
  selectedIndex: number;
  recentSearches: string[];
  popularSearches: string[];
  onSelectSuggestion: (item: SearchSuggestion) => void;
  onSelectSearchTerm: (term: string) => void;
  onRemoveRecent: (term: string) => void;
  onClearRecent: () => void;
  onViewAllResults: () => void;
  onCloseDropdown?: () => void;
}

export default function DesktopSearchDropdown({
  query,
  suggestions,
  categories,
  isLoading,
  selectedIndex,
  recentSearches,
  popularSearches,
  onSelectSuggestion,
  onSelectSearchTerm,
  onRemoveRecent,
  onClearRecent,
  onViewAllResults,
}: DesktopSearchDropdownProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-royal-purple/10 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150 max-h-[80vh] flex flex-col">
      {/* Search Header / Status */}
      {isLoading && (
        <div className="p-3 bg-cream-bg/50 border-b border-royal-purple/5 flex items-center gap-2 text-xs text-text-muted">
          <Loader2 size={14} className="animate-spin text-gold-primary" />
          <span>Searching royal kitchen...</span>
        </div>
      )}

      {!hasQuery && (
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-royal-purple/60 uppercase tracking-wider flex items-center gap-1.5">
                  <History size={13} className="text-gold-primary" />
                  Recent Searches
                </span>
                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-[11px] text-text-muted hover:text-royal-purple font-medium cursor-pointer"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <div
                    key={term}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-muted text-xs font-semibold text-royal-purple border border-royal-purple/5 hover:border-gold-primary transition-all cursor-pointer group"
                    onClick={() => onSelectSearchTerm(term)}
                  >
                    <span>{term}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveRecent(term);
                      }}
                      className="text-text-muted/60 hover:text-red-500 transition-colors p-0.5 rounded-full"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Searches */}
          <div>
            <span className="text-xs font-bold text-royal-purple/60 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
              <TrendingUp size={13} className="text-gold-primary" />
              Popular Searches
            </span>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectSearchTerm(term)}
                  className="px-3 py-1.5 rounded-full bg-white text-xs font-semibold text-royal-purple border border-royal-purple/10 hover:border-gold-primary hover:bg-gold-primary/5 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <Sparkles size={11} className="text-gold-primary" />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {hasQuery && (
        <div className="overflow-y-auto divide-y divide-royal-purple/5">
          {/* Matching Categories */}
          {categories.length > 0 && (
            <div className="p-3 bg-cream-bg/30">
              <span className="text-[10px] font-bold text-royal-purple/50 uppercase tracking-wider block mb-2 px-1">
                Categories
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => onSelectSearchTerm(cat.name)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white text-xs font-bold text-royal-purple border border-gold-primary/20 hover:bg-royal-purple hover:text-gold-accent transition-all cursor-pointer"
                  >
                    <Utensils size={12} />
                    <HighlightedText text={cat.name} query={query} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Item Suggestions */}
          {suggestions.length > 0 ? (
            <div className="p-2 space-y-1">
              <span className="text-[10px] font-bold text-royal-purple/50 uppercase tracking-wider block my-1.5 px-2">
                Dishes & Delicacies
              </span>
              {suggestions.map((item, idx) => {
                const isSelected = selectedIndex === idx;

                return (
                  <div
                    key={item._id}
                    onClick={() => onSelectSuggestion(item)}
                    className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-royal-purple text-gold-accent shadow-md"
                        : "hover:bg-cream-muted/80 text-text-dark"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Image Thumbnail */}
                      <div className="relative h-11 w-11 rounded-lg overflow-hidden bg-cream-muted shrink-0 border border-royal-purple/10">
                        <Image
                          src={item.image || "/images/default-dish.png"}
                          alt={item.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>

                      {/* Details */}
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
                          <span
                            className={`font-serif text-sm font-bold truncate ${
                              isSelected ? "text-white" : "text-royal-purple"
                            }`}
                          >
                            <HighlightedText text={item.name} query={query} />
                          </span>
                        </div>
                        <span
                          className={`text-[11px] block truncate mt-0.5 ${
                            isSelected ? "text-cream-bg/75" : "text-text-muted font-light"
                          }`}
                        >
                          in {item.categoryName || "Main Menu"}
                        </span>
                      </div>
                    </div>

                    {/* Price & Action */}
                    <div className="flex items-center gap-3 shrink-0 ml-2">
                      <div className="text-right">
                        <span
                          className={`font-serif font-bold text-sm block ${
                            isSelected ? "text-gold-accent" : "text-royal-purple"
                          }`}
                        >
                          ₹{item.price}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                            isSelected ? "text-gold-accent" : "text-amber-600"
                          }`}
                        >
                          <Star size={10} className="fill-current" />
                          {item.rating}
                        </span>
                      </div>
                      <ChevronRight
                        size={16}
                        className={isSelected ? "text-gold-accent" : "text-text-muted/60"}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !isLoading && (
              <div className="p-8 text-center bg-white space-y-2">
                <Search className="mx-auto text-gold-primary h-8 w-8 stroke-[1.5]" />
                <h4 className="font-serif text-sm font-bold text-royal-purple">No Delicacies Found</h4>
                <p className="text-xs text-text-muted max-w-xs mx-auto font-light">
                  We couldn&apos;t find matching items for &quot;{query}&quot;. Try exploring our popular search tags above.
                </p>
              </div>
            )
          )}

          {/* View All Results Button */}
          {suggestions.length > 0 && (
            <div className="p-2.5 bg-cream-bg/50 border-t border-royal-purple/5 text-center">
              <button
                type="button"
                onClick={onViewAllResults}
                className="w-full py-2.5 px-4 bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <span>View all search results for &quot;{query}&quot;</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
