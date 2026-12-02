"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShieldPlus,
  Ban,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Sparkles,
  Maximize,
  Minimize,
  SkipForward,
  Heart,
  Phone,
  Check,
} from "lucide-react";
import { useSparkPreferences } from "@/lib/sparkStore";
import {
  blockDemoParticipant,
  loadActiveDemoMatch,
  requestKeepSparkDemo,
  resolveDemoMatch,
  submitDemoReport,
} from "@/lib/sparkMeetingService";
import {
  SparkDemoParticipant,
  SparkFloatingReaction,
  SparkKeepStatus,
  SparkMeetingEndReason,
  SparkReactionEmoji,
  SparkReportReason,
  SparkVideoEffect,
} from "@/types/sparkMeet";
import { SparkMeetWaveform } from "./SparkMeetWaveform";
import {
  SparkBlockModal,
  SparkMeetingEndedModal,
  SparkMutualConnectionModal,
  SparkReportModal,
} from "./SparkMeetModals";

const QUICK_REACTIONS: SparkReactionEmoji[] = ["✨", "😂", "❤️", "👋"];

const EFFECT_OPTIONS: Array<{
  id: SparkVideoEffect;
  label: string;
  description: string;
}> = [
  { id: "glow", label: "Glow", description: "Violet neon halo" },
  { id: "soft-focus", label: "Soft Focus", description: "Dreamy portrait bloom" },
  { id: "off", label: "Off", description: "Natural demo frame" },
];

function SparkEqualizer({
  isActive,
  isMuted = false,
  label,
}: {
  isActive: boolean;
  isMuted?: boolean;
  label: string;
}) {
  if (isMuted) {
    return (
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-[#fb7185]/45 text-[#fda4af] text-[10px] font-semibold"
        aria-label={`${label} microphone muted`}
      >
        <MicOff className="w-3 h-3" />
        <span>Muted</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-end gap-[3px] h-4 px-1"
      aria-label={`${label} demo audio activity indicator`}
    >
      <span
        className={`w-[3px] rounded-full transition-all duration-300 ${
          isActive
            ? "bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse"
            : "bg-[#4ade80]/55"
        }`}
        style={{ height: isActive ? "9px" : "5px", animationDuration: "0.7s" }}
      />
      <span
        className={`w-[3px] rounded-full transition-all duration-300 ${
          isActive
            ? "bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse"
            : "bg-[#4ade80]/55"
        }`}
        style={{ height: isActive ? "16px" : "8px", animationDuration: "0.55s", animationDelay: "0.15s" }}
      />
      <span
        className={`w-[3px] rounded-full transition-all duration-300 ${
          isActive
            ? "bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse"
            : "bg-[#4ade80]/55"
        }`}
        style={{ height: isActive ? "12px" : "6px", animationDuration: "0.8s", animationDelay: "0.3s" }}
      />
      <span
        className={`w-[3px] rounded-full transition-all duration-300 ${
          isActive
            ? "bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse"
            : "bg-[#4ade80]/55"
        }`}
        style={{ height: isActive ? "7px" : "4px", animationDuration: "0.65s", animationDelay: "0.2s" }}
      />
    </div>
  );
}

interface SparkMeetViewProps {
  onReturnToMatching?: () => void;
  onReturnToHome?: () => void;
}

export function SparkMeetView({
  onReturnToMatching,
  onReturnToHome,
}: SparkMeetViewProps) {
  const router = useRouter();
  const { preferences } = useSparkPreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const effectsMenuRef = useRef<HTMLDivElement>(null);
  const keepRequestRef = useRef<{ cancel: () => void } | null>(null);

  // Active participant (mock/demo state)
  const [participant, setParticipant] = useState<SparkDemoParticipant>(() =>
    loadActiveDemoMatch()
  );

  // Timer state (updates continuously while meeting active)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Local media demo state (never requests device permissions)
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [videoEffect, setVideoEffect] = useState<SparkVideoEffect>("off");
  const [showEffectsPopover, setShowEffectsPopover] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Simulated speaking activity flags for demo indicators
  const [isLocalSpeaking, setIsLocalSpeaking] = useState(true);
  const [isRemoteSpeaking, setIsRemoteSpeaking] = useState(true);

  // Quick reactions floating state
  const [floatingReactions, setFloatingReactions] = useState<SparkFloatingReaction[]>([]);

  // Keep the Spark mutual state
  const [keepStatus, setKeepStatus] = useState<SparkKeepStatus>("idle");
  const [showMutualModal, setShowMutualModal] = useState(false);

  // Safety & Post-call modal states
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [endReason, setEndReason] = useState<SparkMeetingEndReason>(null);

  // Toast status feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string, duration = 2800) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), duration);
  };

  // Load matched participant aligned with saved preferences on mount
  useEffect(() => {
    setParticipant(loadActiveDemoMatch(preferences));
  }, [preferences]);

  // Continuous live duration timer
  useEffect(() => {
    if (endReason) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [endReason]);

  // Natural alternating demo speaking cadence
  useEffect(() => {
    const cadence = setInterval(() => {
      setIsRemoteSpeaking((prev) => !prev || Math.random() > 0.35);
      setIsLocalSpeaking((prev) => isMicOn && (!prev || Math.random() > 0.4));
    }, 2200);
    return () => clearInterval(cadence);
  }, [isMicOn]);

  // Sync mic muted state immediately to local speaking flag
  useEffect(() => {
    setIsLocalSpeaking(isMicOn);
  }, [isMicOn]);

  // Close Effects popover on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (effectsMenuRef.current && !effectsMenuRef.current.contains(e.target as Node)) {
        setShowEffectsPopover(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Sync browser fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Cleanup pending Keep the Spark mock timer on unmount
  useEffect(() => {
    return () => {
      keepRequestRef.current?.cancel();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const handleToggleCamera = () => {
    setIsCameraOn((prev) => {
      const next = !prev;
      showToast(next ? "Demo camera turned on" : "Demo camera paused");
      return next;
    });
  };

  const handleToggleMic = () => {
    setIsMicOn((prev) => {
      const next = !prev;
      showToast(next ? "Demo microphone unmuted" : "Demo microphone muted");
      return next;
    });
  };

  const handleSelectEffect = (effect: SparkVideoEffect) => {
    setVideoEffect(effect);
    setShowEffectsPopover(false);
    const label = EFFECT_OPTIONS.find((e) => e.id === effect)?.label || effect;
    showToast(`Video effect: ${label}`);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback visual toggle when browser/iframe restricts fullscreen API
      setIsFullscreen((prev) => !prev);
      showToast("Fullscreen toggled for meeting view");
    }
  };

  const handleReaction = (emoji: SparkReactionEmoji) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offsetX = Math.round((Math.random() - 0.5) * 90);
    setFloatingReactions((prev) => [...prev, { id, emoji, offsetX }]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
    }, 1500);
  };

  const handleSkip = () => {
    keepRequestRef.current?.cancel();
    resolveDemoMatch(preferences);
    if (onReturnToMatching) {
      onReturnToMatching();
    } else {
      router.push("/spark/matching");
    }
  };

  const handleKeepSpark = () => {
    if (keepStatus !== "idle") {
      if (keepStatus === "mutual") setShowMutualModal(true);
      return;
    }

    setKeepStatus("pending");
    showToast("Spark request sent · Waiting for mutual acceptance...", 2400);

    const req = requestKeepSparkDemo(participant, 1900);
    keepRequestRef.current = req;
    req.promise.then(() => {
      setKeepStatus("mutual");
      setShowMutualModal(true);
      showToast("Mutual Spark confirmed! Profile unlocked ✨", 3200);
    });
  };

  const handleEndCall = () => {
    keepRequestRef.current?.cancel();
    setEndReason("ended");
  };

  const handleSubmitReport = (reason: SparkReportReason, details: string) => {
    submitDemoReport(participant.id, reason, details);
    showToast(`Demo report saved (${reason})`, 3000);
  };

  const handleConfirmBlock = () => {
    keepRequestRef.current?.cancel();
    blockDemoParticipant(participant.id);
    setShowBlockModal(false);
    setEndReason("blocked");
  };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 h-full rounded-[28px] overflow-hidden border border-[#382361]/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] select-none flex flex-col justify-between px-4 sm:px-6 lg:px-9 py-2.5 sm:py-3.5 lg:py-4 bg-[#100521]"
      aria-label="SPARK Live Video Meet"
    >
      {/* =========================================================================
          1. 2560x1440 Cinematic Deep-Purple Nightscape Background
          ========================================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/images/spark/spark_meet_bg.jpg"
          alt="SPARK Live Video Meet Atmospheric Background"
          fill
          priority
          quality={95}
          className="object-cover object-bottom"
        />
        {/* Deep ambient vignette ensuring clear UI contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d041d]/75 via-[#120628]/45 to-[#0b0318]/40 pointer-events-none" />
      </div>

      {/* Subtle floating stars & cherry petal accents */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute top-[11%] right-[24%] w-2.5 h-3.5 bg-gradient-to-br from-[#ff71ce] to-[#d946ef] rounded-full rotate-45 opacity-75 animate-pulse"
          style={{ animationDuration: "3.4s" }}
        />
        <div
          className="absolute top-[25%] left-[6%] w-2.5 h-3 bg-gradient-to-br from-[#ff85d5] to-[#c026d3] rounded-full -rotate-12 opacity-70 animate-pulse"
          style={{ animationDuration: "4.1s" }}
        />
      </div>

      {/* =========================================================================
          2. Compact Local SPARK Meeting Header (SPARK ✨ | Connected · Timer | Report & Block)
          ========================================================================= */}
      <header className="relative z-20 w-full flex items-center justify-between gap-2 pb-1.5 sm:pb-2 flex-shrink-0">
        {/* Left: Glowing 8-Point Starburst Orb + Expressive SPARK ✨ Wordmark */}
        <div className="flex items-center gap-2 min-w-[140px] sm:min-w-[175px]">
          <div
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#9333ea] to-[#581c87] border border-[#d8b4fe]/60 shadow-[0_0_16px_rgba(168,85,247,0.85)] flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-white">
              <path d="M12 1.5L13.6 8.4L19.4 4.6L15.6 10.4L22.5 12L15.6 13.6L19.4 19.4L13.6 15.6L12 22.5L10.4 15.6L4.6 19.4L8.4 13.6L1.5 12L8.4 10.4L4.6 4.6L10.4 8.4L12 1.5Z" />
            </svg>
          </div>
          <div className="relative w-[105px] sm:w-[128px] h-[28px] sm:h-[34px]">
            <Image
              src="/images/spark/spark_meet_wordmark.png"
              alt="SPARK ✨"
              fill
              priority
              className="object-contain object-left drop-shadow-[0_0_16px_rgba(168,85,247,0.85)]"
            />
          </div>
        </div>

        {/* Center: Live Connection Status + Continuously Updating Timer */}
        <div
          className="flex items-center gap-2.5 px-2 py-1"
          aria-live="polite"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_12px_#22c55e] ring-2 ring-white/40 flex-shrink-0" />
          <span className="text-white font-semibold text-[13.5px] sm:text-[15px] tracking-wide whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            Connected <span className="text-[#c4b5fd] mx-0.5">·</span>{" "}
            <span className="tabular-nums font-medium">{formatTimer(elapsedSeconds)}</span>
          </span>
        </div>

        {/* Right: Report & Block Safety Outlined Pills */}
        <div className="flex items-center justify-end gap-2 min-w-[140px] sm:min-w-[175px]">
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#1a0836]/60 hover:bg-[#2d1058]/85 backdrop-blur-md border border-[#a855f7]/55 hover:border-[#d8b4fe] text-white text-[12.5px] sm:text-[13px] font-semibold flex items-center gap-1.5 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ShieldPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e9d5ff]" />
            <span>Report</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBlockModal(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#1a0836]/60 hover:bg-[#3f0e2c]/85 backdrop-blur-md border border-[#a855f7]/55 hover:border-[#fb7185]/80 text-white text-[12.5px] sm:text-[13px] font-semibold flex items-center gap-1.5 transition-all shadow-[0_2px_12px_rgba(0,0,0,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <Ban className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e9d5ff]" />
            <span>Block</span>
          </button>
        </div>
      </header>

      {/* =========================================================================
          3. Main Focus: Two Large Side-by-Side Video Windows (YOU & STRANGER)
          ========================================================================= */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1380px] mx-auto flex flex-col justify-center px-1 sm:px-4 lg:px-8 my-1">
        {/* Floating Quick Reaction Overlay */}
        <div
          className="pointer-events-none fixed sm:absolute inset-x-0 bottom-[135px] sm:bottom-[145px] z-30 flex justify-center"
          aria-hidden="true"
        >
          {floatingReactions.map((r) => (
            <span
              key={r.id}
              className="absolute text-3xl sm:text-4xl animate-bounce drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-all duration-1000"
              style={{
                transform: `translateX(${r.offsetX}px) translateY(-48px)`,
              }}
            >
              {r.emoji}
            </span>
          ))}
        </div>

        <div className="w-full h-full max-h-[505px] grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4 items-stretch">
          {/* LEFT VIDEO PANEL — YOU (Local Demo Feed) */}
          <div
            className="relative w-full h-full min-h-[165px] rounded-[20px] lg:rounded-[22px] overflow-hidden border-[1.5px] border-[#b453fe]/85 bg-[#120624] transition-all duration-300"
            style={{
              boxShadow:
                "0 0 26px rgba(168,85,247,0.42), 0 8px 32px rgba(0,0,0,0.55), inset 0 0 18px rgba(168,85,247,0.18)",
            }}
          >
            {isCameraOn ? (
              <>
                <Image
                  src="/images/spark/meet_avatar_you.jpg"
                  alt="You (Demo Participant Feed)"
                  fill
                  priority
                  quality={95}
                  className={`object-cover object-center transition-all duration-500 ${
                    videoEffect === "glow"
                      ? "brightness-110 saturate-125 scale-[1.01]"
                      : videoEffect === "soft-focus"
                      ? "blur-[1px] brightness-105 contrast-95 scale-[1.02]"
                      : ""
                  }`}
                />
                {/* Visual Effect Overlays */}
                {videoEffect === "glow" && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 45%, rgba(232,121,249,0.06) 35%, rgba(168,85,247,0.34) 100%)",
                    }}
                  />
                )}
                {videoEffect === "soft-focus" && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(circle at center, transparent 48%, rgba(24,8,48,0.48) 100%)",
                    }}
                  />
                )}
              </>
            ) : (
              /* Camera Off State */
              <div className="absolute inset-0 bg-gradient-to-b from-[#1f0c3d] via-[#15072b] to-[#0e041f] flex flex-col items-center justify-center gap-2.5 text-center p-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#3b186d]/75 border border-[#a855f7]/60 shadow-[0_0_24px_rgba(168,85,247,0.4)] flex items-center justify-center">
                  <VideoOff className="w-7 h-7 sm:w-9 sm:h-9 text-[#d8b4fe]" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm sm:text-base">Camera Paused</p>
                  <p className="text-[#bda4eb] text-xs mt-0.5">Demo video feed hidden</p>
                </div>
              </div>
            )}

            {/* Effect active subtle badge top-left */}
            {videoEffect !== "off" && isCameraOn && (
              <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1a0836]/75 backdrop-blur-md border border-[#c084fc]/50 text-[#f3e8ff] text-[11px] font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#e879f9]" />
                <span>{videoEffect === "glow" ? "Glow" : "Soft Focus"}</span>
              </div>
            )}

            {/* Bottom Scrim */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />

            {/* Bottom-Left Label Pill + Online Dot */}
            <div className="absolute bottom-3 left-3.5 px-3 py-1 rounded-full bg-[#120624]/75 backdrop-blur-md border border-white/15 flex items-center gap-2 shadow-md">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e] ring-1 ring-white/50" />
              <span className="text-white font-semibold text-[12.5px] sm:text-[13px]">You</span>
            </div>

            {/* Bottom-Right Local Audio Equalizer Indicator */}
            <div className="absolute bottom-3 right-3.5">
              <SparkEqualizer
                isActive={isLocalSpeaking}
                isMuted={!isMicOn}
                label="You"
              />
            </div>
          </div>

          {/* RIGHT VIDEO PANEL — STRANGER (Remote Demo Feed) */}
          <div
            className="relative w-full h-full min-h-[165px] rounded-[20px] lg:rounded-[22px] overflow-hidden border-[1.5px] border-[#d946ef]/85 bg-[#120624] transition-all duration-300"
            style={{
              boxShadow:
                "0 0 26px rgba(232,121,249,0.4), 0 8px 32px rgba(0,0,0,0.55), inset 0 0 18px rgba(217,70,239,0.18)",
            }}
          >
            <Image
              src={participant.avatarSrc}
              alt="Stranger (Demo Participant Feed)"
              fill
              priority
              quality={95}
              className="object-cover object-center"
            />

            {/* Bottom Scrim */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />

            {/* Bottom-Left Label Pill + Online Dot (Privacy: keeps "Stranger" until mutual acceptance modal) */}
            <div className="absolute bottom-3 left-3.5 px-3 py-1 rounded-full bg-[#120624]/75 backdrop-blur-md border border-white/15 flex items-center gap-2 shadow-md">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e] ring-1 ring-white/50" />
              <span className="text-white font-semibold text-[12.5px] sm:text-[13px]">
                {participant.tileLabel}
              </span>
            </div>

            {/* Bottom-Right Remote Audio Equalizer Indicator */}
            <div className="absolute bottom-3 right-3.5">
              <SparkEqualizer isActive={isRemoteSpeaking} label="Stranger" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. Lower Dock: Connecting Waveform + Quick Reactions + Meeting Controls
          ========================================================================= */}
      <div className="relative z-20 w-full flex flex-col items-center gap-1.5 sm:gap-2.5 pt-1 pb-1 sm:pb-2 flex-shrink-0">
        {/* Animated Central SPARK Waveform */}
        <SparkMeetWaveform
          className="max-w-[780px] h-[46px] sm:h-[58px] lg:h-[66px]"
          isLocalSpeaking={isLocalSpeaking}
          isRemoteSpeaking={isRemoteSpeaking}
        />

        {/* Quick Reactions Row: ✨ 😂 ❤️ 👋 */}
        <div
          className="flex items-center justify-center gap-2.5 sm:gap-3"
          role="group"
          aria-label="Quick reactions"
        >
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleReaction(emoji)}
              title={`Send ${emoji} reaction`}
              className="w-[46px] h-[28px] sm:w-[54px] sm:h-[32px] rounded-full bg-[#1c0938]/65 hover:bg-[#31115f]/85 backdrop-blur-md border border-[#9333ea]/50 hover:border-[#d8b4fe] shadow-[0_2px_12px_rgba(0,0,0,0.4)] hover:shadow-[0_0_16px_rgba(168,85,247,0.5)] active:scale-90 hover:scale-105 transition-all flex items-center justify-center text-[15px] sm:text-[17px] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              <span>{emoji}</span>
            </button>
          ))}
        </div>

        {/* Bottom Control Bar: Camera | Mic | Effects | Fullscreen | Divider | Skip | Keep the Spark | End Call */}
        <div className="w-full flex flex-wrap md:flex-nowrap items-start justify-center gap-2.5 md:gap-3.5 lg:gap-5 mt-1 sm:mt-1.5">
          {/* Left Utility Controls Cluster */}
          <div className="flex items-start gap-2.5 md:gap-3 lg:gap-4">
            {/* Camera Toggle */}
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={handleToggleCamera}
                aria-pressed={!isCameraOn}
                title={isCameraOn ? "Turn off demo camera" : "Turn on demo camera"}
                className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center backdrop-blur-md transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  isCameraOn
                    ? "bg-[#3d1c6e]/75 hover:bg-[#4e248a]/90 border border-[#c084fc]/55 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]"
                    : "bg-[#4f1233]/85 hover:bg-[#661742]/95 border border-[#fb7185]/70 text-[#fda4af] shadow-[0_0_16px_rgba(244,63,94,0.35)]"
                }`}
              >
                {isCameraOn ? (
                  <Video className="w-4 h-4 lg:w-5 lg:h-5 fill-white/90" />
                ) : (
                  <VideoOff className="w-4 h-4 lg:w-5 lg:h-5" />
                )}
              </button>
              <span className="text-[10.5px] lg:text-[11.5px] font-medium text-[#e9d5ff]">
                Camera
              </span>
            </div>

            {/* Mic Toggle */}
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={handleToggleMic}
                aria-pressed={!isMicOn}
                title={isMicOn ? "Mute demo microphone" : "Unmute demo microphone"}
                className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center backdrop-blur-md transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  isMicOn
                    ? "bg-[#3d1c6e]/75 hover:bg-[#4e248a]/90 border border-[#c084fc]/55 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]"
                    : "bg-[#4f1233]/85 hover:bg-[#661742]/95 border border-[#fb7185]/70 text-[#fda4af] shadow-[0_0_16px_rgba(244,63,94,0.35)]"
                }`}
              >
                {isMicOn ? (
                  <Mic className="w-4 h-4 lg:w-5 lg:h-5" />
                ) : (
                  <MicOff className="w-4 h-4 lg:w-5 lg:h-5" />
                )}
              </button>
              <span className="text-[10.5px] lg:text-[11.5px] font-medium text-[#e9d5ff]">
                Mic
              </span>
            </div>

            {/* Effects Popover Trigger */}
            <div className="relative flex flex-col items-center gap-1" ref={effectsMenuRef}>
              {showEffectsPopover && (
                <div
                  className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-48 rounded-2xl bg-[#1c0a38]/95 backdrop-blur-xl border border-[#a855f7]/60 shadow-[0_12px_36px_rgba(0,0,0,0.75)] p-2 z-50"
                  role="menu"
                  aria-label="Video visual effects"
                >
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#c084fc]">
                    Demo Effects
                  </p>
                  <div className="mt-1 space-y-1">
                    {EFFECT_OPTIONS.map((opt) => {
                      const active = videoEffect === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => handleSelectEffect(opt.id)}
                          className={`w-full px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between transition-colors ${
                            active
                              ? "bg-[#6d28d9]/65 text-white"
                              : "hover:bg-white/10 text-[#e9d5ff]"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold">{opt.label}</p>
                            <p className="text-[10px] text-[#bda4eb]">{opt.description}</p>
                          </div>
                          {active && <Check className="w-3.5 h-3.5 text-[#f0abfc]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowEffectsPopover((prev) => !prev)}
                aria-expanded={showEffectsPopover}
                title="Choose video visual effect"
                className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center backdrop-blur-md transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  videoEffect !== "off" || showEffectsPopover
                    ? "bg-[#6d28d9]/85 border border-[#e879f9]/80 text-white shadow-[0_0_20px_rgba(217,70,239,0.45)]"
                    : "bg-[#3d1c6e]/75 hover:bg-[#4e248a]/90 border border-[#c084fc]/55 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]"
                }`}
              >
                <Sparkles className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <span className="text-[10.5px] lg:text-[11.5px] font-medium text-[#e9d5ff]">
                Effects
              </span>
            </div>

            {/* Fullscreen Toggle */}
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={handleToggleFullscreen}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-[#3d1c6e]/75 hover:bg-[#4e248a]/90 border border-[#c084fc]/55 flex items-center justify-center text-white backdrop-blur-md shadow-[0_0_16px_rgba(168,85,247,0.3)] transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 lg:w-5 lg:h-5" />
                ) : (
                  <Maximize className="w-4 h-4 lg:w-5 lg:h-5" />
                )}
              </button>
              <span className="text-[10.5px] lg:text-[11.5px] font-medium text-[#e9d5ff]">
                Fullscreen
              </span>
            </div>
          </div>

          {/* Vertical Divider */}
          <div
            className="hidden md:block w-[1px] h-10 lg:h-11 bg-[#a855f7]/35 mx-0.5 lg:mx-1 self-start mt-0.5"
            aria-hidden="true"
          />

          {/* Right Meeting Action Pills */}
          <div className="flex items-center gap-2 md:gap-2.5 lg:gap-3.5 self-start mt-0.5 whitespace-nowrap">
            {/* Skip Button */}
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2 lg:px-7 lg:py-3 rounded-full bg-gradient-to-r from-[#f43f5e] to-[#e11d48] hover:from-[#fb7185] hover:to-[#f43f5e] text-white font-bold text-[13px] lg:text-[15px] shadow-[0_0_20px_rgba(244,63,94,0.45)] hover:shadow-[0_0_28px_rgba(244,63,94,0.65)] hover:scale-[1.03] active:scale-95 transition-all flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Skip</span>
              <SkipForward className="w-3.5 h-3.5 lg:w-4 lg:h-4 fill-white" />
            </button>

            {/* Keep the Spark Primary CTA */}
            <button
              type="button"
              onClick={handleKeepSpark}
              disabled={keepStatus === "pending"}
              className={`px-5 py-2 lg:px-9 lg:py-3 rounded-full font-bold text-[13.5px] lg:text-[15.5px] text-white transition-all flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                keepStatus === "pending"
                  ? "bg-gradient-to-r from-[#6d28d9] to-[#a21caf] border border-white/45 opacity-90 cursor-wait animate-pulse shadow-[0_0_24px_rgba(168,85,247,0.5)]"
                  : keepStatus === "mutual"
                  ? "bg-gradient-to-r from-[#10b981] via-[#7c3aed] to-[#ec4899] border border-white/70 shadow-[0_0_28px_rgba(16,185,129,0.55)] hover:scale-[1.03]"
                  : "bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#e838c5] hover:from-[#8b5cf6] hover:via-[#c084fc] hover:to-[#f472b6] border border-white/55 shadow-[0_0_24px_rgba(168,85,247,0.7),0_0_40px_rgba(232,56,197,0.4)] hover:shadow-[0_0_32px_rgba(168,85,247,0.85),0_0_52px_rgba(232,56,197,0.55)] hover:scale-[1.03] active:scale-95"
              }`}
            >
              <span>
                {keepStatus === "pending"
                  ? "Spark Request Sent..."
                  : keepStatus === "mutual"
                  ? "Mutual Spark ✨"
                  : "Keep the Spark"}
              </span>
              <Heart
                className={`w-3.5 h-3.5 lg:w-4.5 lg:h-4.5 ${
                  keepStatus === "mutual" ? "fill-white" : ""
                }`}
              />
            </button>

            {/* End Call Button */}
            <button
              type="button"
              onClick={handleEndCall}
              className="px-4 py-2 lg:px-6 lg:py-3 rounded-full bg-gradient-to-r from-[#ef4444] to-[#e11d48] hover:from-[#f87171] hover:to-[#f43f5e] text-white font-bold text-[13px] lg:text-[15px] shadow-[0_0_20px_rgba(239,68,68,0.45)] hover:shadow-[0_0_28px_rgba(239,68,68,0.65)] hover:scale-[1.03] active:scale-95 transition-all flex items-center gap-1.5 lg:gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Phone className="w-3.5 h-3.5 lg:w-4 lg:h-4 fill-white rotate-[135deg]" />
              <span>End Call</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. Interactive Toast Feedback
          ========================================================================= */}
      {toastMessage && (
        <div
          role="status"
          className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#1a0a38]/95 border border-[#a855f7]/60 text-white text-xs sm:text-sm font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-md flex items-center gap-2 pointer-events-none"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#fde047]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          6. Safety & Connection Flow Modals
          ========================================================================= */}
      <SparkReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSubmit={handleSubmitReport}
      />

      <SparkBlockModal
        isOpen={showBlockModal}
        onCancel={() => setShowBlockModal(false)}
        onConfirmBlock={handleConfirmBlock}
      />

      <SparkMutualConnectionModal
        isOpen={showMutualModal}
        participant={participant}
        onContinueToChats={() => {
          setShowMutualModal(false);
          router.push("/");
        }}
        onStayInMeeting={() => setShowMutualModal(false)}
      />

      <SparkMeetingEndedModal
        reason={endReason}
        durationFormatted={formatTimer(elapsedSeconds)}
        onFindAnother={() => {
          setEndReason(null);
          handleSkip();
        }}
        onReturnHome={() => {
          setEndReason(null);
          if (onReturnToHome) {
            onReturnToHome();
          } else {
            router.push("/spark");
          }
        }}
      />
    </div>
  );
}
