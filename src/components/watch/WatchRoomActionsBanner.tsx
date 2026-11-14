"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Plus, Users, ArrowRight, Link2, UserPlus, AlertCircle } from "lucide-react";

interface WatchRoomActionsBannerProps {
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
}

export function WatchRoomActionsBanner({
  onCreateRoom,
  onJoinRoom,
}: WatchRoomActionsBannerProps) {
  const [roomCode, setRoomCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = roomCode.trim();
    if (!clean) {
      setCodeError("Please enter a room code (e.g. HAV-924)");
      return;
    }
    if (clean.length < 3) {
      setCodeError("Room code is too short");
      return;
    }
    setCodeError(null);
    onJoinRoom(clean);
  };

  return (
    <div className="w-full rounded-[20px] lg:rounded-[24px] border border-[#7655FF]/35 p-4 sm:p-5 relative overflow-hidden shadow-xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 select-none flex-shrink-0 group">
      {/* Background High-Quality Cinematic Room Artwork spanning the complete panel */}
      <Image
        src="/assets/hangout/watch-together.webp"
        alt="Cinematic Watch Together room background"
        fill
        priority
        className="object-cover object-[center_73%] pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
      />

      {/* Dark purple/indigo gradient overlay to ensure contrast & text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0D0920]/82 via-[#0D0920]/45 to-[#0D0920]/82 pointer-events-none" />
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

      {/* Left Column: Start a room */}
      <div className="relative z-10 flex-1 flex flex-col justify-between gap-3">
        {/* Header Row */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7655FF]/25 border border-[#7655FF]/50 flex items-center justify-center text-[#A78BFA] flex-shrink-0 shadow-sm backdrop-blur-xs">
            <UserPlus className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
              Start a room
            </h2>
            <p className="text-xs text-white/70 leading-relaxed mt-0.5">
              Choose something to watch, then invite your people.
            </p>
          </div>
        </div>

        {/* Create Watch Room Gradient Action Button */}
        <div>
          <button
            onClick={onCreateRoom}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-gradient-to-r from-[#DFFF68] via-[#B8F484] to-[#7655FF] text-[#120E24] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_20px_rgba(223,255,104,0.3)] hover:shadow-[0_6px_25px_rgba(223,255,104,0.45)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <Users className="w-4 h-4 fill-current stroke-[2]" />
            <span>Create Watch Room</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Subtle Divider between Start & Join on Large Screens */}
      <div className="hidden lg:block w-px h-20 bg-white/10 relative z-10 mx-2" />

      {/* Right Column: Join a room */}
      <div className="relative z-10 flex-1 lg:max-w-md flex flex-col justify-between gap-2.5">
        {/* Header Row */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FF729E]/20 border border-[#FF729E]/40 flex items-center justify-center text-[#FF729E] flex-shrink-0 backdrop-blur-xs">
            <Users className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
            Join a room
          </h2>
        </div>

        {/* Input & Button Row */}
        <form onSubmit={handleJoinSubmit} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value);
                  if (codeError) setCodeError(null);
                }}
                placeholder="Enter room code"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/55 backdrop-blur-md border text-xs text-white placeholder-white/40 focus:outline-none transition-colors ${
                  codeError
                    ? "border-[#FF729E] focus:border-[#FF729E]"
                    : "border-white/20 focus:border-[#7655FF]"
                }`}
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#7655FF] hover:bg-[#8869FF] active:scale-95 text-white text-xs font-semibold shadow-md transition-all flex-shrink-0 cursor-pointer"
            >
              Join Room
            </button>
          </div>

          {/* Validation Error Message */}
          {codeError ? (
            <p className="text-[11px] text-[#FF729E] flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3 flex-shrink-0" />
              <span>{codeError}</span>
            </p>
          ) : (
            <p className="text-[11px] text-white/60">
              Have an invite link? Open it to join.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
