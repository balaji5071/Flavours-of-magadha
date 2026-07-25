import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";
import { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Flavours of Magadha",
  description: "Read our privacy policy regarding data collection, protection, and customer privacy.",
};

async function getPrivacyData() {
  try {
    await connectToDatabase();
    const settingsObj = await Settings.findOne({}).lean();
    return settingsObj ? JSON.parse(JSON.stringify(settingsObj)) : null;
  } catch (error) {
    console.error("Error fetching privacy data:", error);
    return null;
  }
}

export default async function PrivacyPage() {
  const settings = await getPrivacyData();
  const privacyContent =
    settings?.privacyPolicy ||
    "Welcome to Flavours of Magadha. We respect your privacy and are committed to protecting your personal data. When you order from our platform, we collect relevant contact and address details solely to process your orders and ensure royal service quality. We do not sell or share your personal information with unauthorized third parties.";

  return (
    <div className="bg-cream-bg min-h-screen">
      {/* HERO SECTION */}
      <section className="relative bg-royal-purple py-20 px-6 text-center text-cream-bg">
        <div className="container-custom max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-accent/10 border border-gold-accent/30 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck size={14} /> Legal & Privacy
          </div>
          <h1 className="text-3xl md:text-5xl font-bold font-serif text-gold-accent mb-4">
            Privacy Policy
          </h1>
          <p className="text-cream-bg/80 text-sm md:text-base max-w-xl mx-auto font-light">
            Your trust is our priority. Learn how {settings?.restaurantName || "Flavours of Magadha"} protects your information.
          </p>
        </div>
      </section>

      {/* CONTENT SECTION */}
      <section className="py-16 px-6 container-custom max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gold-primary/10 space-y-6">
          <div className="prose prose-purple max-w-none text-royal-purple/90 leading-relaxed font-light whitespace-pre-wrap">
            {privacyContent}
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
