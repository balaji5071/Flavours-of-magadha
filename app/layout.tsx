import type { Metadata } from "next";
import { getGlobalData } from "@/lib/actions/settings";
import { AppProvider } from "@/providers/AppProvider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getGlobalData();
  return {
    title: {
      default: settings.restaurantName || "Flavours of Mahadev",
      template: `%s | ${settings.restaurantName || "Flavours of Mahadev"}`,
    },
    description: settings.footerText || "Authentic Royal Cuisine Delivered Fresh.",
    icons: {
      icon: settings.favicon || "/favicon.ico",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings, socialLinks } = await getGlobalData();

  return (
    <html lang="en">
      <body className="antialiased">
        <AppProvider initialSettings={settings} initialSocialLinks={socialLinks}>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
