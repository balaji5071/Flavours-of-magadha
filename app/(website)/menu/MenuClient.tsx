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
  const [selectedAddons, setSelectedAddons] = useState<{ name: string; price: number }[]>([]);

  // Checkout Dialog State
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [orderType, setOrderType] = useState<"delivery" | "dine-in" | "takeaway">("delivery");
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
      const matchesCategory = !selectedCategory || item.category === selectedCategory._id;
      const matchesDiet = dietFilter === "all" || item.vegNonVeg === dietFilter;
      const matchesSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [initialItems, selectedCategory, dietFilter, searchQuery]);

  // Handle Add To Cart action
  const handleAddClick = (item: MenuItemType) => {
    // If item has customizable elements, open dialog
    if ((item.spiceLevels && item.spiceLevels.length > 0) || (item.customizations && item.customizations.length > 0)) {
      setSelectedItemForCustomization(item);
      setCustomizationSpice(item.spiceLevels?.[0] || 2);
      setSelectedAddons([]);
    } else {
      // Add directly
      addItem({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        qty: 1,
        vegNonVeg: item.vegNonVeg,
        selectedSpiceLevel: undefined,
        selectedCustomizations: [],
        image: item.images?.[0] || "/images/default-dish.png",
      });
    }
  };

  // Add customized item
  const handleConfirmCustomization = () => {
    if (!selectedItemForCustomization) return;

    addItem({
      menuItemId: selectedItemForCustomization._id,
      name: selectedItemForCustomization.name,
      price: selectedItemForCustomization.price,
      qty: 1,
      vegNonVeg: selectedItemForCustomization.vegNonVeg,
      selectedSpiceLevel: selectedItemForCustomization.spiceLevels?.length ? customizationSpice : undefined,
      selectedCustomizations: selectedAddons,
      image: selectedItemForCustomization.images?.[0] || "/images/default-dish.png",
    });

    setSelectedItemForCustomization(null);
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

    // Compose Whatsapp Message
    let orderDetails = `*🔱 NEW ORDER - ${settings.orderPrefix || "MHD-"}${Math.floor(1000 + Math.random() * 9000)}*\n\n`;
    orderDetails += `*Customer Details:*\n`;
    orderDetails += `• Name: ${checkoutName}\n`;
    if (checkoutPhone) orderDetails += `• Phone: ${checkoutPhone}\n`;
    orderDetails += `• Order Type: ${orderType.toUpperCase()}\n`;
    if (orderType === "dine-in") orderDetails += `• Table Number: ${tableNumber}\n`;
    else orderDetails += `• Address: ${checkoutAddress}\n`;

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
          <div className="bg-white rounded-2xl border border-royal-purple/5 p-4 shadow-sm">
            <h3 className="text-xs font-bold text-royal-purple/40 uppercase tracking-widest px-3 mb-3">
              Categories
            </h3>
            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 scrollbar-none">
              {initialCategories.map((cat) => {
                const isActive = selectedCategory?._id === cat._id;
                return (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer w-auto lg:w-full text-left ${
                      isActive
                        ? "bg-royal-purple text-gold-accent shadow-md shadow-royal-purple/10 border-b-2 border-gold-primary lg:border-b-0 lg:border-l-4"
                        : "text-text-muted hover:bg-royal-purple/5 hover:text-royal-purple border-b-2 border-transparent lg:border-b-0 lg:border-l-4"
                    }`}
                  >
                    <span className={isActive ? "text-gold-accent" : "text-royal-purple/60"}>
                      {getCategoryIcon(cat.icon)}
                    </span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* COLUMN 2: DISHES LIST (6 cols) */}
        <main className="lg:col-span-6 space-y-6">
          {/* Header & Filter Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-royal-purple/5 shadow-sm">
            <div>
              <h2 className="title-serif text-2xl font-bold text-royal-purple">
                {selectedCategory ? `${selectedCategory.name} Selection` : "All Dishes"}
              </h2>
            </div>
            {/* Veg/Non-Veg filters */}
            <div className="flex bg-cream-muted/50 p-1 rounded-full border border-royal-purple/5 max-w-max self-start sm:self-auto">
              {(["all", "veg", "non-veg"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDietFilter(filter)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-all cursor-pointer ${
                    dietFilter === filter
                      ? "bg-white text-royal-purple shadow-sm border border-royal-purple/5"
                      : "text-text-muted hover:text-royal-purple"
                  }`}
                >
                  {filter === "all" ? "All" : filter === "veg" ? "Vegetarian" : "Non-Veg"}
                </button>
              ))}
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
                          {item.spiceLevels?.length > 0 && (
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

        {/* COLUMN 3: CART/SELECTION PANEL (3 cols) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-royal-purple/5 shadow-sm overflow-hidden">
            {/* Cart Header */}
            <div className="bg-royal-purple text-gold-accent p-4 border-b border-gold-primary/10">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-gold-primary/20 flex items-center justify-center border border-gold-primary/30">
                  <ShoppingCart size={14} className="text-gold-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-white leading-tight">Your Selection</h3>
                  <p className="text-[10px] text-cream-bg/60 uppercase tracking-widest font-semibold mt-0.5">
                    Exquisite tastes await
                  </p>
                </div>
              </div>
            </div>

            {/* Cart Items list */}
            {cartItems.length === 0 ? (
              <div className="p-8 text-center bg-white flex flex-col items-center">
                <ShoppingCart className="text-royal-purple/10 h-10 w-10 mb-2 stroke-[1.5]" />
                <p className="text-xs text-text-muted font-medium">Your platter is empty.</p>
                <p className="text-[10px] text-text-muted/60 mt-1">Select royal delicacies to begin.</p>
              </div>
            ) : (
              <div className="divide-y divide-royal-purple/5 bg-white max-h-[350px] overflow-y-auto">
                {cartItems.map((item) => {
                  const customizationsCost = item.selectedCustomizations.reduce((sum, c) => sum + c.price, 0);
                  const totalItemPrice = (item.price + customizationsCost) * item.qty;

                  return (
                    <div key={item.id} className="p-3 flex gap-3 items-start hover:bg-cream-bg/25 transition-colors">
                      {/* Image Thumbnail */}
                      <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-cream-muted shrink-0 border border-royal-purple/5">
                        <Image
                          src={item.image || "/images/default-dish.png"}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      
                      {/* Item info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-xs font-bold text-royal-purple truncate leading-snug">
                          {item.name}
                        </h4>
                        
                        {/* Selected customizations description */}
                        {item.selectedSpiceLevel && (
                          <span className="block text-[9px] text-amber-700 font-semibold mt-0.5">
                            Spice: {getSpiceLabel(item.selectedSpiceLevel)}
                          </span>
                        )}
                        {item.selectedCustomizations.length > 0 && (
                          <span className="block text-[9px] text-text-muted truncate mt-0.5">
                            + {item.selectedCustomizations.map((c) => c.name).join(", ")}
                          </span>
                        )}

                        {/* Qty Controls and Price row */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-150 rounded-full p-0.5">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="h-5 w-5 rounded-full flex items-center justify-center text-text-muted hover:bg-gray-200"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="text-[10px] font-bold w-3 text-center text-royal-purple">{item.qty}</span>
                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="h-5 w-5 rounded-full flex items-center justify-center text-text-muted hover:bg-gray-200"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                          <span className="text-xs font-bold text-royal-purple font-serif">
                            ₹{totalItemPrice}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Calculations & Buttons (only if items exist) */}
            {cartItems.length > 0 && (
              <div className="border-t border-royal-purple/5 bg-gray-50 p-4 space-y-3">
                <div className="space-y-1.5 text-xs text-text-muted font-medium">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-royal-purple font-bold">₹{getSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes ({settings.taxes ?? 5}%)</span>
                    <span className="text-royal-purple font-bold">₹{getTaxAmount().toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between pt-2 border-t border-dashed border-royal-purple/10 text-sm font-bold text-royal-purple font-serif">
                  <span>Grand Total</span>
                  <span>₹{getGrandTotal().toFixed(2)}</span>
                </div>

                <button
                  onClick={() => setShowCheckoutModal(true)}
                  className="w-full bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                </button>
                <p className="text-[9px] text-center text-text-muted/60 uppercase tracking-widest font-bold">
                  Safe & Royal Secure Payments
                </p>
              </div>
            )}
          </div>
        </aside>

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
              {/* Spice Level selection */}
              {selectedItemForCustomization.spiceLevels?.length > 0 && (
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
                <div className="grid grid-cols-3 gap-2 bg-gray-50 p-1 border border-gray-150 rounded-xl">
                  {(["delivery", "takeaway", "dine-in"] as const).map((type) => (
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
                      {type === "dine-in" ? "Dine-in" : type}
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

              {/* Delivery Address / Dine-in Table number */}
              {orderType === "dine-in" ? (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                    Dine-in Table Number
                  </label>
                  <input
                    type="text"
                    required
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="e.g. Table 05"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
              ) : (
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
              )}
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
