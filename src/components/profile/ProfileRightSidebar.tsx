"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Copy,
  Check,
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
  const [copiedId, setCopiedId] = useState(false);
  const [isAddingInterest, setIsAddingInterest] = useState(false);
  const [newInterestInput, setNewInterestInput] = useState("");

  const handleCopyHavenId = () => {
    navigator.clipboard.writeText(profile.havenId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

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
      className="w-full flex flex-col gap-2.5 select-none"
      aria-label="Profile Information Panel"
    >
      {/* =========================================================================
          1. HAVEN ID Card (Light PLAYMODE Styling)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)] overflow-hidden group">
        {/* Soft pastel lavender radial gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-haven-primary-subtle via-white to-transparent pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-haven-secondary uppercase block">
              HAVEN ID
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[16px] font-black text-haven-text tracking-widest font-mono">
                {profile.havenId}
              </span>
              <button
                onClick={handleCopyHavenId}
                className="p-1 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
                title="Copy HAVEN ID"
                aria-label="Copy HAVEN ID"
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Futuristic Glowing ID Card Artwork */}
          <div className="relative w-24 h-11 flex-shrink-0">
            <Image
              src="/images/profile/id_card_graphic_master.png"
              alt="HAVEN ID Card"
              fill
              className="object-contain drop-shadow-[0_2px_8px_rgba(118,85,255,0.25)]"
            />
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. About Me Card (Light PLAYMODE Styling)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)] overflow-hidden">
        {/* Torii Gate Japanese Watermark in corner */}
        <div className="absolute -bottom-1 -right-1 w-16 h-14 opacity-20 pointer-events-none">
          <Image
            src="/images/profile/torii_watermark_high.png"
            alt="Watermark"
            fill
            className="object-contain"
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-1.5 relative z-10">
          <div className="flex items-center gap-1.5 text-haven-text">
            <User className="w-3.5 h-3.5 text-haven-primary" />
            <h3 className="text-[13px] font-bold tracking-tight">About Me</h3>
          </div>
          <button
            onClick={onEditAboutClick}
            className="p-1 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Edit About Me"
            aria-label="Edit About Me"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>

        {/* Content */}
        <p className="text-[12px] font-medium text-haven-secondary leading-relaxed relative z-10">
          {profile.about}
        </p>
      </section>

      {/* =========================================================================
          3. Interests Card (Light PLAYMODE Styling)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-haven-text">
            <Compass className="w-3.5 h-3.5 text-haven-primary" />
            <h3 className="text-[13px] font-bold tracking-tight">Interests</h3>
          </div>
          <button
            onClick={onEditInterestsClick}
            className="p-1 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Manage Interests"
            aria-label="Manage Interests"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>

        {/* Chips List */}
        <div className="flex flex-wrap gap-1.5">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="px-3 py-1 rounded-full bg-haven-primary-subtle border border-haven-border/60 text-[11.5px] font-semibold text-haven-text hover:border-haven-primary hover:bg-[#EDE8FD] transition-colors flex items-center gap-1 group"
            >
              <span>{interest}</span>
              <button
                onClick={() => onRemoveInterest(interest)}
                className="opacity-0 group-hover:opacity-100 text-haven-secondary hover:text-haven-pink transition-opacity"
                title={`Remove ${interest}`}
              >
                <X className="w-2.5 h-2.5" />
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
                className="px-2.5 py-1 rounded-full bg-white border border-haven-primary text-[11.5px] text-haven-text focus:outline-none w-28"
              />
            </form>
          ) : (
            <button
              onClick={() => setIsAddingInterest(true)}
              className="px-3 py-1 rounded-full bg-white border border-dashed border-haven-primary/50 hover:border-haven-primary text-[11.5px] font-semibold text-haven-primary hover:bg-haven-primary-subtle transition-all flex items-center gap-1 focus:outline-none"
              title="Add Interest"
            >
              <Plus className="w-3 h-3 stroke-[2.5]" />
              <span>Add</span>
            </button>
          )}
        </div>
      </section>

      {/* =========================================================================
          4. Streaks & Badges (2-Column Mini Row - Light PLAYMODE Styling)
          ========================================================================= */}
      <div className="grid grid-cols-2 gap-2.5 w-full">
        {/* Left Mini Box: Streaks */}
        <section className="relative bg-white border border-haven-border/60 rounded-[24px] p-3 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex items-center justify-between overflow-hidden">
          <div>
            <div className="flex items-center gap-1 text-haven-text mb-0.5">
              <Flame className="w-3.5 h-3.5 text-[#FF729E] fill-[#FF729E]" />
              <span className="text-[11.5px] font-bold">Streaks</span>
            </div>
            <span className="text-[17px] font-black text-haven-text tracking-tight block leading-tight">
              {profile.streaks.days} Days
            </span>
            <span className="text-[10px] font-medium text-haven-secondary block leading-tight mt-0.5">
              {profile.streaks.label}
            </span>
          </div>

          {/* Glowing Purple Flame Artwork (Transparent Alpha PNG) */}
          <div className="relative w-9 h-10 flex-shrink-0 animate-pulse">
            <Image
              src="/images/profile/streak_flame_transparent.png"
              alt="Streaks Flame"
              fill
              className="object-contain drop-shadow-[0_2px_8px_rgba(118,85,255,0.35)]"
            />
          </div>
        </section>

        {/* Right Mini Box: Badges */}
        <section className="relative bg-white border border-haven-border/60 rounded-[24px] p-3 shadow-[0_4px_24px_rgba(118,85,255,0.06)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1 text-haven-text">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-[11.5px] font-bold">Badges</span>
            </div>
            <button
              onClick={onViewBadgesClick}
              className="text-[10px] font-semibold text-haven-primary hover:text-haven-primary-hover transition-colors"
            >
              View All &gt;
            </button>
          </div>

          {/* 3 Circular Badge Tokens (Unclipped full circles) */}
          <div className="flex items-center gap-1.5 justify-around mt-0.5">
            {profile.badges.slice(0, 3).map((badge) => (
              <div
                key={badge.id}
                onClick={onViewBadgesClick}
                className="relative w-8 h-8 rounded-full overflow-hidden cursor-pointer hover:scale-110 transition-transform shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex-shrink-0"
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
          5. Currently Card (Light PLAYMODE Styling - Authentic 3 Columns with Media)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)]">
        {/* Header */}
        <div className="flex items-center gap-1.5 text-haven-text mb-2.5">
          <Activity className="w-3.5 h-3.5 text-haven-primary" />
          <h3 className="text-[13px] font-bold tracking-tight">Currently</h3>
        </div>

        {/* 3 Activity Columns */}
        <div className="grid grid-cols-3 gap-2">
          {/* Listening */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1 text-haven-secondary mb-1.5">
              <Headphones className="w-3 h-3 text-haven-primary" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Listening
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 shadow-xs">
                <Image
                  src={profile.currently.listening.icon || "/images/profile/thumb_listening.png"}
                  alt={profile.currently.listening.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.listening.title}
                </span>
                <span className="text-[9.5px] text-haven-secondary truncate block leading-tight">
                  {profile.currently.listening.subtitle}
                </span>
              </div>
              <div className="w-4 h-4 rounded-full bg-haven-primary/10 text-haven-primary flex items-center justify-center flex-shrink-0">
                <span className="text-[8px] ml-0.5">▶</span>
              </div>
            </div>
          </div>

          {/* Watching */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1 text-haven-secondary mb-1.5">
              <Clapperboard className="w-3 h-3 text-amber-500" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Watching
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 shadow-xs">
                <Image
                  src={profile.currently.watching.icon || "/images/profile/thumb_watching.png"}
                  alt={profile.currently.watching.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.watching.title}
                </span>
                <span className="text-[9.5px] text-haven-secondary truncate block leading-tight">
                  {profile.currently.watching.subtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Playing */}
          <div className="bg-haven-primary-subtle/80 border border-haven-border/50 rounded-2xl p-2 flex flex-col justify-between group hover:bg-[#ECE5FC] transition-colors">
            <div className="flex items-center gap-1 text-haven-secondary mb-1.5">
              <Gamepad2 className="w-3 h-3 text-rose-500" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">
                Playing
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 shadow-xs">
                <Image
                  src={profile.currently.playing.icon || "/images/profile/thumb_playing.png"}
                  alt={profile.currently.playing.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold text-haven-text truncate block leading-tight">
                  {profile.currently.playing.title}
                </span>
                <div className="flex items-center gap-1 leading-tight">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_#10B981]" />
                  <span className="text-[9.5px] text-emerald-600 font-bold">
                    {profile.currently.playing.subtitle}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. Links Card (Light PLAYMODE Styling)
          ========================================================================= */}
      <section className="relative w-full bg-white border border-haven-border/60 rounded-[24px] p-3.5 shadow-[0_4px_24px_rgba(118,85,255,0.06)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-haven-text">
            <Link2 className="w-3.5 h-3.5 text-haven-primary" />
            <h3 className="text-[13px] font-bold tracking-tight">Links</h3>
          </div>
          <button
            onClick={onAddLinkClick}
            className="p-1 rounded-lg text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle transition-colors focus:outline-none"
            title="Manage Links"
            aria-label="Manage Links"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>

        {/* 4 Social Link Items (GitHub, YouTube, Instagram, + Add Link) */}
        <div className="grid grid-cols-4 gap-2">
          {/* GitHub */}
          <a
            href="https://github.com/kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2 flex flex-col items-center justify-center text-center group transition-all"
            title="Open GitHub"
          >
            <svg
              className="w-4 h-4 fill-[#21183B] mb-1 group-hover:scale-110 transition-transform"
              viewBox="0 0 24 24"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span className="text-[10px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              GitHub
            </span>
          </a>

          {/* YouTube */}
          <a
            href="https://youtube.com/@kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2 flex flex-col items-center justify-center text-center group transition-all"
            title="Open YouTube"
          >
            <svg
              className="w-4 h-4 fill-red-500 mb-1 group-hover:scale-110 transition-transform"
              viewBox="0 0 24 24"
            >
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            <span className="text-[10px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              YouTube
            </span>
          </a>

          {/* Instagram */}
          <a
            href="https://instagram.com/kartikphulwari"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-haven-primary-subtle border border-haven-border/50 hover:border-haven-primary hover:bg-white rounded-2xl p-2 flex flex-col items-center justify-center text-center group transition-all"
            title="Open Instagram"
          >
            <svg
              className="w-4 h-4 fill-pink-500 mb-1 group-hover:scale-110 transition-transform"
              viewBox="0 0 24 24"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            <span className="text-[10px] font-bold text-haven-text group-hover:text-haven-primary transition-colors">
              Instagram
            </span>
          </a>

          {/* + Add Link */}
          <button
            onClick={onAddLinkClick}
            className="bg-white border border-dashed border-haven-primary/50 hover:border-haven-primary hover:bg-haven-primary-subtle rounded-2xl p-2 flex flex-col items-center justify-center text-center group transition-all focus:outline-none"
            title="Add Custom Link"
          >
            <Plus className="w-4 h-4 text-haven-primary mb-1 group-hover:scale-110 transition-transform stroke-[2.5]" />
            <span className="text-[10px] font-bold text-haven-primary transition-colors">
              Add Link
            </span>
          </button>
        </div>
      </section>
    </aside>
  );
}
