"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/providers/AppProvider";
import { useCart } from "@/hooks/useCart";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import DesktopSearchDropdown from "./DesktopSearchDropdown";
import MobileSearchOverlay from "./MobileSearchOverlay";
import { Search, ShoppingCart, Menu, X, Loader2 } from "lucide-react";
import Image from "next/image";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, searchQuery, setSearchQuery } = useApp();
  const { items } = useCart();
  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useRecentSearches();

  const [isOpenMobileNav, setIsOpenMobileNav] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Desktop search state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const totalItems = items.reduce((acc, curr) => acc + curr.qty, 0);

  // Fetch popular searches once on mount
  useEffect(() => {
    fetch("/api/search/trending")
      .then((res) => res.json())
      .then((data) => {
        if (data.popularSearches) {
          setPopularSearches(data.popularSearches);
        }
      })
      .catch((err) => console.error("Error fetching popular searches", err));
  }, []);

  // Debounced search fetching for desktop autocomplete
  useEffect(() => {
    const q = searchQuery.trim();

    if (!q) {
      setSuggestions([]);
      setCategories([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setCategories(data.categories || []);
        }
      } catch (e) {
        console.error("Failed fetching search suggestions", e);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside listener for desktop dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard navigation handler (Up / Down / Enter / Escape)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelectSuggestion(suggestions[selectedIndex]);
      } else if (searchQuery.trim()) {
        handleSearchSubmit(searchQuery.trim());
      }
    } else if (e.key === "Escape") {
      setIsDropdownOpen(false);
    }
  };

  const handleSearchSubmit = (term: string) => {
    if (!term.trim()) return;
    addRecentSearch(term);
    setIsDropdownOpen(false);
    router.push(`/search?q=${encodeURIComponent(term.trim())}`);
  };

  const handleSelectSuggestion = (item: any) => {
    addRecentSearch(item.name);
    setIsDropdownOpen(false);
    router.push(`/dish/${item.slug}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-royal-purple/5 bg-cream-bg/95 backdrop-blur-md">
        <div className="container-custom flex h-20 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            {settings.logo ? (
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-gold-primary/30">
                <Image
                  src={settings.logo}
                  alt={settings.restaurantName || "Flavours of Magadha"}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-royal-purple text-gold-accent font-serif font-bold text-lg shadow-md border border-gold-primary/20">
                F
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-serif text-lg font-bold text-royal-purple leading-tight tracking-wide group-hover:text-gold-primary transition-colors">
                {settings.restaurantName || "Flavours of Magadha"}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-gold-primary">
                Royal Indian Kitchen
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {[
                { href: "/", label: "Home" },
                { href: "/menu", label: "Menu" },
                { href: "/gallery", label: "Reels & Gallery" },
                { href: "/about", label: "About" },
                { href: "/contact", label: "Location & Support" },
              ].map((link) => {
                const isActive = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`text-sm font-medium tracking-wide transition-colors duration-200 hover:text-gold-primary ${
                        isActive
                          ? "text-royal-purple font-semibold border-b-2 border-gold-primary pb-1"
                          : "text-text-muted"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Desktop Autocomplete Search Bar */}
            <div ref={desktopSearchRef} className="relative hidden md:block w-72 lg:w-80">
              <div className="relative">
                <span className="absolute inset-y-0 left-3.5 flex items-center text-text-muted/60">
                  {isLoading ? (
                    <Loader2 size={16} className="animate-spin text-gold-primary" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </span>
                <input
                  type="text"
                  placeholder="Search delicacies, ingredients..."
                  value={searchQuery}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsDropdownOpen(true);
                    setSelectedIndex(-1);
                  }}
                  onKeyDown={handleKeyDown}
                  className="w-full rounded-full border border-royal-purple/10 bg-cream-muted/50 py-2.5 pl-10 pr-9 text-sm text-text-dark placeholder-text-muted/55 focus:border-gold-primary focus:bg-white focus:outline-none transition-all duration-200"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSuggestions([]);
                    }}
                    className="absolute inset-y-0 right-3 flex items-center text-text-muted hover:text-royal-purple p-0.5 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Autocomplete Dropdown */}
              {isDropdownOpen && (
                <DesktopSearchDropdown
                  query={searchQuery}
                  suggestions={suggestions}
                  categories={categories}
                  isLoading={isLoading}
                  selectedIndex={selectedIndex}
                  recentSearches={recentSearches}
                  popularSearches={popularSearches}
                  onSelectSuggestion={handleSelectSuggestion}
                  onSelectSearchTerm={(term) => {
                    setSearchQuery(term);
                    handleSearchSubmit(term);
                  }}
                  onRemoveRecent={removeRecentSearch}
                  onClearRecent={clearRecentSearches}
                  onViewAllResults={() => handleSearchSubmit(searchQuery)}
                  onCloseDropdown={() => setIsDropdownOpen(false)}
                />
              )}
            </div>

            {/* Mobile Search Icon Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-muted/60 text-royal-purple hover:bg-royal-purple hover:text-white transition-all duration-300 border border-royal-purple/5 md:hidden cursor-pointer"
              aria-label="Open Mobile Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Cart Trigger */}
            <Link
              href="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-cream-muted/60 text-royal-purple hover:bg-royal-purple hover:text-white transition-all duration-300 border border-royal-purple/5"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-royal-purple text-[10px] font-bold text-gold-accent border border-gold-primary animate-pulse">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Mobile Navigation Drawer Trigger */}
            <button
              onClick={() => setIsOpenMobileNav(!isOpenMobileNav)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-muted/60 text-royal-purple hover:bg-royal-purple hover:text-white transition-all duration-300 border border-royal-purple/5 lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isOpenMobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isOpenMobileNav && (
          <div className="absolute top-20 left-0 w-full bg-white border-b border-royal-purple/5 shadow-lg p-6 flex flex-col gap-6 lg:hidden animate-in slide-in-from-top duration-200 z-40">
            <nav>
              <ul className="flex flex-col gap-3">
                {[
                  { href: "/", label: "Home" },
                  { href: "/menu", label: "Menu" },
                  { href: "/gallery", label: "Reels & Gallery" },
                  { href: "/about", label: "About" },
                  { href: "/contact", label: "Location & Support" },
                ].map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setIsOpenMobileNav(false)}
                        className={`block text-base font-semibold transition-colors duration-200 hover:text-gold-primary py-2 border-b border-gray-100 ${
                          isActive ? "text-royal-purple border-gold-primary/30" : "text-text-muted"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        )}
      </header>

      {/* Full screen Mobile Search Overlay */}
      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />
    </>
  );
}
