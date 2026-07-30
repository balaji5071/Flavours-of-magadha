"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/hooks/useCart";
import { useApp } from "@/providers/AppProvider";
import Link from "next/link";
import Image from "next/image";
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  ArrowRight,
  ShoppingCart,
  X,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  Truck,
  Send,
} from "lucide-react";

export default function CartPage() {
  const { settings } = useApp();
  const {
    items,
    coupon,
    removeItem,
    updateQty,
    clearCart,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getGrandTotal,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);

  // Fetch available coupons from server
  useEffect(() => {
    async function loadCoupons() {
      try {
        const res = await fetch("/api/coupons");
        if (res.ok) {
          const data = await res.json();
          // Store only active coupons
          setAvailableCoupons(data.filter((c: any) => c.active));
        }
      } catch (err) {
        console.error("Failed to load coupons", err);
      } finally {
        setLoadingCoupons(false);
      }
    }
    loadCoupons();
  }, []);

  // Checkout modal state
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderType, setOrderType] = useState<"delivery" | "takeaway" | "dine-in">("delivery");
  const [form, setForm] = useState({ name: "", phone: "", address: "", table: "" });

  // Sync tax rate & delivery from settings
  useEffect(() => {
    useCart.setState({
      taxRate: (settings.taxes ?? 5) / 100,
      deliveryCharge: settings.deliveryCharges ?? 40,
    });
  }, [settings]);

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const tax = getTaxAmount();
  const deliveryCharge = orderType === "delivery" && subtotal > 0 ? (settings.deliveryCharges ?? 40) : 0;
  const grandTotal = subtotal - discount + tax + deliveryCharge;

  const getSpiceLabel = (level: number) => {
    switch (level) { case 1: return "Mild"; case 2: return "Medium Spicy"; case 3: return "Spicy"; default: return "Medium"; }
  };

  const handleCoupon = async () => {
    setCouponError(""); setCouponSuccess("");
    const codeUpper = couponCode.toUpperCase().trim();
    if (!codeUpper) { setCouponError("Please enter a coupon code."); return; }
    
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeUpper, subtotal })
      });
      const data = await res.json();
      
      if (res.ok && data.valid) {
        const result = applyCoupon({ 
          code: data.coupon.code, 
          type: data.coupon.type, 
          value: data.coupon.value, 
          minOrderAmount: data.coupon.minOrderAmount 
        });
        if (result.success) {
          setCouponSuccess(`Coupon ${data.coupon.code} applied! Save ₹${data.discountAmount.toFixed(2)}`);
        } else {
          setCouponError(result.message);
        }
      } else {
        setCouponError(data.error || "Failed to validate coupon.");
      }
    } catch (err) {
      console.error(err);
      setCouponError("Error validating coupon code.");
    }
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    let msg = `*🔱 NEW ORDER - ${settings.orderPrefix || "MHD-"}${Math.floor(1000 + Math.random() * 9000)}*\n\n`;
    msg += `*Customer:* ${form.name}\n`;
    if (form.phone) msg += `*Phone:* ${form.phone}\n`;
    msg += `*Type:* ${orderType.toUpperCase()}\n`;
    if (orderType === "dine-in") msg += `*Table:* ${form.table}\n`;
    else msg += `*Address:* ${form.address}\n`;
    msg += `\n*Items:*\n`;
    items.forEach((i) => {
      const portion = i.portionSize ? ` (${i.portionSize})` : "";
      const serves = i.serves ? ` [Serves ${i.serves}]` : "";
      const addons = i.selectedCustomizations.length ? ` (+ ${i.selectedCustomizations.map((c) => c.name).join(", ")})` : "";
      const spice = i.selectedSpiceLevel ? ` [${getSpiceLabel(i.selectedSpiceLevel)}]` : "";
      const cost = (i.price + i.selectedCustomizations.reduce((s, c) => s + c.price, 0)) * i.qty;
      msg += `• ${i.qty}x ${i.name}${portion}${serves}${spice}${addons} - ₹${cost}\n`;
    });
    msg += `\n*Subtotal:* ₹${subtotal.toFixed(2)}\n`;
    if (discount > 0) msg += `*Discount (${coupon?.code}):* -₹${discount.toFixed(2)}\n`;
    msg += `*Tax:* ₹${tax.toFixed(2)}\n`;
    if (deliveryCharge > 0) msg += `*Delivery:* ₹${deliveryCharge.toFixed(2)}\n`;
    msg += `*GRAND TOTAL: ₹${grandTotal.toFixed(2)}*\n\n`;
    msg += `🔱 _Flavours of Mahadev – Royal Culinary Experience_`;

    const wa = (settings.whatsAppNumber || "919876543210").replace(/\D/g, "");
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
    clearCart();
    setShowCheckout(false);
  };

  return (
    <div className="bg-cream-bg min-h-screen py-10">
      <div className="container-custom">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="title-serif text-3xl font-bold text-royal-purple flex items-center gap-3">
              <ShoppingCart className="h-7 w-7 text-gold-primary" /> Your Royal Platter
            </h1>
            <p className="text-text-muted text-sm font-light mt-1">
              {items.length > 0 ? `${items.length} item${items.length > 1 ? "s" : ""} selected` : "Your platter is empty"}
            </p>
          </div>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear All
            </button>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-royal-purple/8 shadow-sm p-20 text-center max-w-lg mx-auto">
            <ShoppingCart className="h-16 w-16 text-royal-purple/10 mx-auto mb-4 stroke-[1.5]" />
            <h2 className="font-serif text-2xl font-bold text-royal-purple mb-2">Your Platter is Empty</h2>
            <p className="text-text-muted text-sm font-light mb-8 leading-relaxed">
              Explore our royal menu and add your favourite delicacies to get started.
            </p>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-8 py-3.5 rounded-full text-xs font-bold transition-all shadow-sm"
            >
              <Sparkles className="h-4 w-4" /> Browse the Royal Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CART ITEMS */}
            <div className="lg:col-span-7 space-y-4">
              {items.map((item) => {
                const customizationsCost = item.selectedCustomizations.reduce((s, c) => s + c.price, 0);
                const unitTotal = (item.price + customizationsCost) * item.qty;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-royal-purple/8 shadow-sm p-4 flex gap-4 hover:shadow-md transition-shadow group"
                  >
                    {/* Image */}
                    <div className="relative h-24 w-24 rounded-xl overflow-hidden bg-cream-muted shrink-0 border border-royal-purple/5">
                      <Image
                        src={item.image || "/images/default-dish.png"}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Veg Indicator */}
                      <span className={`absolute top-1.5 right-1.5 p-[3px] rounded bg-white shadow border ${item.vegNonVeg === "veg" ? "border-veg-green/30" : "border-red-400/30"}`}>
                        <span className={`block h-1.5 w-1.5 rounded-full ${item.vegNonVeg === "veg" ? "bg-veg-green" : "bg-red-500"}`} />
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif font-bold text-royal-purple text-base leading-snug">{item.name}</h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors shrink-0 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {item.portionSize && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/60 flex items-center gap-1">
                            ⚖ {item.portionSize}
                          </span>
                        )}
                        {item.serves !== undefined && item.serves > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200/60 flex items-center gap-1">
                            👥 Serves {item.serves} {item.serves === 1 ? "person" : "people"}
                          </span>
                        )}
                        {item.selectedSpiceLevel && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                            🌶 {getSpiceLabel(item.selectedSpiceLevel)}
                          </span>
                        )}
                        {item.selectedCustomizations.map((c) => (
                          <span key={c.name} className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                            + {c.name} (₹{c.price})
                          </span>
                        ))}
                      </div>

                      {/* Price + Qty Controls */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-serif text-lg font-bold text-royal-purple">₹{unitTotal}</span>
                        <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-full p-1">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold text-royal-purple">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="h-7 w-7 rounded-full bg-royal-purple text-gold-accent flex items-center justify-center hover:bg-royal-purple-light transition-colors cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Continue Shopping */}
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 text-sm font-bold text-gold-primary hover:text-royal-purple transition-colors mt-2"
              >
                <ArrowRight className="h-4 w-4 rotate-180" /> Continue Browsing the Menu
              </Link>
            </div>

            {/* ORDER SUMMARY */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              {/* Coupon */}
              <div className="bg-white rounded-2xl border border-royal-purple/8 shadow-sm p-5">
                <h3 className="font-serif font-bold text-royal-purple text-sm mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-gold-primary" /> Apply Coupon
                </h3>
                {coupon ? (
                  <div className="flex items-center justify-between bg-veg-green/5 border border-veg-green/20 rounded-xl px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-veg-green" />
                      <span className="text-xs font-bold text-veg-green">{coupon.code} applied!</span>
                    </div>
                    <button onClick={removeCoupon} className="text-xs text-red-500 font-bold hover:underline cursor-pointer">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value); setCouponError(""); setCouponSuccess(""); }}
                      placeholder="Enter code..."
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white uppercase font-bold tracking-wider"
                    />
                    <button
                      onClick={handleCoupon}
                      className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light px-4 rounded-xl text-xs font-bold transition-all cursor-pointer border border-gold-primary/20"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && <p className="text-red-500 text-[10px] font-semibold mt-1.5">{couponError}</p>}
                {couponSuccess && <p className="text-veg-green text-[10px] font-semibold mt-1.5">{couponSuccess}</p>}

                {/* Available Coupons list */}
                {availableCoupons.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-royal-purple/5">
                    <span className="text-[10px] font-bold text-royal-purple uppercase tracking-wider block mb-2">Available Coupons</span>
                    <div className="space-y-2">
                      {availableCoupons.map((c) => {
                        const canApply = subtotal >= c.minOrderAmount;
                        return (
                          <div 
                            key={c._id}
                            className={`p-2.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all ${
                              canApply 
                                ? "bg-gold-primary/5 border-gold-primary/20 hover:bg-gold-primary/10" 
                                : "bg-gray-50 border-gray-100 opacity-60"
                            }`}
                          >
                            <div className="text-left">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-mono text-xs font-bold text-royal-purple bg-white px-2 py-0.5 rounded border border-royal-purple/10 uppercase">
                                  {c.code}
                                </span>
                                <span className="text-[10px] font-bold text-gold-primary">
                                  {c.type === "flat" ? `₹${c.value} OFF` : `${c.value}% OFF`}
                                </span>
                              </div>
                              <p className="text-[10px] text-text-muted mt-1 font-light">
                                {c.description || `Save ${c.type === "flat" ? `₹${c.value}` : `${c.value}%`} on orders above ₹${c.minOrderAmount}`}
                              </p>
                              {c.minOrderAmount > 0 && !canApply && (
                                <p className="text-[9px] text-red-500 font-semibold mt-0.5">
                                  Add ₹{(c.minOrderAmount - subtotal).toFixed(0)} more to unlock
                                </p>
                              )}
                            </div>
                            {canApply && (
                              <button
                                onClick={async () => {
                                  setCouponCode(c.code);
                                  try {
                                    const res = await fetch("/api/coupons/validate", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ code: c.code, subtotal })
                                    });
                                    const data = await res.json();
                                    if (res.ok && data.valid) {
                                      const result = applyCoupon({ 
                                        code: data.coupon.code, 
                                        type: data.coupon.type, 
                                        value: data.coupon.value, 
                                        minOrderAmount: data.coupon.minOrderAmount 
                                      });
                                      if (result.success) {
                                        setCouponSuccess(`Coupon ${data.coupon.code} applied! Save ₹${data.discountAmount.toFixed(2)}`);
                                        setCouponError("");
                                      } else {
                                        setCouponError(result.message);
                                        setCouponSuccess("");
                                      }
                                    } else {
                                      setCouponError(data.error || "Failed to validate coupon.");
                                      setCouponSuccess("");
                                    }
                                  } catch (err) {
                                    console.error(err);
                                    setCouponError("Error validating coupon code.");
                                    setCouponSuccess("");
                                  }
                                }}
                                className="text-[10px] font-bold text-royal-purple hover:text-gold-primary bg-white hover:bg-cream-muted px-2.5 py-1.5 rounded-lg border border-royal-purple/10 cursor-pointer self-start sm:self-auto transition-all"
                              >
                                Apply
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Bill Summary */}
              <div className="bg-white rounded-2xl border border-royal-purple/8 shadow-sm p-5">
                <h3 className="font-serif font-bold text-royal-purple text-sm mb-4 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold-primary" /> Order Summary
                </h3>

                {/* Order type selector */}
                <div className="bg-gray-50 rounded-xl p-1 flex gap-1 mb-4 border border-gray-100">
                  {(["delivery", "takeaway", "dine-in"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${orderType === type ? "bg-white text-royal-purple shadow border border-royal-purple/5" : "text-text-muted hover:text-royal-purple"}`}
                    >
                      {type === "dine-in" ? "Dine-in" : type}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 text-sm text-text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-royal-purple">₹{subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-veg-green font-semibold">
                      <span>Discount ({coupon?.code})</span>
                      <span>−₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Taxes ({settings.taxes ?? 5}%)</span>
                    <span className="font-bold text-royal-purple">₹{tax.toFixed(2)}</span>
                  </div>
                  {orderType === "delivery" && (
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-1">
                        <Truck className="h-3 w-3" /> Delivery Charge
                      </span>
                      <span className="font-bold text-royal-purple">₹{deliveryCharge.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-dashed border-royal-purple/10 mt-3 pt-3 flex justify-between font-bold text-royal-purple font-serif text-base">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>

                {settings.minimumOrder && subtotal < settings.minimumOrder && (
                  <p className="text-[10px] text-amber-600 font-semibold mt-2">
                    ⚠ Add ₹{(settings.minimumOrder - subtotal).toFixed(0)} more to meet the minimum order of ₹{settings.minimumOrder}.
                  </p>
                )}

                <button
                  onClick={() => setShowCheckout(true)}
                  disabled={!!(settings.minimumOrder && subtotal < settings.minimumOrder)}
                  className="w-full mt-4 bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="h-4 w-4" /> Proceed to Checkout
                </button>
                <p className="text-[9px] text-center text-text-muted/60 uppercase tracking-widest font-bold mt-2">
                  Safe & Royal Secure Payments
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleOrderSubmit}
            className="bg-white rounded-3xl shadow-2xl border border-royal-purple/10 max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-royal-purple p-5 border-b border-gold-primary/20">
              <button type="button" onClick={() => setShowCheckout(false)} className="absolute top-5 right-5 text-cream-bg/60 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
              <h3 className="font-serif text-lg font-bold text-gold-accent">Confirm Royal Order</h3>
              <p className="text-xs text-cream-bg/70 mt-1">Your order will be sent via WhatsApp</p>
            </div>

            <div className="p-6 space-y-4">
              {/* Order Type */}
              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">Order Type</label>
                <div className="grid grid-cols-3 gap-1.5 bg-gray-50 border border-gray-100 p-1 rounded-xl">
                  {(["delivery", "takeaway", "dine-in"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setOrderType(t)} className={`py-2 rounded-lg text-[10px] font-bold capitalize cursor-pointer transition-all ${orderType === t ? "bg-white text-royal-purple shadow border border-royal-purple/5" : "text-text-muted"}`}>
                      {t === "dine-in" ? "Dine-in" : t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">Full Name *</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Maharaja..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary" />
              </div>

              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">Mobile (Optional)</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary" />
              </div>

              {orderType === "dine-in" ? (
                <div>
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">Table Number *</label>
                  <input required type="text" value={form.table} onChange={(e) => setForm({ ...form, table: e.target.value })} placeholder="e.g. Table 07" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary" />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">{orderType === "delivery" ? "Delivery Address *" : "Pickup Notes"}</label>
                  <textarea required={orderType === "delivery"} rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={orderType === "delivery" ? "Full address with landmark..." : "e.g. Pick up at 8 PM"} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary resize-none" />
                </div>
              )}

              {/* Grand Total Summary */}
              <div className="flex justify-between items-center pt-2 border-t border-gray-100 font-bold text-royal-purple font-serif">
                <span className="text-sm">Grand Total</span>
                <span className="text-base">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t border-gray-100 bg-gray-50 p-4 flex gap-3">
              <button type="button" onClick={() => setShowCheckout(false)} className="flex-1 py-3 border border-gray-200 rounded-xl text-xs font-bold text-text-muted hover:bg-white cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="flex-1 py-3 bg-veg-green text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-veg-green/90 cursor-pointer shadow-sm">
                <MessageCircle className="h-4 w-4 fill-current" /> Place Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
