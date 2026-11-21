"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  Camera,
  Check,
  MapPin,
  GraduationCap,
  Calendar,
  Pencil,
  Share2,
  MoreHorizontal,
} from "lucide-react";
import { UserProfile } from "@/types/profile";
import { StatsArchMeter } from "./StatsArchMeter";

interface ProfileHeaderCardProps {
  profile: UserProfile;
  onEditProfileClick: () => void;
  onShareProfileClick: () => void;
  onMoreOptionsClick: () => void;
  onFansClick: () => void;
  onFavesClick: () => void;
  onPostsClick: () => void;
  onAvatarChange: (newAvatarUrl: string) => void;
  onCoverChange: (newCoverUrl: string) => void;
}

export function ProfileHeaderCard({
  profile,
  onEditProfileClick,
  onShareProfileClick,
  onMoreOptionsClick,
  onFansClick,
  onFavesClick,
  onPostsClick,
  onAvatarChange,
  onCoverChange,
}: ProfileHeaderCardProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onAvatarChange(url);
    }
  };

  const handleCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onCoverChange(url);
    }
  };

  return (
    <section
      className="w-full bg-[#171025] border border-[#382361]/70 rounded-[26px] p-3 shadow-[0_10px_35px_rgba(0,0,0,0.5),0_0_20px_rgba(139,53,255,0.06)] relative overflow-hidden select-none"
      aria-label="Profile Header"
    >
      {/* 1. Cinematic Cover Banner (~205px height, 4.6:1 aspect ratio) */}
      <div className="relative w-full h-[185px] md:h-[205px] rounded-[20px] overflow-hidden group">
        <Image
          src={profile.coverImage}
          alt="Profile cover banner"
          fill
          priority
          className="object-cover object-center group-hover:scale-[1.01] transition-transform duration-500"
        />

        {/* Subtle luminous border overlay on banner */}
        <div className="absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10 pointer-events-none" />

        {/* Change Cover Pill Button */}
        <div className="absolute top-3 right-3 z-10">
          <input
            type="file"
            ref={coverInputRef}
            onChange={handleCoverFile}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => coverInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-purple-400"
            title="Change Cover Banner"
          >
            <Camera className="w-3.5 h-3.5 text-purple-300" />
            <span>Change Cover</span>
          </button>
        </div>
      </div>

      {/* 2. Main Identity & Statistics Split Row */}
      <div className="relative px-3 pt-2 pb-1 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4">
        {/* Left Side: Avatar + Details */}
        <div className="flex items-start gap-4 -mt-[75px] md:-mt-[88px] relative z-10">
          {/* Circular Glowing Avatar (175–185px footprint) */}
          <div className="relative flex-shrink-0 group">
            <div className="w-[145px] h-[145px] md:w-[172px] md:h-[172px] rounded-full p-[3.5px] bg-gradient-to-tr from-[#8B35FF] via-[#D946EF] to-[#8B35FF] shadow-[0_0_35px_rgba(139,53,255,0.7),0_0_15px_rgba(217,70,239,0.5)]">
              <div className="w-full h-full rounded-full overflow-hidden border-[3px] border-[#171025] bg-[#1A112C] relative">
                <Image
                  src={profile.avatar}
                  alt={profile.name}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            </div>

            {/* Avatar Edit Camera Badge */}
            <input
              type="file"
              ref={avatarInputRef}
              onChange={handleAvatarFile}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-[#1F1438] border-2 border-[#8B35FF] hover:bg-[#8B35FF] text-white flex items-center justify-center shadow-lg transition-all group-hover:scale-110 focus:outline-none"
              title="Change Profile Photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Identity Information */}
          <div className="pt-[78px] md:pt-[92px] flex-1 min-w-0">
            {/* Display Name + Verified Badge */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-xl md:text-[25px] font-black text-white tracking-tight leading-tight">
                {profile.name}
              </h1>
              {profile.isVerified && (
                <div
                  className="w-4 h-4 rounded-full bg-gradient-to-tr from-[#8B35FF] to-[#A94DFF] flex items-center justify-center shadow-[0_0_8px_rgba(139,53,255,0.7)] flex-shrink-0"
                  title="Verified Account"
                >
                  <Check className="w-2.5 h-2.5 text-white stroke-[3.5]" />
                </div>
              )}
            </div>

            {/* Handle */}
            <span className="text-[13px] font-semibold text-[#A294C7] block mt-0.5">
              {profile.handle}
            </span>

            {/* Headline / Bio */}
            <p className="text-[12.5px] text-[#D8CDF0] font-normal leading-relaxed mt-1.5 max-w-lg">
              {profile.bio}
            </p>

            {/* Metadata Badges Row */}
            <div className="flex items-center gap-3.5 flex-wrap mt-2 text-[11px] text-[#A294C7] font-medium">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-purple-400" />
                <span>{profile.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-purple-400" />
                <span>{profile.organization}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_6px_#10B981]" />
                <span className="text-emerald-400 font-semibold">{profile.presence}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-purple-400" />
                <span>{profile.joinDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Stats Arch Meter + Profile Action Buttons */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0 w-full lg:w-[350px] mt-2 lg:mt-0">
          {/* Luminous Semi-Circular Arch Meter */}
          <StatsArchMeter
            postsCount={profile.stats.postsCount}
            fansCount={profile.stats.fansCount}
            favesCount={profile.stats.favesCount}
            onFansClick={onFansClick}
            onFavesClick={onFavesClick}
            onPostsClick={onPostsClick}
          />

          {/* Action Buttons Row Centered Directly Under Arch */}
          <div className="flex items-center justify-center gap-2.5 mt-1.5 w-full">
            {/* Edit Profile Button */}
            <button
              onClick={onEditProfileClick}
              className="flex items-center justify-center gap-1.5 px-6 h-[40px] rounded-full bg-gradient-to-r from-[#8B35FF] to-[#A94DFF] hover:brightness-110 text-white font-bold text-xs shadow-[0_4px_16px_rgba(139,53,255,0.45)] hover:shadow-[0_4px_22px_rgba(139,53,255,0.65)] active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-purple-400 min-w-[145px]"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>

            {/* Share Profile Button */}
            <button
              onClick={onShareProfileClick}
              className="w-[40px] h-[40px] rounded-full bg-[#1F1438] border border-[#482B7D] hover:border-purple-400 text-[#D8CDF0] hover:text-white flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-purple-400 active:scale-95"
              title="Share Profile"
              aria-label="Share Profile"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            {/* More Options Button */}
            <button
              onClick={onMoreOptionsClick}
              className="w-[40px] h-[40px] rounded-full bg-[#1F1438] border border-[#482B7D] hover:border-purple-400 text-[#D8CDF0] hover:text-white flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-purple-400 active:scale-95"
              title="More Options"
              aria-label="More Options"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
