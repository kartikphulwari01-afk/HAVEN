"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HavenErrorPage } from "@/components/errors/HavenErrorPage";
import { HavenErrorCode } from "@/types/errorTypes";

function ErrorPageContent() {
  const searchParams = useSearchParams();
  const code = (searchParams.get("code") as HavenErrorCode) || "500";
  return <HavenErrorPage code={code} />;
}

export default function ErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen bg-[#0E081F] flex items-center justify-center text-white/50">
          Loading HAVEN Error System...
        </div>
      }
    >
      <ErrorPageContent />
    </Suspense>
  );
}
