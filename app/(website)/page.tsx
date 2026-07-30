import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import HomepageModel from "@/models/Homepage";
import { MenuCategoryModel } from "@/models/MenuCategory";
import MenuItem from "@/models/MenuItem";
import Testimonial from "@/models/Testimonial";
import SettingsModel from "@/models/Settings";
import DishCard from "@/components/DishCard";
import { ArrowRight, Flame, Star, Sparkles, MessageCircle, ChevronLeft, ChevronRight, Share2, Compass } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  displayImage: string;
}

interface SpecialItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image?: string;
  bestSeller?: boolean;
  vegNonVeg: "veg" | "non-veg";
}

async function getHomepageData() {
  try {
    await connectToDatabase();
    const homepage = await HomepageModel.findOne({}).lean();
    const rawCategories = await MenuCategoryModel.find({ isEnabled: true }).sort({ order: 1 }).limit(5).lean();
    const chefSpecials = await MenuItem.find({ chefRecommendation: true, available: true }).limit(3).lean();
    const testimonials = await Testimonial.find({ verified: true }).limit(1).lean();
    const siteSettings = await SettingsModel.findOne({}).lean();

    // For each category, attach its custom image OR fall back to the first available menu item image in that category
    const categories = await Promise.all(
      (rawCategories || []).map(async (cat: any) => {
        try {
          if (cat.image) {
            return { ...cat, displayImage: cat.image };
          }
          // Find first available item in this category that has an image
          const firstItem = await MenuItem.findOne(
            { category: cat._id, available: true, images: { $exists: true, $not: { $size: 0 } } },
            { images: 1 }
          ).lean() as any;
          const fallbackImage = firstItem?.images?.[0] || "/images/default-dish.png";
          return { ...cat, displayImage: fallbackImage };
        } catch (e) {
          return { ...cat, displayImage: "/images/default-dish.png" };
        }
      })
    );

    return {
      homepage: homepage ? JSON.parse(JSON.stringify(homepage)) : null,
      categories: JSON.parse(JSON.stringify(categories || [])),
      chefSpecials: JSON.parse(JSON.stringify(chefSpecials || [])),
      testimonials: JSON.parse(JSON.stringify(testimonials || [])),
      whatsAppNumber: siteSettings?.whatsAppNumber || null,
    };
  } catch (error) {
    console.error("Error fetching homepage data:", error);
    return {
      homepage: null,
      categories: [],
      chefSpecials: [],
      testimonials: [],
      whatsAppNumber: null,
    };
  }
}

export default async function HomePage() {
  const { homepage, categories, chefSpecials, testimonials, whatsAppNumber } = await getHomepageData();
  const socialGalleryImages: string[] = homepage?.socialGallery?.images?.filter(Boolean) || [];
  const socialGalleryTitle = homepage?.socialGallery?.title || "#FlavoursOfMagadh";
  const socialGalleryFollowLabel = homepage?.socialGallery?.followLabel || "Follow us on Instagram";
  const socialGalleryFollowLink = homepage?.socialGallery?.followLink || "#";
  const story = homepage?.storySection || {
    badge: "Our Roots",
    mainTitle: "Flavours of Magadh",
    subtitle: "A Taste of Home, A Story of the Heart",
    block1: {
      title: "A Longing for the Authentic",
      paragraphs: [
        "Bustling heart of Pune, a corner of Bihar was quietly being missed. For our family, who had moved from the historic lands of Magadh, Pune was our new home, a city we had embraced for our work. Yet, a certain nostalgia lingered—a longing for the authentic, soul-stirring flavours we had grown up with.",
        "This longing was sharpest when we craved a dish like Mutton Champaran. We searched, we ordered, we tasted, but what we found were mere echoes of the real thing. The commercial kitchens, in their rush, had lost the patience, the tradition, and the most crucial ingredient of all: emotion. The food was just food; the soul was missing.",
        "So, we did what any family would do. We turned our own kitchen into a sanctuary. We brought out our family recipes, ground our own masalas, and let the slow, fragrant aroma of simmering mutton fill our home. We cooked not just to eat, but to remember. We cooked for ourselves the Magadh we missed.",
        "One fine day, guided by an impulse of generosity—a custom as old as our villages back home—we shared some of our homemade mutton with our neighbours. We expected nothing, but the next day, the appreciation we received was overwhelming. It wasn't just praise for a good meal; it was a heartfelt connection, a shared joy. In that moment of bonding, we found our very first customer, who trusted us to cook for their own special guests."
      ],
      image: "/images/mutton-champaran.png"
    },
    block2: {
      quote: "Achha khana pehchanna bhi ek kala hai",
      quoteAuthor: "Mr. Deepak Gupta",
      paragraphs: [
        "The soul of this kitchen is my father, Mr. Deepak Gupta. He is the guardian of our family's culinary flame. For him, every dish is a personal offering. He cooks for your family exactly as he cooks for ours—with patience, with care, and with an unspoken measure of love that you can taste in every bite. This is where the lingering flavour comes from, the one that stays with you long after the meal is over.",
        "And so, from a simple act of neighbourly love, Flavours of Magadh was born. It wasn't launched; it simply began to flow, its story travelling from one home to another, much like the warm, inviting aroma of the fresh spices that form its heart.",
        "Flavours of Magadh is more than a business. It is our way of sharing the affection we receive, of building community through food. It’s an invitation to the shoukeens—the true connoisseurs—of Pune to experience a piece of our heritage.",
        "We hope our small venture brings you not just a meal, but a memory. A taste of authentic Bihar, crafted with passion, and served with the love of a family."
      ],
      image: "/images/chef-deepak-gupta.png"
    }
  };

  const hero = homepage?.hero || {
    title: "",
    subtitle: "",
    buttonText: "View Menu",
    buttonLink: "/menu",
  };

  return (
    <div className="relative w-full bg-cream-bg">
      {/* 1. Hero Section (Left-Aligned Layout) */}
      <section className="relative flex min-h-[80vh] items-center justify-start bg-royal-purple text-white overflow-hidden py-24 px-6 md:px-12 lg:px-24">
        {/* Background Image with Dark Vignette Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero-bg.png"
            alt="Royal Dining Table Setup"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-60 scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-royal-purple via-royal-purple/90 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-royal-purple/40 via-transparent to-transparent"></div>
        </div>

        <div className="container-custom relative z-10 max-w-2xl text-left flex flex-col items-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/35 text-gold-accent text-[10px] font-bold uppercase tracking-widest mb-6">
            <Sparkles className="h-3 w-3" /> The Royal Legacy
          </div>
          
          {hero.title && (
            <h1 className="title-serif text-4xl sm:text-5xl md:text-6xl text-white tracking-wide leading-tight mb-6 font-bold whitespace-pre-line">
              {hero.title}
            </h1>
          )}
          
          {hero.subtitle && (
            <p className="text-sm sm:text-base text-cream-bg/85 font-light leading-relaxed mb-8 max-w-xl">
              {hero.subtitle}
            </p>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto">
            <Link href={hero.buttonLink || "/menu"} className="btn-gold px-8 py-3.5 text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 w-full sm:w-auto shadow-lg hover:shadow-gold-primary/25">
              <span>{hero.buttonText || "View Menu"}</span>
              <Compass className="h-4 w-4" />
            </Link>
            {whatsAppNumber && (
              <a
                href={`https://wa.me/${whatsAppNumber.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-veg-green text-white hover:bg-veg-green/90 px-8 py-3.5 text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-md shadow-md transition-all duration-300"
              >
                <MessageCircle className="h-4 w-4 fill-current" /> Order on WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* 3. Our Story Section */}
      <section className="py-24 bg-white border-b border-gold-primary/10">
        <div className="container-custom max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/35 text-gold-accent text-[10px] font-bold uppercase tracking-widest mb-4">
              <Sparkles className="h-3 w-3" /> {story.badge || "Our Roots"}
            </div>
            <h2 className="title-serif text-3xl md:text-5xl font-bold text-royal-purple mb-3">
              {story.mainTitle || "Flavours of Magadh"}
            </h2>
            <p className="text-sm md:text-base font-serif italic text-gold-primary font-medium tracking-wide">
              {story.subtitle || "A Taste of Home, A Story of the Heart"}
            </p>
          </div>

          <div className="space-y-24">
            {/* Block 1: Longing & Sanctuary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-left order-2 lg:order-1">
                {story.block1?.title && (
                  <h3 className="title-serif text-2xl md:text-3xl font-semibold text-royal-purple">
                    {story.block1.title}
                  </h3>
                )}
                {(story.block1?.paragraphs || []).map((para: string, idx: number) => (
                  <p key={idx} className="text-sm md:text-base text-text-dark/95 leading-relaxed font-light">
                    {para}
                  </p>
                ))}
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2">
                <div className="relative group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-gold-primary to-royal-purple rounded-3xl blur opacity-25 group-hover:opacity-45 transition duration-500"></div>
                  <div className="relative h-[350px] md:h-[450px] w-full rounded-3xl overflow-hidden border border-gold-primary/20 bg-white">
                    <Image
                      src={story.block1?.image || "/images/mutton-champaran.png"}
                      alt={story.block1?.title || "Authentic Mutton Champaran in a traditional clay pot"}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Block 2: Father / Deepak Gupta & Community */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="relative group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-royal-purple to-gold-primary rounded-3xl blur opacity-25 group-hover:opacity-45 transition duration-500"></div>
                  <div className="relative h-[350px] md:h-[450px] w-full rounded-3xl overflow-hidden border border-gold-primary/20 bg-white">
                    <Image
                      src={story.block2?.image || "/images/chef-deepak-gupta.png"}
                      alt={story.block2?.quoteAuthor || "Mr. Deepak Gupta, the culinary soul of Flavours of Magadh"}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6 text-left">
                {story.block2?.quote && (
                  <div className="border-l-4 border-gold-primary pl-4 md:pl-6 my-4">
                    <p className="font-serif italic text-lg md:text-xl text-royal-purple leading-relaxed">
                      &ldquo;{story.block2.quote}&rdquo;
                    </p>
                    {story.block2?.quoteAuthor && (
                      <p className="text-xs text-gold-primary font-bold uppercase tracking-wider mt-1">
                        — {story.block2.quoteAuthor}
                      </p>
                    )}
                  </div>
                )}
                {(story.block2?.paragraphs || []).map((para: string, idx: number) => (
                  <p key={idx} className="text-sm md:text-base text-text-dark/95 leading-relaxed font-light">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Popular Categories (mockup layout with circles) */}
      <section className="py-20 bg-cream-bg">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div className="text-left">
              <h2 className="title-serif text-3xl font-bold text-royal-purple mb-1">Popular Categories</h2>
              <p className="text-xs text-text-muted font-light tracking-wide">Handcrafted delights from our royal archives</p>
            </div>
            {/* Slider arrows */}
            <div className="flex gap-2">
              <button className="h-9 w-9 rounded-full bg-white hover:bg-royal-purple hover:text-gold-accent flex items-center justify-center border border-royal-purple/5 shadow-sm transition-colors text-text-dark">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="h-9 w-9 rounded-full bg-white hover:bg-royal-purple hover:text-gold-accent flex items-center justify-center border border-royal-purple/5 shadow-sm transition-colors text-text-dark">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 mt-10">
            {categories.map((cat: CategoryItem) => (
              <Link
                key={cat._id}
                href={`/menu?category=${cat.slug}`}
                className="group flex flex-col items-center"
              >
                {/* Double Border Circular Image */}
                <div className="relative h-32 w-32 rounded-full p-1 border border-gold-primary/30 hover:border-gold-primary transition-all duration-300">
                  <div className="h-full w-full rounded-full p-[2px] bg-white">
                    <div className="relative h-full w-full rounded-full overflow-hidden">
                      <Image
                        src={cat.displayImage || cat.image || "/images/default-dish.png"}
                        alt={cat.name}
                        fill
                        sizes="120px"
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>
                <span className="font-serif text-base font-semibold text-text-dark mt-4 group-hover:text-gold-primary transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. The Chef's Special Gallery */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center section-header mb-14">
            <h2 className="title-serif text-3xl md:text-4xl font-bold text-royal-purple mb-2">The Chef&apos;s Special Gallery</h2>
            <p className="text-xs text-text-muted max-w-xl mx-auto font-light leading-relaxed">
              Selected masterpieces from our royal menu, prepared using heritage techniques and secret spice blends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {chefSpecials.map((dish: SpecialItem) => (
              <DishCard key={dish._id} dish={dish} />
            ))}
          </div>
        </div>
      </section>


      {/* 5. What Our Patrons Say (Testimonials) – only show when data exists */}
      {testimonials.length > 0 && (
        <section className="relative bg-royal-purple text-white py-20 px-6 overflow-hidden">
          {/* Background decorative vector */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-radial from-gold-primary/5 to-transparent blur-3xl pointer-events-none"></div>

          <div className="container-custom max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left info */}
            <div className="flex flex-col items-start text-left">
              <h2 className="title-serif text-3xl sm:text-4xl text-white font-bold mb-4">
                What Our Patrons Say
              </h2>
              <p className="text-sm text-cream-bg/75 leading-relaxed font-light mb-8 max-w-md">
                The true measure of our craft lies in the smiles of those we serve. Read about the culinary journeys of our discerning guests.
              </p>
              <div className="flex flex-col items-start gap-1">
                <div className="flex gap-1 text-gold-accent">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold-accent" />
                  ))}
                </div>
                <span className="text-xs text-cream-bg/85 font-medium mt-1">4.9/5 Average Rating</span>
              </div>
            </div>

            {/* Right Quote Card */}
            <div className="bg-royal-purple-light/40 border border-gold-primary/20 rounded-3xl p-8 md:p-10 relative backdrop-blur-md">
              <span className="absolute top-6 left-6 text-gold-accent opacity-25 text-8xl font-serif leading-none select-none">“</span>
              
              <p className="text-base sm:text-lg text-cream-bg/90 italic font-light leading-relaxed mb-8 relative z-10 pl-4 mt-4">
                {testimonials[0]?.review || testimonials[0]?.comment || ""}
              </p>
              
              <div className="flex items-center gap-4 border-t border-gold-primary/10 pt-6">
                <div className="h-10 w-10 rounded-full bg-gold-primary/15 border border-gold-primary/35 flex items-center justify-center font-serif font-bold text-gold-accent">
                  {(testimonials[0]?.customerName || testimonials[0]?.name || "Valued Guest").substring(0, 2).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="font-serif text-sm font-bold text-gold-accent">
                    {testimonials[0]?.customerName || testimonials[0]?.name || "Valued Guest"}
                  </p>
                  <p className="text-[10px] text-cream-bg/50 uppercase tracking-wider font-light mt-0.5">
                    {testimonials[0]?.title || "Valued Guest"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Instagram Feed Section – only show when images are configured */}
      {socialGalleryImages.length >= 3 && (
        <section className="py-20 bg-cream-bg">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-10">
              <h2 className="title-serif text-2xl font-bold text-royal-purple">{socialGalleryTitle}</h2>
              {socialGalleryFollowLink !== "#" && (
                <a
                  href={socialGalleryFollowLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-gold-primary hover:text-royal-purple inline-flex items-center gap-1.5 transition-colors"
                >
                  {socialGalleryFollowLabel} <Share2 className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Grid collage layout of images */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1: Stack of 2 */}
              <div className="flex flex-col gap-6">
                {socialGalleryImages[0] && (
                  <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm group">
                    <Image src={socialGalleryImages[0]} alt="Gallery image 1" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><Star className="h-6 w-6 fill-white" /></div>
                  </div>
                )}
                {socialGalleryImages[1] && (
                  <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm group">
                    <Image src={socialGalleryImages[1]} alt="Gallery image 2" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><Star className="h-6 w-6 fill-white" /></div>
                  </div>
                )}
              </div>

              {/* Column 2: 1 Tall central image */}
              {socialGalleryImages[2] && (
                <div className="relative h-[504px] md:h-auto rounded-3xl overflow-hidden shadow-sm group">
                  <Image src={socialGalleryImages[2]} alt="Gallery image 3" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><Star className="h-6 w-6 fill-white" /></div>
                </div>
              )}

              {/* Column 3: Stack of 2 */}
              <div className="flex flex-col gap-6">
                {socialGalleryImages[3] && (
                  <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm group">
                    <Image src={socialGalleryImages[3]} alt="Gallery image 4" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><Star className="h-6 w-6 fill-white" /></div>
                  </div>
                )}
                {socialGalleryImages[4] && (
                  <div className="relative h-60 rounded-3xl overflow-hidden shadow-sm group">
                    <Image src={socialGalleryImages[4]} alt="Gallery image 5" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white"><Star className="h-6 w-6 fill-white" /></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
