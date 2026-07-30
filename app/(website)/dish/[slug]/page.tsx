import { connectToDatabase } from "@/lib/mongodb";
import MenuItem from "@/models/MenuItem";
import { MenuCategoryModel } from "@/models/MenuCategory";
import DishClient from "./DishClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();
  
  // Register MenuCategory model
  const _cat = MenuCategoryModel; 
  const dish = await MenuItem.findOne({ slug, available: true }).lean();
  
  if (!dish) {
    return {
      title: "Delicacy Not Found | Flavours of Magadha",
      description: "Discover other authentic, royal dishes in our kitchen archives.",
    };
  }
  
  return {
    title: `${dish.name} | Flavours of Magadha`,
    description: dish.description,
    openGraph: {
      title: `${dish.name} | Flavours of Magadha`,
      description: dish.description,
      images: [{ url: dish.images?.[0] || "/images/default-dish.png" }],
    },
  };
}

export default async function DishDetailsPage({ params }: { params: Params }) {
  const { slug } = await params;
  await connectToDatabase();
  
  // Ensure model is registered
  const _cat = MenuCategoryModel;
  
  const dishObj = await MenuItem.findOne({ slug, available: true }).populate("category").lean();
  
  if (!dishObj) {
    notFound();
  }
  
  const dish = JSON.parse(JSON.stringify(dishObj));
  
  // Fetch related items in same category
  const relatedObj = await MenuItem.find({
    category: dish.category._id,
    slug: { $ne: slug },
    available: true
  }).limit(4).lean();
  
  const relatedItems = JSON.parse(JSON.stringify(relatedObj));

  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh] text-royal-purple font-serif font-semibold">
        Loading Delicacy Details...
      </div>
    }>
      <DishClient dish={dish} relatedItems={relatedItems} />
    </Suspense>
  );
}
