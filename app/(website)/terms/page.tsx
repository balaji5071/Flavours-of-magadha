import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { Metadata } from "next";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions | Flavours of Magadha",
  description: "Read our terms and conditions of service for ordering and using our restaurant platform.",
};

async function getTermsData() {
  try {
    await connectToDatabase();
    const settingsObj = await Settings.findOne({}).lean();
    return settingsObj ? JSON.parse(JSON.stringify(settingsObj)) : null;
  } catch (error) {
    console.error("Error fetching terms data:", error);
    return null;
  }
}

export default async function TermsPage() {
  const settings = await getTermsData();
  const termsContent =
    settings?.termsAndConditions ||
    "By accessing and placing orders with Flavours of Magadha, you confirm that you agree to our terms of service. All menu prices, delivery charges, and taxes are clearly indicated at checkout. Orders once confirmed and dispatched cannot be cancelled. We strive for authentic taste and timely delivery for every order.";

  return (
    <div className="bg-cream-bg min-h-screen">
      {/* HERO SECTION */}
      <section className="relative bg-royal-purple py-20 px-6 text-center text-cream-bg">
        <div className="container-custom max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-accent/10 border border-gold-accent/30 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-4">
            <FileText size={14} /> Terms of Service
          </div>
          <h1 className="text-3xl md:text-5xl font-bold font-serif text-gold-accent mb-4">
            Terms & Conditions
          </h1>
          <p className="text-cream-bg/80 text-sm md:text-base max-w-xl mx-auto font-light">
            Guidelines and policies governing your orders and interactions with {settings?.restaurantName || "Flavours of Magadha"}.
          </p>
        </div>
      </section>

      {/* CONTENT SECTION */}
      <section className="py-16 px-6 container-custom max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gold-primary/10 space-y-6">
          <div className="prose prose-purple max-w-none text-royal-purple/90 leading-relaxed font-light whitespace-pre-wrap">
            {termsContent}
          </div>

          <div className="pt-8 border-t border-gray-100 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-royal-purple font-semibold hover:text-gold-primary transition-colors"
            >
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <span className="text-xs text-gray-400">
              Last updated: {settings?.updatedAt ? new Date(settings.updatedAt).toLocaleDateString() : "Recently"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
