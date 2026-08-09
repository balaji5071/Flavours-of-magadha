"use client";

import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { DishVisual } from "./DishVisual";
import { Star, ShoppingCart, Check, X, Sparkles } from "lucide-react";
import Link from "next/link";

interface SpecialItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image?: string;
  images?: string[];
  bestSeller?: boolean;
  vegNonVeg: "veg" | "non-veg";
  portionSize?: string;
  serves?: number;
  variants?: { name: string; price: number; offerPrice?: number; available?: boolean }[];
}

interface DishCardProps {
  dish: SpecialItem;
}

export default function DishCard({ dish }: DishCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);

  const availableVariants = dish.variants && dish.variants.length > 0
    ? dish.variants.filter((v) => v.available !== false)
    : [];

  const activeVariant = availableVariants[selectedVariantIdx] || null;
  const currentPrice = activeVariant ? (activeVariant.offerPrice || activeVariant.price) : dish.price;

  const displayImage = dish.images?.[0] || dish.image || "/images/default-dish.png";

  const executeAddToCart = (
    variantToUse: { name: string; price: number; offerPrice?: number; available?: boolean } | null = activeVariant
  ) => {
    const finalPrice = variantToUse ? (variantToUse.offerPrice || variantToUse.price) : dish.price;

    addItem({
      menuItemId: dish._id,
      name: dish.name,
      price: finalPrice,
      qty: 1,
      vegNonVeg: dish.vegNonVeg,
      selectedVariant: variantToUse ? { name: variantToUse.name, price: finalPrice, offerPrice: variantToUse.offerPrice } : undefined,
      selectedCustomizations: [],
      image: displayImage,
      portionSize: variantToUse ? variantToUse.name : dish.portionSize,
      serves: dish.serves,
    });

    setAdded(true);
    setShowVariantModal(false);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // If item has variants, open modal to ask which variant user wants
    if (availableVariants.length > 0) {
      setShowVariantModal(true);
    } else {
      executeAddToCart(null);
    }
  };

  return (
    <>
      <div className="group overflow-hidden rounded-3xl border border-gold-primary/10 bg-white hover:border-gold-primary/30 hover:shadow-xl transition-all duration-500 flex flex-col h-full">
        <Link href={`/dish/${dish.slug}`} className="flex flex-col flex-grow">
          {/* Image Area */}
          <div className="relative h-64 overflow-hidden bg-royal-purple/5">
            <DishVisual
              src={displayImage}
              alt={dish.name}
              className="group-hover:scale-105 transition-transform duration-700 h-full w-full object-cover"
            />
            {dish.bestSeller && (
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-royal-purple text-gold-accent text-[10px] font-bold uppercase tracking-wider border border-gold-primary/20 shadow-md">
                <Star className="h-3 w-3 fill-gold-accent" /> Best Seller
              </span>
            )}
          </div>

          {/* Details Area */}
          <div className="p-6 flex flex-col flex-grow">
            {/* Row 1: Veg indicator & Price */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className={dish.vegNonVeg === "veg" ? "veg-indicator" : "nonveg-indicator"} title={dish.vegNonVeg === "veg" ? "Vegetarian" : "Non-Vegetarian"}>
                <span className={dish.vegNonVeg === "veg" ? "veg-indicator-dot" : "nonveg-indicator-dot"} />
              </span>
              <div className="text-right">
                <span className="font-serif text-lg font-bold text-gold-primary">
                  {availableVariants.length > 0 ? `From ₹${Math.min(...availableVariants.map(v => v.offerPrice || v.price))}` : `₹${currentPrice}`}
                </span>
                {dish.price > 0 && availableVariants.length === 0 && (
                  <span className="text-xs text-gray-400 line-through block font-normal">
                    ₹{dish.price}
                  </span>
                )}
              </div>
            </div>

            {/* Title */}
            <h3 className="font-serif text-xl font-bold text-royal-purple mb-2 group-hover:text-gold-primary transition-colors line-clamp-1">
              {dish.name}
            </h3>

            {/* Description */}
            <p className="text-xs text-text-muted leading-relaxed line-clamp-2 mb-4 font-light">
              {dish.description}
            </p>

            {/* Variant Indicator Badge if available */}
            {availableVariants.length > 0 && (
              <div className="mt-auto pt-2" onClick={(e) => e.preventDefault()}>
                <div className="flex items-center gap-1 text-[10px] font-bold text-royal-purple bg-purple-50 border border-purple-200/60 px-2.5 py-1 rounded-full w-fit">
                  <Sparkles size={10} className="text-gold-primary" />
                  <span>{availableVariants.length} Portion Sizes Available</span>
                </div>
              </div>
            )}
          </div>
        </Link>

        {/* Button - Sticky to Bottom */}
        <div className="p-6 pt-0 mt-auto">
          <div className="pt-4 border-t border-cream-muted">
            <button
              onClick={handleAddToCartClick}
              className={`w-full py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                added
                  ? "bg-veg-green text-white"
                  : "bg-cream-muted text-royal-purple hover:bg-royal-purple hover:text-gold-accent border border-royal-purple/5 shadow-xs"
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" /> Added to Feast
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" /> {availableVariants.length > 0 ? "Select Variant & Add" : "Add to Cart"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* VARIANT SELECTION POPUP MODAL */}
      {showVariantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl overflow-hidden border border-royal-purple/10 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200 text-left">
            {/* Header */}
            <div className="relative bg-royal-purple p-5 text-white border-b border-gold-primary/20">
              <button
                onClick={() => setShowVariantModal(false)}
                className="absolute top-5 right-5 text-cream-bg/60 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
              <h3 className="font-serif text-lg font-bold text-gold-accent flex items-center gap-2">
                <Sparkles size={16} className="text-gold-primary" /> Select Portion Size
              </h3>
              <p className="text-xs text-cream-bg/75 mt-1 font-light">{dish.name}</p>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto">
              <p className="text-xs text-text-muted font-medium mb-2">
                Please select your preferred size/portion variant for <strong className="text-royal-purple">{dish.name}</strong>:
              </p>

              <div className="space-y-2.5">
                {availableVariants.map((variant, idx) => {
                  const isSelected = selectedVariantIdx === idx;
                  const price = variant.offerPrice || variant.price;

                  return (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-royal-purple/5 border-royal-purple ring-2 ring-royal-purple/20 shadow-xs"
                          : "border-gray-200 hover:border-royal-purple/30 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? "bg-royal-purple border-royal-purple text-gold-accent" : "border-gray-300 bg-white"
                        }`}>
                          {isSelected && <div className="h-2 w-2 rounded-full bg-gold-accent" />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-royal-purple block">{variant.name}</span>
                          {variant.offerPrice && (
                            <span className="text-[10px] text-veg-green font-semibold">Special Offer</span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-sm font-bold text-royal-purple">₹{price}</span>
                        {variant.offerPrice && (
                          <span className="text-[10px] text-gray-400 line-through block">₹{variant.price}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="border-t border-gray-100 bg-gray-50 p-4 flex gap-3 justify-end">
              <button
                onClick={() => setShowVariantModal(false)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-text-muted hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => executeAddToCart(activeVariant)}
                className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer border border-gold-primary/20"
              >
                <ShoppingCart size={14} />
                <span>Add ({activeVariant?.name || "Selected"}) - ₹{currentPrice}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
