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
  Printer,
  Receipt,
  FileText,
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

  // Checkout & Bill modal state
  const [showCheckout, setShowCheckout] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [activeBill, setActiveBill] = useState<any>(null);
  const [orderType, setOrderType] = useState<"delivery" | "takeaway">("delivery");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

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
        body: JSON.stringify({ code: codeUpper, subtotal, items })
      });
      const data = await res.json();
      
      if (res.ok && data.valid) {
        const result = applyCoupon({ 
          code: data.coupon.code, 
          type: data.coupon.type, 
          value: data.coupon.value, 
          minOrderAmount: data.coupon.minOrderAmount,
          applicableCategories: data.coupon.applicableCategories,
          discountAmount: data.discountAmount,
        }, data.discountAmount);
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

  const generateBill = (customerInfo?: { name?: string; phone?: string; address?: string }) => {
    const name = customerInfo?.name || form.name || "Valued Customer";
    const phone = customerInfo?.phone || form.phone || "";
    const address = customerInfo?.address || form.address || "";

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const random = String(Math.floor(10 + Math.random() * 90)).padStart(2, "0");
    const orderId16Digit = `${year}${month}${day}${hours}${minutes}${seconds}${random}`;

    const bill = {
      orderId: `${settings.orderPrefix || "MHD-"}${orderId16Digit}`,
      date: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      customer: { name, phone, address },
      orderType,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        price: item.price,
        portionSize: item.portionSize,
        selectedSpiceLevel: item.selectedSpiceLevel,
        selectedCustomizations: item.selectedCustomizations || [],
      })),
      subtotal,
      discount,
      couponCode: coupon?.code,
      tax,
      taxRate: settings.taxes ?? 5,
      deliveryCharge,
      grandTotal,
      restaurantName: settings.restaurantName || "Flavours of Magadha",
      gstNumber: settings.gstNumber || "",
    };

    setActiveBill(bill);
    setShowBillModal(true);
    return bill;
  };

  const sendWhatsAppOrder = (bill: any) => {
    let msg = `*🔱 NEW ORDER - ${bill.orderId}*\n\n`;
    msg += `*Date:* ${bill.date}\n`;
    msg += `*Customer:* ${bill.customer.name}\n`;
    if (bill.customer.phone) msg += `*Phone:* ${bill.customer.phone}\n`;
    msg += `*Type:* ${bill.orderType.toUpperCase()}\n`;
    if (bill.customer.address) msg += `*${bill.orderType === "delivery" ? "Address" : "Pickup Notes"}:* ${bill.customer.address}\n`;
    msg += `\n*Items:*\n`;
    bill.items.forEach((i: any) => {
      const portion = i.portionSize ? ` (${i.portionSize})` : "";
      const addons = i.selectedCustomizations.length ? ` (+ ${i.selectedCustomizations.map((c: any) => c.name).join(", ")})` : "";
      const spice = i.selectedSpiceLevel ? ` [${getSpiceLabel(i.selectedSpiceLevel)}]` : "";
      const cost = (i.price + i.selectedCustomizations.reduce((s: number, c: any) => s + c.price, 0)) * i.qty;
      msg += `• ${i.qty}x ${i.name}${portion}${spice}${addons} - ₹${cost}\n`;
    });
    msg += `\n*Subtotal:* ₹${bill.subtotal.toFixed(2)}\n`;
    if (bill.discount > 0) msg += `*Discount (${bill.couponCode}):* -₹${bill.discount.toFixed(2)}\n`;
    msg += `*Tax (${bill.taxRate}%):* ₹${bill.tax.toFixed(2)}\n`;
    if (bill.deliveryCharge > 0) msg += `*Delivery:* ₹${bill.deliveryCharge.toFixed(2)}\n`;
    msg += `*GRAND TOTAL: ₹${bill.grandTotal.toFixed(2)}*\n\n`;
    msg += `🔱 _${bill.restaurantName} – Royal Culinary Experience_`;

    const wa = (settings.whatsAppNumber || "919876543210").replace(/\D/g, "");
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
    clearCart();
    setShowBillModal(false);
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    generateBill({ name: form.name, phone: form.phone, address: form.address });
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
                                      body: JSON.stringify({ code: c.code, subtotal, items })
                                    });
                                    const data = await res.json();
                                    if (res.ok && data.valid) {
                                      const result = applyCoupon({ 
                                        code: data.coupon.code, 
                                        type: data.coupon.type, 
                                        value: data.coupon.value, 
                                        minOrderAmount: data.coupon.minOrderAmount,
                                        applicableCategories: data.coupon.applicableCategories,
                                        discountAmount: data.discountAmount,
                                      }, data.discountAmount);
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
                  {(["delivery", "takeaway"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${orderType === type ? "bg-white text-royal-purple shadow border border-royal-purple/5" : "text-text-muted hover:text-royal-purple"}`}
                    >
                      {type}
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
                <div className="grid grid-cols-2 gap-1.5 bg-gray-50 border border-gray-100 p-1 rounded-xl">
                  {(["delivery", "takeaway"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setOrderType(t)} className={`py-2 rounded-lg text-[10px] font-bold capitalize cursor-pointer transition-all ${orderType === t ? "bg-white text-royal-purple shadow border border-royal-purple/5" : "text-text-muted"}`}>
                      {t}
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

              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">{orderType === "delivery" ? "Delivery Address *" : "Pickup Notes"}</label>
                <textarea required={orderType === "delivery"} rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={orderType === "delivery" ? "Full address with landmark..." : "e.g. Pick up at 8 PM"} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary resize-none" />
              </div>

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

      {/* BILL / RECEIPT MODAL */}
      {showBillModal && activeBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <style>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-bill-area, #printable-bill-area * {
                visibility: visible !important;
              }
              #printable-bill-area {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                color: black !important;
                padding: 24px !important;
                box-shadow: none !important;
                border: none !important;
                margin: 0 !important;
                z-index: 999999 !important;
              }
              .print-hide {
                display: none !important;
              }
            }
          `}</style>

          <div className="bg-white rounded-3xl shadow-2xl border border-royal-purple/10 max-w-lg w-full overflow-hidden my-8">
            {/* Action Bar (Screen Only) */}
            <div className="print-hide bg-royal-purple p-4 flex items-center justify-between border-b border-gold-primary/20">
              <div className="flex items-center gap-2 text-gold-accent font-serif font-bold text-sm">
                <Receipt className="h-4 w-4" /> Royal Tax Invoice
              </div>
              <button
                onClick={() => setShowBillModal(false)}
                className="text-cream-bg/60 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* PRINTABLE BILL AREA */}
            <div id="printable-bill-area" className="p-6 bg-white text-gray-900 font-sans text-xs">
              {/* Header */}
              <div className="text-center pb-4 border-b border-gray-200">
                <h2 className="font-serif text-xl font-bold text-royal-purple uppercase tracking-wide">
                  {activeBill.restaurantName}
                </h2>
                <p className="text-[10px] text-gray-500 font-medium mt-0.5">Royal Culinary Experience</p>
                {activeBill.gstNumber && (
                  <p className="text-[10px] font-mono text-gray-600 mt-0.5">GSTIN: {activeBill.gstNumber}</p>
                )}
                <div className="inline-block bg-gray-100 text-gray-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mt-2">
                  Tax Invoice
                </div>
              </div>

              {/* Order Meta Info */}
              <div className="grid grid-cols-2 gap-2 my-4 text-[11px] bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Order ID</span>
                  <span className="font-mono font-bold text-royal-purple">{activeBill.orderId}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Date & Time</span>
                  <span className="font-semibold text-gray-700">{activeBill.date}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Customer</span>
                  <span className="font-semibold text-gray-800">{activeBill.customer.name}</span>
                  {activeBill.customer.phone && <p className="text-[10px] text-gray-500">{activeBill.customer.phone}</p>}
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Order Type</span>
                  <span className="font-bold text-emerald-700 capitalize">{activeBill.orderType}</span>
                </div>
                {activeBill.customer.address && (
                  <div className="col-span-2 pt-1 border-t border-gray-200/60">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold">
                      {activeBill.orderType === "delivery" ? "Delivery Address" : "Pickup Notes"}
                    </span>
                    <span className="text-gray-700">{activeBill.customer.address}</span>
                  </div>
                )}
              </div>

              {/* Items Table */}
              <table className="w-full text-left my-4 border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-200 text-[10px] uppercase text-gray-500 font-bold">
                    <th className="py-2">Item</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Rate</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {activeBill.items.map((item: any) => {
                    const custCost = item.selectedCustomizations.reduce((s: number, c: any) => s + c.price, 0);
                    const unitPrice = item.price + custCost;
                    const itemTotal = unitPrice * item.qty;

                    return (
                      <tr key={item.id}>
                        <td className="py-2 pr-2">
                          <div className="font-semibold text-gray-800">{item.name}</div>
                          <div className="text-[10px] text-gray-500 flex flex-wrap gap-1 mt-0.5">
                            {item.portionSize && <span>({item.portionSize})</span>}
                            {item.selectedSpiceLevel && <span>[{getSpiceLabel(item.selectedSpiceLevel)}]</span>}
                            {item.selectedCustomizations.map((c: any) => (
                              <span key={c.name}>+ {c.name} (₹{c.price})</span>
                            ))}
                          </div>
                        </td>
                        <td className="py-2 text-center font-bold text-gray-700 align-top">{item.qty}</td>
                        <td className="py-2 text-right text-gray-600 align-top">₹{unitPrice}</td>
                        <td className="py-2 text-right font-bold text-gray-900 align-top">₹{itemTotal.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Totals */}
              <div className="border-t-2 border-gray-200 pt-3 space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">₹{activeBill.subtotal.toFixed(2)}</span>
                </div>
                {activeBill.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({activeBill.couponCode})</span>
                    <span>-₹{activeBill.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax ({activeBill.taxRate}%)</span>
                  <span className="font-semibold text-gray-800">₹{activeBill.tax.toFixed(2)}</span>
                </div>
                {activeBill.deliveryCharge > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Charges</span>
                    <span className="font-semibold text-gray-800">₹{activeBill.deliveryCharge.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-dashed border-gray-300 pt-2 flex justify-between font-bold text-sm text-royal-purple">
                  <span>Grand Total</span>
                  <span>₹{activeBill.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Footer Note */}
              <div className="text-center pt-6 mt-4 border-t border-gray-100 text-[10px] text-gray-400 space-y-0.5">
                <p className="font-semibold text-gray-600">Thank you for dining with us!</p>
                <p>🔱 {activeBill.restaurantName} – Royal Culinary Experience</p>
              </div>
            </div>

            {/* Modal Bottom Controls (Screen Only) */}
            <div className="print-hide bg-gray-50 border-t border-gray-100 p-4 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-royal-purple text-gold-accent hover:bg-royal-purple-light rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all border border-gold-primary/20 shadow-sm"
              >
                <Printer className="h-4 w-4" /> Print / Save PDF
              </button>
              <button
                onClick={() => sendWhatsAppOrder(activeBill)}
                className="flex-1 py-3 bg-veg-green text-white hover:bg-veg-green/90 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
              >
                <MessageCircle className="h-4 w-4 fill-current" /> Order via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
