"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Video, Activity, Heart, Sparkles } from "lucide-react";

interface SparkHomeViewProps {
  onFindSpark?: () => void;
}

export function SparkHomeView({ onFindSpark }: SparkHomeViewProps) {
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleFindSpark = () => {
    if (onFindSpark) {
      onFindSpark();
    } else {
      router.push("/spark/vibe");
    }
  };

  return (
    <div
      className="relative flex-1 h-full rounded-[28px] overflow-hidden border border-[#382361]/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none flex flex-col justify-between"
      aria-label="SPARK Home"
    >
      {/* =========================================================================
          1. 4K Cinematic Anime Background Illustration
          Features: Young traveler on hillside with backpack, full moon,
          blooming cherry blossoms, pagodas & glowing night city across water.
          ========================================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/images/spark/spark_hero_bg_hd.jpg"
          alt="SPARK Cinematic Atmosphere"
          fill
          priority
          quality={95}
          className="object-cover object-center"
        />

        {/* Ambient Vignette & Contrast Enhancers (Preserves Artwork Depth) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E061B]/80 via-transparent to-[#0E061B]/30" />
      </div>

      {/* =========================================================================
          2. Floating Cherry Blossom Petals Particles
          ========================================================================= */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Floating Petal 1 */}
        <div
          className="absolute top-[18%] left-[28%] w-3.5 h-2 rounded-full bg-gradient-to-br from-[#FF9AD5] to-[#EC4899] opacity-75 blur-[0.3px] rotate-45 animate-pulse"
          style={{ animationDuration: "4s" }}
        />
        {/* Floating Petal 2 */}
        <div
          className="absolute top-[28%] left-[42%] w-2.5 h-1.5 rounded-full bg-gradient-to-br from-[#FFB8E7] to-[#D946EF] opacity-70 rotate-12 animate-pulse"
          style={{ animationDuration: "5s" }}
        />
        {/* Floating Petal 3 */}
        <div
          className="absolute top-[12%] right-[32%] w-3 h-2 rounded-full bg-gradient-to-br from-[#FF8DC9] to-[#C026D3] opacity-80 rotate-[-25deg] animate-pulse"
          style={{ animationDuration: "4.5s" }}
        />
        {/* Floating Petal 4 (Foreground blurred) */}
        <div
          className="absolute bottom-[24%] left-[34%] w-4.5 h-2.5 rounded-full bg-gradient-to-br from-[#FFA2D8] to-[#EC4899] opacity-60 blur-[0.6px] rotate-[55deg] animate-pulse"
          style={{ animationDuration: "6s" }}
        />
        {/* Floating Petal 5 */}
        <div
          className="absolute bottom-[36%] right-[24%] w-3 h-1.8 rounded-full bg-gradient-to-br from-[#FF8AC7] to-[#D946EF] opacity-70 rotate-[35deg] animate-pulse"
          style={{ animationDuration: "5.2s" }}
        />
        {/* Floating Petal 6 */}
        <div
          className="absolute top-[48%] right-[18%] w-2 h-1.2 rounded-full bg-gradient-to-br from-[#FFBCE9] to-[#EC4899] opacity-65 rotate-[-15deg] animate-pulse"
          style={{ animationDuration: "4.8s" }}
        />
      </div>

      {/* =========================================================================
          3. Top Breathing Space
          ========================================================================= */}
      <div className="relative z-10 w-full pt-4 lg:pt-6" />

      {/* =========================================================================
          4. Center Experience: Branding, Tagline, Feature Cards & CTA
          Carefully aligned to harmonize with traveler on left and moon on right.
          ========================================================================= */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 md:px-8 max-w-[780px] mx-auto w-full my-auto ml-auto mr-auto md:ml-[34%] md:mr-auto lg:ml-[32%] lg:mr-auto xl:mx-auto">
        {/* SPARK Wordmark with Neon Glow & Star Flare */}
        <div className="relative mb-2.5 lg:mb-3.5 group">
          <div className="absolute -inset-4 bg-purple-600/30 blur-2xl rounded-full pointer-events-none group-hover:bg-purple-600/45 transition-all duration-500" />
          <Image
            src="/images/spark/spark_wordmark_hd.png"
            alt="SPARK"
            width={340}
            height={92}
            priority
            className="relative object-contain drop-shadow-[0_0_24px_rgba(168,85,247,0.85)] hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Main Tagline */}
        <div className="relative mb-6 lg:mb-8 max-w-[520px]">
          <h2 className="text-white text-[19px] md:text-[21px] lg:text-[23px] font-bold tracking-tight leading-snug drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            Meet someone unexpected{" "}
            <br className="hidden sm:inline" />
            who matches your{" "}
            <span className="relative inline-block text-[#FF52B1] font-black drop-shadow-[0_0_16px_rgba(255,82,177,0.8)]">
              vibe.
              {/* Hand-drawn energetic accent underline */}
              <svg
                className="absolute -bottom-1 left-0 w-full h-2 text-[#FF52B1] stroke-current overflow-visible"
                viewBox="0 0 54 8"
                fill="none"
              >
                <path
                  d="M 2 5 Q 27 1 52 4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
        </div>

        {/* Three Glassmorphism Feature Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 lg:gap-4 w-full mb-6 lg:mb-8">
          {/* Card 1: Blind Meet */}
          <div className="relative rounded-[22px] bg-[#140828]/60 hover:bg-[#1C0D36]/75 border border-[#8B35FF]/30 hover:border-[#D946EF]/60 p-4 lg:p-4.5 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4),0_0_20px_rgba(123,53,255,0.12)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.5),0_0_28px_rgba(217,70,239,0.25)] transition-all duration-300 flex flex-col items-center text-center group">
            {/* Glowing Icon Badge */}
            <div className="w-11 h-11 rounded-full border border-[#D946EF]/50 bg-[#D946EF]/15 flex items-center justify-center mb-2.5 shadow-[0_0_16px_rgba(217,70,239,0.4)] group-hover:scale-110 transition-transform">
              <Video className="w-5 h-5 text-[#FF52B1]" />
            </div>
            <h3 className="text-white font-bold text-[15px] lg:text-[15.5px] mb-1 tracking-tight">
              Blind Meet
            </h3>
            <p className="text-[#C5B8DE] text-[11.5px] font-medium leading-relaxed">
              Know the person, not just the profile.
            </p>
          </div>

          {/* Card 2: Vibe Based */}
          <div className="relative rounded-[22px] bg-[#140828]/60 hover:bg-[#1C0D36]/75 border border-[#8B35FF]/30 hover:border-[#A855F7]/60 p-4 lg:p-4.5 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4),0_0_20px_rgba(123,53,255,0.12)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.5),0_0_28px_rgba(168,85,247,0.25)] transition-all duration-300 flex flex-col items-center text-center group">
            {/* Glowing Icon Badge */}
            <div className="w-11 h-11 rounded-full border border-[#A855F7]/50 bg-[#A855F7]/15 flex items-center justify-center mb-2.5 shadow-[0_0_16px_rgba(168,85,247,0.4)] group-hover:scale-110 transition-transform">
              <Activity className="w-5 h-5 text-[#C084FC]" />
            </div>
            <h3 className="text-white font-bold text-[15px] lg:text-[15.5px] mb-1 tracking-tight">
              Vibe Based
            </h3>
            <p className="text-[#C5B8DE] text-[11.5px] font-medium leading-relaxed">
              Matched by your interests and preferences.
            </p>
          </div>

          {/* Card 3: Real Connections */}
          <div className="relative rounded-[22px] bg-[#140828]/60 hover:bg-[#1C0D36]/75 border border-[#8B35FF]/30 hover:border-[#D946EF]/60 p-4 lg:p-4.5 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4),0_0_20px_rgba(123,53,255,0.12)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.5),0_0_28px_rgba(217,70,239,0.25)] transition-all duration-300 flex flex-col items-center text-center group">
            {/* Glowing Icon Badge */}
            <div className="w-11 h-11 rounded-full border border-[#D946EF]/50 bg-[#D946EF]/15 flex items-center justify-center mb-2.5 shadow-[0_0_16px_rgba(217,70,239,0.4)] group-hover:scale-110 transition-transform">
              <Heart className="w-5 h-5 text-[#FF52B1]" />
            </div>
            <h3 className="text-white font-bold text-[15px] lg:text-[15.5px] mb-1 tracking-tight">
              Real Connections
            </h3>
            <p className="text-[#C5B8DE] text-[11.5px] font-medium leading-relaxed">
              If it clicks, keep the spark and continue on HAVEN.
            </p>
          </div>
        </div>

        {/* Primary Call to Action Button */}
        <div className="relative z-10 flex flex-col items-center">
          <button
            onClick={handleFindSpark}
            className="group relative px-9 py-3.5 lg:px-11 lg:py-3.5 rounded-full bg-gradient-to-r from-[#7B35FF] via-[#9B51E0] to-[#E056FD] hover:from-[#8B35FF] hover:via-[#A855F7] hover:to-[#FF4CCB] text-white font-bold text-[15.5px] lg:text-[16.5px] tracking-wide shadow-[0_0_24px_rgba(217,70,239,0.5),0_0_48px_rgba(123,53,255,0.35)] hover:shadow-[0_0_36px_rgba(217,70,239,0.8),0_0_60px_rgba(123,53,255,0.5)] ring-1 ring-white/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Find Your Spark</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          5. Bottom Margin Space
          ========================================================================= */}
      <div className="relative z-10 w-full pb-4 lg:pb-6" />

      {/* =========================================================================
          6. Interactive Toast Notification (Phase 1 Action Feedback)
          ========================================================================= */}
      {toastMessage && (
        <div
          role="status"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#1A0C35]/95 border border-[#8B35FF]/60 text-white text-[13px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_24px_rgba(139,53,255,0.4)] backdrop-blur-md flex items-center gap-2 animate-bounce"
        >
          <Sparkles className="w-4 h-4 text-[#DFFF68] fill-[#DFFF68] flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
