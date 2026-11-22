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

    setToastMessage("Vibe saved! Preferences stored for Panel 3 (Preferences)... ✨");
    setTimeout(() => {
      setToastMessage(null);
      if (onContinue) {
        onContinue();
      }
    }, 2800);
  };

  return (
    <div
      className="relative flex-1 h-full rounded-[28px] overflow-hidden border border-[#382361]/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none flex flex-col justify-between px-5 md:px-7 lg:px-9 py-4 md:py-5 lg:py-6 overflow-y-auto"
      style={{
        background:
          "linear-gradient(180deg, #150d28 0%, #1c1135 15%, #301754 32%, #4d1f7e 48%, #7942b0 66%, #a978dc 82%, #ceb0f4 92%, #e5d7fc 100%)",
      }}
      aria-label="SPARK Set Your Vibe"
    >
      {/* =========================================================================
          1. Atmosphere Layer: Pure CSS Atmospheric Cloud Puffs & Subtle Lighting
          (No oversized images, no horizontal banding, no rectangular artifacts)
          ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Soft radial glow at bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[45%] opacity-40 blur-3xl pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 50% 100%, #d8b8ff 0%, #a855f7 40%, transparent 80%)",
          }}
        />

        {/* Ambient bottom-left anime clouds */}
        <div className="absolute -bottom-10 -left-10 w-[420px] h-[180px] bg-[#c39ff6]/30 rounded-full blur-2xl" />
        <div className="absolute -bottom-14 left-[15%] w-[380px] h-[160px] bg-[#d9c0fa]/35 rounded-full blur-2xl" />
        <div className="absolute -bottom-8 left-[35%] w-[340px] h-[140px] bg-[#cca8f7]/25 rounded-full blur-2xl" />

        {/* Floating Sparkle Stars */}
        <div className="absolute top-[8%] left-[24%] text-[#ff71ce] text-base animate-pulse" style={{ animationDuration: "3s" }}>
          ✦
        </div>
        <div className="absolute top-[38%] left-[2%] text-[#d946ef] text-sm animate-pulse" style={{ animationDuration: "4s" }}>
          ✦
        </div>
        <div className="absolute bottom-[14%] left-[7%] text-[#a855f7] text-lg animate-pulse" style={{ animationDuration: "3.5s" }}>
          ✦
        </div>
        <div className="absolute bottom-[8%] left-[32%] text-[#e879f9] text-base animate-pulse" style={{ animationDuration: "4.5s" }}>
          ✦
        </div>
      </div>

      {/* =========================================================================
          2. Top Header Row: SPARK Branding (Left), Stepper (Center), Straw-Hat Skull (Right)
          ========================================================================= */}
      <div className="relative z-10 w-full flex items-start justify-between">
        {/* SPARK Branding (Top-Left) */}
        <button
          onClick={handleBack}
          title="Return to SPARK Home"
          className="group flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-xl transition-transform hover:scale-105 active:scale-95 text-left"
        >
          <div className="relative w-[130px] md:w-[145px] h-[36px] md:h-[40px]">
            <Image
              src="/images/spark/spark_vibe_logo_master.png"
              alt="SPARK ✨"
              fill
              priority
              className="object-contain object-left drop-shadow-[0_0_18px_rgba(168,85,247,0.75)]"
            />
          </div>
        </button>

        {/* Three-Step Progress Indicator (Top-Center) */}
        <div className="flex items-center">
          {/* Step 1 Column */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#7322e7] border-2 border-[#d8b4fe] text-white font-bold text-[13.5px] md:text-[14px] flex items-center justify-center shadow-[0_0_18px_rgba(192,132,252,0.9),0_0_8px_rgba(115,34,231,0.8)]">
              1
            </div>
            <span className="text-white font-semibold text-[12px] md:text-[13px] mt-1.5 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] whitespace-nowrap">
              Your Vibe
            </span>
          </div>

          {/* Line 1-2 */}
          <div className="flex items-center w-20 md:w-28 lg:w-36 mb-6 px-1">
            <div className="h-[3px] w-1/2 bg-gradient-to-r from-[#d8b4fe] to-[#8b5cf6] shadow-[0_0_10px_rgba(216,180,254,0.7)] rounded-l-full" />
            <div className="h-[3px] w-1/2 bg-[#3b235b] rounded-r-full" />
          </div>

          {/* Step 2 Column */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#271543] border border-[#553482] text-[#ab97db] font-semibold text-[13.5px] md:text-[14px] flex items-center justify-center">
              2
            </div>
            <span className="text-[#ab97db] font-medium text-[12px] md:text-[13px] mt-1.5 whitespace-nowrap">
              Preferences
            </span>
          </div>

          {/* Line 2-3 */}
          <div className="flex items-center w-20 md:w-28 lg:w-36 mb-6 px-1">
            <div className="h-[3px] w-full bg-[#3b235b] rounded-full" />
          </div>

          {/* Step 3 Column */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#271543] border border-[#553482] text-[#ab97db] font-semibold text-[13.5px] md:text-[14px] flex items-center justify-center">
              3
            </div>
            <span className="text-[#ab97db] font-medium text-[12px] md:text-[13px] mt-1.5 whitespace-nowrap">
              Ready
            </span>
          </div>
        </div>

        {/* Straw-Hat Jolly Roger Artwork (Top-Right) */}
        <div className="relative w-[130px] md:w-[155px] h-[80px] md:h-[95px] pointer-events-none">
          <Image
            src="/images/spark/spark_strawhat_master.png"
            alt="Straw Hat Jolly Roger"
            fill
            priority
            className="object-contain object-right-top drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
          />
        </div>
      </div>

      {/* =========================================================================
          3. Main Heading & Subtitle
          ========================================================================= */}
      <div className="relative z-10 text-center px-4 my-2 md:my-3">
        <h1 className="text-white font-black text-[27px] md:text-[31px] lg:text-[34px] tracking-tight leading-tight flex items-center justify-center gap-1.5 drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)]">
          <span>Set Your Vibe</span>
          <span className="text-[#ff52b1] drop-shadow-[0_0_16px_rgba(255,82,177,0.85)]">
            ✨
          </span>
        </h1>
        <p className="text-[#e2d6fb] text-[13px] md:text-[14.5px] font-normal mt-1 tracking-normal drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
          Tell us what you&apos;re into, so we can find the right vibe for you.
        </p>
      </div>

      {/* =========================================================================
          4. Content Cards Grid
          - Upper Row: Your Interests (Left) + Looking For (Right)
          - Lower Row: Language + Age Range + Vibe / Personality (Three Equal Columns)
          ========================================================================= */}
      <div className="relative z-10 w-full max-w-[1280px] mx-auto flex flex-col gap-3.5 md:gap-4 my-auto">
        {/* UPPER ROW: Your Interests (~57%) + Looking For (~43%) */}
        <div className="flex flex-col lg:flex-row gap-3.5 md:gap-4 w-full">
          {/* CARD 1: Your Interests */}
          <div className="flex-1 min-w-0 rounded-[24px] bg-[#f8f2ff]/90 backdrop-blur-md border border-[#dfcbf9] p-4 md:p-5 shadow-[0_10px_28px_rgba(88,37,148,0.12)] flex flex-col justify-between min-h-[165px]">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-5.5 h-5.5 rounded-lg bg-[#7c3aed]/15 flex items-center justify-center text-[#7c3aed]">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2a3 3 0 100 6 3 3 0 000-6zm-7 8a3 3 0 100 6 3 3 0 000-6zm14 0a3 3 0 100 6 3 3 0 000-6zm-7 8a3 3 0 100 6 3 3 0 000-6z" />
                </svg>
              </div>
              <h2 className="text-[#1e1039] font-bold text-[16px] md:text-[17px] tracking-tight">
                Your Interests
              </h2>
              <span className="text-[#7e6e9b] text-[12.5px] md:text-[13px] font-normal">
                (Select multiple)
              </span>
            </div>

            {/* Interest Chips: STRICT TWO-ROW STRUCTURE matching Image 1 */}
            <div className="flex flex-col gap-2.5 my-auto">
              {/* Row 1: Anime, Gaming, Music, Movies, Tech */}
              <div className="flex flex-wrap items-center gap-2">
                {CHIPS_ROW_1.map((interest) => {
                  const isSelected = preferences.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-2 text-[12.5px] md:text-[13.5px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                        isSelected
                          ? "bg-gradient-to-r from-[#6b25e2] to-[#8d5cf6] text-white shadow-[0_4px_14px_rgba(110,39,228,0.4)] border border-[#a855f7]/60 scale-[1.02]"
                          : "bg-[#eee3fc]/80 hover:bg-[#e4d4fa] text-[#241344] border border-[#d8c0f6] hover:border-[#9333ea]/50 hover:scale-[1.01]"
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
                      className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-2 text-[12.5px] md:text-[13.5px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                        isSelected
                          ? "bg-gradient-to-r from-[#6b25e2] to-[#8d5cf6] text-white shadow-[0_4px_14px_rgba(110,39,228,0.4)] border border-[#a855f7]/60 scale-[1.02]"
                          : "bg-[#eee3fc]/80 hover:bg-[#e4d4fa] text-[#241344] border border-[#d8c0f6] hover:border-[#9333ea]/50 hover:scale-[1.01]"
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
                        className={`rounded-full px-3.5 py-1.5 md:px-4 md:py-2 text-[12.5px] md:text-[13.5px] font-semibold transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                          isSelected
                            ? "bg-gradient-to-r from-[#6b25e2] to-[#8d5cf6] text-white shadow-[0_4px_14px_rgba(110,39,228,0.4)] border border-[#a855f7]/60 scale-[1.02]"
                            : "bg-[#eee3fc]/80 hover:bg-[#e4d4fa] text-[#241344] border border-[#d8c0f6] hover:border-[#9333ea]/50 hover:scale-[1.01]"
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
                    className="flex items-center gap-1.5 bg-[#eee3fc] border border-[#8b5cf6] rounded-full px-2.5 py-1"
                  >
                    <input
                      type="text"
                      value={customInterestInput}
                      onChange={(e) => setCustomInterestInput(e.target.value)}
                      placeholder="Type interest..."
                      autoFocus
                      className="bg-transparent text-[12.5px] md:text-[13px] text-[#241344] font-medium outline-none w-24 md:w-28 placeholder:text-[#907ea8]"
                    />
                    <button
                      type="submit"
                      className="w-5 h-5 rounded-full bg-[#7c3aed] text-white flex items-center justify-center hover:bg-[#6d28d9]"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingInterest(false)}
                      className="w-5 h-5 rounded-full bg-[#d8c0f6] text-[#241344] flex items-center justify-center hover:bg-[#cbb0ef]"
                    >
                      <X className="w-3 h-3 stroke-[2.5]" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddingInterest(true)}
                    className="rounded-full px-3.5 py-1.5 md:px-4 md:py-2 text-[12.5px] md:text-[13.5px] font-semibold border border-dashed border-[#8b5cf6] text-[#7c3aed] bg-purple-50/40 hover:bg-purple-100/70 transition-all flex items-center gap-1 focus:outline-none hover:scale-[1.01]"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CARD 2: Looking For */}
          <div className="w-full lg:w-[380px] xl:w-[410px] flex-shrink-0 rounded-[24px] bg-[#f8f2ff]/90 backdrop-blur-md border border-[#dfcbf9] p-4 md:p-5 shadow-[0_10px_28px_rgba(88,37,148,0.12)] flex flex-col justify-between min-h-[165px]">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2.5">
              <Heart className="w-5 h-5 text-[#7c3aed] fill-[#7c3aed]" />
              <h2 className="text-[#1e1039] font-bold text-[16px] md:text-[17px] tracking-tight">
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
                    className={`rounded-[20px] py-3.5 px-2 md:py-4 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 focus:outline-none ${
                      isSelected
                        ? "border-2 border-[#7c3aed] bg-[#e8d8ff]/95 text-[#1e1039] shadow-[0_0_18px_rgba(124,58,237,0.28)] scale-[1.02]"
                        : "border border-[#e0cbf8] bg-[#f0e4fc]/60 hover:bg-[#e8d8fa] text-[#422963] hover:scale-[1.01]"
                    }`}
                  >
                    {opt.icon === "heart" && (
                      <Heart
                        className={`w-6 h-6 md:w-6.5 md:h-6.5 ${
                          isSelected
                            ? "text-[#7c3aed] fill-[#7c3aed]"
                            : "text-[#583884]"
                        }`}
                      />
                    )}
                    {opt.icon === "users" && (
                      <Users
                        className={`w-6 h-6 md:w-6.5 md:h-6.5 ${
                          isSelected ? "text-[#7c3aed]" : "text-[#583884]"
                        }`}
                      />
                    )}
                    {opt.icon === "chat" && (
                      <MessageCircle
                        className={`w-6 h-6 md:w-6.5 md:h-6.5 ${
                          isSelected ? "text-[#7c3aed]" : "text-[#583884]"
                        }`}
                      />
                    )}
                    <span
                      className={`text-[12px] md:text-[13px] font-bold tracking-tight text-center ${
                        isSelected ? "text-[#1e1039]" : "text-[#422963]"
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

        {/* LOWER ROW: Language + Age Range + Vibe / Personality (Three Aligned Columns) */}
        <div
          ref={dropdownRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-4 w-full relative"
        >
          {/* Card A: Language */}
          <div className="relative rounded-[22px] bg-[#f8f2ff]/90 backdrop-blur-md border border-[#dfcbf9] p-4 md:p-4.5 shadow-[0_10px_28px_rgba(88,37,148,0.12)] flex flex-col justify-between min-h-[115px]">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-4.5 h-4.5 text-[#7c3aed]" />
              <h3 className="text-[#1e1039] font-bold text-[15px] md:text-[15.5px] tracking-tight">
                Language
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "language" ? null : "language")
              }
              className="w-full rounded-xl bg-[#eee3fc]/90 hover:bg-[#e4d4fa] border border-[#d8c0f6] px-3.5 py-2.5 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#7c3aed]" />
                <span className="text-[#1e1039] font-semibold text-[13.5px]">
                  {preferences.language}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#583884] transition-transform duration-200 ${
                  openDropdown === "language" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "language" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#faf5ff] border border-[#d8c0f6] rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.25)] py-1.5 max-h-48 overflow-y-auto">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setLanguage(lang);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#eee3fc] transition-colors ${
                      preferences.language === lang
                        ? "text-[#7c3aed] bg-[#f3e8ff]"
                        : "text-[#241344]"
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
          <div className="relative rounded-[22px] bg-[#f8f2ff]/90 backdrop-blur-md border border-[#dfcbf9] p-4 md:p-4.5 shadow-[0_10px_28px_rgba(88,37,148,0.12)] flex flex-col justify-between min-h-[115px]">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4.5 h-4.5 text-[#7c3aed]" />
              <h3 className="text-[#1e1039] font-bold text-[15px] md:text-[15.5px] tracking-tight">
                Age Range
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "age" ? null : "age")
              }
              className="w-full rounded-xl bg-[#eee3fc]/90 hover:bg-[#e4d4fa] border border-[#d8c0f6] px-3.5 py-2.5 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#7c3aed]" />
                <span className="text-[#1e1039] font-semibold text-[13.5px]">
                  {preferences.ageRange}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#583884] transition-transform duration-200 ${
                  openDropdown === "age" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "age" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#faf5ff] border border-[#d8c0f6] rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.25)] py-1.5 max-h-48 overflow-y-auto">
                {AGE_RANGE_OPTIONS.map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => {
                      setAgeRange(range);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#eee3fc] transition-colors ${
                      preferences.ageRange === range
                        ? "text-[#7c3aed] bg-[#f3e8ff]"
                        : "text-[#241344]"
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
          <div className="relative rounded-[22px] bg-[#f8f2ff]/90 backdrop-blur-md border border-[#dfcbf9] p-4 md:p-4.5 shadow-[0_10px_28px_rgba(88,37,148,0.12)] flex flex-col justify-between min-h-[115px]">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4.5 h-4.5 text-[#7c3aed]" />
              <h3 className="text-[#1e1039] font-bold text-[15px] md:text-[15.5px] tracking-tight">
                Vibe / Personality
              </h3>
            </div>

            {/* Dropdown Trigger */}
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "vibe" ? null : "vibe")
              }
              className="w-full rounded-xl bg-[#eee3fc]/90 hover:bg-[#e4d4fa] border border-[#d8c0f6] px-3.5 py-2.5 flex items-center justify-between text-left transition-all focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#7c3aed]" />
                <span className="text-[#1e1039] font-semibold text-[13.5px]">
                  {preferences.vibe}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#583884] transition-transform duration-200 ${
                  openDropdown === "vibe" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Floating Dropdown Menu */}
            {openDropdown === "vibe" && (
              <div className="absolute top-[102%] left-0 right-0 z-50 bg-[#faf5ff] border border-[#d8c0f6] rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.25)] py-1.5 max-h-48 overflow-y-auto">
                {VIBE_OPTIONS.map((vibe) => (
                  <button
                    key={vibe}
                    type="button"
                    onClick={() => {
                      setVibe(vibe);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] font-semibold flex items-center justify-between hover:bg-[#eee3fc] transition-colors ${
                      preferences.vibe === vibe
                        ? "text-[#7c3aed] bg-[#f3e8ff]"
                        : "text-[#241344]"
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
      <div className="relative z-10 w-full flex items-center justify-end pt-2 md:pt-3">
        <button
          type="button"
          onClick={handleContinueClick}
          className="group relative px-9 py-3 md:px-11 md:py-3.5 rounded-full bg-gradient-to-r from-[#6e22dd] via-[#8f39f3] to-[#eb44bf] hover:from-[#7c32e9] hover:via-[#9d4ef6] hover:to-[#f456cb] text-white font-bold text-[15.5px] md:text-[16.5px] tracking-wide shadow-[0_0_24px_rgba(143,57,243,0.65),0_0_48px_rgba(235,68,191,0.35)] hover:shadow-[0_0_36px_rgba(143,57,243,0.85),0_0_60px_rgba(235,68,191,0.5)] ring-1 ring-white/30 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
