"use client";

import React from "react";
import Image from "next/image";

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
  image = "/images/profile/pinned_card_master.jpg",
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
      className="relative w-full h-[140px] md:h-[146px] rounded-[22px] overflow-hidden border border-[#382361]/80 hover:border-purple-400/80 shadow-[0_6px_25px_rgba(0,0,0,0.4),0_0_15px_rgba(139,53,255,0.12)] cursor-pointer group transition-all duration-300 select-none"
      title={`Open ${title}`}
      aria-label={`${tag}: ${title} - ${subtitle}`}
    >
      {/* High-fidelity master artwork directly from approved reference (sharp original, no blur, no text ghosting) */}
      <Image
        src={image}
        alt={`${title} - ${subtitle}`}
        fill
        priority
        className="object-cover object-center group-hover:scale-[1.015] transition-transform duration-700"
      />

      {/* Subtle hover luminous overlay */}
      <div className="absolute inset-0 bg-purple-500/0 group-hover:bg-purple-500/5 transition-colors pointer-events-none" />

      {/* Accessible screen-reader text */}
      <span className="sr-only">
        {tag} - {title}: {subtitle}
      </span>
    </article>
  );
}
