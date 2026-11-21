"use client";

import React, { useEffect } from "react";
import { HavenErrorPage } from "@/components/errors/HavenErrorPage";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log root layout crash diagnostics
    console.error("[HAVEN Global Root Error]:", {
      message: error?.message || "Root layout exception",
      digest: error?.digest,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  return <HavenErrorPage code="500" error={error} reset={reset} isGlobalLayout={true} />;
}
