"use client";

import React from "react";
import { Mic, MicOff } from "lucide-react";
import { ParticipantMicState } from "@/lib/watchVoiceEngine";

interface ParticipantMicIndicatorProps {
  state?: ParticipantMicState;
  className?: string;
  size?: "sm" | "md";
}

export function ParticipantMicIndicator({
  state = "off",
  className = "",
  size = "md",
}: ParticipantMicIndicatorProps) {
  const isSm = size === "sm";

  if (state === "speaking") {
    return (
      <div
        className={`rounded-full bg-[#1F3316] border border-[#DFFF68]/80 shadow-[0_0_10px_rgba(223,255,104,0.35)] flex items-center justify-center flex-shrink-0 transition-all ${
          isSm ? "w-5.5 h-5.5" : "w-6.5 h-6.5"
        } ${className}`}
        title="Speaking"
      >
        <div className="flex items-center gap-[2px] h-3">
          <span
            className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce"
            style={{ height: "6px", animationDuration: "0.85s", animationDelay: "0.1s" }}
          />
          <span
            className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce"
            style={{ height: "12px", animationDuration: "0.7s", animationDelay: "0.25s" }}
          />
          <span
            className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce"
            style={{ height: "8px", animationDuration: "0.9s", animationDelay: "0.4s" }}
          />
          <span
            className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce"
            style={{ height: "10px", animationDuration: "0.75s", animationDelay: "0.15s" }}
          />
        </div>
      </div>
    );
  }

  if (state === "on") {
    return (
      <div
        className={`rounded-full bg-[#1B1133] border border-[#7655FF]/45 flex items-center justify-center flex-shrink-0 transition-all shadow-sm ${
          isSm ? "w-5.5 h-5.5" : "w-6.5 h-6.5"
        } ${className}`}
        title="Microphone on"
      >
        <Mic className={isSm ? "w-3 h-3 text-[#A78BFA]" : "w-3.5 h-3.5 text-[#A78BFA]"} />
      </div>
    );
  }

  // State: "off" (Default)
  return (
    <div
      className={`rounded-full bg-[#241324] border border-[#FF729E]/30 flex items-center justify-center flex-shrink-0 transition-all shadow-sm ${
        isSm ? "w-5.5 h-5.5" : "w-6.5 h-6.5"
      } ${className}`}
      title="Microphone off"
    >
      <MicOff className={isSm ? "w-3 h-3 text-[#FF729E]/90" : "w-3.5 h-3.5 text-[#FF729E]/90"} />
    </div>
  );
}
