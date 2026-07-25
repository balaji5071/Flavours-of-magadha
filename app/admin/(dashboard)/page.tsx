"use client";

import React, { useEffect, useState } from "react";
import { getAdminStats } from "@/lib/actions/admin";
import {
  Utensils,
  RefreshCw,
  ChevronRight,
  Settings,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  stats: {
    totalMenuItemsCount: number;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    setError("");
    try {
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
    fetchStats();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "accepted":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "preparing":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "packed":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "out_for_delivery":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").toUpperCase();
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

  const statsList = [
    {
      title: "Menu Items",
      value: data?.stats.totalMenuItemsCount.toString() || "0",
      desc: "Configured dishes",
      icon: Utensils,
      color: "bg-rose-50 text-rose-600 border-rose-100",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-royal-purple">
            Welcome Back, Chef!
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here's what is happening at Flavours of मगध today.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-semibold px-4 py-2 rounded-lg flex items-center gap-2 text-sm shadow-sm transition-all cursor-pointer"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh Stats"}
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsList.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className={`p-4 rounded-xl border ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider block">
                  {stat.title}
                </span>
                <span className="text-2xl font-bold text-royal-purple block mt-1">
                  {stat.value}
                </span>
                <span className="text-gray-400 text-[10px] block mt-0.5">
                  {stat.desc}
                </span>
              </div>
            </div>
          );
        })}

        <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all">
          <div className="p-4 rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
            <MessageCircle size={24} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider block">
              WhatsApp Orders
            </span>
            <span className="text-2xl font-bold text-royal-purple block mt-1">
              Active
            </span>
            <span className="text-gray-400 text-[10px] block mt-0.5">
              Orders are handled directly on WhatsApp
            </span>
          </div>
        </div>
      </div>

      {/* Quick Operations panel */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-royal-purple">Quick Operations</h3>
          <p className="text-xs text-gray-500">Common administrative shortcuts</p>
        </div>

        <div className="space-y-4">
          <Link
            href="/admin/menu?new=item"
            className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-muted/30 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-gold-primary/10 text-gold-primary">
                <Utensils size={18} />
              </div>
              <div>
                <span className="text-sm font-bold text-royal-purple block">Add New Dish</span>
                <span className="text-xs text-gray-400 block">Insert a new item to menu</span>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/admin/settings"
            className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gold-primary hover:bg-cream-muted/30 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-600">
                <Settings size={18} />
              </div>
              <div>
                <span className="text-sm font-bold text-royal-purple block">Restaurant Settings</span>
                <span className="text-xs text-gray-400 block">Branding, WhatsApp, delivery</span>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          
        </div>
      </div>
    </div>
  );
}
