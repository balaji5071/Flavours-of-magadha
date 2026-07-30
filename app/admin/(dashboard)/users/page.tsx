"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  UserPlus,
  Search,
  UserCheck,
  Edit2,
  Trash2,
  Lock,
  Mail,
  User,
  CheckCircle2,
  XCircle,
  Loader2,
  Key,
  ShieldAlert,
} from "lucide-react";
import { getAdminUsers, saveAdminUser, deleteAdminUser } from "@/lib/actions/admin";

interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  createdAt?: string;
}

const AVAILABLE_PERMISSIONS = [
  { id: "all", label: "Full Administrative Access (All)" },
  { id: "menu", label: "Menu & Dish Management" },
  { id: "coupons", label: "Coupon & Discount Management" },
  { id: "gallery", label: "Reels & Gallery Management" },
  { id: "settings", label: "Store Settings & Content" },
  { id: "users", label: "Role & User Management" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff",
    permissions: ["menu"],
  });

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    const res = await getAdminUsers();
    if (res.success && res.users) {
      setUsers(res.users);
    } else {
      setFeedback({ type: "error", message: res.error || "Failed to load team members" });
    }
    setLoading(false);
  }

  function handleOpenModal(user?: AdminUserItem) {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        password: "", // Optional during update
        role: user.role || "staff",
        permissions: user.permissions || ["menu"],
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "staff",
        permissions: ["menu"],
      });
    }
    setIsModalOpen(true);
    setFeedback(null);
  }

  function handlePermissionToggle(permId: string) {
    let updated = [...formData.permissions];
    if (permId === "all") {
      updated = updated.includes("all") ? [] : ["all"];
    } else {
      if (updated.includes("all")) {
        updated = updated.filter((p) => p !== "all");
      }
      if (updated.includes(permId)) {
        updated = updated.filter((p) => p !== permId);
      } else {
        updated.push(permId);
      }
    }
    setFormData((prev) => ({ ...prev, permissions: updated }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setFeedback({ type: "error", message: "Name and Email are required." });
      return;
    }
    if (!editingUser && !formData.password.trim()) {
      setFeedback({ type: "error", message: "Password is required for creating a new team member." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      _id: editingUser?._id,
      name: formData.name,
      email: formData.email,
      password: formData.password || undefined,
      role: formData.role,
      permissions: formData.permissions.length > 0 ? formData.permissions : ["menu"],
    };

    const res = await saveAdminUser(payload);
    setSaving(false);

    if (res.success) {
      setFeedback({
        type: "success",
        message: editingUser ? "Team member updated successfully." : "New team member created successfully.",
      });
      setIsModalOpen(false);
      fetchUsers();
    } else {
      setFeedback({ type: "error", message: res.error || "Failed to save team member." });
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to remove ${name} from the administrative team?`)) {
      return;
    }

    setDeletingId(id);
    const res = await deleteAdminUser(id);
    setDeletingId(null);

    if (res.success) {
      setFeedback({ type: "success", message: `${name} has been removed.` });
      fetchUsers();
    } else {
      setFeedback({ type: "error", message: res.error || "Failed to remove user." });
    }
  }

  const filteredUsers = users.filter((u) => {
    const matchesQuery =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesQuery && matchesRole;
  });

  const adminCount = users.filter((u) => u.role === "admin").length;
  const staffCount = users.filter((u) => u.role !== "admin").length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-royal-purple via-royal-purple-light to-royal-purple p-6 md:p-8 rounded-2xl border border-gold-accent/20 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/20 border border-gold-accent/30 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-2">
            <ShieldCheck size={14} /> Role-Based Access Control
          </div>
          <h1 className="text-2xl md:text-3xl font-bold title-serif text-white">
            Team & Role Management
          </h1>
          <p className="text-sm text-gray-300 mt-1 max-w-2xl font-light">
            Assign custom administrative roles, manage team permissions, and control administrative access to store features.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 bg-gold-primary hover:bg-gold-accent text-royal-purple font-bold px-5 py-3 rounded-xl shadow-lg hover:shadow-gold-primary/30 transition-all cursor-pointer shrink-0 text-sm"
        >
          <UserPlus size={18} />
          Add New Team Member
        </button>
      </div>

      {/* Action Alerts */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
              : "bg-red-950/20 border-red-500/30 text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            ) : (
              <XCircle size={18} className="text-red-400 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-gray-400 hover:text-white cursor-pointer text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Stats Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-royal-purple-light/20 flex items-center justify-center text-royal-purple">
            <UserCheck size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Team Members</p>
            <p className="text-2xl font-bold text-royal-purple">{users.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Super Admins</p>
            <p className="text-2xl font-bold text-royal-purple">{adminCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
            <User size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Staff & Managers</p>
            <p className="text-2xl font-bold text-royal-purple">{staffCount}</p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:border-royal-purple focus:bg-white transition-all text-gray-800"
          />
        </div>

        {/* Role Tabs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {["all", "admin", "manager", "editor", "staff"].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer capitalize ${
                roleFilter === role
                  ? "bg-royal-purple text-gold-accent shadow-sm"
                  : "text-gray-600 hover:text-royal-purple"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Team Members List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            <Loader2 size={32} className="animate-spin text-royal-purple mx-auto mb-3" />
            <p className="text-sm font-medium">Loading administrative users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <ShieldAlert size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-base font-semibold text-royal-purple">No Team Members Found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search query or filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredUsers.map((user) => (
              <div
                key={user._id}
                className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-royal-purple-light/20 text-royal-purple font-bold flex items-center justify-center text-base border border-royal-purple/10">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-base">{user.name}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          user.role === "admin"
                            ? "bg-amber-100 text-amber-800 border border-amber-300/50"
                            : user.role === "manager"
                            ? "bg-blue-100 text-blue-800 border border-blue-300/50"
                            : user.role === "editor"
                            ? "bg-purple-100 text-purple-800 border border-purple-300/50"
                            : "bg-gray-100 text-gray-700 border border-gray-300/50"
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                      <Mail size={12} className="text-gray-400" /> {user.email}
                    </p>
                  </div>
                </div>

                {/* Permissions Badges */}
                <div className="flex flex-wrap items-center gap-1.5 max-w-md">
                  {user.permissions?.includes("all") ? (
                    <span className="bg-royal-purple text-gold-accent px-2.5 py-1 rounded-lg text-[11px] font-medium border border-gold-accent/20">
                      Full Admin Access
                    </span>
                  ) : (
                    user.permissions?.map((p) => (
                      <span
                        key={p}
                        className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md text-[11px] font-medium capitalize"
                      >
                        {p}
                      </span>
                    ))
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    onClick={() => handleOpenModal(user)}
                    className="p-2 text-gray-600 hover:text-royal-purple hover:bg-gray-100 rounded-lg transition-all cursor-pointer"
                    title="Edit Role & Permissions"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(user._id, user.name)}
                    disabled={deletingId === user._id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                    title="Remove Team Member"
                  >
                    {deletingId === user._id ? (
                      <Loader2 size={16} className="animate-spin text-red-600" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Create or Edit Team Member */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-royal-purple/10 flex items-center justify-center text-royal-purple">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-royal-purple">
                    {editingUser ? "Edit Team Member" : "Add New Team Member"}
                  </h3>
                  <p className="text-xs text-gray-500">Configure admin role and access permissions</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aditi Sharma"
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:border-royal-purple text-gray-800"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. aditi@magadh.com"
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:border-royal-purple text-gray-800"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  {editingUser ? "Password (Leave blank to keep unchanged)" : "Password"}
                </label>
                <div className="relative">
                  <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? "••••••••" : "Min 6 characters"}
                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:border-royal-purple text-gray-800"
                  />
                </div>
              </div>

              {/* Role Select */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  Administrative Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:border-royal-purple text-gray-800 font-medium"
                >
                  <option value="admin">Admin (Full Control)</option>
                  <option value="manager">Manager (Menu & Orders)</option>
                  <option value="editor">Editor (Gallery & Content)</option>
                  <option value="staff">Staff (Custom Permissions)</option>
                </select>
              </div>

              {/* Granular Permissions Checkboxes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                  Feature Access Permissions
                </label>
                <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200 max-h-44 overflow-y-auto">
                  {AVAILABLE_PERMISSIONS.map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-3 text-xs font-medium text-gray-700 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm.id)}
                        onChange={() => handlePermissionToggle(perm.id)}
                        className="rounded border-gray-300 text-royal-purple focus:ring-royal-purple w-4 h-4"
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-royal-purple hover:bg-royal-purple-light text-gold-accent font-bold px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer text-sm"
                >
                  {saving && <Loader2 size={16} className="animate-spin text-gold-accent" />}
                  {editingUser ? "Save Changes" : "Create Team Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
