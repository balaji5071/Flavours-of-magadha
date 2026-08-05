"use client";

import React, { useState, useEffect } from "react";
import { 
  Ticket, 
  Plus, 
  Edit2, 
  Trash2, 
  Loader2, 
  X, 
  Check, 
  AlertCircle,
  Tag,
  Layers
} from "lucide-react";

interface ICoupon {
  _id: string;
  code: string;
  type: "flat" | "percentage";
  value: number;
  minOrderAmount: number;
  applicableCategories?: string[];
  description?: string;
  active: boolean;
  createdAt: string;
}

interface ICategory {
  _id: string;
  name: string;
  slug: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Category Selection Type in Modal: "all" | "custom"
  const [categorySelectionMode, setCategorySelectionMode] = useState<"all" | "custom">("all");

  // Form State
  const [form, setForm] = useState({
    code: "",
    type: "percentage" as "flat" | "percentage",
    value: 0,
    minOrderAmount: 0,
    applicableCategories: ["all"] as string[],
    description: "",
    active: true,
  });

  // Load coupons and categories on mount
  useEffect(() => {
    fetchCoupons();
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  }

  async function fetchCoupons() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/coupons");
      if (res.ok) {
        const data = await res.json();
        setCoupons(data);
      } else {
        setError("Failed to fetch coupons from server.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while loading coupons.");
    } finally {
      setLoading(false);
    }
  }

  // Open modal for creating a new coupon
  const handleOpenCreate = () => {
    setForm({
      code: "",
      type: "percentage",
      value: 10,
      minOrderAmount: 300,
      applicableCategories: ["all"],
      description: "",
      active: true,
    });
    setCategorySelectionMode("all");
    setModalMode("create");
    setCurrentId("");
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open modal for editing a coupon
  const handleOpenEdit = (coupon: ICoupon) => {
    const cats = coupon.applicableCategories && coupon.applicableCategories.length > 0 ? coupon.applicableCategories : ["all"];
    const isAll = cats.includes("all");

    setForm({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount,
      applicableCategories: cats,
      description: coupon.description || "",
      active: coupon.active,
    });
    setCategorySelectionMode(isAll ? "all" : "custom");
    setModalMode("edit");
    setCurrentId(coupon._id);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Category Checkbox Toggle
  const toggleCategorySelect = (catId: string) => {
    let current = form.applicableCategories.filter((c) => c !== "all");
    if (current.includes(catId)) {
      current = current.filter((c) => c !== catId);
    } else {
      current.push(catId);
    }

    if (current.length === 0) {
      setForm({ ...form, applicableCategories: ["all"] });
      setCategorySelectionMode("all");
    } else {
      setForm({ ...form, applicableCategories: current });
    }
  };

  // Submit create or edit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    if (!form.code.trim()) {
      setError("Coupon code is required.");
      setSubmitting(false);
      return;
    }

    const payloadCategories = categorySelectionMode === "all" || form.applicableCategories.length === 0
      ? ["all"]
      : form.applicableCategories.filter((c) => c !== "all");

    try {
      const url = modalMode === "create" ? "/api/coupons" : `/api/coupons/${currentId}`;
      const method = modalMode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          code: form.code.toUpperCase().trim(),
          applicableCategories: payloadCategories,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`Coupon successfully ${modalMode === "create" ? "created" : "updated"}!`);
        setShowModal(false);
        fetchCoupons();
      } else {
        setError(data.error || "Failed to save coupon.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while saving the coupon.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete coupon
  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to delete coupon ${code}?`)) return;

    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccess(`Coupon ${code} deleted successfully.`);
        fetchCoupons();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete coupon.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while deleting the coupon.");
    }
  };

  // Toggle active status directly
  const handleToggleActive = async (coupon: ICoupon) => {
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/coupons/${coupon._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !coupon.active }),
      });
      if (res.ok) {
        fetchCoupons();
      } else {
        setError("Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      setError("Error changing coupon status.");
    }
  };

  // Helper to render Category names tag
  const getCategoryNamesTag = (applicableCategories?: string[]) => {
    if (!applicableCategories || applicableCategories.length === 0 || applicableCategories.includes("all")) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
          <Layers size={10} /> All Categories
        </span>
      );
    }

    const matchedNames = categories
      .filter((cat) => applicableCategories.includes(cat._id) || applicableCategories.includes(cat.slug))
      .map((cat) => cat.name);

    if (matchedNames.length === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <Tag size={10} /> {applicableCategories.length} Category Rules
        </span>
      );
    }

    return (
      <div className="flex flex-wrap gap-1">
        {matchedNames.map((name) => (
          <span
            key={name}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
          >
            <Tag size={9} /> {name}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="title-serif text-2xl font-bold text-royal-purple flex items-center gap-2">
            <Ticket className="text-gold-primary h-6 w-6" /> Category-Wise Coupon Management
          </h1>
          <p className="text-sm text-text-muted mt-1 font-light">
            Create discount rules and control category-wise or store-wide coupon eligibility.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light border border-gold-primary/20 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} /> Create Coupon
        </button>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="p-4 bg-veg-green/10 border border-veg-green/20 rounded-xl text-veg-green text-xs font-semibold flex items-center gap-2">
          <Check size={16} /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Coupons Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-gold-primary h-8 w-8" />
          <span className="ml-3 text-sm text-royal-purple font-medium">Loading coupon rules...</span>
        </div>
      ) : coupons.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Ticket className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-royal-purple">No Coupons Found</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto font-light">
            You haven't created any coupons yet. Click "Create Coupon" to add discount rules.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-royal-purple font-bold">
                  <th className="p-4">Code</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Discount Value</th>
                  <th className="p-4">Category Scope</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Description</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-text-dark font-medium">
                {coupons.map((coupon) => (
                  <tr key={coupon._id} className="hover:bg-gray-50/55 transition-colors">
                    <td className="p-4 font-bold text-royal-purple tracking-wide uppercase">
                      {coupon.code}
                    </td>
                    <td className="p-4 capitalize">
                      {coupon.type === "flat" ? "Flat Amount" : "Percentage (%)"}
                    </td>
                    <td className="p-4 text-sm font-serif font-bold text-royal-purple">
                      {coupon.type === "flat" ? `₹${coupon.value}` : `${coupon.value}%`}
                    </td>
                    <td className="p-4">
                      {getCategoryNamesTag(coupon.applicableCategories)}
                    </td>
                    <td className="p-4 font-semibold text-gold-primary">
                      {coupon.minOrderAmount > 0 ? `₹${coupon.minOrderAmount}` : "None"}
                    </td>
                    <td className="p-4 text-text-muted font-light max-w-xs truncate">
                      {coupon.description || "No description provided."}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleToggleActive(coupon)}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                          coupon.active
                            ? "bg-veg-green/10 text-veg-green hover:bg-veg-green/20"
                            : "bg-red-50 text-red-500 hover:bg-red-100"
                        }`}
                      >
                        {coupon.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => handleOpenEdit(coupon)}
                          className="h-8 w-8 rounded-lg border border-gray-200 hover:border-gold-primary hover:text-gold-primary text-royal-purple flex items-center justify-center transition-all cursor-pointer"
                          title="Edit Rule"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id, coupon.code)}
                          className="h-8 w-8 rounded-lg border border-gray-200 hover:border-red-500 hover:text-red-500 text-gray-500 flex items-center justify-center transition-all cursor-pointer"
                          title="Delete Coupon"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-2xl border border-royal-purple/10 max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-royal-purple p-5 border-b border-gold-primary/20">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 text-cream-bg/60 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="font-serif text-lg font-bold text-gold-accent flex items-center gap-2">
                <Ticket className="h-5 w-5" /> {modalMode === "create" ? "Create Coupon Rule" : "Edit Coupon Rule"}
              </h3>
              <p className="text-xs text-cream-bg/70 mt-1">Set category scope and discount parameters</p>
            </div>

            <div className="p-6 space-y-4 text-left max-h-[500px] overflow-y-auto">
              {/* Code */}
              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                  Coupon Code *
                </label>
                <input
                  required
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. BIRYANI30"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary uppercase font-bold tracking-wider"
                />
              </div>

              {/* Discount Type */}
              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                  Discount Type *
                </label>
                <div className="grid grid-cols-2 gap-2 bg-gray-50 border border-gray-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "percentage" })}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      form.type === "percentage"
                        ? "bg-white text-royal-purple shadow border border-royal-purple/5"
                        : "text-text-muted"
                    }`}
                  >
                    Percentage (%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "flat" })}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      form.type === "flat"
                        ? "bg-white text-royal-purple shadow border border-royal-purple/5"
                        : "text-text-muted"
                    }`}
                  >
                    Flat Discount (₹)
                  </button>
                </div>
              </div>

              {/* Category Scope Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                  Category Scope *
                </label>
                <div className="grid grid-cols-2 gap-2 bg-gray-50 border border-gray-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setCategorySelectionMode("all");
                      setForm({ ...form, applicableCategories: ["all"] });
                    }}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      categorySelectionMode === "all"
                        ? "bg-white text-royal-purple shadow border border-royal-purple/5"
                        : "text-text-muted"
                    }`}
                  >
                    All Categories
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategorySelectionMode("custom");
                      if (form.applicableCategories.includes("all")) {
                        setForm({ ...form, applicableCategories: categories.length > 0 ? [categories[0]._id] : [] });
                      }
                    }}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      categorySelectionMode === "custom"
                        ? "bg-white text-royal-purple shadow border border-royal-purple/5"
                        : "text-text-muted"
                    }`}
                  >
                    Specific Categories
                  </button>
                </div>

                {/* Specific Category Checkboxes */}
                {categorySelectionMode === "custom" && (
                  <div className="mt-3 bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2 max-h-40 overflow-y-auto">
                    <span className="text-[10px] font-bold text-royal-purple/60 uppercase block mb-1">
                      Select Eligible Categories:
                    </span>
                    {categories.length === 0 ? (
                      <p className="text-xs text-text-muted italic">No categories configured.</p>
                    ) : (
                      categories.map((cat) => {
                        const isChecked = form.applicableCategories.includes(cat._id);
                        return (
                          <label
                            key={cat._id}
                            className="flex items-center gap-2 text-xs font-medium text-text-dark cursor-pointer hover:text-royal-purple"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleCategorySelect(cat._id)}
                              className="rounded border-gray-300 text-royal-purple focus:ring-gold-primary h-4 w-4"
                            />
                            <span>{cat.name}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {/* Discount Value & Min Order */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                    Discount Value *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                    placeholder={form.type === "percentage" ? "e.g. 20" : "e.g. 150"}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary font-bold text-royal-purple"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                    Min Category Subtotal
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                    placeholder="e.g. 500"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary font-bold text-royal-purple"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                  Coupon Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. 30% Off on Biryani delicacies above ₹300..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary resize-none font-light"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                <div>
                  <span className="text-xs font-bold text-royal-purple block">Active Status</span>
                  <span className="text-[10px] text-text-muted font-light">Enable coupon for immediate checkout usage</span>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, active: !form.active })}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${
                    form.active ? "bg-veg-green justify-end" : "bg-gray-300 justify-start"
                  }`}
                >
                  <span className="bg-white w-4 h-4 rounded-full shadow-md" />
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="border-t border-gray-100 bg-gray-50 p-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-xs font-bold text-text-muted hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 bg-royal-purple text-gold-accent border border-gold-primary/20 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-royal-purple-light cursor-pointer shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <>
                    <Check size={14} /> {modalMode === "create" ? "Save Coupon" : "Update Coupon"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
