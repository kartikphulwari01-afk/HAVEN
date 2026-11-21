"use client";

import React, { useEffect } from "react";
import { HavenErrorPage } from "@/components/errors/HavenErrorPage";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log safe error diagnostics to console / monitoring
    console.error("[HAVEN Application Error Boundary]:", {
      message: error?.message || "Unknown error",
      digest: error?.digest,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  return <HavenErrorPage code="500" error={error} reset={reset} />;
}
