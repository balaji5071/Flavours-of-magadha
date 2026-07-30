import { getPublicMenuData, getGlobalData } from "@/lib/actions/settings";
import MenuClient from "./MenuClient";
import { Metadata } from "next";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getGlobalData();
  return {
    title: `Royal Menu | ${settings.restaurantName || "Flavours of Mahadev"}`,
    description: "Explore our royal archives of authentic Indian cuisine, handcrafted with tradition.",
  };
}

export default async function MenuPage() {
  const { categories = [], items = [] } = await getPublicMenuData();

  return (
    <div className="min-h-screen bg-cream-bg pt-8">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[50vh] text-royal-purple font-serif font-semibold">
          Loading Royal Menu...
        </div>
      }>
        <MenuClient initialCategories={categories} initialItems={items} />
      </Suspense>
    </div>
  );
}
