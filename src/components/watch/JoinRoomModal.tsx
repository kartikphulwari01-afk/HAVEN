"use client";

import React, { useEffect } from "react";
import { X, Search, Info } from "lucide-react";

interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
}

export function JoinRoomModal({
  isOpen,
  onClose,
  roomCode,
}: JoinRoomModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-join-room-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm bg-[#140F2A] border border-[#7655FF]/40 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-white text-center items-center"
      >
        {/* Header Icon */}
        <div className="w-12 h-12 rounded-2xl bg-[#7655FF]/20 border border-[#7655FF]/40 flex items-center justify-center text-[#A78BFA] shadow-md mt-2">
          <Search className="w-6 h-6 stroke-[2.2]" />
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1">
          <h3
            id="modal-join-room-title"
            className="text-lg font-bold text-white tracking-tight"
          >
            Room Lookup Demo
          </h3>
          <p className="text-xs text-white/60">
            Checking session for code <span className="font-mono text-[#DFFF68] font-bold">{roomCode.toUpperCase()}</span>
          </p>
        </div>

        {/* Honest Demo State */}
        <div className="w-full p-4 rounded-2xl bg-[#1C153B] border border-white/10 text-left text-xs text-white/70 leading-relaxed flex items-start gap-3">
          <Info className="w-4 h-4 text-[#9E82FF] flex-shrink-0 mt-0.5" />
          <p>
            In this frontend phase, live room streaming is not yet connected to a relay backend. No active peer session was found for this code. Real-time watch rooms will be available in the upcoming backend release.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#7655FF] hover:bg-[#8869FF] text-white font-semibold text-xs transition-colors shadow-md mt-1"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
