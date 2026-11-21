"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  User,
  Pencil,
  Compass,
  Plus,
  Flame,
  Star,
  Activity,
  Headphones,
  Clapperboard,
  Gamepad2,
  Link2,
  X,
} from "lucide-react";
import { UserProfile } from "@/types/profile";

interface ProfileRightSidebarProps {
  profile: UserProfile;
  onEditAboutClick: () => void;
  onEditInterestsClick: () => void;
  onAddInterest: (interest: string) => void;
  onRemoveInterest: (interest: string) => void;
  onViewBadgesClick: () => void;
  onAddLinkClick: () => void;
}

export function ProfileRightSidebar({
  profile,
  onEditAboutClick,
  onEditInterestsClick,
  onAddInterest,
  onRemoveInterest,
  onViewBadgesClick,
  onAddLinkClick,
}: ProfileRightSidebarProps) {
  const [isAddingInterest, setIsAddingInterest] = useState(false);
  const [newInterestInput, setNewInterestInput] = useState("");

  const handleInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newInterestInput.trim()) {
      onAddInterest(newInterestInput.trim());
      setNewInterestInput("");
      setIsAddingInterest(false);
    }
  };

  return (
    <aside
      className="w-full flex flex-col gap-3 select-none pb-2"
      aria-label="Profile Information Panel"
    >
      {/* =========================================================================
          1. About Me Card (~150px height, light lavender styling)
          ========================================================================= */}
      <section className="relative w-full h-[150px] bg-white border border-haven-border/60 rounded-[24px] p-4 shadow-[0_4px_24px_rgba(118,85,255,0.06)] overflow-hidden flex flex-col justify-between">
        {/* Torii Gate Japanese Watermark in corner */}
        <div className="absolute -bottom-2 -right-2 w-20 h-16 opacity-20 pointer-events-none">
          <Image
            src="/images/profile/torii_watermark_high.png"
            alt="Watermark"
            fill
            className="object-contain"
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-1.5 text-haven-text">
            <User className="w-4 h-4 text-haven-primary" />
            <h3 className="text-[13.5px] font-bold tracking-tight">About Me</h3>
          </div>
          <button
            onClick={onEditAboutClick}
            className="p-1.5 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Edit About Me"
            aria-label="Edit About Me"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content with comfortable line spacing */}
        <p className="text-[12.5px] font-medium text-haven-secondary leading-relaxed relative z-10 line-clamp-4">
          {profile.about}
        </p>
      </section>

      {/* =========================================================================
          2. Interests Card (~150px height, comfortable chip spacing)
          ========================================================================= */}
      <section className="relative w-full h-[150px] bg-white border border-haven-border/60 rounded-[24px] p-4 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-haven-text">
            <Compass className="w-4 h-4 text-haven-primary" />
            <h3 className="text-[13.5px] font-bold tracking-tight">Interests</h3>
          </div>
          <button
            onClick={onEditInterestsClick}
            className="p-1.5 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Manage Interests"
            aria-label="Manage Interests"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Chips List with spacious wrapping */}
        <div className="flex flex-wrap gap-2 content-start overflow-y-auto no-scrollbar py-0.5">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="px-3.5 py-1.5 rounded-full bg-haven-primary-subtle border border-haven-border/60 text-[12px] font-semibold text-haven-text hover:border-haven-primary hover:bg-[#EDE8FD] transition-colors flex items-center gap-1.5 group"
            >
              <span>{interest}</span>
              <button
                onClick={() => onRemoveInterest(interest)}
                className="opacity-0 group-hover:opacity-100 text-haven-secondary hover:text-haven-pink transition-opacity"
                title={`Remove ${interest}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {/* + Add Interest Button or Inline Input */}
          {isAddingInterest ? (
            <form onSubmit={handleInterestSubmit} className="inline-flex">
              <input
                type="text"
                autoFocus
                value={newInterestInput}
                onChange={(e) => setNewInterestInput(e.target.value)}
                onBlur={() => {
                  if (!newInterestInput.trim()) setIsAddingInterest(false);
                }}
                placeholder="New interest..."
                className="px-3 py-1.5 rounded-full bg-white border border-haven-primary text-[12px] text-haven-text focus:outline-none w-28"
              />
            </form>
          ) : (
            <button
              onClick={() => setIsAddingInterest(true)}
              className="px-3.5 py-1.5 rounded-full bg-white border border-dashed border-haven-primary/50 hover:border-haven-primary text-[12px] font-semibold text-haven-primary hover:bg-haven-primary-subtle transition-all flex items-center gap-1.5 focus:outline-none"
              title="Add Interest"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add</span>
            </button>
          )}
        </div>
      </section>

      {/* =========================================================================
          3. Streaks & Badges (Side by Side ~126px height)
          ========================================================================= */}
      <div className="grid grid-cols-2 gap-2.5 lg:gap-3 w-full h-[126px]">
        {/* Left Box: Streaks */}
        <section className="relative h-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 lg:p-4 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex items-center justify-between overflow-hidden">
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-haven-text mb-1">
              <Flame className="w-4 h-4 text-[#FF729E] fill-[#FF729E]" />
              <span className="text-[12px] font-bold">Streaks</span>
            </div>
            <span className="text-[21px] font-black text-haven-text tracking-tight block leading-tight">
              {profile.streaks.days} Days
            </span>
            <span className="text-[10.5px] font-medium text-haven-secondary block leading-tight mt-1">
              {profile.streaks.label}
            </span>
          </div>

          {/* Large Glowing Purple Flame Artwork (Transparent Alpha PNG) */}
          <div className="relative w-10 h-11 flex-shrink-0 animate-pulse">
            <Image
              src="/images/profile/streak_flame_transparent.png"
              alt="Streaks Flame"
              fill
              className="object-contain drop-shadow-[0_2px_8px_rgba(118,85,255,0.35)]"
            />
          </div>
        </section>

        {/* Right Box: Badges */}
        <section className="relative h-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 lg:p-4 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-haven-text">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-[12px] font-bold">Badges</span>
            </div>
            <button
              onClick={onViewBadgesClick}
              className="text-[10.5px] font-semibold text-haven-primary hover:text-haven-primary-hover transition-colors"
            >
              View All &gt;
            </button>
          </div>

          {/* 3 Circular Badge Tokens (Enlarged ~38px each, unclipped) */}
          <div className="flex items-center gap-2 justify-around">
            {profile.badges.slice(0, 3).map((badge) => (
              <div
                key={badge.id}
                onClick={onViewBadgesClick}
                className="relative w-9 h-9 lg:w-10 lg:h-10 rounded-full overflow-hidden cursor-pointer hover:scale-110 transition-transform shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex-shrink-0"
                title={`${badge.name} (${badge.rarity})`}
              >
                <Image
                  src={badge.icon}
                  alt={badge.name}
                  fill
                  className="object-contain"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* =========================================================================
          4. Currently Card (Compact 3-column horizontal arrangement matching Image 1)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-1.5 text-haven-text mb-2.5">
          <Activity className="w-4 h-4 text-haven-primary" />
          <h3 className="text-[13px] font-bold tracking-tight">Currently</h3>
        </div>

        {/* 3 Activity Columns */}
        <div className="grid grid-cols-3 gap-2">
          {/* Listening */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1.5 text-haven-secondary mb-1.5">
              <Headphones className="w-3 h-3 text-haven-primary flex-shrink-0" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Listening
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-[34px] h-[34px] rounded-lg overflow-hidden flex-shrink-0 shadow-2xs">
                <Image
                  src={profile.currently.listening.icon || "/images/profile/thumb_listening.png"}
                  alt={profile.currently.listening.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11.5px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.listening.title}
                </span>
                <span className="text-[9.5px] text-haven-secondary truncate block leading-tight mt-0.5">
                  {profile.currently.listening.subtitle}
                </span>
              </div>
              <div className="w-4.5 h-4.5 rounded-full bg-haven-primary/10 hover:bg-haven-primary hover:text-white text-haven-primary flex items-center justify-center flex-shrink-0 transition-colors">
                <span className="text-[8px] ml-0.5">▶</span>
              </div>
            </div>
          </div>

          {/* Watching */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1.5 text-haven-secondary mb-1.5">
              <Clapperboard className="w-3 h-3 text-amber-500 flex-shrink-0" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Watching
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-[34px] h-[34px] rounded-lg overflow-hidden flex-shrink-0 shadow-2xs">
                <Image
                  src={profile.currently.watching.icon || "/images/profile/thumb_watching.png"}
                  alt={profile.currently.watching.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11.5px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.watching.title}
                </span>
                <span className="text-[9.5px] text-haven-secondary truncate block leading-tight mt-0.5">
                  {profile.currently.watching.subtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Playing */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1.5 text-haven-secondary mb-1.5">
              <Gamepad2 className="w-3 h-3 text-rose-500 flex-shrink-0" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Playing
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-[34px] h-[34px] rounded-lg overflow-hidden flex-shrink-0 shadow-2xs">
                <Image
                  src={profile.currently.playing.icon || "/images/profile/thumb_playing.png"}
                  alt={profile.currently.playing.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11.5px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.playing.title}
                </span>
                <div className="flex items-center gap-1 mt-0.5 leading-tight">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_#10B981] flex-shrink-0" />
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">
                    {profile.currently.playing.subtitle}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. Links Card (~150px height, spacious 4-column horizontal arrangement)
          ========================================================================= */}
      <section className="relative w-full h-[150px] bg-white border border-haven-border/60 rounded-[24px] p-4 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-haven-text">
            <Link2 className="w-4 h-4 text-haven-primary" />
            <h3 className="text-[13.5px] font-bold tracking-tight">Links</h3>
          </div>
          <button
            onClick={onAddLinkClick}
            className="p-1.5 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Manage Links"
            aria-label="Manage Links"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Social Link Items (GitHub, YouTube, Instagram, + Add Link) */}
        <div className="grid grid-cols-4 gap-2.5 h-[92px]">
          {/* GitHub */}
          <a
            href="https://github.com/kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle/80 border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2.5 flex flex-col items-center justify-center text-center group transition-all h-full"
            title="Open GitHub"
          >
            <div className="w-8 h-8 rounded-xl bg-white/80 group-hover:bg-[#21183B] flex items-center justify-center mb-1 transition-colors shadow-2xs">
              <svg
                className="w-4.5 h-4.5 fill-[#21183B] group-hover:fill-white transition-colors"
                viewBox="0 0 24 24"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              GitHub
            </span>
          </a>

          {/* YouTube */}
          <a
            href="https://youtube.com/@kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle/80 border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2.5 flex flex-col items-center justify-center text-center group transition-all h-full"
            title="Open YouTube"
          >
            <div className="w-8 h-8 rounded-xl bg-white/80 group-hover:bg-red-500 flex items-center justify-center mb-1 transition-colors shadow-2xs">
              <svg
                className="w-4.5 h-4.5 fill-red-500 group-hover:fill-white transition-colors"
                viewBox="0 0 24 24"
              >
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              YouTube
            </span>
          </a>

          {/* Instagram */}
          <a
            href="https://instagram.com/kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle/80 border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2.5 flex flex-col items-center justify-center text-center group transition-all h-full"
            title="Open Instagram"
          >
            <div className="w-8 h-8 rounded-xl bg-white/80 group-hover:bg-gradient-to-tr group-hover:from-amber-500 group-hover:via-pink-500 group-hover:to-purple-500 flex items-center justify-center mb-1 transition-colors shadow-2xs">
              <svg
                className="w-4.5 h-4.5 fill-pink-500 group-hover:fill-white transition-colors"
                viewBox="0 0 24 24"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              Instagram
            </span>
          </a>

          {/* + Add Link */}
          <button
            onClick={onAddLinkClick}
            className="bg-white border border-dashed border-haven-primary/50 hover:border-haven-primary hover:bg-haven-primary-subtle rounded-2xl p-2.5 flex flex-col items-center justify-center text-center group transition-all h-full focus:outline-none"
            title="Add Custom Link"
          >
            <div className="w-8 h-8 rounded-xl bg-haven-primary-subtle group-hover:bg-haven-primary text-haven-primary group-hover:text-white flex items-center justify-center mb-1 transition-colors">
              <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
            </div>
            <span className="text-[11px] font-bold text-haven-primary transition-colors">
              Add Link
            </span>
          </button>
        </div>
      </section>

      {/* =========================================================================
          6. Reserved Rectangular Section (~160px height, completely empty interior)
          ========================================================================= */}
      <section
        className="relative w-full h-[160px] rounded-[24px] border border-dashed border-[#8B35FF]/25 bg-gradient-to-b from-white/40 to-haven-primary-subtle/20 shadow-[0_4px_24px_rgba(118,85,255,0.03)] overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Decorative corner-edge accents (small corner strokes) */}
        {/* Top-Left */}
        <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#8B35FF]/40 rounded-tl-sm pointer-events-none" />
        {/* Top-Right */}
        <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#8B35FF]/40 rounded-tr-sm pointer-events-none" />
        {/* Bottom-Left */}
        <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#8B35FF]/40 rounded-bl-sm pointer-events-none" />
        {/* Bottom-Right */}
        <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#8B35FF]/40 rounded-br-sm pointer-events-none" />
      </section>
    </aside>
  );
}
