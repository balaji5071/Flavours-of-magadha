"use client";

import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { DishVisual } from "./DishVisual";
import { Star, ShoppingCart, Check } from "lucide-react";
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
}

interface DishCardProps {
  dish: SpecialItem;
}

export default function DishCard({ dish }: DishCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const displayImage = dish.images?.[0] || dish.image || "/images/default-dish.png";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      menuItemId: dish._id,
      name: dish.name,
      price: dish.price,
      qty: 1,
      vegNonVeg: dish.vegNonVeg,
      selectedCustomizations: [],
      image: displayImage,
      portionSize: dish.portionSize,
      serves: dish.serves,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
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
            <span className="font-serif text-lg font-bold text-gold-primary">₹{dish.price}</span>
          </div>

          {/* Title */}
          <h3 className="font-serif text-xl font-bold text-royal-purple mb-2 group-hover:text-gold-primary transition-colors line-clamp-1">
            {dish.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-text-muted leading-relaxed line-clamp-3 mb-6 font-light">
            {dish.description}
          </p>
        </div>
      </Link>

      {/* Button - Sticky to Bottom */}
      <div className="p-6 pt-0 mt-auto">
        <div className="pt-4 border-t border-cream-muted">
          <button
            onClick={handleAddToCart}
            className={`w-full py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
              added
                ? "bg-veg-green text-white"
                : "bg-cream-muted text-royal-purple hover:bg-royal-purple hover:text-white border border-royal-purple/5"
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" /> Added to Feast
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
