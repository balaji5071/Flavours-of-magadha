"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/providers/AppProvider";
import { useCart, ICartItem } from "@/hooks/useCart";
import {
  Utensils,
  Flame,
  Soup,
  Fish,
  Croissant,
  Dessert,
  GlassWater,
  Star,
  Plus,
  Minus,
  X,
  MessageCircle,
  Sparkles,
  Info,
  Check,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";

interface MenuCategoryType {
  _id: string;
  name: string;
  slug: string;
  order: number;
  isEnabled: boolean;
  icon: string;
}

interface CustomizationType {
  name: string;
  price: number;
  required?: boolean;
}

interface MenuItemType {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  offerPrice?: number;
  category: string;
  categoryName?: string;
  preparationTime: number;
  ingredients: string[];
  nutrition: {
    calories: number;
    protein: number;
  };
  images: string[];
  vegNonVeg: "veg" | "non-veg";
  bestSeller: boolean;
  chefRecommendation: boolean;
  available: boolean;
  spiceLevels: number[];
  customizations: CustomizationType[];
  variants?: { name: string; price: number; offerPrice?: number; available?: boolean }[];
  portionSize?: string;
  serves?: number;
}

interface MenuClientProps {
  initialCategories: MenuCategoryType[];
  initialItems: MenuItemType[];
}

export default function MenuClient({ initialCategories, initialItems }: MenuClientProps) {
  const { searchQuery, settings } = useApp();
  const { items: cartItems, addItem, updateQty, getSubtotal, getTaxAmount, getGrandTotal, clearCart } = useCart();

  // Selected Category (default to first category if available)
  const [selectedCategory, setSelectedCategory] = useState<MenuCategoryType | null>(
    initialCategories.length > 0 ? initialCategories[0] : null
  );

  // Diet Filter: "all" | "veg" | "non-veg"
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");

  // Customization Dialog State
  const [selectedItemForCustomization, setSelectedItemForCustomization] = useState<MenuItemType | null>(null);
  const [customizationSpice, setCustomizationSpice] = useState<number>(2); // Default to Medium (2)
  const [customizationVariant, setCustomizationVariant] = useState<{ name: string; price: number; offerPrice?: number } | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<{ name: string; price: number }[]>([]);

  // Checkout Dialog State
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [orderType, setOrderType] = useState<"delivery" | "takeaway">("delivery");
  const [tableNumber, setTableNumber] = useState("");

  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const dishParam = searchParams.get("dish");

  const [highlightedDishSlug, setHighlightedDishSlug] = useState<string | null>(null);

  // Sync Category from query param
  useEffect(() => {
    if (categoryParam) {
      const matched = initialCategories.find(
        (cat) => cat.slug.toLowerCase() === categoryParam.toLowerCase()
      );
      if (matched) {
        setSelectedCategory(matched);
      }
    }
  }, [categoryParam, initialCategories]);

  // Sync Dish highlighting and scrolling from query param
  useEffect(() => {
    if (dishParam) {
      const matchedItem = initialItems.find(
        (item) => item.slug.toLowerCase() === dishParam.toLowerCase()
      );
      if (matchedItem) {
        const matchedCategory = initialCategories.find(
          (cat) => cat._id === matchedItem.category
        );
        if (matchedCategory) {
          setSelectedCategory(matchedCategory);
        }
        
        setHighlightedDishSlug(matchedItem.slug);

        const scrollTimer = setTimeout(() => {
          const element = document.getElementById(`dish-${matchedItem.slug}`);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 300);

        const clearTimer = setTimeout(() => {
          setHighlightedDishSlug(null);
        }, 3000);

        return () => {
          clearTimeout(scrollTimer);
          clearTimeout(clearTimer);
        };
      }
    }
  }, [dishParam, initialItems, initialCategories]);

  // Sync Cart Rates from settings
  useEffect(() => {
    useCart.setState({
      taxRate: (settings.taxes ?? 5) / 100,
      deliveryCharge: settings.deliveryCharges ?? 40,
    });
  }, [settings]);

  // Helper for Category Icons
  const getCategoryIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case "biryani":
      case "utensils":
        return <Utensils size={18} />;
      case "kebabs":
      case "flame":
        return <Flame size={18} />;
      case "curries":
      case "soup":
        return <Soup size={18} />;
      case "breads":
      case "croissant":
        return <Croissant size={18} />;
      case "desserts":
      case "dessert":
        return <Dessert size={18} />;
      case "beverages":
      case "glasswater":
        return <GlassWater size={18} />;
      default:
        return <Utensils size={18} />;
    }
  };

  // Filter Items
  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      const itemCatStr = item.category?.toString().toLowerCase() || "";
      const selectedCatIdStr = selectedCategory?._id?.toString().toLowerCase() || "";
      const selectedCatNameStr = selectedCategory?.name?.toLowerCase() || "";
      const selectedCatSlugStr = selectedCategory?.slug?.toLowerCase() || "";

      const matchesCategory =
        !selectedCategory ||
        itemCatStr === selectedCatIdStr ||
        itemCatStr === selectedCatNameStr ||
        itemCatStr === selectedCatSlugStr ||
        (item.categoryName && item.categoryName.toLowerCase() === selectedCatNameStr);

      const matchesDiet = dietFilter === "all" || item.vegNonVeg === dietFilter;
      const matchesSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [initialItems, selectedCategory, dietFilter, searchQuery]);

  // Helper to check if item is a sweet/dessert/beverage/drink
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

  // Handle Add To Cart action
  const handleAddClick = (item: MenuItemType) => {
    const hasVariants = item.variants && item.variants.length > 0;
    const hasSpice = item.spiceLevels && item.spiceLevels.length > 0 && !isSweetOrBeverage(item);
    const hasAddons = item.customizations && item.customizations.length > 0;

    // If item has customizable elements or variants, open dialog
    if (hasVariants || hasSpice || hasAddons) {
      setSelectedItemForCustomization(item);
      setCustomizationSpice(item.spiceLevels?.[0] || 2);
      const defaultVar = item.variants?.find((v) => v.available !== false) || item.variants?.[0] || null;
      setCustomizationVariant(defaultVar);
      setSelectedAddons([]);
    } else {
      // Add directly
      addItem({
        menuItemId: item._id,
        category: item.category,
        name: item.name,
        price: item.price,
        qty: 1,
        vegNonVeg: item.vegNonVeg,
        selectedSpiceLevel: undefined,
        selectedCustomizations: [],
        image: item.images?.[0] || "/images/default-dish.png",
        portionSize: item.portionSize,
        serves: item.serves,
      });
    }
  };

  // Add customized item
  const handleConfirmCustomization = () => {
    if (!selectedItemForCustomization) return;

    const basePrice = customizationVariant
      ? (customizationVariant.offerPrice || customizationVariant.price)
      : selectedItemForCustomization.price;

    const isSweet = isSweetOrBeverage(selectedItemForCustomization);

    addItem({
      menuItemId: selectedItemForCustomization._id,
      category: selectedItemForCustomization.category,
      name: selectedItemForCustomization.name,
      price: basePrice,
      qty: 1,
      vegNonVeg: selectedItemForCustomization.vegNonVeg,
      selectedSpiceLevel: (!isSweet && selectedItemForCustomization.spiceLevels?.length) ? customizationSpice : undefined,
      selectedVariant: customizationVariant ? { name: customizationVariant.name, price: basePrice, offerPrice: customizationVariant.offerPrice } : undefined,
      selectedCustomizations: selectedAddons,
      image: selectedItemForCustomization.images?.[0] || "/images/default-dish.png",
      portionSize: customizationVariant ? customizationVariant.name : selectedItemForCustomization.portionSize,
      serves: selectedItemForCustomization.serves,
    });

    setSelectedItemForCustomization(null);
    setCustomizationVariant(null);
  };

  // Toggle addons
  const handleToggleAddon = (addon: CustomizationType) => {
    const exists = selectedAddons.some((a) => a.name === addon.name);
    if (exists) {
      setSelectedAddons(selectedAddons.filter((a) => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, { name: addon.name, price: addon.price }]);
    }
  };

  // Format Spice Level
  const getSpiceLabel = (level: number) => {
    switch (level) {
      case 1:
        return "Mild";
      case 2:
        return "Medium Spicy";
      case 3:
        return "Spicy";
      default:
        return "Medium";
    }
  };

  // Proceed checkout
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const sub = getSubtotal();
    const tax = getTaxAmount();
    const delivery = orderType === "delivery" ? (settings.deliveryCharges ?? 40) : 0;
    const total = sub + tax + delivery;

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const random = String(Math.floor(10 + Math.random() * 90)).padStart(2, "0");
    const orderId16Digit = `${year}${month}${day}${hours}${minutes}${seconds}${random}`;

    // Compose Whatsapp Message
    let orderDetails = `*🔱 NEW ORDER - ${settings.orderPrefix || "MHD-"}${orderId16Digit}*\n\n`;
    orderDetails += `*Customer Details:*\n`;
    orderDetails += `• Name: ${checkoutName}\n`;
    if (checkoutPhone) orderDetails += `• Phone: ${checkoutPhone}\n`;
    orderDetails += `• Order Type: ${orderType.toUpperCase()}\n`;
    if (checkoutAddress) orderDetails += `• ${orderType === "delivery" ? "Address" : "Pickup Notes"}: ${checkoutAddress}\n`;

    orderDetails += `\n*Items Ordered:*\n`;
    cartItems.forEach((item) => {
      const addonText = item.selectedCustomizations.length
        ? ` (+ ${item.selectedCustomizations.map((c) => c.name).join(", ")})`
        : "";
      const spiceText = item.selectedSpiceLevel ? ` [${getSpiceLabel(item.selectedSpiceLevel)}]` : "";
      const itemCost = item.price + item.selectedCustomizations.reduce((sum, c) => sum + c.price, 0);
      orderDetails += `• ${item.qty} x ${item.name}${spiceText}${addonText} - ₹${itemCost * item.qty}\n`;
    });

    orderDetails += `\n*Summary:*\n`;
    orderDetails += `• Subtotal: ₹${sub.toFixed(2)}\n`;
    orderDetails += `• Taxes: ₹${tax.toFixed(2)}\n`;
    if (orderType === "delivery") orderDetails += `• Delivery Charges: ₹${delivery.toFixed(2)}\n`;
    orderDetails += `• *Grand Total: ₹${total.toFixed(2)}*\n\n`;
    orderDetails += `🔱 _Thank you for ordering with Flavours of Mahadev!_`;

    // Open WhatsApp
    const whatsappNum = (settings.whatsAppNumber || "919876543210").replace(/\D/g, "");
    const encodedMsg = encodeURIComponent(orderDetails);
    const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodedMsg}`;

    window.open(whatsappUrl, "_blank");
    clearCart();
    setShowCheckoutModal(false);
  };

  return (
    <div className="container-custom py-4">
      {/* 3-Column main content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* COLUMN 1: CATEGORIES SIDEBAR (3 cols) */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-gold-primary/20 p-4 shadow-md shadow-royal-purple/5">
            <h3 className="text-xs font-bold text-royal-purple/50 uppercase tracking-widest px-3 mb-3 flex items-center justify-between">
              <span>Categories</span>
              <span className="text-[10px] text-gold-primary font-serif font-semibold">Menu</span>
            </h3>
            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 no-scrollbar">
              {initialCategories.map((cat) => {
                const isActive = selectedCategory?._id === cat._id;
                return (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer w-auto lg:w-full text-left ${
                      isActive
                        ? "bg-royal-purple text-gold-accent shadow-md shadow-royal-purple/20 border-b-2 border-gold-primary lg:border-b-0 lg:border-l-4 scale-[1.01]"
                        : "text-royal-purple/70 hover:bg-royal-purple/5 hover:text-royal-purple border-b-2 border-transparent lg:border-b-0 lg:border-l-4"
                    }`}
                  >
                    <span className={isActive ? "text-gold-accent" : "text-gold-primary"}>
                      {getCategoryIcon(cat.icon)}
                    </span>
                    <span className="capitalize">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* COLUMN 2: DISHES LIST (9 cols) */}
        <main className="lg:col-span-9 space-y-6">
          {/* Header & Filter Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-5 rounded-2xl border border-gold-primary/20 shadow-md shadow-royal-purple/5">
            <div className="flex items-center gap-3">
              <h2 className="title-serif text-2xl font-bold text-royal-purple capitalize">
                {selectedCategory ? `${selectedCategory.name} Selection` : "All Dishes"}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-royal-purple/5 text-royal-purple border border-royal-purple/10">
                {filteredItems.length} {filteredItems.length === 1 ? "Dish" : "Dishes"}
              </span>
            </div>
            {/* Veg/Non-Veg filters */}
            <div className="flex bg-cream-bg/80 p-1.5 rounded-full border border-gold-primary/20 shadow-xs max-w-max self-start sm:self-auto gap-1">
              {[
                { id: "all", label: "All", badge: null },
                { id: "veg", label: "Vegetarian", badge: "bg-veg-green" },
                { id: "non-veg", label: "Non-Veg", badge: "bg-red-600" },
              ].map((filter) => {
                const isActive = dietFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setDietFilter(filter.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-royal-purple text-gold-accent border border-gold-primary/40 shadow-md shadow-royal-purple/20 scale-[1.02]"
                        : "bg-transparent text-royal-purple/70 hover:bg-royal-purple/5 hover:text-royal-purple"
                    }`}
                  >
                    {filter.badge && (
                      <span className={`w-2 h-2 rounded-full ${filter.badge} shadow-xs`} />
                    )}
                    <span>{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dishes grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-royal-purple/5 p-12 text-center shadow-sm">
              <Info className="mx-auto text-gold-primary h-12 w-12 stroke-[1.5]" />
              <h3 className="font-serif text-lg font-bold text-royal-purple mt-4">No Delicacies Found</h3>
              <p className="text-sm text-text-muted mt-2">
                We couldn&apos;t find items matching your search or preference. Try adjusting filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredItems.map((item) => {
                const itemInCart = cartItems.find((i) => i.menuItemId === item._id && !i.selectedSpiceLevel);
                
                return (
                  <div
                    key={item._id}
                    id={`dish-${item.slug}`}
                    className={`bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-all flex flex-col group relative ${
                      highlightedDishSlug === item.slug
                        ? "border-gold-primary ring-2 ring-gold-primary/50 shadow-xl shadow-gold-primary/10 scale-[1.02] duration-500 z-10"
                        : "border-royal-purple/5"
                    }`}
                  >
                    <Link href={`/dish/${item.slug}`} className="flex flex-col flex-1">
                      {/* Dish Image container */}
                      <div className="relative aspect-[4/3] w-full bg-cream-muted overflow-hidden">
                        <Image
                          src={item.images?.[0] || "/images/default-dish.png"}
                          alt={item.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Bestseller Badge */}
                        {item.bestSeller && (
                          <span className="absolute top-3 left-3 bg-royal-purple text-gold-accent font-bold text-[9px] uppercase tracking-wider px-2 py-1 rounded shadow-md border border-gold-primary/20">
                            Bestseller
                          </span>
                        )}

                        {/* Veg / Non-Veg Indicator badge */}
                        <span className={`absolute top-3 right-3 p-[3px] rounded bg-white shadow-md border ${
                          item.vegNonVeg === "veg" ? "border-veg-green/30" : "border-red-500/30"
                        }`}>
                          <span className={`block h-2 w-2 rounded-full ${
                            item.vegNonVeg === "veg" ? "bg-veg-green" : "bg-red-500"
                          }`} />
                        </span>

                        {/* Rating representation */}
                        <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md text-white font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Star className="h-3 w-3 fill-gold-accent stroke-gold-accent" />
                          <span>4.8</span>
                        </div>
                      </div>

                      {/* Dish content details */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h3 className="font-serif text-base font-bold text-royal-purple group-hover:text-gold-primary transition-colors">
                            {item.name}
                          </h3>
                          <p className="text-xs text-text-muted mt-1 font-light line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Spice and customization badges */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {item.spiceLevels?.length > 0 && !isSweetOrBeverage(item) && (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-[10px] text-amber-700 font-bold border border-amber-200">
                              <Flame size={10} className="fill-amber-700" />
                              <span>Spice Available</span>
                            </div>
                          )}
                          {item.customizations?.length > 0 && (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-[10px] text-purple-700 font-bold border border-purple-200">
                              <Sparkles size={10} className="text-purple-700" />
                              <span>Add-ons</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>

                    {/* Pricing and Action row */}
                    <div className="p-4 pt-0">
                      <div className="flex items-center justify-between pt-2 border-t border-royal-purple/5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-serif text-lg font-bold text-royal-purple">
                            ₹{item.price}
                          </span>
                        </div>
                        
                        {itemInCart ? (
                          <div className="flex items-center gap-2 bg-royal-purple text-gold-accent rounded-full p-0.5">
                            <button
                              onClick={() => updateQty(itemInCart.id, itemInCart.qty - 1)}
                              className="h-7 w-7 rounded-full bg-royal-purple-light/20 flex items-center justify-center hover:bg-royal-purple-light/40"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{itemInCart.qty}</span>
                            <button
                              onClick={() => updateQty(itemInCart.id, itemInCart.qty + 1)}
                              className="h-7 w-7 rounded-full bg-royal-purple-light/20 flex items-center justify-center hover:bg-royal-purple-light/40"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddClick(item)}
                            className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm hover:shadow transition-all cursor-pointer"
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
          )}
        </main>

      </div>

      {/* DIALOG 1: CUSTOMIZATION DIALOG */}
      {selectedItemForCustomization && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl overflow-hidden border border-royal-purple/10 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
            {/* Dialog Header */}
            <div className="relative bg-royal-purple p-5 text-white border-b border-gold-primary/20">
              <button
                onClick={() => setSelectedItemForCustomization(null)}
                className="absolute top-5 right-5 text-cream-bg/60 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
              <h3 className="font-serif text-lg font-bold text-gold-accent">Customize Your Platter</h3>
              <p className="text-xs text-cream-bg/75 mt-1 font-light">{selectedItemForCustomization.name}</p>
            </div>

            <div className="p-6 space-y-6 max-h-[450px] overflow-y-auto">
              {/* Portion / Size Variant selection */}
              {selectedItemForCustomization.variants && selectedItemForCustomization.variants.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-royal-purple uppercase tracking-wider">
                    Select Portion Size
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedItemForCustomization.variants.map((v) => {
                      const isSelected = customizationVariant?.name === v.name;
                      const activePrice = v.offerPrice || v.price;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => setCustomizationVariant(v)}
                          className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer flex justify-between items-center ${
                            isSelected
                              ? "bg-royal-purple text-gold-accent border-gold-primary shadow-sm"
                              : "border-gray-200 text-text-dark hover:bg-gray-50"
                          }`}
                        >
                          <span className="font-bold">{v.name}</span>
                          <span className="font-serif">
                            ₹{activePrice}
                            {v.offerPrice && (
                              <span className={`text-[10px] line-through ml-1 ${isSelected ? "text-gray-300" : "text-gray-400"}`}>
                                ₹{v.price}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Spice Level selection */}
              {selectedItemForCustomization.spiceLevels?.length > 0 && !isSweetOrBeverage(selectedItemForCustomization) && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-royal-purple uppercase tracking-wider">
                    Select Spice Level
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedItemForCustomization.spiceLevels.map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setCustomizationSpice(lvl)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                          customizationSpice === lvl
                            ? "bg-royal-purple text-gold-accent border-gold-primary shadow-sm"
                            : "border-gray-200 text-text-muted hover:bg-gray-50"
                        }`}
                      >
                        <Flame size={14} className={`mx-auto mb-1 ${customizationSpice === lvl ? "fill-gold-accent text-gold-accent" : "text-text-muted"}`} />
                        <span>{getSpiceLabel(lvl)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add-ons selection */}
              {selectedItemForCustomization.customizations?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-royal-purple uppercase tracking-wider">
                    Optional Add-ons
                  </h4>
                  <div className="space-y-2">
                    {selectedItemForCustomization.customizations.map((addon) => {
                      const isSelected = selectedAddons.some((a) => a.name === addon.name);
                      return (
                        <button
                          key={addon.name}
                          onClick={() => handleToggleAddon(addon)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "bg-purple-50/50 border-royal-purple text-royal-purple"
                              : "border-gray-200 text-text-dark hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                              isSelected ? "bg-royal-purple border-royal-purple text-gold-accent" : "border-gray-300 bg-white"
                            }`}>
                              {isSelected && <Check size={10} strokeWidth={3} />}
                            </div>
                            <span className="text-xs font-bold">{addon.name}</span>
                          </div>
                          <span className="text-xs font-serif font-bold text-royal-purple">+ ₹{addon.price}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Dialog Action buttons */}
            <div className="border-t border-gray-100 bg-gray-50 p-4 flex gap-3 justify-end">
              <button
                onClick={() => setSelectedItemForCustomization(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-text-muted hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmCustomization}
                className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
              >
                <span>Add to Selection</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG 2: CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <form
            onSubmit={handleCheckoutSubmit}
            className="bg-white rounded-3xl overflow-hidden border border-royal-purple/10 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200"
          >
            {/* Header */}
            <div className="relative bg-royal-purple p-5 text-white border-b border-gold-primary/20">
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="absolute top-5 right-5 text-cream-bg/60 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
              <h3 className="font-serif text-lg font-bold text-gold-accent">Royal Checkout Platter</h3>
              <p className="text-xs text-cream-bg/75 mt-1 font-light">Confirm details to dispatch order via WhatsApp</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Order Type toggles */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                  Order Type
                </label>
                <div className="grid grid-cols-2 gap-2 bg-gray-50 p-1 border border-gray-150 rounded-xl">
                  {(["delivery", "takeaway"] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setOrderType(type)}
                      className={`py-2 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                        orderType === type
                          ? "bg-white text-royal-purple shadow-sm border border-royal-purple/5"
                          : "text-text-muted hover:text-royal-purple"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={checkoutName}
                  onChange={(e) => setCheckoutName(e.target.value)}
                  placeholder="e.g. Maharaja Aditya"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={checkoutPhone}
                  onChange={(e) => setCheckoutPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                    {orderType === "delivery" ? "Delivery Address" : "Takeaway Notes"}
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={checkoutAddress}
                    onChange={(e) => setCheckoutAddress(e.target.value)}
                    placeholder={orderType === "delivery" ? "Royal Palace details, street name, pincode..." : "e.g. Pick up at 7:30 PM"}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
            </div>

            {/* Actions */}
            <div className="border-t border-gray-100 bg-gray-50 p-4 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-text-muted hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-veg-green hover:bg-veg-green/90 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <MessageCircle size={14} className="fill-current" />
                <span>Confirm Order via WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Mobile Cart Bar */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-royal-purple/10 p-4 flex items-center justify-between lg:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.05)] animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 rounded-full bg-royal-purple text-gold-accent flex items-center justify-center border border-gold-primary/20">
              <ShoppingCart size={18} />
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold-primary text-[9px] font-bold text-royal-purple border border-white">
                {cartItems.reduce((acc, curr) => acc + curr.qty, 0)}
              </span>
            </div>
            <div className="text-left">
              <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Your Selection</p>
              <p className="text-sm font-serif font-bold text-royal-purple">₹{getGrandTotal().toFixed(2)}</p>
            </div>
          </div>
          <Link
            href="/cart"
            className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>View Platter</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

    </div>
  );
}
