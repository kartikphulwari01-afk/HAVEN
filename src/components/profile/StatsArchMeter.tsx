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
    <div className="relative flex flex-col items-center select-none pt-0.5">
      {/* 1. Luminous Neon Arc Meter SVG (340px footprint) */}
      <div className="w-[310px] md:w-[340px] h-[68px] relative overflow-visible pointer-events-none">
        <svg
          viewBox="0 0 340 75"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Violet to Magenta glow gradient */}
            <linearGradient id="arcGlowGradient" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B35FF" stopOpacity="0.35" />
              <stop offset="20%" stopColor="#A94DFF" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#D946EF" stopOpacity="1" />
              <stop offset="80%" stopColor="#A94DFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8B35FF" stopOpacity="0.35" />
            </linearGradient>

            {/* Inner dashed accent gradient */}
            <linearGradient id="arcDashedGradient" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#C084FC" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
            </linearGradient>

            {/* Radial soft glow filter */}
            <filter id="arcGlowFilter" x="-25%" y="-50%" width="150%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer diffuse glow curve */}
          <path
            d="M 22 68 C 65 14, 275 14, 318 68"
            stroke="#A855F7"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.35"
            filter="url(#arcGlowFilter)"
          />

          {/* Main radiant curved arc */}
          <path
            d="M 22 68 C 65 14, 275 14, 318 68"
            stroke="url(#arcGlowGradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Inner dotted decorative track */}
          <path
            d="M 38 68 C 76 24, 264 24, 302 68"
            stroke="url(#arcDashedGradient)"
            strokeWidth="1.4"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />

          {/* Indicator ticks / nodes on arc */}
          {/* Left node (above Posts) */}
          <circle cx="76" cy="38" r="3" fill="#D8B4FE" />
          <circle cx="76" cy="38" r="5.5" stroke="#A855F7" strokeWidth="1" opacity="0.6" />

          {/* Right node (above Faves) */}
          <circle cx="264" cy="38" r="3" fill="#D8B4FE" />
          <circle cx="264" cy="38" r="5.5" stroke="#A855F7" strokeWidth="1" opacity="0.6" />

          {/* Apex 4-pointed radiant stellar emblem */}
          <g transform="translate(170, 16)">
            <circle cx="0" cy="0" r="11" fill="#8B35FF" opacity="0.6" filter="url(#arcGlowFilter)" />
            <circle cx="0" cy="0" r="4.5" fill="#F472B6" />
            <path
              d="M 0 -11 L 2.8 -3.2 L 11 -0.8 L 2.8 1.8 L 0 10 L -2.8 1.8 L -11 -0.8 L -2.8 -3.2 Z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      </div>

      {/* 2. Three Statistics Columns */}
      <div className="w-[310px] md:w-[340px] flex items-center justify-between px-2 -mt-1">
        {/* Posts */}
        <button
          onClick={onPostsClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none cursor-pointer"
          title="View all posts"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <LayoutGrid className="w-3.5 h-3.5" />
          </div>
          <span className="text-[19px] md:text-[21px] font-black text-white tracking-tight mt-0.5 leading-none group-hover:text-purple-200 transition-colors">
            {postsCount}
          </span>
          <span className="text-[11px] font-bold text-[#A294C7] tracking-wider uppercase mt-1 group-hover:text-purple-300 transition-colors">
            Posts
          </span>
        </button>

        {/* Divider 1 */}
        <div className="w-[1px] h-8 bg-gradient-to-b from-transparent via-[#4B307B] to-transparent" />

        {/* Fans */}
        <button
          onClick={onFansClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none cursor-pointer"
          title="View Fans list"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <Users className="w-3.5 h-3.5" />
          </div>
          <span className="text-[19px] md:text-[21px] font-black text-white tracking-tight mt-0.5 leading-none group-hover:text-purple-200 transition-colors">
            {fansCount}
          </span>
          <span className="text-[11px] font-bold text-[#A294C7] tracking-wider uppercase mt-1 group-hover:text-purple-300 transition-colors">
            Fans
          </span>
        </button>

        {/* Divider 2 */}
        <div className="w-[1px] h-8 bg-gradient-to-b from-transparent via-[#4B307B] to-transparent" />

        {/* Faves */}
        <button
          onClick={onFavesClick}
          className="flex-1 flex flex-col items-center group transition-transform hover:scale-105 focus:outline-none cursor-pointer"
          title="View Faves list"
        >
          <div className="flex items-center gap-1 text-[#A294C7] group-hover:text-purple-300 transition-colors">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-[19px] md:text-[21px] font-black text-white tracking-tight mt-0.5 leading-none group-hover:text-purple-200 transition-colors">
            {favesCount}
          </span>
          <span className="text-[11px] font-bold text-[#A294C7] tracking-wider uppercase mt-1 group-hover:text-purple-300 transition-colors">
            Faves
          </span>
        </button>
      </div>
    </div>
  );
}
