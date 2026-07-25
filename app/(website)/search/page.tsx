import { Metadata } from "next";
import SearchClient from "./SearchClient";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q || "";

  return {
    title: q ? `Search results for "${q}" | Flavours of Magadha` : "Search Delicacies | Flavours of Magadha",
    description: "Search authentic Indian dishes, kebabs, curries, biryani, and desserts at Flavours of Magadha.",
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q || "";

  return <SearchClient initialQuery={q} />;
}
