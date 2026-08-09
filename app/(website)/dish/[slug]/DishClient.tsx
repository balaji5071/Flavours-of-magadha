"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { useApp } from "@/providers/AppProvider";
import { DishVisual } from "@/components/DishVisual";
import {
  Star,
  Flame,
  Plus,
  Minus,
  Check,
  ShoppingCart,
  Clock,
  ArrowLeft,
  Share2,
  Sparkles,
  ChevronRight,
  Info,
  Utensils
} from "lucide-react";

interface ICustomization {
  name: string;
  price: number;
  required?: boolean;
}

interface IVariant {
  name: string;
  price: number;
  offerPrice?: number;
  available?: boolean;
}

interface IDish {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  offerPrice?: number;
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  preparationTime: number;
  ingredients: string[];
  nutrition?: {
    calories: number;
    protein: number;
  };
  images: string[];
  vegNonVeg: "veg" | "non-veg";
  bestSeller?: boolean;
  chefRecommendation?: boolean;
  available: boolean;
  rating?: number;
  spiceLevels?: number[];
  customizations?: ICustomization[];
  variants?: IVariant[];
  portionSize?: string;
  serves?: number;
}

interface DishClientProps {
  dish: IDish;
  relatedItems: IDish[];
}

export default function DishClient({ dish, relatedItems }: DishClientProps) {
  const router = useRouter();
  const { settings } = useApp();
  const { items: cartItems, addItem, updateQty } = useCart();

  const isSweetOrBeverage = (item: any) => {
    if (!item) return false;
    const catName = typeof item.category === "object" ? item.category?.name : item.categoryName || "";
    const catLower = (catName || "").toLowerCase();
    const nameLower = (item.name || "").toLowerCase();
    const keywords = [
      "sweet", "dessert", "beverage", "drink", "mithai", "halwa", "kheer", 
      "laddoo", "laddu", "jamun", "rasgulla", "kulfi", "ice cream", "shake", 
      "sharbat", "lassi", "barfi", "jalebi", "rabri", "falooda"
    ];
    return keywords.some((kw) => catLower.includes(kw) || nameLower.includes(kw));
  };

  const isSweet = isSweetOrBeverage(dish);

  const availableVariants = dish.variants && dish.variants.length > 0
    ? dish.variants.filter((v) => v.available !== false)
    : [];

  const [selectedVariant, setSelectedVariant] = useState<IVariant | null>(
    availableVariants.length > 0 ? availableVariants[0] : null
  );
  
  // Selected main image index
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  
  // Customization choices
  const [selectedSpice, setSelectedSpice] = useState<number | undefined>(
    dish.spiceLevels && dish.spiceLevels.length > 0 && !isSweet ? dish.spiceLevels[0] : undefined
  );
  const [selectedAddons, setSelectedAddons] = useState<{ name: string; price: number }[]>([]);
  const [localQty, setLocalQty] = useState(1);
  const [copied, setCopied] = useState(false);

  // Compute composite ID to check if this exact configuration is already in the cart
  const sortedAddonsStr = [...selectedAddons]
    .map((addon) => addon.name)
    .sort()
    .join("-");
  const variantStr = selectedVariant ? selectedVariant.name : "";
  const compositeId = `${dish._id}-${variantStr}-${(!isSweet && selectedSpice) ? selectedSpice : "default"}-${sortedAddonsStr}`;
  const existingCartItem = cartItems.find((item) => item.id === compositeId);

  // Calculate current item unit price (base price + addons)
  const basePrice = selectedVariant
    ? (selectedVariant.offerPrice || selectedVariant.price)
    : (dish.offerPrice || dish.price);

  const addonsTotal = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const unitPrice = basePrice + addonsTotal;
  const currentTotal = unitPrice * (existingCartItem ? existingCartItem.qty : localQty);

  // Handle Addon selection toggle
  const handleToggleAddon = (addon: ICustomization) => {
    const isSelected = selectedAddons.some((a) => a.name === addon.name);
    if (isSelected) {
      setSelectedAddons(selectedAddons.filter((a) => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, { name: addon.name, price: addon.price }]);
    }
  };

  // Add to cart action
  const handleAddToCart = () => {
    addItem({
      menuItemId: dish._id,
      category: dish.category?._id,
      name: dish.name,
      price: basePrice,
      qty: localQty,
      vegNonVeg: dish.vegNonVeg,
      selectedSpiceLevel: (!isSweet && dish.spiceLevels?.length) ? selectedSpice : undefined,
      selectedVariant: selectedVariant ? { name: selectedVariant.name, price: basePrice, offerPrice: selectedVariant.offerPrice } : undefined,
      selectedCustomizations: selectedAddons,
      image: dish.images?.[0] || "/images/default-dish.png",
      portionSize: selectedVariant ? selectedVariant.name : dish.portionSize,
      serves: dish.serves,
    });
  };

  // Direct WhatsApp Order link generation
  const handleWhatsAppOrder = () => {
    const num = settings.whatsAppNumber || "";
    const cleanNum = num.replace(/\D/g, "");
    if (!cleanNum) return;

    const spiceName =
      selectedSpice === 1 ? "Mild" : selectedSpice === 2 ? "Medium" : selectedSpice === 3 ? "Spicy" : "";
    const spiceStr = spiceName ? `\n- *Spice Level*: ${spiceName}` : "";
    const variantStrFormatted = selectedVariant ? `\n- *Portion Size*: ${selectedVariant.name}` : "";
    
    const addonsStr =
      selectedAddons.length > 0
        ? `\n- *Add-ons*: ${selectedAddons.map((a) => `${a.name} (+₹${a.price})`).join(", ")}`
        : "";

    const qty = existingCartItem ? existingCartItem.qty : localQty;
    const text = `Hello! I would like to order:
*${dish.name}* (Qty: ${qty}) ${variantStrFormatted} ${spiceStr} ${addonsStr}
*Total*: ₹${currentTotal}

Please confirm my order. Thank you!`;

    const url = `https://wa.me/${cleanNum}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  // Share link copy
  const handleShareLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Helper for rendering spice stars/flames
  const getSpiceName = (level: number) => {
    if (level === 1) return "Mild";
    if (level === 2) return "Medium";
    if (level === 3) return "Spicy";
    return `Level ${level}`;
  };

  return (
    <div className="bg-cream-bg min-h-screen pb-24">
      {/* Header Banner */}
      <section className="bg-royal-purple text-cream-bg py-8 px-6 border-b border-gold-primary/20">
        <div className="container-custom max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              className="h-10 w-10 rounded-full border border-white/10 flex items-center justify-center text-gold-accent hover:bg-white/10 hover:border-gold-accent transition-all cursor-pointer"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="space-y-1">
              {/* Breadcrumbs */}
              <div className="flex items-center gap-1.5 text-[10px] text-cream-bg/60 uppercase tracking-widest font-semibold">
                <Link href="/" className="hover:text-gold-accent transition-colors">
                  Home
                </Link>
                <ChevronRight size={10} />
                <Link href="/menu" className="hover:text-gold-accent transition-colors">
                  Menu
                </Link>
                {dish.category && (
                  <>
                    <ChevronRight size={10} />
                    <Link
                      href={`/menu?category=${dish.category.slug}`}
                      className="hover:text-gold-accent transition-colors"
                    >
                      {dish.category.name}
                    </Link>
                  </>
                )}
                <ChevronRight size={10} />
                <span className="text-gold-accent">{dish.name}</span>
              </div>
              <h1 className="font-serif text-xl font-bold text-white tracking-wide">
                Royal Culinary Detail
              </h1>
            </div>
          </div>
          <button
            onClick={handleShareLink}
            className="self-start md:self-auto flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-gold-accent font-semibold transition-all cursor-pointer"
          >
            <Share2 size={14} />
            <span>{copied ? "Link Copied!" : "Share Feast"}</span>
          </button>
        </div>
      </section>

      {/* Main Details Grid */}
      <main className="container-custom max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Image & Thumbnails */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-gold-primary/20 bg-white shadow-md">
              <DishVisual
                src={dish.images?.[activeImageIdx] || "/images/default-dish.png"}
                alt={dish.name}
                className="w-full h-full object-cover"
              />
              
              {dish.bestSeller && (
                <span className="absolute top-4 left-4 bg-royal-purple text-gold-accent font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md border border-gold-primary/20">
                  Bestseller
                </span>
              )}
            </div>

            {/* Thumbnail Gallery (only render if more than 1 image) */}
            {dish.images && dish.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
                {dish.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative h-20 w-24 rounded-2xl overflow-hidden border-2 bg-white shadow-sm shrink-0 transition-all ${
                      activeImageIdx === idx ? "border-gold-primary scale-[1.02]" : "border-royal-purple/5 opacity-70"
                    }`}
                  >
                    <Image src={img} alt={`${dish.name} thumbnail ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Preparation / Info details box */}
            <div className="bg-white rounded-3xl p-6 border border-royal-purple/10 shadow-xs space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-royal-purple/5 pb-3">
                <span className="text-xs text-text-muted font-light flex items-center gap-1.5">
                  <Clock size={14} className="text-gold-primary" /> Preparation Time:
                </span>
                <span className="text-xs font-bold text-royal-purple">
                  {dish.preparationTime || 15} - {Math.round((dish.preparationTime || 15) * 1.3)} mins
                </span>
              </div>

              {dish.nutrition && (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-royal-purple uppercase tracking-wider block">
                    Nutritional Estimate
                  </span>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-cream-muted/50 rounded-2xl p-3 border border-royal-purple/5">
                      <span className="text-[10px] text-text-muted font-light block">Calories</span>
                      <span className="text-sm font-serif font-bold text-royal-purple">
                        {dish.nutrition.calories || 0} kcal
                      </span>
                    </div>
                    <div className="bg-cream-muted/50 rounded-2xl p-3 border border-royal-purple/5">
                      <span className="text-[10px] text-text-muted font-light block">Protein</span>
                      <span className="text-sm font-serif font-bold text-royal-purple">
                        {dish.nutrition.protein || 0}g
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Descriptions & Selectors */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div>
              {/* Veg / Non-Veg Indicator & Category */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`p-[3px] rounded bg-white shadow-xs border ${
                    dish.vegNonVeg === "veg" ? "border-veg-green/30" : "border-red-500/30"
                  }`}
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full ${
                      dish.vegNonVeg === "veg" ? "bg-veg-green" : "bg-red-500"
                    }`}
                  />
                </span>
                <span className="text-[10px] font-bold text-gold-primary uppercase tracking-widest">
                  {dish.category?.name || "Specialty"}
                </span>
              </div>

              <h1 className="font-serif text-3xl md:text-4xl font-bold text-royal-purple leading-tight">
                {dish.name}
              </h1>

              {/* Rating block */}
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="fill-current" />
                  ))}
                </div>
                <span className="text-xs text-text-muted font-semibold">
                  {dish.rating || 4.8} rating (Chef recommended)
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl font-bold text-royal-purple">
                ₹{basePrice}
              </span>
              {selectedVariant ? (
                selectedVariant.offerPrice && (
                  <span className="font-serif text-lg text-text-muted line-through">
                    ₹{selectedVariant.price}
                  </span>
                )
              ) : (
                dish.offerPrice && (
                  <span className="font-serif text-lg text-text-muted line-through">
                    ₹{dish.offerPrice}
                  </span>
                )
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-royal-purple uppercase tracking-wider block">
                The Heritage Story
              </span>
              <p className="text-sm text-text-dark leading-relaxed font-light">
                {dish.description}
              </p>
            </div>

            {/* Portion / Size Variant Selector */}
            {availableVariants.length > 0 && (
              <div className="space-y-3 bg-white p-5 rounded-3xl border border-royal-purple/10 shadow-xs">
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider block">
                  Select Portion Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {availableVariants.map((v) => {
                    const isSelected = selectedVariant?.name === v.name;
                    const vPrice = v.offerPrice || v.price;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer border flex items-center gap-2 ${
                          isSelected
                            ? "bg-royal-purple text-gold-accent border-2 border-gold-primary shadow-md"
                            : "bg-cream-bg text-royal-purple border-royal-purple/10 hover:border-gold-primary"
                        }`}
                      >
                        <span>{v.name}</span>
                        <span className="font-serif text-gold-primary font-extrabold">₹{vPrice}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Spice Levels Selector */}
            {!isSweet && dish.spiceLevels && dish.spiceLevels.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider flex items-center gap-1">
                  <Flame size={14} className="text-gold-primary fill-gold-primary" /> Select Spice Intensity
                </span>
                <div className="flex gap-3">
                  {dish.spiceLevels.map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setSelectedSpice(lvl)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedSpice === lvl
                          ? "bg-royal-purple text-gold-accent border-2 border-gold-primary shadow-md"
                          : "bg-white text-royal-purple border border-royal-purple/10 hover:border-gold-primary"
                      }`}
                    >
                      {getSpiceName(lvl)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customizations / Add-ons Checklist */}
            {dish.customizations && dish.customizations.length > 0 && (
              <div className="space-y-3 bg-white p-6 rounded-3xl border border-royal-purple/10 shadow-xs">
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider flex items-center gap-1 border-b border-royal-purple/5 pb-2">
                  <Sparkles size={14} className="text-gold-primary" /> Royal Add-ons & Customizations
                </span>
                <div className="divide-y divide-royal-purple/5">
                  {dish.customizations.map((addon) => {
                    const isChecked = selectedAddons.some((a) => a.name === addon.name);
                    return (
                      <div
                        key={addon.name}
                        onClick={() => handleToggleAddon(addon)}
                        className="flex items-center justify-between py-3 cursor-pointer group"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                              isChecked
                                ? "bg-royal-purple border-gold-primary text-gold-accent"
                                : "border-royal-purple/20 group-hover:border-gold-primary bg-white"
                            }`}
                          >
                            {isChecked && <Check size={12} />}
                          </div>
                          <span className="text-xs font-medium text-text-dark">{addon.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-royal-purple font-serif">
                          +₹{addon.price}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Bar (Sticky or prominent at bottom of column) */}
            <div className="bg-cream-muted/50 border border-royal-purple/10 p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted font-medium">Subtotal Estimate:</span>
                <span className="font-serif text-xl font-bold text-royal-purple">
                  ₹{currentTotal}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* Quantity + Cart actions */}
                {existingCartItem ? (
                  <div className="flex items-center justify-between gap-4 bg-royal-purple text-gold-accent px-4 py-3 rounded-xl flex-1 shadow-md">
                    <span className="text-xs font-bold">In Your Feast</span>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => updateQty(existingCartItem.id, existingCartItem.qty - 1)}
                        className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-4 text-center">{existingCartItem.qty}</span>
                      <button
                        onClick={() => updateQty(existingCartItem.id, existingCartItem.qty + 1)}
                        className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4 flex-1">
                    {/* Local Quantity selector */}
                    <div className="flex items-center bg-white border border-royal-purple/10 rounded-xl p-1 shadow-xs">
                      <button
                        disabled={localQty <= 1}
                        onClick={() => setLocalQty((q) => q - 1)}
                        className="h-9 w-9 rounded-lg flex items-center justify-center text-royal-purple hover:bg-cream-muted disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold w-8 text-center text-royal-purple">
                        {localQty}
                      </span>
                      <button
                        onClick={() => setLocalQty((q) => q + 1)}
                        className="h-9 w-9 rounded-lg flex items-center justify-center text-royal-purple hover:bg-cream-muted"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button
                      onClick={handleAddToCart}
                      className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-6 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 flex-1 shadow-md hover:shadow transition-all cursor-pointer"
                    >
                      <ShoppingCart size={14} /> Add to Feast
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Ingredients block */}
            {dish.ingredients && dish.ingredients.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-royal-purple uppercase tracking-wider block">
                  Ingredients of the Kingdom
                </span>
                <div className="flex flex-wrap gap-2">
                  {dish.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1 bg-white border border-royal-purple/5 text-xs text-royal-purple rounded-full shadow-2xs font-light"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Related Delicacies Recommendations Section */}
      {relatedItems && relatedItems.length > 0 && (
        <section className="border-t border-gold-primary/10 mt-20 pt-16 container-custom max-w-6xl mx-auto px-4 text-left">
          <div className="flex items-center gap-2 mb-10">
            <Utensils className="text-gold-primary" />
            <h2 className="font-serif text-2xl font-bold text-royal-purple">
              Other Royal Delicacies
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedItems.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl overflow-hidden border border-royal-purple/10 shadow-sm flex flex-col justify-between p-3 gap-3 hover:shadow-md transition-all group"
              >
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-cream-muted">
                  <Image
                    src={item.images?.[0] || "/images/default-dish.png"}
                    alt={item.name}
                    fill
                    sizes="200px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div>
                  <h5 className="font-serif text-sm font-bold text-royal-purple group-hover:text-gold-primary transition-colors line-clamp-1">
                    {item.name}
                  </h5>
                  <p className="text-xs font-serif font-bold text-gold-primary mt-1">₹{item.price}</p>
                </div>
                <Link
                  href={`/dish/${item.slug}`}
                  className="w-full py-2 bg-royal-purple/5 text-royal-purple hover:bg-royal-purple hover:text-gold-accent rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1"
                >
                  <span>View Details</span>
                  <ChevronRight size={12} />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
