import { connectToDatabase } from "@/lib/mongodb";
import AboutPageModel from "@/models/AboutPage";
import ChefModel from "@/models/Chef";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Star, ArrowRight, Quote } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story | Flavours of Mahadev",
  description:
    "Discover the heritage behind Flavours of Mahadev — born from the sacred kitchens of Kashi, rooted in royal Indian culinary tradition.",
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

  const heading = about?.heading || "Heritage of Taste";
  const subHeading =
    about?.subHeading ||
    "Born from the sacred kitchens of Kashi and nurtured by generations of royal culinary masters, we bring you an experience that transcends dining.";
  const mission = about?.mission || {
    title: "Our Sacred Mission",
    description:
      "To preserve the ancient culinary traditions of the Mahadev's land, ensuring every bite evokes the purity and grandeur of a royal feast prepared with spiritual devotion.",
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
      "Food is not just sustenance; it is a sacred offering, a bridge between the physical and the divine.",
    bio: "A culinary historian and visionary dedicated to bringing the authentic flavours of royal tandoors and clay ovens to the modern world.",
  };
  const timeline = about?.timeline || [
    { year: "1954", title: "The Royal Kitchen Setup", description: "Established as a catering kitchen for local noble gatherings." },
    { year: "1988", title: "Preserving Lost Recipes", description: "Began compiling the 'Mahadev Granth' of spices and secret blends." },
    { year: "2024", title: "Digital Rebirth", description: "Transformed into a modern cloud kitchen with direct delivery." },
  ];
  const cta = about?.cta || { title: "Join the Royal Table", subtitle: "Book a royal feast or order direct to your door.", buttonText: "Order Now", buttonLink: "/menu" };

  return (
    <div className="bg-cream-bg min-h-screen">
      {/* HERO */}
      <section className="relative bg-royal-purple py-28 px-6 overflow-hidden text-center">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-gold-primary blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-gold-accent blur-3xl" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/30 text-gold-accent text-[10px] font-bold uppercase tracking-widest mb-6">
            <Sparkles className="h-3 w-3" /> Our Legacy
          </div>
          <h1 className="title-serif text-4xl sm:text-5xl md:text-6xl text-white font-bold leading-tight mb-6">
            {heading}
          </h1>
          <p className="text-cream-bg/75 text-base sm:text-lg font-light leading-relaxed max-w-2xl mx-auto">
            {subHeading}
          </p>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="py-20 bg-white">
        <div className="container-custom grid grid-cols-1 md:grid-cols-2 gap-10">
          {[
            { ...mission, icon: "🕉️", accent: "from-royal-purple/5 to-gold-primary/5" },
            { ...vision, icon: "👑", accent: "from-gold-primary/5 to-royal-purple/5" },
          ].map((item, i) => (
            <div
              key={i}
              className={`relative p-8 rounded-3xl bg-gradient-to-br ${item.accent} border border-royal-purple/8 shadow-sm hover:shadow-md transition-shadow`}
            >
              <span className="text-4xl mb-4 block">{item.icon}</span>
              <h2 className="title-serif text-2xl font-bold text-royal-purple mb-3">{item.title}</h2>
              <p className="text-text-muted text-sm leading-relaxed font-light">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TIMELINE / HERITAGE */}
      <section className="py-20 bg-cream-bg">
        <div className="container-custom">
          <div className="text-center mb-14">
            <span className="section-subtitle">Our Journey</span>
            <h2 className="title-serif text-3xl md:text-4xl font-bold text-royal-purple">
              Chronicles of Heritage
            </h2>
          </div>
          <div className="relative max-w-3xl mx-auto">
            {/* Center line */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-gold-primary/20 hidden md:block" />
            <div className="flex flex-col gap-12">
              {timeline.map((item: { year: string; title: string; description: string }, i: number) => (
                <div
                  key={i}
                  className={`flex flex-col md:flex-row items-center gap-6 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  <div className={`flex-1 ${i % 2 === 0 ? "md:text-right" : "md:text-left"}`}>
                    <div className="bg-white rounded-2xl border border-royal-purple/8 p-6 shadow-sm hover:shadow-md transition-shadow">
                      <span className="text-xs font-bold text-gold-primary uppercase tracking-widest">{item.year}</span>
                      <h3 className="font-serif text-lg font-bold text-royal-purple mt-1 mb-2">{item.title}</h3>
                      <p className="text-text-muted text-sm font-light leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                  {/* Dot */}
                  <div className="relative z-10 h-5 w-5 rounded-full bg-royal-purple border-4 border-gold-primary shadow-sm shrink-0" />
                  <div className="flex-1 hidden md:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOUNDER SPOTLIGHT */}
      <section className="py-20 bg-royal-purple text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-gold-primary/5 blur-3xl pointer-events-none" />
        <div className="container-custom max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-10">
          {/* Founder Photo Placeholder */}
          <div className="flex justify-center md:justify-start">
            <div className="relative h-72 w-72 rounded-3xl border-2 border-gold-primary/30 overflow-hidden bg-royal-purple-light shadow-xl">
              {founder.photo ? (
                <Image src={founder.photo} alt={founder.name} fill className="object-cover" sizes="288px" />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-gold-primary/40">
                  <span className="text-7xl">👨‍🍳</span>
                  <span className="text-xs font-semibold mt-3 tracking-widest uppercase">The Founder</span>
                </div>
              )}
            </div>
          </div>
          {/* Quote & Bio */}
          <div className="text-left space-y-5">
            <span className="section-subtitle text-gold-accent">The Visionary</span>
            <Quote className="h-10 w-10 text-gold-primary/30" />
            <blockquote className="text-xl sm:text-2xl font-serif italic text-cream-bg/90 leading-relaxed">
              "{founder.quote}"
            </blockquote>
            <p className="text-cream-bg/70 text-sm font-light leading-relaxed">{founder.bio}</p>
            <div className="pt-2 border-t border-gold-primary/15">
              <p className="font-serif font-bold text-gold-accent text-lg">{founder.name}</p>
              <p className="text-cream-bg/50 text-xs uppercase tracking-widest font-semibold">{founder.role}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CHEF TEAM */}
      {chefs.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container-custom">
            <div className="text-center section-header mb-14">
              <span className="section-subtitle">The Artisans</span>
              <h2 className="title-serif text-3xl md:text-4xl font-bold text-royal-purple">Our Master Chefs</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {chefs.map((chef: any) => (
                <div key={chef._id} className="bg-cream-bg rounded-3xl overflow-hidden border border-royal-purple/8 shadow-sm hover:shadow-md transition-all group">
                  <div className="relative h-56 bg-royal-purple/5">
                    {chef.photo ? (
                      <Image src={chef.photo} alt={chef.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="h-full flex items-center justify-center text-6xl">👨‍🍳</div>
                    )}
                  </div>
                  <div className="p-5 text-center">
                    <h3 className="font-serif font-bold text-royal-purple text-lg">{chef.name}</h3>
                    <p className="text-gold-primary text-xs font-bold uppercase tracking-wider mt-1">{chef.title || chef.specialty}</p>
                    {chef.yearsOfExperience && (
                      <div className="inline-flex items-center gap-1 mt-2 text-[10px] text-text-muted font-semibold">
                        <Star className="h-3 w-3 fill-gold-primary text-gold-primary" />
                        {chef.yearsOfExperience}+ Years Experience
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA BANNER */}
      <section className="py-16 bg-gradient-to-r from-royal-purple to-royal-purple-light text-white text-center px-6">
        <div className="max-w-xl mx-auto space-y-4">
          <h2 className="title-serif text-3xl font-bold text-gold-accent">{cta.title}</h2>
          <p className="text-cream-bg/75 text-sm font-light">{cta.subtitle}</p>
          <Link
            href={cta.buttonLink || "/menu"}
            className="inline-flex items-center gap-2 bg-gold-primary text-royal-purple hover:bg-gold-accent font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-full transition-all shadow-md hover:shadow-lg mt-2"
          >
            {cta.buttonText} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
