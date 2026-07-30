"use client";

import React, { useEffect, useState } from "react";
import { getAdminStats } from "@/lib/actions/admin";
import {
  Utensils,
  RefreshCw,
  ChevronRight,
  Settings,
  MessageCircle,
  Ticket,
  Film,
  Users,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  stats: {
    totalMenuItemsCount: number;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatsAndUser = async () => {
    setError("");
    try {
      // Fetch session user
      const meRes = await fetch("/api/auth/me");
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.authenticated) {
          setUser(meData.user);
        }
      }

      // Fetch stats
      const res = await getAdminStats();
      if (res.success && res.stats) {
        setData({
          stats: res.stats,
        });
      } else {
        setError(res.error || "Failed to load dashboard data");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to call getAdminStats");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatsAndUser();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatsAndUser();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-gray-200 rounded"></div>
          <div className="h-10 w-28 bg-gray-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-xl border border-gray-100 p-6 space-y-3">
              <div className="h-4 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
        <div className="h-96 bg-white rounded-xl border border-gray-100"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center max-w-xl mx-auto space-y-4 bg-white rounded-xl border border-gray-100 shadow-sm mt-12">
        <h3 className="text-xl font-bold text-royal-purple">Error Loading Dashboard</h3>
        <p className="text-gray-600">{error}</p>
        <button
          onClick={handleRefresh}
          className="btn-royal inline-flex items-center gap-2"
        >
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    );
  }

  const role = (user?.role || "staff").toLowerCase();

  const getRoleHeader = () => {
    switch (role) {
      case "admin":
        return {
          badge: "Full Access Administrator",
          badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
          subtitle: "Complete control over Menu, Store Settings, Coupons, Reels & Team Permissions.",
        };
      case "manager":
        return {
          badge: "Store Operations Manager",
          badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
          subtitle: "Manage daily menu items, pricing, stock availability, coupons, and reels.",
        };
      case "editor":
        return {
          badge: "Content & Media Editor",
          badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
          subtitle: "Manage dish descriptions, gallery reels, and About Page copy & imagery.",
        };
      case "staff":
      default:
        return {
          badge: "Kitchen Operations Staff",
          badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
          subtitle: "Monitor menu items and quickly toggle live dish availability.",
        };
    }
  };

  const roleHeader = getRoleHeader();

  return (
    <div className="space-y-8">
      {/* Page Header with Role Tag */}
      <div className="bg-gradient-to-r from-royal-purple to-royal-purple-light text-white p-6 md:p-8 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-gold-accent/20">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome Back, {user?.name || "Team Member"}! 👋
            </h1>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${roleHeader.badgeColor}`}>
              {roleHeader.badge}
            </span>
          </div>
          <p className="text-gray-200 text-sm max-w-2xl">
            {roleHeader.subtitle}
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs shadow-sm transition-all cursor-pointer shrink-0"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh Dashboard"}
        </button>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all">
          <div className="p-4 rounded-xl border bg-rose-50 text-rose-600 border-rose-100">
            <Utensils size={24} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider block">
              Menu Items
            </span>
            <span className="text-2xl font-bold text-royal-purple block mt-1">
              {data?.stats.totalMenuItemsCount.toString() || "0"}
            </span>
            <span className="text-gray-400 text-[10px] block mt-0.5">
              Live configured dishes
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all">
          <div className="p-4 rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
            <MessageCircle size={24} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider block">
              WhatsApp Ordering
            </span>
            <span className="text-2xl font-bold text-emerald-600 block mt-1">
              Active
            </span>
            <span className="text-gray-400 text-[10px] block mt-0.5">
              Direct customer order routing
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all">
          <div className="p-4 rounded-xl border bg-amber-50 text-amber-600 border-amber-100">
            <ShieldCheck size={24} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider block">
              Your Session Role
            </span>
            <span className="text-xl font-bold text-royal-purple capitalize block mt-1">
              {role}
            </span>
            <span className="text-gray-400 text-[10px] block mt-0.5">
              Authenticated & Secure
            </span>
          </div>
        </div>
      </div>

      {/* Role-Specific Quick Shortcuts */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-royal-purple flex items-center gap-2">
              <Sparkles size={18} className="text-gold-primary" />
              Role Shortcuts & Quick Actions
            </h3>
            <p className="text-xs text-gray-500">Modules available for your <span className="font-semibold uppercase">{role}</span> profile</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Menu Management - All roles */}
          <Link
            href="/admin/menu"
            className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-bg/40 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gold-primary/10 text-gold-primary">
                <Utensils size={20} />
              </div>
              <div>
                <span className="text-sm font-bold text-royal-purple block">Menu Management</span>
                <span className="text-xs text-gray-500 block">View dishes, prices & toggle stock status</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Coupon Management - Admin & Manager */}
          {(role === "admin" || role === "manager") && (
            <Link
              href="/admin/coupons"
              className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-bg/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                  <Ticket size={20} />
                </div>
                <div>
                  <span className="text-sm font-bold text-royal-purple block">Coupon & Offers</span>
                  <span className="text-xs text-gray-500 block">Create discount codes and promo banners</span>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}

          {/* Reels & Gallery - Admin, Manager & Editor */}
          {(role === "admin" || role === "manager" || role === "editor") && (
            <Link
              href="/admin/gallery"
              className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-bg/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
                  <Film size={20} />
                </div>
                <div>
                  <span className="text-sm font-bold text-royal-purple block">Reels & Gallery</span>
                  <span className="text-xs text-gray-500 block">Upload video reels and culinary photos</span>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}

          {/* Team & Roles - Admin Only */}
          {role === "admin" && (
            <Link
              href="/admin/users"
              className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-bg/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-amber-100 text-amber-700">
                  <Users size={20} />
                </div>
                <div>
                  <span className="text-sm font-bold text-royal-purple block">Team & Access Control</span>
                  <span className="text-xs text-gray-500 block">Create admins, managers, editors & staff</span>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}

          {/* Settings & Content - Admin & Editor */}
          {(role === "admin" || role === "editor") && (
            <Link
              href="/admin/settings"
              className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-bg/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
                  <Settings size={20} />
                </div>
                <div>
                  <span className="text-sm font-bold text-royal-purple block">Settings & Content</span>
                  <span className="text-xs text-gray-500 block">Store branding, contact info & About page</span>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
