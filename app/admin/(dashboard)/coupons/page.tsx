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
  AlertCircle
} from "lucide-react";

interface ICoupon {
  _id: string;
  code: string;
  type: "flat" | "percentage";
  value: number;
  minOrderAmount: number;
  description?: string;
  active: boolean;
  createdAt: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [form, setForm] = useState({
    code: "",
    type: "percentage" as "flat" | "percentage",
    value: 0,
    minOrderAmount: 0,
    description: "",
    active: true,
  });

  // Load coupons on mount
  useEffect(() => {
    fetchCoupons();
  }, []);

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
      description: "",
      active: true,
    });
    setModalMode("create");
    setCurrentId("");
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open modal for editing a coupon
  const handleOpenEdit = (coupon: ICoupon) => {
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount,
      description: coupon.description || "",
      active: coupon.active,
    });
    setModalMode("edit");
    setCurrentId(coupon._id);
    setError("");
    setSuccess("");
    setShowModal(true);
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

    try {
      const url = modalMode === "create" ? "/api/coupons" : `/api/coupons/${currentId}`;
      const method = modalMode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          code: form.code.toUpperCase().trim(),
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="title-serif text-2xl font-bold text-royal-purple flex items-center gap-2">
            <Ticket className="text-gold-primary h-6 w-6" /> Coupon Management
          </h1>
          <p className="text-sm text-text-muted mt-1 font-light">
            Create discount rules and order conditions for customers.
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
            You haven't created any coupons yet. Get started by clicking "Create Coupon".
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
                  <th className="p-4">Min Order Condition</th>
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
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id, coupon.code)}
                          className="h-8 w-8 rounded-lg border border-gray-200 hover:border-red-500 hover:text-red-500 text-gray-500 flex items-center justify-center transition-all cursor-pointer"
                          title="Delete"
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

      {/* CREATE/EDIT MODAL */}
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
                <Ticket className="h-5 w-5" /> {modalMode === "create" ? "Create New Coupon" : "Edit Coupon Rules"}
              </h3>
              <p className="text-xs text-cream-bg/70 mt-1">Configure discount rules for checkouts</p>
            </div>

            <div className="p-6 space-y-4 text-left">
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
                  placeholder="e.g. ROYAL10"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary uppercase font-bold tracking-wider"
                />
              </div>

              {/* Type Selection */}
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

              {/* Discount Value and Min Order amount */}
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
                    placeholder={form.type === "percentage" ? "e.g. 10" : "e.g. 100"}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary font-bold text-royal-purple"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-1.5">
                    Min Order Condition
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                    placeholder="e.g. 1000"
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
                  placeholder="Get 10% off on all royal orders above ₹300..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary resize-none font-light"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                <div>
                  <span className="text-xs font-bold text-royal-purple block">Enable Coupon</span>
                  <span className="text-[10px] text-text-muted font-light">Make this coupon usable immediately</span>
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
                    <Check size={14} /> {modalMode === "create" ? "Create Rule" : "Update Rule"}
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
