"use client";

import Image from "next/image";
import { useState } from "react";
import { getOptimizedImageUrl } from "@/utils/image";
import { Utensils } from "lucide-react";

interface DishVisualProps {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

export function DishVisual({ src, alt, width = 500, height = 350, className = "" }: DishVisualProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const optimizedSrc = getOptimizedImageUrl(src, width, height);

  if (hasError || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-royal-purple/10 text-gold-primary border border-gold-primary/20 ${className}`}
        style={{ width: "100%", height: "100%", minHeight: "180px" }}
      >
        <div className="flex flex-col items-center gap-2">
          <Utensils className="h-8 w-8 opacity-60 animate-pulse" />
          <span className="text-xs uppercase tracking-widest font-serif opacity-75">Flavours of Magadha</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden w-full h-full ${className}`} style={{ minHeight: "180px" }}>
      <Image
        src={optimizedSrc}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        loading="lazy"
        className={`object-cover transition-all duration-700 ${
          isLoading ? "scale-105 blur-md" : "scale-100 blur-0"
        }`}
        onLoad={() => setIsLoading(false)}
        onError={() => setHasError(true)}
      />
    </div>
  );
}
