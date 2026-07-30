import { connectToDatabase } from "@/lib/mongodb";
import AboutPageModel from "@/models/AboutPage";
import ChefModel from "@/models/Chef";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Star,
  ArrowRight,
  Quote,
  ShieldCheck,
  Instagram,
  Facebook,
  Youtube,
  Flame,
  UtensilsCrossed,
  Heart,
  Ban,
  Droplets,
  FlaskConical,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Story | Flavours of Magadh",
  description:
    "Discover the heritage behind Flavours of Magadh — born from the sacred kitchens of Magadh, rooted in royal Indian culinary tradition.",
};

async function getAboutData() {
  try {
    await connectToDatabase();
    const about = await AboutPageModel.findOne({}).lean();
    const chefs = await ChefModel.find({}).sort({ order: 1 }).limit(3).lean();
    return {
      about: about ? JSON.parse(JSON.stringify(about)) : null,
      chefs: JSON.parse(JSON.stringify(chefs || [])),
    };
  } catch (error) {
    console.error("Error fetching about data:", error);
    return { about: null, chefs: [] };
  }
}

export default async function AboutPage() {
  const { about, chefs } = await getAboutData();

  const heading = about?.heading || "Delicacies Just Like Home";
  const subHeading =
    about?.subHeading ||
    "We grew up in homes where our kitchens weren't just for cooking... it was where stories were told, festivals were planned, and plates were magically refilled before you could say \"Bas, ho gaya!\"";
  const cookingIllustration =
    about?.cookingIllustration && about.cookingIllustration.trim() !== ""
      ? about.cookingIllustration
      : "/images/home_style_cooking_illustration.svg";
  const badge1Title = about?.badge1Title || "NO PALM OIL";
  const badge1Sub = about?.badge1Sub || "Only 100% Pure Desi Ghee & Mustard Oil";
  const badge2Title = about?.badge2Title || "NO MAIDA";
  const badge2Sub = about?.badge2Sub || "Whole Grains & Hand-Ground Whole Spices";
  const badge3Title = about?.badge3Title || "NO PRESERVATIVES";
  const badge3Sub = about?.badge3Sub || "Zero Chemicals • Prepared Fresh Daily";
  const captionText =
    about?.captionText ||
    "At Flavours of Magadh, we believe delicacies & meals should taste just like that—comforting, familiar, and how maa used to serve them.";

  const bannerTitle = about?.bannerTitle || "Clay Pot Dum Cooking – to go back in time";
  const bannerImage =
    about?.bannerImage && about.bannerImage.trim() !== ""
      ? about.bannerImage
      : "/images/heritage_handi_banner.svg";
  const bannerSubTitle = about?.bannerSubTitle || "Sealed with Wheat Dough & Slow Woodfire";
  const bannerNarrative =
    about?.bannerNarrative ||
    "We grew up with clay pots & earthenware handis that became a part of our daily ritual: either our grandmother's secret spice box, stationery sets, or traditional tandoor feasts. Our attempt is to help you experience that feeling again.";

  const whyWeDoThisTitle = about?.whyWeDoThisTitle || "Why We Do This";
  const whyWeDoThisContent =
    about?.whyWeDoThisContent ||
    "Because we've been there... standing in front of restaurant counters, reading ingredient labels, wondering if someone could just give us our favorite authentic regional recipes prepared with pure, unadulterated ingredients.";

  const mission = about?.mission || {
    title: "Our Sacred Mission",
    description:
      "To preserve the ancient culinary traditions of Magadh, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion.",
  };
  const vision = about?.vision || {
    title: "Royal Vision",
    description:
      "Becoming the global standard for authentic Indian gastronomy, where heritage isn't just remembered, but tasted in its most refined, contemporary form.",
  };
  const founder = about?.founder || {
    name: "Maharaj Kumar",
    role: "Founder & Master Patron",
    quote:
      "Food is not just sustenance; it is a sacred offering, a bridge between authentic heritage and family warmth.",
    bio: "A culinary historian and visionary dedicated to bringing the authentic flavours of royal tandoors and clay handis to the modern world.",
  };
  const cta = about?.cta || {
    title: "Experience Royal Flavours Today",
    subtitle: "Order authentic clay handi feasts direct to your door.",
    buttonText: "Explore Menu",
    buttonLink: "/menu",
  };

  return (
    <div className="bg-royal-purple min-h-screen text-white font-sans overflow-hidden selection:bg-gold-primary selection:text-royal-purple">
      {/* SECTION 1: DELICACIES JUST LIKE HOME */}
      <section className="relative py-20 md:py-28 px-6 text-center bg-gradient-to-b from-[#120624] via-royal-purple to-[#1A0933] border-b border-gold-accent/10">
        {/* Glow accents */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-gold-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-primary/10 border border-gold-accent/30 text-gold-accent text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5 text-gold-accent" /> Pure Indian Heritage
          </div>

          <h1 className="title-serif text-3xl sm:text-5xl md:text-6xl text-gold-accent font-bold leading-tight drop-shadow-md">
            {heading}
          </h1>

          <p className="text-cream-bg/80 text-sm sm:text-base md:text-lg font-light leading-relaxed max-w-2xl mx-auto italic font-serif">
            "{subHeading}"
          </p>

          {/* Center Illustration & Quality Badges Showcase */}
          <div className="pt-8 pb-4 max-w-3xl mx-auto flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            {/* Artwork Card */}
            <div className="relative group shrink-0">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-gold-primary/40 via-gold-accent/60 to-gold-primary/40 blur-md opacity-75 group-hover:opacity-100 transition duration-500" />
              <div className="relative w-72 sm:w-80 h-72 sm:h-80 rounded-2xl overflow-hidden border-2 border-gold-accent/40 bg-royal-purple-light shadow-2xl">
                <Image
                  src={cookingIllustration}
                  alt="Traditional Home Style Cooking Artwork"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  priority
                />
              </div>
            </div>

            {/* Badges Column */}
            <div className="flex flex-col items-start gap-5 text-left bg-royal-purple-light/40 p-6 rounded-2xl border border-gold-accent/20 backdrop-blur-md shadow-xl w-full md:w-auto">
              <h4 className="text-xs font-bold text-gold-accent uppercase tracking-widest border-b border-gold-accent/20 pb-2 w-full flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-primary" /> Our Kitchen Promise
              </h4>

              {/* Badge 1 */}
              <div className="flex items-center gap-3.5 group">
                <div className="w-11 h-11 rounded-full bg-gold-primary/10 border-2 border-gold-accent/60 flex items-center justify-center text-gold-accent group-hover:scale-110 transition-transform">
                  <Droplets className="h-5 w-5 text-gold-accent" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">{badge1Title}</p>
                  <p className="text-[11px] text-cream-bg/70">{badge1Sub}</p>
                </div>
              </div>

              {/* Badge 2 */}
              <div className="flex items-center gap-3.5 group">
                <div className="w-11 h-11 rounded-full bg-gold-primary/10 border-2 border-gold-accent/60 flex items-center justify-center text-gold-accent group-hover:scale-110 transition-transform">
                  <Ban className="h-5 w-5 text-gold-accent" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">{badge2Title}</p>
                  <p className="text-[11px] text-cream-bg/70">{badge2Sub}</p>
                </div>
              </div>

              {/* Badge 3 */}
              <div className="flex items-center gap-3.5 group">
                <div className="w-11 h-11 rounded-full bg-gold-primary/10 border-2 border-gold-accent/60 flex items-center justify-center text-gold-accent group-hover:scale-110 transition-transform">
                  <FlaskConical className="h-5 w-5 text-gold-accent" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">{badge3Title}</p>
                  <p className="text-[11px] text-cream-bg/70">{badge3Sub}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Paragraph Caption */}
          <p className="text-cream-bg/75 text-xs sm:text-sm font-light max-w-xl mx-auto leading-relaxed pt-2">
            {captionText}
          </p>
        </div>
      </section>

      {/* SECTION 2: CLAY POT DUM COOKING - TO GO BACK IN TIME */}
      <section className="relative py-20 px-6 bg-[#16082B] border-b border-gold-accent/10">
        <div className="max-w-5xl mx-auto space-y-8 text-center">
          <div className="space-y-3">
            <span className="text-gold-primary text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
              <Flame className="h-4 w-4 text-gold-accent animate-pulse" /> Slow Cooked Heritage
            </span>
            <h2 className="title-serif text-2xl sm:text-4xl font-bold text-gold-accent">
              {bannerTitle}
            </h2>
          </div>

          {/* Full Width Heritage Banner Image */}
          <div className="relative w-full h-80 sm:h-96 md:h-[420px] rounded-3xl overflow-hidden border-2 border-gold-accent/30 shadow-2xl">
            <Image
              src={bannerImage}
              alt="Clay Pot Dum Cooking Banner Showcase"
              fill
              className="object-cover hover:scale-105 transition-transform duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-royal-purple via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-6 left-6 right-6 text-center sm:text-left sm:left-10 sm:bottom-10 max-w-lg">
              <p className="text-gold-accent text-xs font-semibold uppercase tracking-widest">Handi Speciality</p>
              <h3 className="title-serif text-xl sm:text-2xl font-bold text-white mt-1">
                {bannerSubTitle}
              </h3>
            </div>
          </div>

          {/* Narrative below banner */}
          <p className="text-cream-bg/85 text-xs sm:text-sm md:text-base font-light leading-relaxed max-w-3xl mx-auto font-serif italic">
            {bannerNarrative}
          </p>
        </div>
      </section>

      {/* SECTION 3: WHY WE DO THIS */}
      <section className="py-20 px-6 bg-gradient-to-b from-[#1A0933] to-[#120624] text-center border-b border-gold-accent/10">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="w-12 h-12 rounded-full bg-gold-primary/10 border border-gold-accent/40 flex items-center justify-center text-gold-accent mx-auto">
            <Heart className="h-6 w-6 text-gold-accent" />
          </div>

          <h2 className="title-serif text-3xl sm:text-4xl font-bold text-gold-accent">
            {whyWeDoThisTitle}
          </h2>

          <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-gold-accent to-transparent mx-auto" />

          <p className="text-cream-bg/85 text-sm sm:text-base font-light leading-relaxed font-serif italic px-4">
            {whyWeDoThisContent}
          </p>

          {/* Centered Social Icons Bar */}
          <div className="pt-6 flex items-center justify-center gap-6">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-royal-purple-light border border-gold-accent/30 flex items-center justify-center text-gold-accent hover:bg-gold-primary hover:text-royal-purple transition-all shadow-md"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-royal-purple-light border border-gold-accent/30 flex items-center justify-center text-gold-accent hover:bg-gold-primary hover:text-royal-purple transition-all shadow-md"
              aria-label="Facebook"
            >
              <Facebook className="h-5 w-5" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-royal-purple-light border border-gold-accent/30 flex items-center justify-center text-gold-accent hover:bg-gold-primary hover:text-royal-purple transition-all shadow-md"
              aria-label="YouTube"
            >
              <Youtube className="h-5 w-5" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 4: MISSION & VISION */}
      <section className="py-20 px-6 bg-royal-purple border-b border-gold-accent/10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { ...mission, icon: UtensilsCrossed, badge: "Our Sacred Mission" },
            { ...vision, icon: Flame, badge: "Royal Vision" },
          ].map((item, i) => {
            const IconComponent = item.icon;
            return (
              <div
                key={i}
                className="p-8 rounded-3xl bg-royal-purple-light/50 border border-gold-accent/20 shadow-xl hover:border-gold-accent/40 transition-all backdrop-blur-sm"
              >
                <div className="w-12 h-12 rounded-2xl bg-gold-primary/10 border border-gold-accent/30 flex items-center justify-center text-gold-accent mb-6">
                  <IconComponent className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold text-gold-primary uppercase tracking-widest block mb-1">
                  {item.badge}
                </span>
                <h3 className="title-serif text-2xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-cream-bg/75 text-sm font-light leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: FOUNDER SPOTLIGHT */}
      <section className="py-20 px-6 bg-royal-purple border-b border-gold-accent/10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Founder Photo */}
          <div className="flex justify-center">
            <div className="relative w-72 h-80 rounded-3xl overflow-hidden border-2 border-gold-accent/30 shadow-2xl bg-royal-purple-light">
              {founder.photo ? (
                <Image src={founder.photo} alt={founder.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gold-primary/50 p-6 text-center">
                  <UtensilsCrossed className="h-16 w-16 mb-4 text-gold-accent/60" />
                  <p className="title-serif font-bold text-white text-lg">{founder.name}</p>
                  <p className="text-xs text-gold-primary uppercase tracking-widest mt-1">{founder.role}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quote & Bio */}
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-accent/30 text-gold-accent text-xs font-semibold uppercase tracking-widest">
              The Visionary
            </div>
            <Quote className="h-10 w-10 text-gold-accent/40" />
            <blockquote className="title-serif text-xl sm:text-2xl font-bold text-white italic leading-relaxed">
              "{founder.quote}"
            </blockquote>
            <p className="text-cream-bg/75 text-sm font-light leading-relaxed">{founder.bio}</p>
            <div className="pt-4 border-t border-gold-accent/20">
              <p className="title-serif text-lg font-bold text-gold-accent">{founder.name}</p>
              <p className="text-xs text-gold-primary uppercase tracking-widest font-semibold">{founder.role}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: MASTER CHEFS */}
      {chefs.length > 0 && (
        <section className="py-20 px-6 bg-[#16082B] border-b border-gold-accent/10">
          <div className="max-w-5xl mx-auto text-center space-y-12">
            <div>
              <span className="text-gold-primary text-xs font-bold uppercase tracking-widest block mb-1">
                The Culinary Artisans
              </span>
              <h2 className="title-serif text-3xl sm:text-4xl font-bold text-gold-accent">
                Our Master Chefs
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {chefs.map((chef: any) => (
                <div
                  key={chef._id}
                  className="bg-royal-purple rounded-3xl overflow-hidden border border-gold-accent/20 shadow-xl group hover:border-gold-accent/50 transition-all"
                >
                  <div className="relative h-60 bg-royal-purple-light">
                    {chef.photo ? (
                      <Image
                        src={chef.photo}
                        alt={chef.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gold-accent text-5xl">
                        👨‍🍳
                      </div>
                    )}
                  </div>
                  <div className="p-6 text-center space-y-2">
                    <h3 className="title-serif font-bold text-white text-lg">{chef.name}</h3>
                    <p className="text-gold-accent text-xs font-bold uppercase tracking-widest">
                      {chef.title || chef.specialty}
                    </p>
                    {chef.yearsOfExperience && (
                      <p className="text-[11px] text-cream-bg/60 flex items-center justify-center gap-1 pt-1">
                        <Star className="h-3.5 w-3.5 fill-gold-primary text-gold-primary" />
                        {chef.yearsOfExperience}+ Years Culinary Heritage
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 7: CTA BANNER */}
      <section className="py-16 px-6 bg-gradient-to-r from-royal-purple via-royal-purple-light to-royal-purple text-center border-t border-gold-accent/20">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="title-serif text-3xl font-bold text-gold-accent">{cta.title}</h2>
          <p className="text-cream-bg/80 text-sm font-light">{cta.subtitle}</p>
          <Link
            href={cta.buttonLink || "/menu"}
            className="inline-flex items-center gap-2 bg-gold-primary hover:bg-gold-accent text-royal-purple font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-full transition-all shadow-xl hover:shadow-gold-primary/20 cursor-pointer"
          >
            {cta.buttonText} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
