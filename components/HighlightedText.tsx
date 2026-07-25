"use client";

import React from "react";
import { getHighlightedChunks } from "@/lib/search/searchUtils";

interface HighlightedTextProps {
  text: string;
  query: string;
  className?: string;
  highlightClassName?: string;
}

export default function HighlightedText({
  text,
  query,
  className = "",
  highlightClassName = "bg-gold-primary/25 text-royal-purple font-bold px-0.5 rounded",
}: HighlightedTextProps) {
  const chunks = getHighlightedChunks(text, query);

  return (
    <span className={className}>
      {chunks.map((chunk, idx) =>
        chunk.isMatch ? (
          <mark key={idx} className={highlightClassName}>
            {chunk.text}
          </mark>
        ) : (
          <span key={idx}>{chunk.text}</span>
        )
      )}
    </span>
  );
}
