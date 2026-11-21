"use client";

import React from "react";
import Image from "next/image";
import { Pin, ExternalLink } from "lucide-react";

interface PinnedFeatureCardProps {
  title: string;
  subtitle: string;
  tag?: string;
  image: string;
  url: string;
  onOpenProject?: () => void;
}

export function PinnedFeatureCard({
  title = "The Zoro Project",
  subtitle = "My anime-themed web experience",
  tag = "Pinned",
  image = "/images/profile/pinned_card_clean.jpg",
  url = "https://haven.social/zoro",
  onOpenProject,
}: PinnedFeatureCardProps) {
  const handleClick = () => {
    if (onOpenProject) {
      onOpenProject();
    } else {
      window.open(url, "_blank");
    }
  };

  return (
    <article
      onClick={handleClick}
      className="relative w-full h-28 md:h-32 rounded-[22px] overflow-hidden border border-[#382361]/80 hover:border-purple-400/80 shadow-[0_6px_25px_rgba(0,0,0,0.4),0_0_15px_rgba(139,53,255,0.12)] cursor-pointer group transition-all duration-300 select-none"
      title={`Open ${title}`}
      aria-label="Pinned Featured Project"
    >
      {/* Background artwork: Anime city sunset & railway bridge */}
      <Image
        src={image}
        alt={title}
        fill
        className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
      />

      {/* Dark violet gradient overlay for optimal text contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-[#150C28]/40 to-[#100B1B]/80 group-hover:via-[#150C28]/30 transition-colors" />

      {/* Pinned Pill Badge (Top Left) */}
      <div className="absolute top-2.5 left-3 z-10">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7B35FF]/85 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold shadow-[0_0_12px_rgba(139,53,255,0.6)]">
          <Pin className="w-3 h-3 fill-white stroke-[1.5]" />
          <span>{tag}</span>
        </div>
      </div>

      {/* External Link Action (Top Right) */}
      <div className="absolute top-2.5 right-3.5 z-10">
        <button
          className="w-7 h-7 rounded-full bg-black/40 hover:bg-purple-600/60 backdrop-blur-md border border-white/20 text-[#D8CDF0] hover:text-white flex items-center justify-center transition-all group-hover:scale-110 focus:outline-none"
          title="Open External Project"
          aria-label="Open Project"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stylized Typography (Right Aligned in Card) */}
      <div className="absolute right-6 bottom-3.5 z-10 text-right">
        <h2 className="text-xl md:text-2xl font-serif italic font-extrabold text-white tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] group-hover:text-purple-200 transition-colors">
          {title}
        </h2>
        <p className="text-[11.5px] font-medium text-[#E3D9F8] tracking-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] mt-0.5">
          {subtitle}
        </p>
      </div>
    </article>
  );
}
