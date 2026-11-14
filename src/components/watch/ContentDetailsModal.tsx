"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { X, Clock, Film, ShieldAlert, CheckCircle2 } from "lucide-react";
import { WatchContentItem } from "@/types/watchTogether";

interface ContentDetailsModalProps {
  content: WatchContentItem | null;
  onClose: () => void;
  onSelectForRoom?: (item: WatchContentItem) => void;
  isSelected?: boolean;
}

export function ContentDetailsModal({
  content,
  onClose,
  onSelectForRoom,
  isSelected = false,
}: ContentDetailsModalProps) {
  useEffect(() => {
    if (!content) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [content, onClose]);

  if (!content) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-content-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#140F2A] border border-[#7655FF]/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Top Poster Art */}
        <div className="relative w-full h-56 sm:h-64 bg-[#0D0A1C] flex-shrink-0">
          <Image
            src={content.posterUrl}
            alt={content.title}
            fill
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140F2A] via-[#140F2A]/30 to-transparent pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white/80 hover:text-white flex items-center justify-center transition-colors border border-white/10"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Category & Rating Pill */}
          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#7655FF] text-white text-xs font-semibold shadow-md">
              {content.categoryLabel}
            </span>
            {content.rating && (
              <span className="px-2.5 py-1 rounded-full bg-black/60 border border-white/20 text-white/80 text-xs font-medium">
                {content.rating}
              </span>
            )}
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 border border-white/20 text-white/80 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-white/60" />
              {content.duration}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-4 overflow-y-auto">
          <div>
            <h3
              id="modal-content-title"
              className="text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              {content.title}
            </h3>
            <p className="text-xs text-white/50 mt-0.5">
              Source: <span className="text-white/70 font-medium">{content.source}</span> · {content.releaseYear}
            </p>
          </div>

          <p className="text-sm text-white/80 leading-relaxed">
            {content.description}
          </p>

          {/* Demonstration & Rights Notice */}
          <div className="p-3.5 rounded-2xl bg-[#1C153B] border border-[#7655FF]/20 flex items-start gap-3 text-xs text-white/70">
            <ShieldAlert className="w-5 h-5 text-[#DFFF68] flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-white/90">
                Demo Catalogue Entry
              </p>
              <p className="text-white/60 text-[11.5px] leading-relaxed">
                {content.availabilityNotice}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => {
                if (onSelectForRoom) onSelectForRoom(content);
                onClose();
              }}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                isSelected
                  ? "bg-white/10 border border-white/20 text-white hover:bg-white/15"
                  : "bg-gradient-to-r from-[#DFFF68] to-[#9E82FF] text-[#120E24] hover:opacity-95 shadow-lg"
              }`}
            >
              {isSelected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#DFFF68]" />
                  <span>Selected for Room</span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>Select for Watch Room</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
