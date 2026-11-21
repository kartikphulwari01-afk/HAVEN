"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { HavenErrorPage } from "@/components/errors/HavenErrorPage";
import { HavenErrorCode } from "@/types/errorTypes";
import { notFound } from "next/navigation";

const ALL_ERROR_CODES: { code: HavenErrorCode; label: string }[] = [
  { code: "400", label: "400 Bad Request" },
  { code: "401", label: "401 Unauthorized" },
  { code: "403", label: "403 Forbidden" },
  { code: "404", label: "404 Not Found" },
  { code: "408", label: "408 Timeout" },
  { code: "429", label: "429 Rate Limit" },
  { code: "500", label: "500 Server Error" },
  { code: "502", label: "502 Bad Gateway" },
  { code: "503", label: "503 Cloud Break" },
  { code: "504", label: "504 Gateway Timeout" },
  { code: "offline", label: "Network Offline" },
  { code: "maintenance", label: "Maintenance" },
  { code: "unknown", label: "Unknown / Fallback" },
];

function ErrorPreviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") as HavenErrorCode) || "500";
  const [activeCode, setActiveCode] = useState<HavenErrorCode>(initialCode);
  const [shouldThrow, setShouldThrow] = useState<boolean>(false);

  // Sync with searchParams
  useEffect(() => {
    const qCode = searchParams.get("code") as HavenErrorCode;
    if (qCode && ALL_ERROR_CODES.some((c) => c.code === qCode)) {
      setActiveCode(qCode);
    }
  }, [searchParams]);

  const selectCode = (code: HavenErrorCode) => {
    setActiveCode(code);
    router.replace(`/error-preview?code=${code}`);
  };

  if (shouldThrow) {
    throw new Error("Simulated HAVEN runtime exception triggered from error preview workbench.");
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* The Unified Error Page Component */}
      <HavenErrorPage code={activeCode} />

      {/* Development-Only Floating Error State Switcher Bar */}
      <div className="fixed top-5 right-6 z-50 flex flex-col items-end gap-2 max-w-[95vw]">
        <div className="bg-[#120B24]/90 backdrop-blur-xl border border-[#7655FF]/60 rounded-2xl p-2.5 shadow-2xl flex flex-wrap items-center gap-1.5 max-w-2xl justify-end">
          <div className="px-2.5 py-1 text-[11px] font-bold text-[#DFFF68] uppercase tracking-wider flex items-center gap-1.5 border-r border-white/10 mr-1">
            <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
            <span>Workbench</span>
          </div>

          {ALL_ERROR_CODES.map((item) => (
            <button
              key={item.code}
              onClick={() => selectCode(item.code)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeCode === item.code
                  ? "bg-[#DFFF68] text-[#120B24] font-bold shadow-[0_0_12px_rgba(223,255,104,0.4)]"
                  : "bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="border-l border-white/10 pl-2 ml-1 flex items-center gap-1.5">
            <button
              onClick={() => setShouldThrow(true)}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#FF4D6D]/20 text-[#FF729E] border border-[#FF4D6D]/40 hover:bg-[#FF4D6D]/35 transition-colors cursor-pointer"
              title="Test actual Next.js error.tsx boundary"
            >
              Test Crash
            </button>
            <button
              onClick={() => notFound()}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#7655FF]/20 text-[#C4B5FD] border border-[#7655FF]/40 hover:bg-[#7655FF]/35 transition-colors cursor-pointer"
              title="Test actual Next.js not-found.tsx"
            >
              Test 404
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ErrorPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen bg-[#0E081F] flex items-center justify-center text-white/60">
          Loading Error Workbench...
        </div>
      }
    >
      <ErrorPreviewContent />
    </Suspense>
  );
}
