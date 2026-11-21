"use client";

import React from "react";
import { LayoutGrid, Users, UserCheck } from "lucide-react";

interface StatsArchMeterProps {
  postsCount: number;
  fansCount: string;
  favesCount: number;
  onFansClick?: () => void;
  onFavesClick?: () => void;
  onPostsClick?: () => void;
}

export function StatsArchMeter({
  postsCount,
  fansCount,
  favesCount,
  onFansClick,
  onFavesClick,
  onPostsClick,
}: StatsArchMeterProps) {
  return (
    <div className="relative flex flex-col items-center select-none pt-1">
      {/* 1. Luminous Neon Arc Meter SVG */}
      <div className="w-[230px] h-[58px] relative overflow-visible pointer-events-none">
        <svg
          viewBox="0 0 230 65"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Violet to Magenta glow gradient */}
            <linearGradient id="arcGlowGradient" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B35FF" stopOpacity="0.4" />
              <stop offset="25%" stopColor="#A94DFF" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#D946EF" stopOpacity="1" />
              <stop offset="75%" stopColor="#A94DFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8B35FF" stopOpacity="0.4" />
            </linearGradient>

            {/* Inner dashed accent gradient */}
            <linearGradient id="arcDashedGradient" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#C084FC" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
            </linearGradient>

            {/* Radial soft glow filter */}
            <filter id="arcGlowFilter" x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer diffuse glow curve */}
          <path
            d="M 18 58 C 45 15, 185 15, 212 58"
            stroke="#A855F7"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.35"
            filter="url(#arcGlowFilter)"
          />

          {/* Main radiant curved arc */}
          <path
            d="M 18 58 C 45 15, 185 15, 212 58"
            stroke="url(#arcGlowGradient)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Inner dotted decorative track */}
          <path
            d="M 28 58 C 52 23, 178 23, 202 58"
            stroke="url(#arcDashedGradient)"
            strokeWidth="1.2"
            strokeDasharray="2.5 4"
            strokeLinecap="round"
          />

          {/* Indicator ticks / nodes on arc */}
          {/* Left node (above Posts) */}
          <circle cx="48" cy="35" r="2.5" fill="#D8B4FE" />
          <circle cx="48" cy="35" r="4.5" stroke="#A855F7" strokeWidth="0.8" opacity="0.6" />

          {/* Right node (above Faves) */}
          <circle cx="182" cy="35" r="2.5" fill="#D8B4FE" />
          <circle cx="182" cy="35" r="4.5" stroke="#A855F7" strokeWidth="0.8" opacity="0.6" />

          {/* Apex 4-pointed radiant stellar emblem */}
          <g transform="translate(115, 17)">
            <circle cx="0" cy="0" r="7" fill="#8B35FF" opacity="0.5" filter="url(#arcGlowFilter)" />
            <circle cx="0" cy="0" r="3.5" fill="#F472B6" />
            <path
              d="M 0 -7.5 L 1.8 -2.2 L 7 -0.5 L 1.8 1.2 L 0 6.5 L -1.8 1.2 L -7 -0.5 L -1.8 -2.2 Z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      </div>

      {/* 2. Three Statistics Columns */}
      <div className="w-[230px] flex items-center justify-between px-1 -mt-2">
        {/* Posts */}
        <button
          onClick={onPostsClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none"
          title="View all posts"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <LayoutGrid className="w-3.5 h-3.5" />
          </div>
          <span className="text-[17px] font-black text-white tracking-tight mt-0.5 group-hover:text-purple-200 transition-colors">
            {postsCount}
          </span>
          <span className="text-[11px] font-medium text-[#A294C7] tracking-wider uppercase group-hover:text-purple-300 transition-colors">
            Posts
          </span>
        </button>

        {/* Divider 1 */}
        <div className="w-[1px] h-7 bg-gradient-to-b from-transparent via-[#4B307B] to-transparent" />

        {/* Fans (formerly Followers) */}
        <button
          onClick={onFansClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none cursor-pointer"
          title="View Fans list"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <Users className="w-3.5 h-3.5" />
          </div>
          <span className="text-[17px] font-black text-white tracking-tight mt-0.5 group-hover:text-purple-200 transition-colors">
            {fansCount}
          </span>
          <span className="text-[11px] font-medium text-[#A294C7] tracking-wider uppercase group-hover:text-purple-300 transition-colors">
            Fans
          </span>
        </button>

        {/* Divider 2 */}
        <div className="w-[1px] h-7 bg-gradient-to-b from-transparent via-[#4B307B] to-transparent" />

        {/* Faves (formerly Following) */}
        <button
          onClick={onFavesClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none cursor-pointer"
          title="View Faves list"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-[17px] font-black text-white tracking-tight mt-0.5 group-hover:text-purple-200 transition-colors">
            {favesCount}
          </span>
          <span className="text-[11px] font-medium text-[#A294C7] tracking-wider uppercase group-hover:text-purple-300 transition-colors">
            Faves
          </span>
        </button>
      </div>
    </div>
  );
}
