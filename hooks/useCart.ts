import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ICartItem {
  id: string; // Composite ID of menuItem._id + selectedVariant + selected customizations + spiceLevel
  menuItemId: string;
  category?: string;
  name: string;
  price: number;
  qty: number;
  vegNonVeg: "veg" | "non-veg";
  selectedSpiceLevel?: number;
  selectedVariant?: { name: string; price: number; offerPrice?: number };
  selectedCustomizations: { name: string; price: number }[];
  image?: string;
  portionSize?: string;
  serves?: number;
}

export interface ICouponInfo {
  code: string;
  type: "flat" | "percentage";
  value: number;
  minOrderAmount: number;
  applicableCategories?: string[];
  discountAmount?: number;
}

interface CartStore {
  items: ICartItem[];
  coupon: ICouponInfo | null;
  deliveryCharge: number;
  taxRate: number; // e.g. 0.05 for 5%

  addItem: (item: Omit<ICartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: ICouponInfo, customDiscount?: number) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Calculators
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getGrandTotal: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      deliveryCharge: 40, // default, can be updated from settings
      taxRate: 0.05, // default 5%, can be updated from settings

      addItem: (newItem) => {
        const items = get().items;
        // Generate a composite ID to distinguish items with different variants/customizations
        const variantStr = newItem.selectedVariant ? newItem.selectedVariant.name : "";
        const customizationsStr = newItem.selectedCustomizations
          .map((c) => c.name)
          .sort()
          .join("-");
        const compositeId = `${newItem.menuItemId}-${variantStr}-${newItem.selectedSpiceLevel || "default"}-${customizationsStr}`;

        const existingIndex = items.findIndex((i) => i.id === compositeId);

        if (existingIndex > -1) {
          const updatedItems = [...items];
          updatedItems[existingIndex].qty += newItem.qty;
          set({ items: updatedItems });
        } else {
          set({ items: [...items, { ...newItem, id: compositeId }] });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      updateQty: (id, qty) => {
        if (qty <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, qty } : i)),
        });
      },

      clearCart: () => {
        set({ items: [], coupon: null });
      },

      applyCoupon: (coupon, customDiscount) => {
        set({ 
          coupon: {
            ...coupon,
            discountAmount: customDiscount !== undefined ? customDiscount : coupon.discountAmount
          }
        });
        return { success: true, message: "Coupon applied successfully!" };
      },

      removeCoupon: () => {
        set({ coupon: null });
      },

      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          const customizationsCost = item.selectedCustomizations.reduce((sum, c) => sum + c.price, 0);
          return total + (item.price + customizationsCost) * item.qty;
        }, 0);
      },

      getDiscountAmount: () => {
        const coupon = get().coupon;
        if (!coupon) return 0;
        
        const isAllCategories =
          !coupon.applicableCategories ||
          coupon.applicableCategories.length === 0 ||
          coupon.applicableCategories.includes("all");

        const eligibleSubtotal = get().items.reduce((sum, item) => {
          const isEligible =
            isAllCategories ||
            (item.category &&
              coupon.applicableCategories?.some(
                (c) => c.toString().toLowerCase() === item.category?.toString().toLowerCase()
              ));

          if (isEligible) {
            const customizationsCost = item.selectedCustomizations.reduce((sum, c) => sum + c.price, 0);
            return sum + (item.price + customizationsCost) * item.qty;
          }
          return sum;
        }, 0);

        if (eligibleSubtotal <= 0) return 0;

        if (coupon.type === "flat") {
          return Math.min(coupon.value, eligibleSubtotal);
        } else {
          return Math.round((eligibleSubtotal * coupon.value) / 100);
        }
      },

      getTaxAmount: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        const taxableAmount = Math.max(0, subtotal - discount);
        return Math.round(taxableAmount * get().taxRate * 100) / 100;
      },

      getGrandTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        const tax = get().getTaxAmount();
        const delivery = subtotal > 0 ? get().deliveryCharge : 0;
        return Math.max(0, subtotal - discount + tax + delivery);
      },
    }),
    {
      name: "mahadev-cart-storage",
    }
  )
);
