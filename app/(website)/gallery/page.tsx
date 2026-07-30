import React from "react";
import GalleryClient from "./GalleryClient";
import { connectToDatabase } from "@/lib/mongodb";
import GalleryItem from "@/models/GalleryItem";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Sensory Reels & Photo Gallery | Flavours of Magadha",
  description:
    "Explore sizzling video reels, behind-the-scenes preparation, and royal food photography at Flavours of Magadha.",
};

export default async function GalleryPage() {
  let items: any[] = [];
  try {
    await connectToDatabase();
    items = await GalleryItem.find({}).sort({ order: 1, createdAt: -1 }).lean();
    items = JSON.parse(JSON.stringify(items));
  } catch (error) {
    console.error("Failed to load gallery items from database:", error);
  }

  return <GalleryClient initialItems={items} />;
}
