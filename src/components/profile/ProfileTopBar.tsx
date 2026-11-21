"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  Gamepad2,
  Minus,
  Square,
  X,
} from "lucide-react";

interface ProfileTopBarProps {
  onSearch?: (query: string) => void;
  onNotificationClick?: () => void;
  onHangoutClick?: () => void;
}

export function ProfileTopBar({
  onSearch,
  onNotificationClick,
  onHangoutClick,
}: ProfileTopBarProps) {
  const router = useRouter();
  const [searchVal, setSearchVal] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
    onSearch?.(e.target.value);
  };

  return (
    <header className="w-full h-11 flex items-center justify-between px-3 mb-2 flex-shrink-0 select-none z-30">
      {/* 1. Left: Brand & History Navigation */}
      <div className="flex items-center gap-3">
        {/* HAVEN Sparkle Brand Emblem */}
        <div
          onClick={() => router.push("/")}
          className="flex items-center gap-2 cursor-pointer group"
          title="Go to Home"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#7B35FF] to-[#D946EF] flex items-center justify-center shadow-[0_0_12px_rgba(139,53,255,0.6)] group-hover:scale-105 transition-transform">
            <svg
              viewBox="0 0 36 36"
              className="w-4 h-4 fill-white"
            >
              <path d="M18 2L20.5 12L28 6.5L24 15.5L34 18L24 20.5L28 29.5L20.5 24L18 34L15.5 24L8 29.5L12 20.5L2 18L12 15.5L8 6.5L15.5 12Z" />
            </svg>
          </div>
          <span className="font-black text-sm tracking-widest text-white uppercase group-hover:text-purple-300 transition-colors">
            HAVEN
          </span>
        </div>

        {/* History Controls (< and >) */}
        <div className="flex items-center gap-1.5 ml-2">
          <button
            onClick={() => router.back()}
            className="w-7 h-7 rounded-full bg-[#1A112C] border border-[#3C2566] hover:border-purple-400 flex items-center justify-center text-[#A294C7] hover:text-white transition-all focus:outline-none"
            title="Go Back"
            aria-label="Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => router.forward()}
            className="w-7 h-7 rounded-full bg-[#1A112C] border border-[#3C2566] hover:border-purple-400 flex items-center justify-center text-[#A294C7] hover:text-white transition-all focus:outline-none"
            title="Go Forward"
            aria-label="Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Center: Global Search Bar */}
      <div className="flex-1 max-w-xl mx-4">
        <div className="w-full h-8 bg-[#160E26]/90 border border-[#382361] rounded-full px-3.5 flex items-center gap-2.5 focus-within:border-purple-500 focus-within:shadow-[0_0_15px_rgba(168,85,247,0.25)] transition-all">
          <Search className="w-3.5 h-3.5 text-[#8E80AD] flex-shrink-0" />
          <input
            type="text"
            value={searchVal}
            onChange={handleSearchChange}
            placeholder="Search HAVEN..."
            className="w-full bg-transparent text-xs text-white placeholder:text-[#8E80AD] focus:outline-none font-normal"
          />
        </div>
      </div>

      {/* 3. Right: Utility Shortcuts & Window Controls */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button
          onClick={onNotificationClick}
          className="relative w-8 h-8 rounded-full bg-[#1A112C] border border-[#3C2566] hover:border-purple-400 flex items-center justify-center text-[#A294C7] hover:text-white transition-all focus:outline-none"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF4CCB] ring-2 ring-[#100B1B]" />
        </button>

        {/* Gaming / Hangout shortcut */}
        <button
          onClick={onHangoutClick || (() => router.push("/hangout"))}
          className="w-8 h-8 rounded-full bg-[#1A112C] border border-[#3C2566] hover:border-purple-400 flex items-center justify-center text-[#A294C7] hover:text-white transition-all focus:outline-none"
          title="Hangout & Gaming Zone"
          aria-label="Hangout"
        >
          <Gamepad2 className="w-4 h-4" />
        </button>

        {/* Window Controls */}
        <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-[#311E52] text-[#8E80AD]">
          <button
            className="p-1 hover:text-white rounded transition-colors focus:outline-none"
            title="Minimize"
            aria-label="Minimize"
          >
            <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
          <button
            className="p-1 hover:text-white rounded transition-colors focus:outline-none"
            title="Maximize"
            aria-label="Maximize"
          >
            <Square className="w-3 h-3 stroke-[2.5]" />
          </button>
          <button
            className="p-1 hover:text-rose-400 rounded transition-colors focus:outline-none"
            title="Close"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </header>
  );
}
