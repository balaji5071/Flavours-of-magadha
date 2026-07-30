"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Utensils,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  User,
  Loader2,
  Ticket,
  Film,
  ShieldCheck,
} from "lucide-react";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Check session status on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setAdminUser(data.user);
          } else {
            router.push("/admin/login");
          }
        } else {
          router.push("/admin/login");
        }
      } catch (err) {
        console.error("Session check failed", err);
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, [router]);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const userRole = (adminUser?.role || "staff").toLowerCase();

  const allNavItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      roles: ["admin", "manager", "editor", "staff"],
    },
    {
      name: "Menu Management",
      href: "/admin/menu",
      icon: Utensils,
      roles: ["admin", "manager", "editor", "staff"],
    },
    {
      name: "Coupon Management",
      href: "/admin/coupons",
      icon: Ticket,
      roles: ["admin", "manager"],
    },
    {
      name: "Reels & Gallery",
      href: "/admin/gallery",
      icon: Film,
      roles: ["admin", "manager", "editor"],
    },
    {
      name: "Team & Roles",
      href: "/admin/users",
      icon: ShieldCheck,
      roles: ["admin"],
    },
    {
      name: "Settings & Content",
      href: "/admin/settings",
      icon: Settings,
      roles: ["admin", "editor"],
    },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(userRole));

  const getRoleBadgeStyle = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "manager":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "editor":
        return "bg-purple-500/20 text-purple-300 border-purple-500/40";
      case "staff":
      default:
        return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-bg text-royal-purple">
        <div className="text-center">
          <Loader2 className="animate-spin h-10 w-10 mx-auto text-gold-primary" />
          <p className="mt-4 font-medium tracking-wide">Securing connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-cream-bg font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 h-full bg-royal-purple border-r border-gold-accent/10 text-white shrink-0 overflow-y-auto">
        <div className="h-16 flex items-center justify-between px-6 border-b border-gold-accent/10">
          <Link href="/admin" className="flex flex-col">
            <span className="title-serif text-lg font-bold text-gold-accent tracking-wide leading-tight">
              मगध
            </span>
            <span className="text-[10px] tracking-widest text-gold-primary uppercase font-semibold">
              Admin Portal
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-gold-primary text-royal-purple shadow-lg font-bold"
                    : "text-gray-300 hover:bg-royal-purple-light hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer Profile & Logout */}
        <div className="p-4 border-t border-gold-accent/10 space-y-3">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-royal-purple-light/60 border border-white/5">
            <div className="w-8 h-8 rounded-full bg-gold-primary flex items-center justify-center text-royal-purple font-bold shrink-0">
              <User size={16} />
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-white truncate">
                {adminUser?.name || "Administrator"}
              </p>
              <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded border uppercase font-bold tracking-wider mt-0.5 ${getRoleBadgeStyle(userRole)}`}>
                {userRole}
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center justify-between text-xs text-gray-400 hover:text-gold-accent px-3 py-1 transition-all"
            target="_blank"
          >
            <span>Visit Storefront</span>
            <ExternalLink size={12} />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-all cursor-pointer"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 md:hidden transition-opacity duration-300 ${
          sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        <aside
          className={`absolute left-0 top-0 bottom-0 w-64 bg-royal-purple flex flex-col text-white transition-transform duration-300 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-16 flex items-center justify-between px-6 border-b border-gold-accent/10">
            <div className="flex flex-col">
              <span className="title-serif text-lg font-bold text-gold-accent">मगध</span>
              <span className="text-[10px] tracking-widest text-gold-primary uppercase font-semibold">
                Admin Portal
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gold-primary text-royal-purple"
                      : "text-gray-300 hover:bg-royal-purple-light"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gold-accent/10 space-y-3">
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-royal-purple-light/50">
              <div className="w-8 h-8 rounded-full bg-gold-primary flex items-center justify-center text-royal-purple font-bold">
                <User size={16} />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">
                  {adminUser?.name || "Administrator"}
                </p>
                <p className="text-[10px] text-gold-primary tracking-wide uppercase">
                  {adminUser?.role || "Staff"}
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="flex items-center justify-between text-xs text-gray-400 hover:text-gold-accent px-3 py-1"
              target="_blank"
            >
              <span>Visit Storefront</span>
              <ExternalLink size={12} />
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/20 transition-all cursor-pointer"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 relative z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 hover:text-royal-purple md:hidden"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-bold text-royal-purple capitalize">
              {navItems.find((n) => n.href === pathname)?.name || "Admin Panel"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="text-xs text-gray-500 block">Logged in as</span>
              <span className="text-sm font-semibold text-royal-purple">
                {adminUser?.email}
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-royal-purple-light flex items-center justify-center text-gold-accent font-bold">
              {adminUser?.name?.charAt(0) || "A"}
            </div>
          </div>
        </header>

        {/* Dashboard Pages Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
