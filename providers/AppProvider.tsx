"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface AppSettings {
  restaurantName: string;
  logo: string;
  favicon: string;
  themeColors: {
    primary: string;
    secondary: string;
    accent: string;
    backgroundDark: string;
    backgroundLight: string;
  };
  fonts: {
    title: string;
    body: string;
  };
  footerText: string;
  currency: string;
  taxes: number;
  deliveryCharges: number;
  minimumOrder: number;
  gstNumber: string;
  orderPrefix: string;
  whatsAppNumber: string;
  privacyPolicy?: string;
  termsAndConditions?: string;
}

interface SocialLinks {
  instagram: string;
  showInstagram?: boolean;
  facebook: string;
  showFacebook?: boolean;
  threads: string;
  showThreads?: boolean;
  linkedIn: string;
  showLinkedIn?: boolean;
  twitter: string;
  showTwitter?: boolean;
  youtube: string;
  showYoutube?: boolean;
  pinterest: string;
  showPinterest?: boolean;
  whatsapp: string;
  showWhatsapp?: boolean;
}

interface AppContextType {
  settings: AppSettings;
  socialLinks: SocialLinks;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({
  children,
  initialSettings,
  initialSocialLinks,
}: {
  children: ReactNode;
  initialSettings: any;
  initialSocialLinks: any;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const value: AppContextType = {
    settings: initialSettings,
    socialLinks: initialSocialLinks,
    searchQuery,
    setSearchQuery,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
