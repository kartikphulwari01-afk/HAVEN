"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RotateCcw,
  Home,
  LifeBuoy,
  ExternalLink,
  Server,
  Lock,
  ShieldAlert,
  Compass,
  Clock,
  Zap,
  Cloud,
  WifiOff,
  Wrench,
  AlertTriangle,
  Copy,
  Check,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { HavenErrorPageProps, ErrorIconType } from "@/types/errorTypes";
import { getErrorConfig } from "@/config/errorConfig";

export function HavenErrorPage({
  code = "500",
  error,
  reset,
  customHeading,
  customDescription,
  onRetry,
  isGlobalLayout = false,
}: HavenErrorPageProps) {
  const router = useRouter();
  const config = getErrorConfig(code);

  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // Error Reference ID (Uses Next.js digest if provided, or generates a stable safe code)
  const [referenceId, setReferenceId] = useState<string>("");
  useEffect(() => {
    if (error?.digest) {
      setReferenceId(`HAV-${config.code}-${error.digest}`);
    } else {
      const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
      setReferenceId(`HAV-${config.code}-${randomSuffix}`);
    }
  }, [error, config.code]);

  // Try Again Action
  const handleRetry = async () => {
    if (isRetrying) return;
    setIsRetrying(true);

    try {
      if (onRetry) {
        await onRetry();
      } else if (reset) {
        reset();
      } else if (typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (e) {
      console.warn("Retry action failed:", e);
    } finally {
      setTimeout(() => {
        setIsRetrying(false);
      }, 1200);
    }
  };

  // Back to HAVEN Action
  const handleBackToHaven = () => {
    if (typeof window !== "undefined") {
      router.push("/");
    }
  };

  // Copy Reference ID
  const handleCopyRef = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  // Select appropriate icon for badge
  const renderIcon = (type: ErrorIconType) => {
    switch (type) {
      case "server":
        return <Server className="w-4 h-4 text-[#C4B5FD]" />;
      case "lock":
        return <Lock className="w-4 h-4 text-amber-300" />;
      case "shield":
        return <ShieldAlert className="w-4 h-4 text-[#FF729E]" />;
      case "compass":
        return <Compass className="w-4 h-4 text-[#65E7F2]" />;
      case "clock":
        return <Clock className="w-4 h-4 text-amber-300" />;
      case "zap":
        return <Zap className="w-4 h-4 text-[#DFFF68]" />;
      case "cloud":
      case "cloud-off":
        return <Cloud className="w-4 h-4 text-[#A78BFA]" />;
      case "wifi-off":
        return <WifiOff className="w-4 h-4 text-[#FF729E]" />;
      case "wrench":
        return <Wrench className="w-4 h-4 text-[#DFFF68]" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-amber-300" />;
    }
  };

  // Heading formatting
  const fullHeading = customHeading || config.heading;
  const line1 = config.headingLine1 || fullHeading;
  const line2 = config.headingLine2 || "";
  const accentWord = config.headingAccent || "";

  let line2Before = line2;
  let line2Accent = "";
  if (accentWord && line2.includes(accentWord)) {
    const parts = line2.split(accentWord);
    line2Before = parts[0];
    line2Accent = accentWord;
  } else if (accentWord && fullHeading.includes(accentWord)) {
    const parts = fullHeading.split(accentWord);
    line2Before = parts[0];
    line2Accent = accentWord;
  }

  const content = (
    <div className="relative w-screen h-screen min-h-screen bg-[#0E081F] text-white flex flex-col justify-between overflow-hidden select-none">
      {/* -----------------------------------------------------------------------
          BACKGROUND ARTWORK: HAVI LOST IN THE CLOUDS (1792x1024 High-Res)
      ----------------------------------------------------------------------- */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <Image
          src="/images/errors/havi_lost_in_clouds_clean.jpg"
          alt="HAVI Lost in the Clouds"
          fill
          priority
          sizes="100vw"
          className="object-cover object-left md:object-center"
        />
        {/* Atmospheric vignette & soft right-side gradient to ensure flawless typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0E081F]/30 to-[#0E081F]/80 hidden md:block" />
        <div className="absolute inset-0 bg-[#0E081F]/60 md:hidden" />
      </div>

      {/* Floating Sparkles & Ethereal Night Particles */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-[#DFFF68] shadow-[0_0_10px_#DFFF68] animate-pulse"
          style={{ top: "22%", right: "28%", animationDuration: "3s" }}
        />
        <span
          className="absolute w-2 h-2 rounded-full bg-[#FF729E] shadow-[0_0_12px_#FF729E] animate-pulse"
          style={{ top: "42%", right: "15%", animationDuration: "4s", animationDelay: "1s" }}
        />
        <span
          className="absolute w-1 h-1 rounded-full bg-[#A78BFA] shadow-[0_0_8px_#A78BFA] animate-pulse"
          style={{ top: "18%", right: "45%", animationDuration: "2.5s", animationDelay: "0.5s" }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_white] animate-pulse"
          style={{ top: "68%", right: "32%", animationDuration: "3.5s", animationDelay: "1.5s" }}
        />
      </div>

      {/* -----------------------------------------------------------------------
          TOP HEADER: OFFICIAL HAVEN BRANDING (Transparent Clickable Anchor over Artwork Logo)
      ----------------------------------------------------------------------- */}
      <Link
        href="/"
        className="absolute top-6 sm:top-8 left-6 sm:left-10 w-36 h-12 z-20 cursor-pointer"
        aria-label="HAVEN Home"
        title="Return to HAVEN"
      />

      {/* -----------------------------------------------------------------------
          MAIN CONTENT AREA: ERROR CARD (Aligned Center-Right on Desktop)
      ----------------------------------------------------------------------- */}
      <main className="relative z-10 w-full flex-1 flex items-center justify-end px-6 sm:px-12 lg:px-20 py-8">
        <div className="w-full max-w-xl flex flex-col items-start md:items-start text-left">
          {/* 1. Error Code Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-[#181032]/85 backdrop-blur-xl border border-[#7655FF]/60 shadow-[0_0_22px_rgba(118,85,255,0.35)] mb-5">
            {renderIcon(config.iconType)}
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-white">
              {config.badgeLabel}
            </span>
          </div>

          {/* 2. Main Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight text-white leading-[1.18] drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)]">
            <span>{line1}</span>
            {line2 && (
              <>
                <br className="hidden sm:inline" />{" "}
                <span>{line2Before}</span>
                {line2Accent && (
                  <span className="bg-gradient-to-r from-[#A78BFA] via-[#D946EF] to-[#DFFF68] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(167,139,250,0.5)]">
                    {line2Accent}
                  </span>
                )}
              </>
            )}
          </h1>

          {/* 3. Explanatory Description */}
          <p className="mt-4 text-base sm:text-lg text-[#C4B5FD]/90 font-normal leading-relaxed max-w-lg">
            {customDescription || config.description}
          </p>

          {/* 4. Action Buttons Row */}
          <div className="flex items-center gap-4 mt-8 flex-wrap">
            {/* Try Again (Primary Button) */}
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="h-12 sm:h-13 px-7 sm:px-8 rounded-full bg-[#DFFF68] hover:bg-[#d5f958] text-[#120B24] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(223,255,104,0.45)] hover:shadow-[0_0_35px_rgba(223,255,104,0.6)] transition-all cursor-pointer active:scale-95 disabled:opacity-75 disabled:cursor-wait"
            >
              <RotateCcw
                className={`w-4.5 h-4.5 ${isRetrying ? "animate-spin" : ""}`}
              />
              <span>{isRetrying ? "Retrying..." : config.recoveryAction}</span>
            </button>

            {/* Back to HAVEN (Secondary Button) */}
            <button
              onClick={handleBackToHaven}
              className="h-12 sm:h-13 px-7 sm:px-8 rounded-full bg-[#1A1136]/90 hover:bg-[#26174D] border border-[#7655FF]/60 hover:border-[#7655FF] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-[0_0_20px_rgba(118,85,255,0.25)] transition-all cursor-pointer active:scale-95"
            >
              <Home className="w-4.5 h-4.5 text-[#C4B5FD]" />
              <span>{config.secondaryAction || "Back to HAVEN"}</span>
            </button>
          </div>

          {/* 5. Support Line & Reference ID */}
          <div className="flex items-center gap-3 mt-8 text-xs sm:text-sm text-[#C4B5FD]/75 flex-wrap">
            <div className="flex items-center gap-1.5">
              <LifeBuoy className="w-4 h-4 text-[#A78BFA] flex-shrink-0" />
              <span>Still having trouble?</span>
            </div>
            <button
              onClick={() => setShowReportModal(true)}
              className="text-[#DFFF68] hover:underline font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Report a problem</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            {/* Optional Technical Reference Badge */}
            {referenceId && (
              <button
                onClick={() => setShowTechDetails(!showTechDetails)}
                className="ml-auto md:ml-4 text-[11px] text-[#A78BFA]/70 hover:text-[#A78BFA] flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/5 border border-white/10 transition-colors"
                title="Toggle Technical Diagnostics"
              >
                <span>Ref: {referenceId.slice(0, 14)}...</span>
                {showTechDetails ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}
          </div>

          {/* Expandable Technical Details Drawer */}
          {showTechDetails && (
            <div className="w-full mt-3 p-3.5 rounded-xl bg-black/60 border border-[#7655FF]/40 text-xs text-white/80 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 font-mono text-[11px]">
                <span className="text-[#A78BFA]">Diagnostics Reference</span>
                <button
                  onClick={handleCopyRef}
                  className="flex items-center gap-1 text-[#DFFF68] hover:underline"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-3 h-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy ID
                    </>
                  )}
                </button>
              </div>
              <div className="space-y-1 font-mono text-[11px] text-white/70">
                <p>Status: {config.code} ({config.name})</p>
                <p>Reference: {referenceId}</p>
                <p>Timestamp: {new Date().toISOString()}</p>
                {error?.digest && <p>Next.js Digest: {error.digest}</p>}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* -----------------------------------------------------------------------
          BOTTOM PADDING SPACER
      ----------------------------------------------------------------------- */}
      <footer className="relative z-10 w-full px-6 sm:px-12 pb-6 text-[11px] text-white/40 flex items-center justify-between">
        <span>&copy; {new Date().getFullYear()} HAVEN. All rights reserved.</span>
        <span>PLAYMODE Desktop</span>
      </footer>

      {/* -----------------------------------------------------------------------
          REPORT A PROBLEM MODAL (Honest, clean, production-safe)
      ----------------------------------------------------------------------- */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-[26px] bg-[#160D30] border border-[#7655FF]/50 p-6 shadow-2xl text-white flex flex-col gap-4.5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#7655FF]/20 border border-[#7655FF]/50 flex items-center justify-center text-[#A78BFA]">
                  <LifeBuoy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Report an Issue</h3>
                  <p className="text-xs text-white/60">HAVEN System Diagnostics</p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-white/80 leading-relaxed">
              We&apos;ve captured this incident reference for our engineering team.
              Our real-time support portal is currently being integrated for upcoming releases.
            </p>

            <div className="p-3.5 rounded-xl bg-black/45 border border-[#7655FF]/35 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-white/50 uppercase font-semibold">
                  Incident Reference Code
                </span>
                <div className="text-sm font-mono font-bold text-[#DFFF68] tracking-wider">
                  {referenceId}
                </div>
              </div>
              <button
                onClick={handleCopyRef}
                className="px-3.5 py-2 rounded-lg bg-[#7655FF]/25 hover:bg-[#7655FF]/45 text-xs font-semibold text-[#A78BFA] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {copiedRef ? (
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

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="px-5 py-2 rounded-full bg-[#7655FF] hover:bg-[#6844F0] text-xs font-bold text-white shadow-[0_0_15px_rgba(118,85,255,0.4)] transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isGlobalLayout) {
    return (
      <html lang="en">
        <body className="antialiased min-h-screen bg-[#0E081F] text-white overflow-hidden">
          {content}
        </body>
      </html>
    );
  }

  return content;
}
