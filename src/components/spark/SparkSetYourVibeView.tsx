"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  Users,
  MessageCircle,
  Globe,
  Zap,
  ChevronDown,
  ArrowRight,
  Check,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import {
  LOOKING_FOR_OPTIONS,
  LANGUAGE_OPTIONS,
  AGE_RANGE_OPTIONS,
  VIBE_OPTIONS,
} from "@/types/spark";
import { useSparkPreferences } from "@/lib/sparkStore";

interface SparkSetYourVibeViewProps {
  onBackToHome?: () => void;
  onContinue?: () => void;
}

// Exactly two rows of initial chips as specified in the approved design
const CHIPS_ROW_1 = ["Anime", "Gaming", "Music", "Movies", "Tech"];
const CHIPS_ROW_2 = ["Coding", "Art", "Photography", "Editing"];

export function SparkSetYourVibeView({
  onBackToHome,
  onContinue,
}: SparkSetYourVibeViewProps) {
  const router = useRouter();
  const {
    preferences,
    toggleInterest,
    addCustomInterest,
    setLookingFor,
    setLanguage,
    setAgeRange,
    setVibe,
  } = useSparkPreferences();

  // Custom interest input state
  const [isAddingInterest, setIsAddingInterest] = useState(false);
  const [customInterestInput, setCustomInterestInput] = useState("");

  // Dropdown open states
  const [openDropdown, setOpenDropdown] = useState<"language" | "age" | "vibe" | null>(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddCustomInterest = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customInterestInput.trim()) {
      setIsAddingInterest(false);
      return;
    }
    addCustomInterest(customInterestInput.trim());
    setCustomInterestInput("");
    setIsAddingInterest(false);
  };

  const handleBack = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      router.push("/spark");
    }
  };

  const handleContinueClick = () => {
    if (preferences.interests.length === 0) {
      setToastMessage("Please select at least one interest to continue!");
      setTimeout(() => setToastMessage(null), 3500);
      return;
    }

    setToastMessage("Vibe saved! Finding your spark... ✨");
    setTimeout(() => {
      setToastMessage(null);
      if (onContinue) {
        onContinue();
      } else {
        router.push("/spark/matching");
      }
    }, 600);
  };

  return (
    <div
      className="relative flex-1 h-full rounded-[28px] overflow-hidden border border-[#382361]/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none flex flex-col justify-between px-5 md:px-7 lg:px-9 py-4 md:py-5 overflow-y-auto"
      aria-label="SPARK Set Your Vibe"
    >
      {/* =========================================================================
          1. 2560x1440 High-Resolution Pristine Anime Landscape Background
          Features: Midnight purple starry sky, shooting stars, blooming cherry blossom
          branches at top-left, radiant glowing purple crescent moon in soft clouds at
          top-right, layered mountains across reflective lake, distant lights & wildflowers.
          Zero embedded UI text or artificial bands.
          ========================================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/images/spark/spark_vibe_bg_clean.jpg"
          alt="SPARK Dreamy Anime Atmosphere"
          fill
          priority
          quality={95}
          className="object-cover object-top"
        />
        {/* Subtle atmospheric vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e051c]/60 via-transparent to-[#0e051c]/25 pointer-events-none" />
      </div>

      {/* Floating Sparkle Particles */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Sparkle 1 near logo */}
        <div className="absolute top-[8%] left-[22%] text-[#ff71ce] text-base animate-pulse" style={{ animationDuration: "3s" }}>
          ✦
        </div>
        {/* Shooting star trail */}
        <div className="absolute top-[14%] left-[27%] w-16 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent rotate-[32deg] opacity-75 blur-[0.3px]" />
        {/* Sparkle 2 lower left */}
        <div className="absolute bottom-[20%] left-[6%] text-[#c084fc] text-lg animate-pulse" style={{ animationDuration: "3.5s" }}>
          ✦
        </div>
        {/* Sparkle 3 lower right */}
        <div className="absolute bottom-[16%] right-[22%] text-[#e879f9] text-base animate-pulse" style={{ animationDuration: "4s" }}>
          ✦
        </div>
      </div>

      {/* =========================================================================
          2. Top Bar: SPARK Branding (Top Left) — NO STEPPER
          ========================================================================= */}
      <div className="relative z-10 w-full flex items-center justify-between pt-1">
        {/* SPARK Wordmark Branding */}
        <button
          onClick={handleBack}
          title="Return to SPARK Home"
          className="group flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-xl transition-transform hover:scale-105 active:scale-95 text-left"
        >
          <div className="relative w-[125px] md:w-[140px] h-[34px] md:h-[38px]">
            <Image
              src="/images/spark/spark_vibe_wordmark_hd.png"
              alt="SPARK ✨"
              fill
              priority
              className="object-contain object-left drop-shadow-[0_0_18px_rgba(168,85,247,0.85)]"
            />
          </div>
        </button>

        {/* Crescent moon occupies the upper right naturally in the background plate */}
        <div className="w-[125px] md:w-[140px] h-[34px] md:h-[38px] pointer-events-none" />
      </div>

      {/* =========================================================================
          3. Main Centered Heading & Subtitle
          ========================================================================= */}
      <div className="relative z-10 text-center px-4 my-2 lg:my-3">
        <div className="inline-block relative">
          <h1 className="text-white font-extrabold text-[27px] md:text-[32px] lg:text-[36px] tracking-tight leading-tight flex items-center justify-center gap-2 drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)]">
            <span>Set Your Vibe</span>
            <span className="text-[#ff52b1] drop-shadow-[0_0_18px_rgba(255,82,177,0.95)]">
              ✨
            </span>
          </h1>
          {/* Glowing purple/pink curved accent underline */}
          <svg
            className="w-full h-3.5 text-[#d946ef] stroke-current overflow-visible -mt-1 drop-shadow-[0_0_10px_rgba(217,70,239,0.7)]"
            viewBox="0 0 160 14"
            fill="none"
          >
            <path
              d="M 10 9 Q 80 2 150 7"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <p className="text-[#ded1f7] text-[13px] md:text-[14px] font-normal mt-1 tracking-normal drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]">
          Tell us what you&apos;re into, so we can find the right vibe for you.
        </p>
      </div>

      {/* =========================================================================
          4. Content Cards Grid (Translucent Dark Purple Glassmorphic Surfaces)
          - Upper Row: Your Interests (~58%) + Looking For (~42%)
          - Lower Row: Language + Age Range + Vibe / Personality (Three Equal Columns)
          ========================================================================= */}
      <div className="relative z-10 w-full max-w-[1200px] mx-auto flex flex-col gap-3 md:gap-3.5 my-auto">
        {/* UPPER ROW: Your Interests (Left) + Looking For (Right) */}
        <div className="flex flex-col lg:flex-row gap-3 md:gap-3.5 w-full">
          {/* CARD 1: Your Interests */}
          <div className="flex-1 min-w-0 rounded-[24px] bg-[#140728]/70 backdrop-blur-md border border-[#9d4edd]/35 p-3.5 md:p-4.5 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_20px_rgba(157,78,221,0.12)] flex flex-col justify-between min-h-[145px]">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5.5 h-5.5 rounded-lg bg-[#a855f7]/20 flex items-center justify-center text-[#c084fc] shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2a3 3 0 100 6 3 3 0 000-6zm-7 8a3 3 0 100 6 3 3 0 000-6zm14 0a3 3 0 100 6 3 3 0 000-6zm-7 8a3 3 0 100 6 3 3 0 000-6z" />
                </svg>
              </div>
              <h2 className="text-white font-bold text-[15.5px] md:text-[16.5px] tracking-tight">
                Your Interests
              </h2>
              <span className="text-[#bda4eb] text-[12.5px] font-normal">
                (Select multiple)
              </span>
            </div>

            {/* Interest Chips: STRICT TWO-ROW STRUCTURE matching Image 1 */}
            <div className="flex flex-col gap-2 my-auto">
              {/* Row 1: Anime, Gaming, Music, Movies, Tech */}
              <div className="flex flex-wrap items-center gap-2">
                {CHIPS_ROW_1.map((interest) => {
                  const isSelected = preferences.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-1.8 text-[12.5px] md:text-[13px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                        isSelected
                          ? "bg-gradient-to-r from-[#7c3aed] to-[#c026d3] text-white shadow-[0_0_16px_rgba(192,38,211,0.5)] border border-[#e879f9]/70 scale-[1.02]"
                          : "bg-[#250f44]/75 hover:bg-[#34165e]/85 text-[#e5d6fc] border border-[#7c3aed]/35 hover:border-[#a855f7]/60 hover:scale-[1.01]"
                      }`}
                    >
                      <span>{interest}</span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 stroke-[2.8] text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Coding, Art, Photography, Editing, + Add, plus any custom additions */}
              <div className="flex flex-wrap items-center gap-2">
                {CHIPS_ROW_2.map((interest) => {
                  const isSelected = preferences.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-1.8 text-[12.5px] md:text-[13px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                        isSelected
                          ? "bg-gradient-to-r from-[#7c3aed] to-[#c026d3] text-white shadow-[0_0_16px_rgba(192,38,211,0.5)] border border-[#e879f9]/70 scale-[1.02]"
                          : "bg-[#250f44]/75 hover:bg-[#34165e]/85 text-[#e5d6fc] border border-[#7c3aed]/35 hover:border-[#a855f7]/60 hover:scale-[1.01]"
                      }`}
                    >
                      <span>{interest}</span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 stroke-[2.8] text-white" />
                      )}
                    </button>
                  );
                })}

                {/* Custom User Interests */}
                {preferences.customInterests
                  .filter((ci) => !CHIPS_ROW_1.includes(ci) && !CHIPS_ROW_2.includes(ci))
                  .map((custom) => {
                    const isSelected = preferences.interests.includes(custom);
                    return (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => toggleInterest(custom)}
                        className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-1.8 text-[12.5px] md:text-[13px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                          isSelected
                            ? "bg-gradient-to-r from-[#7c3aed] to-[#c026d3] text-white shadow-[0_0_16px_rgba(192,38,211,0.5)] border border-[#e879f9]/70 scale-[1.02]"
                            : "bg-[#250f44]/75 hover:bg-[#34165e]/85 text-[#e5d6fc] border border-[#7c3aed]/35 hover:border-[#a855f7]/60 hover:scale-[1.01]"
                        }`}
                      >
                        <span>{custom}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 stroke-[2.8] text-white" />
                        )}
                      </button>
                    );
                  })}

                {/* + Add Custom Interest Button / Input */}
                {isAddingInterest ? (
                  <form
                    onSubmit={handleAddCustomInterest}
                    className="flex items-center gap-1.5 bg-[#250f44] border border-[#a855f7] rounded-full px-2.5 py-1"
                  >
                    <input
                      type="text"
                      value={customInterestInput}
                      onChange={(e) => setCustomInterestInput(e.target.value)}
                      placeholder="Type interest..."
                      autoFocus
                      className="bg-transparent text-[12.5px] text-white font-medium outline-none w-24 md:w-28 placeholder:text-[#907ea8]"
                    />
                    <button
                      type="submit"
                      className="w-5 h-5 rounded-full bg-[#a855f7] text-white flex items-center justify-center hover:bg-[#9333ea]"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingInterest(false)}
                      className="w-5 h-5 rounded-full bg-[#3d186c] text-[#ded0f8] flex items-center justify-center hover:bg-[#4d1f88]"
                    >
                      <X className="w-3 h-3 stroke-[2.5]" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddingInterest(true)}
                    className="rounded-full px-3.5 py-1.5 md:px-4 md:py-1.8 text-[12.5px] md:text-[13px] font-semibold border border-dashed border-[#a855f7] text-[#c084fc] bg-[#250f44]/50 hover:bg-[#34165e]/70 transition-all flex items-center gap-1 focus:outline-none hover:scale-[1.01]"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CARD 2: Looking For */}
          <div className="w-full lg:w-[360px] xl:w-[385px] flex-shrink-0 rounded-[24px] bg-[#140728]/70 backdrop-blur-md border border-[#9d4edd]/35 p-3.5 md:p-4.5 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_20px_rgba(157,78,221,0.12)] flex flex-col justify-between min-h-[145px]">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-5 h-5 text-[#c084fc] fill-[#c084fc] drop-shadow-[0_0_8px_rgba(192,132,252,0.6)]" />
              <h2 className="text-white font-bold text-[15.5px] md:text-[16.5px] tracking-tight">
                Looking For
              </h2>
            </div>

            {/* Three Large Selectable Choice Cards */}
            <div className="grid grid-cols-3 gap-2.5 my-auto">
              {LOOKING_FOR_OPTIONS.map((opt) => {
                const isSelected = preferences.lookingFor === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLookingFor(opt.id)}
                    className={`rounded-[18px] py-3 px-2 md:py-3.5 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 focus:outline-none ${
                      isSelected
                        ? "border-2 border-[#a855f7] bg-gradient-to-b from-[#3d166c]/90 to-[#270e48]/95 text-white shadow-[0_0_20px_rgba(168,85,247,0.45)] scale-[1.02]"
                        : "border border-[#7c3aed]/25 bg-[#200b3e]/60 hover:bg-[#2c1252]/75 text-[#cbb5f8] hover:scale-[1.01]"
                    }`}
                  >
                    {opt.icon === "heart" && (
                      <Heart
                        className={`w-6 h-6 ${
                          isSelected
                            ? "text-[#e879f9] fill-[#e879f9] drop-shadow-[0_0_8px_rgba(232,121,249,0.7)]"
                            : "text-[#a78bfa]"
                        }`}
                      />
                    )}
                    {opt.icon === "users" && (
                      <Users
                        className={`w-6 h-6 ${
                          isSelected
                            ? "text-[#e879f9] drop-shadow-[0_0_8px_rgba(232,121,249,0.7)]"
                            : "text-[#a78bfa]"
                        }`}
                      />
                    )}
                    {opt.icon === "chat" && (
                      <MessageCircle
                        className={`w-6 h-6 ${
                          isSelected
                            ? "text-[#e879f9] drop-shadow-[0_0_8px_rgba(232,121,249,0.7)]"
                            : "text-[#a78bfa]"
                        }`}
                      />
                    )}
                    <span
                      className={`text-[12px] font-bold tracking-tight text-center ${
                        isSelected ? "text-white" : "text-[#cbb5f8]"
                      }`}
                    >
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* LOWER ROW: Language + Age Range + Vibe / Personality (Three Equal Columns) */}
        <div
          ref={dropdownRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-3.5 w-full relative"
        >
          {/* Card A: Language */}
          <div className="relative rounded-[22px] bg-[#140728]/70 backdrop-blur-md border border-[#9d4edd]/35 p-3.5 md:p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between min-h-[105px]">
            <div className="flex items-center gap-2 mb-1.5">
              <Globe className="w-4.5 h-4.5 text-[#c084fc]" />
              <h3 className="text-white font-bold text-[14.5px] md:text-[15px] tracking-tight">
                Language
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "language" ? null : "language")
              }
              className="w-full rounded-xl bg-[#230e44]/80 hover:bg-[#30145c]/90 border border-[#7c3aed]/35 px-3.5 py-2 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#c084fc]" />
                <span className="text-white font-semibold text-[13.5px]">
                  {preferences.language}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#a78bfa] transition-transform duration-200 ${
                  openDropdown === "language" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "language" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#1e0a3c] border border-[#a855f7]/60 rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.8)] py-1.5 max-h-48 overflow-y-auto">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setLanguage(lang);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#34165e] transition-colors ${
                      preferences.language === lang
                        ? "text-[#e879f9] bg-[#2d1154]"
                        : "text-[#ded0f8]"
                    }`}
                  >
                    <span>{lang}</span>
                    {preferences.language === lang && (
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Card B: Age Range */}
          <div className="relative rounded-[22px] bg-[#140728]/70 backdrop-blur-md border border-[#9d4edd]/35 p-3.5 md:p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between min-h-[105px]">
            <div className="flex items-center gap-2 mb-1.5">
              <Users className="w-4.5 h-4.5 text-[#c084fc]" />
              <h3 className="text-white font-bold text-[14.5px] md:text-[15px] tracking-tight">
                Age Range
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "age" ? null : "age")
              }
              className="w-full rounded-xl bg-[#230e44]/80 hover:bg-[#30145c]/90 border border-[#7c3aed]/35 px-3.5 py-2 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#c084fc]" />
                <span className="text-white font-semibold text-[13.5px]">
                  {preferences.ageRange}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#a78bfa] transition-transform duration-200 ${
                  openDropdown === "age" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "age" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#1e0a3c] border border-[#a855f7]/60 rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.8)] py-1.5 max-h-48 overflow-y-auto">
                {AGE_RANGE_OPTIONS.map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => {
                      setAgeRange(range);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#34165e] transition-colors ${
                      preferences.ageRange === range
                        ? "text-[#e879f9] bg-[#2d1154]"
                        : "text-[#ded0f8]"
                    }`}
                  >
                    <span>{range}</span>
                    {preferences.ageRange === range && (
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Card C: Vibe / Personality */}
          <div className="relative rounded-[22px] bg-[#140728]/70 backdrop-blur-md border border-[#9d4edd]/35 p-3.5 md:p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between min-h-[105px]">
            <div className="flex items-center gap-2 mb-1.5">
              <Zap className="w-4.5 h-4.5 text-[#c084fc]" />
              <h3 className="text-white font-bold text-[14.5px] md:text-[15px] tracking-tight">
                Vibe / Personality
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "vibe" ? null : "vibe")
              }
              className="w-full rounded-xl bg-[#230e44]/80 hover:bg-[#30145c]/90 border border-[#7c3aed]/35 px-3.5 py-2 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#c084fc]" />
                <span className="text-white font-semibold text-[13.5px]">
                  {preferences.vibe}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#a78bfa] transition-transform duration-200 ${
                  openDropdown === "vibe" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "vibe" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#1e0a3c] border border-[#a855f7]/60 rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.8)] py-1.5 max-h-48 overflow-y-auto">
                {VIBE_OPTIONS.map((vibe) => (
                  <button
                    key={vibe}
                    type="button"
                    onClick={() => {
                      setVibe(vibe);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#34165e] transition-colors ${
                      preferences.vibe === vibe
                        ? "text-[#e879f9] bg-[#2d1154]"
                        : "text-[#ded0f8]"
                    }`}
                  >
                    <span>{vibe}</span>
                    {preferences.vibe === vibe && (
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. Bottom-Right Continue Button
          ========================================================================= */}
      <div className="relative z-10 w-full flex items-center justify-end pt-1 pb-1">
        <button
          type="button"
          onClick={handleContinueClick}
          className="group relative px-9 py-3 md:px-11 md:py-3.5 rounded-full bg-gradient-to-r from-[#6e22dd] via-[#9333ea] to-[#eb44bf] hover:from-[#7c32e9] hover:via-[#a855f7] hover:to-[#f456cb] text-white font-bold text-[15.5px] md:text-[16.5px] tracking-wide shadow-[0_0_28px_rgba(147,51,234,0.7),0_0_48px_rgba(235,68,191,0.4)] hover:shadow-[0_0_38px_rgba(147,51,234,0.9),0_0_60px_rgba(235,68,191,0.55)] ring-1 ring-white/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>Continue</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* =========================================================================
          6. Interactive Toast Feedback Notification
          ========================================================================= */}
      {toastMessage && (
        <div
          role="status"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#1A0C35]/95 border border-[#8B35FF]/70 text-white text-[13px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_24px_rgba(139,53,255,0.4)] backdrop-blur-md flex items-center gap-2 animate-bounce"
        >
          <Sparkles className="w-4 h-4 text-[#DFFF68] fill-[#DFFF68] flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
