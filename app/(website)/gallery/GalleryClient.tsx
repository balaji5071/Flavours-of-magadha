"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  Utensils,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  X,
  Film,
  Camera,
  Layers,
  ArrowRight,
} from "lucide-react";

export interface GalleryMediaItem {
  _id: string;
  title: string;
  type: "video" | "image";
  url: string;
  thumbnail?: string;
  category: "reels" | "dishes" | "kitchen" | "ambiance";
  description?: string;
  dishSlug?: string;
  dishName?: string;
}

const DEFAULT_GALLERY_ITEMS: GalleryMediaItem[] = [
  {
    _id: "reel-1",
    title: "Sizzling Royal Handi Biryani dum release",
    type: "video",
    url: "https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-dish-in-a-restaurant-kitchen-41484-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop",
    category: "reels",
    description: "Watch our master chefs release the earthen seal on traditional Magadha Handi Biryani.",
    dishSlug: "handi-biryani",
    dishName: "Royal Handi Biryani",
  },
  {
    _id: "reel-2",
    title: "Fresh Tandoori Roti on clay hearth",
    type: "video",
    url: "https://assets.mixkit.co/videos/preview/mixkit-putting-bread-dough-into-a-hot-oven-43282-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?q=80&w=800&auto=format&fit=crop",
    category: "reels",
    description: "Hand-stretched butter garlic naan baked in 400°C clay tandoor.",
    dishSlug: "butter-naan",
    dishName: "Garlic Butter Naan",
  },
  {
    _id: "reel-3",
    title: "Pouring Rich Shahi Gravy with aromatic spices",
    type: "video",
    url: "https://assets.mixkit.co/videos/preview/mixkit-cooking-a-delicious-sauce-in-a-pan-43093-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=800&auto=format&fit=crop",
    category: "reels",
    description: "Slow-cooked saffron cashew gravy prepared daily with organic spices.",
    dishSlug: "paneer-butter-masala",
    dishName: "Shahi Paneer Gulab",
  },
  {
    _id: "photo-1",
    title: "Royal Litti Chokha Feast",
    type: "image",
    url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=1000&auto=format&fit=crop",
    category: "dishes",
    description: "Authentic sattu stuffed roasted wheat balls served with wood-fired eggplant chokha.",
    dishSlug: "litti-chokha",
    dishName: "Heritage Litti Chokha",
  },
  {
    _id: "photo-2",
    title: "Champaran Ahuna Mutton Claypot",
    type: "image",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop",
    category: "dishes",
    description: "Marinated tender meat sealed with whole garlic bulbs in earthen pots.",
    dishSlug: "champaran-mutton",
    dishName: "Champaran Ahuna Meat",
  },
  {
    _id: "reel-4",
    title: "Master Chef Spicing & Tempering Live",
    type: "video",
    url: "https://assets.mixkit.co/videos/preview/mixkit-chef-pouring-oil-into-a-hot-pan-41584-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
    category: "kitchen",
    description: "Tadka live action inside our open kitchen.",
  },
  {
    _id: "photo-3",
    title: "Golden Malpua Rabri Platter",
    type: "image",
    url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=1000&auto=format&fit=crop",
    category: "dishes",
    description: "Crispy fried sweet pancakes soaked in cardamom syrup and crowned with condensed rabri.",
    dishSlug: "malpua-rabri",
    dishName: "Desi Ghee Malpua",
  },
  {
    _id: "photo-4",
    title: "Heritage Dining Ambiance",
    type: "image",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop",
    category: "ambiance",
    description: "Royal brass chandeliers and warm hand-carved teak seating.",
  },
  {
    _id: "photo-5",
    title: "Fresh Farm Ingredients & Whole Spices",
    type: "image",
    url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=1000&auto=format&fit=crop",
    category: "kitchen",
    description: "Stone-ground whole spices freshly prepared every morning.",
  },
];

interface GalleryClientProps {
  initialItems?: GalleryMediaItem[];
}

// Single Reel Grid Card component with desktop hover loop playback
function GalleryCardItem({
  item,
  index,
  onClick,
}: {
  item: GalleryMediaItem;
  index: number;
  onClick: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isVideo = item.type === "video";

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative bg-white rounded-3xl overflow-hidden border border-royal-purple/10 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
    >
      {/* Media Container */}
      <div className="relative aspect-[9/12] w-full overflow-hidden bg-royal-purple/5">
        {isVideo ? (
          <video
            ref={videoRef}
            src={item.url}
            poster={item.thumbnail}
            muted
            loop
            playsInline
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <Image
            src={item.url}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-royal-purple/90 via-royal-purple/20 to-transparent opacity-75 group-hover:opacity-85 transition-opacity" />

        {/* Reel / Photo Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
          {isVideo ? (
            <>
              <Film size={12} className="text-gold-accent" /> Reel
            </>
          ) : (
            <>
              <Camera size={12} className="text-gold-accent" /> Photo
            </>
          )}
        </div>

        {/* Play Icon Indicator for Videos (Hides on hover when playing) */}
        {isVideo && !isHovered && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-12 w-12 rounded-full bg-royal-purple/80 text-gold-accent flex items-center justify-center border border-gold-accent/40 shadow-lg group-hover:scale-110 group-hover:bg-royal-purple transition-all">
              <Play size={20} className="ml-0.5 fill-gold-accent" />
            </div>
          </div>
        )}

        {/* Bottom Card Title */}
        <div className="absolute bottom-3 left-3 right-3 text-left text-white">
          <h3 className="font-serif text-sm font-bold truncate group-hover:text-gold-accent transition-colors">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[11px] text-cream-bg/70 line-clamp-1 font-light mt-0.5">
              {item.description}
            </p>
          )}
        </div>
      </div>

      {/* Dish Quick Link Footer */}
      {item.dishName && (
        <div className="p-3 bg-white border-t border-royal-purple/5 flex items-center justify-between text-xs">
          <span className="font-medium text-royal-purple truncate flex items-center gap-1.5">
            <Utensils size={12} className="text-gold-primary" /> {item.dishName}
          </span>
          <span className="text-gold-primary font-bold text-[10px] uppercase tracking-wider flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
            Order <ArrowRight size={10} />
          </span>
        </div>
      )}
    </div>
  );
}

// Single Reel Slide Component inside Instagram Reel Feed Modal
function InstagramReelSlide({
  item,
  isActive,
  onClose,
}: {
  item: GalleryMediaItem;
  isActive: boolean;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (item.type === "video" && videoRef.current) {
      if (isActive) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive, item.type]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="snap-start snap-always w-full h-dvh min-h-dvh flex items-center justify-center relative bg-black overflow-hidden select-none">
      {/* Media Player Box */}
      <div
        onClick={togglePlay}
        className="relative w-full max-w-md h-full max-h-dvh flex items-center justify-center cursor-pointer"
      >
        {item.type === "video" ? (
          <video
            ref={videoRef}
            src={item.url}
            poster={item.thumbnail}
            loop
            playsInline
            muted={isMuted}
            className="w-full h-full object-cover"
          />
        ) : (
          <Image
            src={item.url}
            alt={item.title}
            fill
            priority
            className="object-cover"
          />
        )}

        {/* Play/Pause Overlay Indicator when paused */}
        {item.type === "video" && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <div className="h-16 w-16 rounded-full bg-royal-purple/90 text-gold-accent flex items-center justify-center border border-gold-accent/40 shadow-2xl">
              <Play size={28} className="ml-1 fill-gold-accent" />
            </div>
          </div>
        )}

        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 pointer-events-none" />

        {/* Mute/Unmute Button */}
        {item.type === "video" && (
          <button
            onClick={toggleMute}
            className="absolute top-4 right-4 z-20 h-10 w-10 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center border border-white/20 hover:bg-black/70 cursor-pointer"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        )}

        {/* Reel Content Overlay */}
        <div className="absolute bottom-6 left-4 right-4 z-20 text-left text-white space-y-3 pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-gold-primary/20 backdrop-blur-md border border-gold-primary/40 text-gold-accent text-[10px] font-bold uppercase tracking-wider">
              {item.category}
            </span>
            <span className="text-[10px] text-cream-bg/70 uppercase tracking-widest font-semibold">
              {item.type === "video" ? "Reel" : "Photo"}
            </span>
          </div>

          <h2 className="font-serif text-lg md:text-xl font-bold text-white leading-tight drop-shadow-md">
            {item.title}
          </h2>

          {item.description && (
            <p className="text-xs text-cream-bg/85 font-light line-clamp-2 leading-relaxed drop-shadow-sm">
              {item.description}
            </p>
          )}

          {/* Order Dish Call to Action */}
          {item.dishSlug ? (
            <Link
              href={`/menu?dish=${item.dishSlug}`}
              className="mt-2 w-full bg-gold-primary text-royal-purple hover:bg-gold-accent py-3 rounded-2xl font-serif text-xs font-bold flex items-center justify-center gap-2 shadow-xl transition-all border border-gold-accent/40"
            >
              <Utensils size={14} /> Order {item.dishName || "This Dish"}
            </Link>
          ) : (
            <Link
              href="/menu"
              className="mt-2 w-full bg-gold-primary text-royal-purple hover:bg-gold-accent py-3 rounded-2xl font-serif text-xs font-bold flex items-center justify-center gap-2 shadow-xl transition-all border border-gold-accent/40"
            >
              <Utensils size={14} /> Explore Menu
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// Instagram Style Reel Feed Modal Container with full touch snap scrolling
function InstagramReelFeedModal({
  items,
  initialIndex,
  onClose,
}: {
  items: GalleryMediaItem[];
  initialIndex: number;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  // Scroll to initial index on open
  useEffect(() => {
    if (containerRef.current) {
      const slideHeight = containerRef.current.clientHeight;
      containerRef.current.scrollTop = initialIndex * slideHeight;
    }
  }, [initialIndex]);

  // Track active slide on scroll
  const handleScroll = () => {
    if (!containerRef.current) return;
    const slideHeight = containerRef.current.clientHeight;
    const newIndex = Math.round(containerRef.current.scrollTop / slideHeight);
    if (newIndex >= 0 && newIndex < items.length && newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  };

  // Keyboard controls (Up/Down arrows to scroll, Esc to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        if (activeIndex < items.length - 1 && containerRef.current) {
          const slideHeight = containerRef.current.clientHeight;
          containerRef.current.scrollTo({
            top: (activeIndex + 1) * slideHeight,
            behavior: "smooth",
          });
        }
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        if (activeIndex > 0 && containerRef.current) {
          const slideHeight = containerRef.current.clientHeight;
          containerRef.current.scrollTo({
            top: (activeIndex - 1) * slideHeight,
            behavior: "smooth",
          });
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items.length, onClose]);

  const scrollToNext = () => {
    if (activeIndex < items.length - 1 && containerRef.current) {
      const slideHeight = containerRef.current.clientHeight;
      containerRef.current.scrollTo({
        top: (activeIndex + 1) * slideHeight,
        behavior: "smooth",
      });
    }
  };

  const scrollToPrev = () => {
    if (activeIndex > 0 && containerRef.current) {
      const slideHeight = containerRef.current.clientHeight;
      containerRef.current.scrollTo({
        top: (activeIndex - 1) * slideHeight,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden">
      {/* Top Bar Header */}
      <div className="absolute top-0 left-0 right-0 z-40 p-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white text-xs font-bold">
          <Film size={14} className="text-gold-accent" />
          <span>
            {activeIndex + 1} / {items.length}
          </span>
        </div>

        <button
          onClick={onClose}
          className="pointer-events-auto h-10 w-10 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition-all border border-white/20 cursor-pointer"
          title="Close Reels"
        >
          <X size={20} />
        </button>
      </div>

      {/* Up/Down Desktop Navigation Arrows */}
      {activeIndex > 0 && (
        <button
          onClick={scrollToPrev}
          className="hidden md:flex absolute top-16 left-1/2 -translate-x-1/2 z-40 h-10 w-10 rounded-full bg-white/20 text-white items-center justify-center hover:bg-white/40 transition-all cursor-pointer backdrop-blur-md"
        >
          <ChevronUp size={24} />
        </button>
      )}

      {activeIndex < items.length - 1 && (
        <button
          onClick={scrollToNext}
          className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-40 h-10 w-10 rounded-full bg-white/20 text-white items-center justify-center hover:bg-white/40 transition-all cursor-pointer backdrop-blur-md"
        >
          <ChevronDown size={24} />
        </button>
      )}

      {/* Snap Scrolling Feed */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-dvh snap-y snap-mandatory overflow-y-scroll scroll-none"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, idx) => (
          <InstagramReelSlide
            key={item._id}
            item={item}
            isActive={idx === activeIndex}
            onClose={onClose}
          />
        ))}
      </div>
    </div>
  );
}

export default function GalleryClient({ initialItems }: GalleryClientProps) {
  const items = initialItems && initialItems.length > 0 ? initialItems : DEFAULT_GALLERY_ITEMS;

  const [activeCategory, setActiveCategory] = useState<"all" | "reels" | "dishes" | "kitchen" | "ambiance">("all");
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null);

  const filteredItems = items.filter((item) => {
    if (activeCategory === "all") return true;
    return item.category === activeCategory;
  });

  return (
    <div className="bg-cream-bg min-h-screen pb-20">
      {/* HERO BANNER */}
      <section className="relative bg-royal-purple text-cream-bg py-16 px-6 overflow-hidden border-b border-gold-primary/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="container-custom max-w-5xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-gold-accent/30 text-gold-accent text-xs font-bold uppercase tracking-widest shadow-md">
            <Sparkles size={14} className="text-gold-accent" />
            <span>Royal Culinary Gallery</span>
          </div>
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-white tracking-wide leading-tight">
            Sensory Feast & Culinary Reels
          </h1>
          <p className="text-sm md:text-base text-cream-bg/80 max-w-2xl mx-auto font-light leading-relaxed">
            Step into our royal kitchen. Experience sizzling preparations, wood-fired tandoor crafts, and mouthwatering heritage delicacies in action.
          </p>
        </div>
      </section>

      {/* FILTER TABS */}
      <div className="container-custom max-w-6xl mx-auto px-4 -mt-6 relative z-20">
        <div className="bg-white/90 backdrop-blur-xl p-2 sm:p-2.5 rounded-full border border-gold-primary/20 shadow-xl shadow-royal-purple/5 max-w-4xl mx-auto">
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
            {[
              { id: "all", label: "All Media", icon: Layers },
              { id: "reels", label: "Short Reels", icon: Film },
              { id: "dishes", label: "Royal Dishes", icon: Utensils },
              { id: "kitchen", label: "Behind The Scenes", icon: Camera },
              { id: "ambiance", label: "Royal Ambiance", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeCategory === tab.id;
              const count =
                tab.id === "all"
                  ? items.length
                  : items.filter((it) => it.category === tab.id).length;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 cursor-pointer shrink-0 ${
                    isActive
                      ? "bg-royal-purple text-gold-accent border border-gold-primary/40 shadow-lg shadow-royal-purple/20 scale-[1.03]"
                      : "bg-transparent text-royal-purple/70 hover:bg-royal-purple/5 hover:text-royal-purple"
                  }`}
                >
                  <Icon size={14} className={isActive ? "text-gold-accent" : "text-gold-primary"} />
                  <span>{tab.label}</span>
                  <span
                    className={`ml-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                      isActive
                        ? "bg-gold-primary/20 text-gold-accent border border-gold-accent/30"
                        : "bg-royal-purple/5 text-royal-purple/70"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MEDIA GRID */}
      <main className="container-custom max-w-6xl mx-auto px-4 mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item, index) => (
            <GalleryCardItem
              key={item._id}
              item={item}
              index={index}
              onClick={() => setActiveItemIndex(index)}
            />
          ))}
        </div>
      </main>

      {/* INSTAGRAM STYLE FULLSCREEN REELS SCROLL MODAL */}
      {activeItemIndex !== null && (
        <InstagramReelFeedModal
          items={filteredItems}
          initialIndex={activeItemIndex}
          onClose={() => setActiveItemIndex(null)}
        />
      )}
    </div>
  );
}
