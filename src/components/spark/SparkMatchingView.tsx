"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Gamepad2,
  Globe,
  User,
  Star,
  Heart,
  MessageCircle,
  ArrowLeft,
  X,
  Music,
  Film,
  Cpu,
  Code,
  Palette,
  Camera,
  Scissors,
} from "lucide-react";
import { useSparkPreferences } from "@/lib/sparkStore";
import { SparkWaveform } from "./SparkWaveform";

interface SparkMatchingViewProps {
  onBackToVibe?: () => void;
  onCancel?: () => void;
}

// Icon helper for different interest names
function getInterestIcon(interest: string) {
  const lower = interest.toLowerCase();
  if (lower.includes("anime")) return <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("gaming")) return <Gamepad2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("music")) return <Music className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("movie")) return <Film className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("tech")) return <Cpu className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("coding")) return <Code className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("art")) return <Palette className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("photo")) return <Camera className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  if (lower.includes("editing")) return <Scissors className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
  return <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />;
}

// Icon helper for Looking For
function getLookingForIcon(lookingFor: string) {
  const lower = lookingFor.toLowerCase();
  if (lower.includes("dating")) return <Heart className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#ff2a85] fill-[#ff2a85]" />;
  if (lower.includes("chat")) return <MessageCircle className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#e879f9]" />;
  return <Star className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#fde047]" />; // Friendship
}

export function SparkMatchingView({
  onBackToVibe,
  onCancel,
}: SparkMatchingViewProps) {
  const router = useRouter();
  const { preferences } = useSparkPreferences();
  const [pulseCount, setPulseCount] = useState(0);

  // Subtle counter simulation for active search pulse
  useEffect(() => {
    const timer = setInterval(() => {
      setPulseCount((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleReturn = () => {
    if (onBackToVibe) {
      onBackToVibe();
    } else {
      router.push("/spark/vibe");
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.push("/spark/vibe");
    }
  };

  // Extract selected preference values for display chips
  // Standard 5 chips: Interest 1, Interest 2, Language, Age Range, Looking For
  const interest1 = preferences.interests[0] || "Anime";
  const interest2 =
    preferences.interests[1] ||
    (preferences.interests.length > 0 ? preferences.interests[0] : "Gaming");
  const language = preferences.language || "English";
  const ageRange = preferences.ageRange || "18 – 24";
  const lookingFor = preferences.lookingFor || "Friendship";

  // Additional interests count if more than 2
  const extraInterestsCount = Math.max(0, preferences.interests.length - 2);

  return (
    <div
      className="relative flex-1 h-full rounded-[28px] overflow-hidden border border-[#382361]/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none flex flex-col justify-between px-5 md:px-8 lg:px-10 py-3.5 sm:py-4 md:py-5"
      aria-label="SPARK Finding Your Spark"
    >
      {/* =========================================================================
          1. 2560x1440 Cinematic Deep-Purple Matching Environment Background
          Features: Midnight-purple starry sky, cherry blossoms at upper-left, floating
          pink petals, layered purple mountain silhouettes, torii gate silhouettes in
          the distance, and cherry blossom framing in lower corners.
          ========================================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/images/spark/spark_matching_bg.jpg"
          alt="SPARK Cinematic Anime Nightscape"
          fill
          priority
          quality={95}
          className="object-cover object-center"
        />
        {/* Soft atmospheric gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e051c]/65 via-transparent to-[#0e051c]/30 pointer-events-none" />
      </div>

      {/* Floating Sparkle Particles & Drifting Petals */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Petal 1 upper left */}
        <div
          className="absolute top-[18%] left-[21%] w-3 h-4 bg-gradient-to-br from-[#ff71ce] to-[#d946ef] rounded-full rotate-45 opacity-70 blur-[0.3px] animate-pulse"
          style={{ animationDuration: "3.2s" }}
        />
        {/* Sparkle near top center */}
        <div
          className="absolute top-[10%] left-[46%] text-[#e879f9] text-sm animate-pulse"
          style={{ animationDuration: "2.8s" }}
        >
          ✦
        </div>
        {/* Petal 2 upper right */}
        <div
          className="absolute top-[22%] right-[11%] w-3.5 h-4.5 bg-gradient-to-br from-[#ff71ce] to-[#f43f5e] rounded-full -rotate-12 opacity-75 blur-[0.3px] animate-pulse"
          style={{ animationDuration: "4s" }}
        />
        {/* Petal 3 lower center */}
        <div className="absolute bottom-[28%] left-[45%] w-3 h-3.5 bg-gradient-to-br from-[#ff85d5] to-[#c026d3] rounded-full rotate-[65deg] opacity-65" />
        {/* Star sparkle right */}
        <div
          className="absolute top-[16%] right-[28%] text-[#c084fc] text-xs animate-pulse"
          style={{ animationDuration: "3.5s" }}
        >
          ✦
        </div>
      </div>

      {/* =========================================================================
          2. Top Bar: SPARK Branding (Top Left) & Cancel Navigation
          ========================================================================= */}
      <div className="relative z-10 w-full flex items-center justify-between pt-0.5">
        {/* SPARK Wordmark Logo (Interactive back to Set Your Vibe) */}
        <button
          type="button"
          onClick={handleReturn}
          title="Return to Set Your Vibe"
          className="group flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-xl transition-transform hover:scale-105 active:scale-95 text-left"
        >
          <div className="relative w-[125px] sm:w-[135px] md:w-[145px] h-[34px] sm:h-[36px] md:h-[40px]">
            <Image
              src="/images/spark/spark_vibe_wordmark_hd.png"
              alt="SPARK ✨"
              fill
              priority
              className="object-contain object-left drop-shadow-[0_0_18px_rgba(168,85,247,0.85)]"
            />
          </div>
        </button>

        {/* Cancel Matching Pill Button */}
        <button
          type="button"
          onClick={handleCancel}
          title="Cancel search and edit your vibe"
          className="group px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#1e0a3c]/60 hover:bg-[#2e1058]/80 border border-[#a855f7]/30 hover:border-[#a855f7]/60 text-[#ded1f7] text-[12px] sm:text-[12.5px] font-medium transition-all duration-200 flex items-center gap-1.5 focus:outline-none hover:scale-105 shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
        >
          <X className="w-3.5 h-3.5 text-[#e879f9] group-hover:rotate-90 transition-transform duration-200" />
          <span>Cancel Search</span>
        </button>
      </div>

      {/* =========================================================================
          3. Central Composition: Left Avatar + Animated Waveform + Right Avatar
          - Left: Fictional anime male, monochrome/manga ink, violet luminous ring
          - Center: Dynamic animated heartbeat waveform + concentric rings + central SPARK
          - Right: Fictional anime female with headphones, pink/magenta luminous ring
          ========================================================================= */}
      <div className="relative z-10 w-full max-w-[1260px] mx-auto my-auto flex flex-col items-center justify-center">
        {/* Avatars and Waveform Row */}
        <div className="w-full flex items-center justify-center relative px-1 sm:px-3 md:px-6">
          {/* LEFT AVATAR: Anime Male (Monochrome/Manga Style, Violet Neon Ring) */}
          <div className="relative flex-shrink-0 z-20 flex items-center justify-center">
            {/* Luminous Violet Outer Glow Layer */}
            <div
              className="w-[165px] h-[165px] sm:w-[200px] sm:h-[200px] md:w-[245px] md:h-[245px] lg:w-[270px] lg:h-[270px] rounded-full p-[3px] md:p-[4px] bg-gradient-to-tr from-[#9333ea] via-[#a855f7] to-[#c084fc] transition-transform duration-300 hover:scale-[1.02]"
              style={{
                boxShadow:
                  "0 0 26px rgba(168,85,247,0.85), 0 0 52px rgba(168,85,247,0.45), inset 0 0 12px rgba(255,255,255,0.4)",
              }}
            >
              {/* Soft White-Purple Inner Ring */}
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-white/70 bg-[#0c0517] relative">
                <Image
                  src="/images/spark/matching_avatar_male.png"
                  alt="Potential Match - Left Profile"
                  fill
                  priority
                  quality={95}
                  className="object-cover object-top scale-105"
                />
              </div>
            </div>
          </div>

          {/* CENTER: Animated Heartbeat Waveform + Concentric Rings + Central SPARK */}
          <div className="flex-1 max-w-[480px] min-w-[170px] flex items-center justify-center -mx-2.5 sm:-mx-3 md:-mx-4 z-10">
            <SparkWaveform
              className="w-full max-w-[460px] h-[165px] sm:h-[200px] md:h-[245px] lg:h-[260px]"
            />
          </div>

          {/* RIGHT AVATAR: Anime Female with Headphones (Hot Pink / Magenta Neon Ring) */}
          <div className="relative flex-shrink-0 z-20 flex items-center justify-center">
            {/* Luminous Magenta/Pink Outer Glow Layer */}
            <div
              className="w-[165px] h-[165px] sm:w-[200px] sm:h-[200px] md:w-[245px] md:h-[245px] lg:w-[270px] lg:h-[270px] rounded-full p-[3px] md:p-[4px] bg-gradient-to-tr from-[#e11d48] via-[#ff2a85] to-[#f472b6] transition-transform duration-300 hover:scale-[1.02]"
              style={{
                boxShadow:
                  "0 0 26px rgba(255,42,133,0.85), 0 0 52px rgba(255,42,133,0.45), inset 0 0 12px rgba(255,255,255,0.4)",
              }}
            >
              {/* Soft White-Purple Inner Ring */}
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-white/70 bg-[#120622] relative">
                <Image
                  src="/images/spark/matching_avatar_female.png"
                  alt="Potential Match - Right Profile"
                  fill
                  priority
                  quality={95}
                  className="object-cover object-center scale-105"
                />
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            4. Matching Status Text
            - Large bold italic white typography: "Finding Your Spark..."
            - Subtitle: "Matching you with someone who shares your vibe"
            ========================================================================= */}
        <div className="text-center mt-4 sm:mt-5 md:mt-7 px-4">
          <h1 className="text-white font-extrabold italic text-[24px] sm:text-[30px] md:text-[35px] lg:text-[39px] tracking-wide leading-tight drop-shadow-[0_2px_24px_rgba(168,85,247,0.7)] flex items-center justify-center gap-1.5">
            <span>Finding Your Spark...</span>
          </h1>
          <p className="text-[#ded1f7] text-[13px] sm:text-[14.5px] md:text-[15.5px] font-normal tracking-wide mt-1 sm:mt-1.5 md:mt-2 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)]">
            Matching you with someone who shares your vibe
          </p>
        </div>

        {/* =========================================================================
            5. Selected Preference Chips (Exact 5 Compact Outlined Pills)
            - Pill 1: Interest 1 (e.g. ✦ Anime)
            - Pill 2: Interest 2 (e.g. 🎮 Gaming)
            - Pill 3: Language (e.g. 🌐 English)
            - Pill 4: Age Range (e.g. 👤 18 – 24)
            - Pill 5: Looking For (e.g. ⭐ Friendship)
            ========================================================================= */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 md:gap-3.5 mt-3.5 sm:mt-4 md:mt-5 px-2">
          {/* Chip 1: Primary Interest */}
          <div className="rounded-full px-3.5 py-1.5 sm:px-4 sm:py-1.8 bg-[#1b0833]/70 backdrop-blur-md border border-[#a855f7]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-2 text-white text-[12.5px] sm:text-[13px] md:text-[13.5px] font-semibold transition-all hover:border-[#a855f7]/70">
            {getInterestIcon(interest1)}
            <span>{interest1}</span>
          </div>

          {/* Chip 2: Secondary Interest */}
          <div className="rounded-full px-3.5 py-1.5 sm:px-4 sm:py-1.8 bg-[#1b0833]/70 backdrop-blur-md border border-[#a855f7]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-2 text-white text-[12.5px] sm:text-[13px] md:text-[13.5px] font-semibold transition-all hover:border-[#a855f7]/70">
            {getInterestIcon(interest2)}
            <span>{interest2}</span>
          </div>

          {/* Extra interests indicator if user selected more than 2 */}
          {extraInterestsCount > 0 && (
            <div
              title={preferences.interests.slice(2).join(", ")}
              className="rounded-full px-2.5 py-1.5 sm:px-3 sm:py-1.8 bg-[#250d44]/70 backdrop-blur-md border border-[#c084fc]/35 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-1 text-[#e879f9] text-[11.5px] sm:text-[12px] font-semibold"
            >
              <span>+{extraInterestsCount}</span>
            </div>
          )}

          {/* Chip 3: Language */}
          <div className="rounded-full px-3.5 py-1.5 sm:px-4 sm:py-1.8 bg-[#1b0833]/70 backdrop-blur-md border border-[#a855f7]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-2 text-white text-[12.5px] sm:text-[13px] md:text-[13.5px] font-semibold transition-all hover:border-[#a855f7]/70">
            <Globe className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />
            <span>{language}</span>
          </div>

          {/* Chip 4: Age Range */}
          <div className="rounded-full px-3.5 py-1.5 sm:px-4 sm:py-1.8 bg-[#1b0833]/70 backdrop-blur-md border border-[#a855f7]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-2 text-white text-[12.5px] sm:text-[13px] md:text-[13.5px] font-semibold transition-all hover:border-[#a855f7]/70">
            <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c084fc]" />
            <span>{ageRange}</span>
          </div>

          {/* Chip 5: Looking For */}
          <div className="rounded-full px-3.5 py-1.5 sm:px-4 sm:py-1.8 bg-[#1b0833]/70 backdrop-blur-md border border-[#a855f7]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center gap-2 text-white text-[12.5px] sm:text-[13px] md:text-[13.5px] font-semibold transition-all hover:border-[#a855f7]/70">
            {getLookingForIcon(lookingFor)}
            <span>{lookingFor}</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          6. Subtle Bottom Status Indication
          ========================================================================= */}
      <div className="relative z-10 w-full flex items-center justify-between text-[11.5px] sm:text-[12px] text-[#a78bfa]/75 px-1 pt-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#34d399] animate-ping" />
          <span>Searching active signals across HAVEN...</span>
        </div>
        <button
          type="button"
          onClick={handleReturn}
          className="hover:text-white transition-colors flex items-center gap-1 focus:outline-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change preferences</span>
        </button>
      </div>
    </div>
  );
}
