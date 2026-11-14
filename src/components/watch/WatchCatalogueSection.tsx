"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { WatchCategory, WatchContentItem } from "@/types/watchTogether";
import { WATCH_CATEGORIES, WATCH_CATALOGUE } from "@/data/watchTogetherData";

interface WatchCatalogueSectionProps {
  onExploreMore: () => void;
  onSelectContent: (content: WatchContentItem) => void;
}

export function WatchCatalogueSection({
  onExploreMore,
  onSelectContent,
}: WatchCatalogueSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<WatchCategory>("all");

  // In the lobby, we showcase featured entries matching the approved mockup
  // When a specific category is chosen, we filter from the catalogue
  const displayedItems = WATCH_CATALOGUE.filter((item) => {
    if (selectedCategory === "all") {
      return item.isFeaturedInLobby;
    }
    return item.category === selectedCategory;
  }).slice(0, 4);

  return (
    <div className="w-full flex-1 flex flex-col justify-between gap-3 min-h-0 select-none">
      {/* 1. Heading Row: Title, Subtitle & Explore more button */}
      <div className="flex items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Lime Clapperboard Mini Icon */}
          <div className="w-8 h-8 rounded-xl bg-[#DFFF68] flex items-center justify-center flex-shrink-0 text-[#120E24] shadow-sm">
            <svg
              width="18"
              height="18"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="4"
                y="11"
                width="20"
                height="13"
                rx="3"
                fill="#120E24"
                stroke="#120E24"
                strokeWidth="1.5"
              />
              <path d="M 12 14.5 L 18 17.5 L 12 20.5 Z" fill="#DFFF68" />
              <path
                d="M 4 10 L 24 10 L 23.5 5.5 C 23.5 4.7 22.8 4 22 4 L 5.5 4 C 4.7 4 4 4.7 4 5.5 Z"
                fill="#120E24"
              />
              <path
                d="M 8.5 4 L 6.5 10 M 13.5 4 L 11.5 10 M 18.5 4 L 16.5 10"
                stroke="#DFFF68"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
              Pick something to watch
            </h2>
            <p className="text-[11.5px] text-white/60 mt-0.5">
              Demo catalogue · availability depends on source
            </p>
          </div>
        </div>

        {/* Explore more button */}
        <button
          onClick={onExploreMore}
          className="px-4 py-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 active:scale-95 text-xs font-semibold text-white/90 hover:text-white flex items-center gap-1.5 transition-all shadow-sm cursor-pointer flex-shrink-0"
        >
          <span>Explore more</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
        </button>
      </div>

      {/* 2. Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-shrink-0">
        {WATCH_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex-shrink-0 cursor-pointer ${
                isActive
                  ? "bg-[#7655FF] text-white shadow-[0_2px_12px_rgba(118,85,255,0.45)]"
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* 3. Content Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-3.5 flex-1 min-h-0">
        {displayedItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectContent(item)}
            className="rounded-[18px] lg:rounded-[22px] bg-[#16112C] border border-white/10 hover:border-[#7655FF]/60 hover:shadow-[0_8px_25px_rgba(118,85,255,0.22)] transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer group select-none relative"
          >
            {/* Thumbnail Poster Image */}
            <div className="relative w-full h-28 sm:h-32 md:h-36 overflow-hidden rounded-t-[18px] lg:rounded-t-[22px] bg-black/40">
              <Image
                src={item.posterUrl}
                alt={item.title}
                fill
                className="object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16112C] via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Bottom Info Row */}
            <div className="p-3 sm:p-3.5 pt-1.5 flex items-center justify-between gap-2 relative z-10">
              <div className="min-w-0 flex-1">
                <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight truncate group-hover:text-[#DFFF68] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-white/60 truncate mt-0.5">
                  {item.categoryLabel} · {item.duration}
                </p>
              </div>

              {/* Play / Inspect Action Circle */}
              <div className="w-7 h-7 rounded-full bg-white/10 group-hover:bg-[#7655FF] border border-white/15 flex items-center justify-center text-white/80 group-hover:text-white transition-all flex-shrink-0 shadow-sm">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Bottom Authorised Content Notice Banner */}
      <div className="rounded-[16px] lg:rounded-[18px] bg-[#16112C]/90 border border-white/5 px-4 py-2 sm:py-2.5 flex items-center gap-2.5 text-xs text-white/65 flex-shrink-0 shadow-sm">
        <div className="w-5 h-5 rounded-full bg-[#DFFF68]/15 flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#DFFF68]" />
        </div>
        <p className="text-[11.5px] font-medium leading-tight">
          Only content from an authorised source can be played in a room.
        </p>
      </div>
    </div>
  );
}
