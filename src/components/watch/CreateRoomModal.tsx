"use client";

import React, { useState, useEffect } from "react";
import { X, Lock, Users, Copy, Check, Info, Film } from "lucide-react";
import { WatchContentItem } from "@/types/watchTogether";

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedContent: WatchContentItem | null;
  onOpenCatalogue?: () => void;
}

export function CreateRoomModal({
  isOpen,
  onClose,
  selectedContent,
  onOpenCatalogue,
}: CreateRoomModalProps) {
  const [roomName, setRoomName] = useState("Kartik's Watch Party");
  const [isCopied, setIsCopied] = useState(false);
  const demoCode = "HAV-924";
  const demoUrl = `https://haven.app/room/${demoCode.toLowerCase()}`;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(demoUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-create-room-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#140F2A] border border-[#7655FF]/40 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#DFFF68] to-[#9E82FF] flex items-center justify-center text-[#120E24] shadow-md">
              <Users className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3
                id="modal-create-room-title"
                className="text-lg font-bold text-white tracking-tight"
              >
                Create Watch Room
              </h3>
              <p className="text-xs text-white/60">Demo room setup flow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Content Banner */}
        <div className="p-3.5 rounded-2xl bg-[#1C153B] border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-[#DFFF68]">
              <Film className="w-4 h-4" />
            </div>
            <div className="truncate">
              <p className="text-xs text-white/50 font-medium">Selected Title</p>
              <p className="text-sm font-semibold text-white truncate">
                {selectedContent ? selectedContent.title : "Beyond the Tide (Default)"}
              </p>
            </div>
          </div>
          {onOpenCatalogue && (
            <button
              onClick={() => {
                onClose();
                onOpenCatalogue();
              }}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white/80 transition-colors flex-shrink-0"
            >
              Change
            </button>
          )}
        </div>

        {/* Room Name Setting */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-white/80">Room Name</label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs placeholder-white/40 focus:outline-none focus:border-[#7655FF] transition-colors"
          />
        </div>

        {/* Privacy Default Badge */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white/70">
          <Lock className="w-4 h-4 text-[#DFFF68] flex-shrink-0" />
          <span>Private by default. Only people with your code or link can join.</span>
        </div>

        {/* Demo Share Link */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-white/80">
            Demo Room Invite Link
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-[11px] text-white/70 font-mono truncate select-all">
              {demoUrl}
            </div>
            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl bg-[#7655FF] hover:bg-[#8869FF] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md flex-shrink-0"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#DFFF68]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Honest Architecture Disclaimer */}
        <div className="p-3 rounded-2xl bg-[#1C153B]/70 border border-white/5 flex items-start gap-2.5 text-[11.5px] text-white/60 leading-relaxed">
          <Info className="w-4 h-4 text-[#9E82FF] flex-shrink-0 mt-0.5" />
          <p>
            <strong className="text-white/80 font-medium">Demo-only notice:</strong>{" "}
            Room creation is simulated in this preview. Synchronized streaming and real-time WebRTC watch parties will be connected in an upcoming phase.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#DFFF68] to-[#9E82FF] text-[#120E24] font-bold text-xs hover:opacity-95 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
