"use client";

import React from "react";
import Image from "next/image";
import { X, Award, ShieldCheck } from "lucide-react";
import { ProfileBadge } from "@/types/profile";

interface AllBadgesModalProps {
  isOpen: boolean;
  badges: ProfileBadge[];
  onClose: () => void;
}

export function AllBadgesModal({
  isOpen,
  badges,
  onClose,
}: AllBadgesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#171025] border border-[#382361] rounded-[26px] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(139,53,255,0.2)] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#311E52] mb-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-black text-white tracking-tight">
              HAVEN Badges & Achievements
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#1F1438] hover:bg-[#8B35FF] text-[#A294C7] hover:text-white flex items-center justify-center transition-colors focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Badges List */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className="flex items-start gap-3 p-3 rounded-[18px] bg-[#1F1438]/70 border border-[#482B7D] hover:border-purple-400 transition-colors"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-[#251842] p-1 shadow-[0_0_12px_rgba(139,53,255,0.4)]">
                <Image
                  src={badge.icon}
                  alt={badge.name}
                  fill
                  className="object-contain p-1"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-white truncate">
                    {badge.name}
                  </h3>
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      badge.rarity === "Legendary"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : badge.rarity === "Epic"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    }`}
                  >
                    {badge.rarity}
                  </span>
                </div>

                <p className="text-[11px] text-[#D8CDF0] leading-snug mt-1">
                  {badge.description}
                </p>

                <div className="flex items-center gap-1 text-[10px] text-[#A294C7] mt-1.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Unlocked {badge.unlockedAt}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
