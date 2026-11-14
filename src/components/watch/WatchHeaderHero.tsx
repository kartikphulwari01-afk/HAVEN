"use client";

import React from "react";
import Image from "next/image";
import { ArrowLeft, Lock } from "lucide-react";

interface WatchHeaderHeroProps {
  onBack: () => void;
}

export function WatchHeaderHero({ onBack }: WatchHeaderHeroProps) {
  return (
    <div className="w-full h-[180px] sm:h-[195px] md:h-[210px] lg:h-[220px] rounded-[22px] lg:rounded-[26px] overflow-hidden relative shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/10 select-none flex-shrink-0 group">
      {/* Background High-Quality Cinema Room Artwork */}
      <Image
        src="/assets/hangout/watch-together.webp"
        alt="Watch Together cinema room with friends and anime screen"
        fill
        priority
        className="object-cover object-center group-hover:scale-[1.01] transition-transform duration-700 ease-out"
      />

      {/* Subtle non-destructive gradient overlays for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C081E]/95 via-[#0C081E]/65 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#100C22] via-transparent to-black/35 pointer-events-none" />

      {/* Top Header Row: Back button, Breadcrumb & Private By Default Badge */}
      <div className="absolute top-4 left-5 right-5 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Circular Back Button */}
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
            aria-label="Back to Hangout"
            title="Back to Hangout"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
          </button>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-white/70">
            <span
              onClick={onBack}
              className="hover:text-white cursor-pointer transition-colors"
            >
              HANGOUT
            </span>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold">WATCH TOGETHER</span>
          </div>
        </div>

        {/* Private by Default Pill Badge */}
        <div className="px-3.5 py-1 rounded-full bg-[#2A183E]/85 backdrop-blur-md border border-[#9E82FF]/40 text-white/90 text-[11px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1.5">
          <Lock className="w-3 h-3 text-[#DFFF68] stroke-[2.5]" />
          <span>PRIVATE BY DEFAULT</span>
        </div>
      </div>

      {/* Hero Title & Subtitle Row (Left Bottom) */}
      <div className="absolute bottom-5 left-6 sm:left-7 z-10 flex items-center gap-3.5 pointer-events-none">
        {/* Lime Clapperboard Squircle */}
        <div className="w-12 h-12 rounded-2xl bg-[#DFFF68] flex items-center justify-center flex-shrink-0 shadow-[0_0_18px_rgba(223,255,104,0.35)] text-[#120E24]">
          <svg
            width="26"
            height="26"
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

        {/* Heading & Subtitle */}
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            <span className="text-white">Watch</span>{" "}
            <span className="text-[#A78BFA]">Together</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/80 font-medium tracking-wide drop-shadow-sm mt-0.5">
            Make it a movie night, wherever your friends are.
          </p>
        </div>
      </div>
    </div>
  );
}
