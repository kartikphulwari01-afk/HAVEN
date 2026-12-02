"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HavenGlobalSidebar, HavenNavSection } from "@/components/navigation/HavenGlobalSidebar";
import { SparkMatchingView } from "@/components/spark/SparkMatchingView";
import { loadSparkPreferences } from "@/lib/sparkStore";
import { resolveDemoMatch } from "@/lib/sparkMeetingService";

export default function SparkMatchingPage() {
  const router = useRouter();

  // Mock matching service transition: opens Panel 4 (/spark/meet) once demo match resolves
  useEffect(() => {
    const timer = setTimeout(() => {
      const prefs = loadSparkPreferences();
      resolveDemoMatch(prefs);
      router.push("/spark/meet");
    }, 3800);

    return () => clearTimeout(timer);
  }, [router]);

  const handleNavigate = (section: HavenNavSection) => {
    if (section === "spark") {
      router.push("/spark");
      return;
    }
    if (section === "chats") router.push("/");
    else if (section === "profile") router.push("/profile");
    else router.push("/" + section);
  };

  return (
    <main className="w-screen h-screen bg-haven-canvas flex items-center justify-center p-2.5 lg:p-3 select-none overflow-hidden">
      {/* Desktop Frame Container matching HAVEN application shell */}
      <div className="w-full h-full flex gap-2.5 lg:gap-3 overflow-hidden">
        {/* Permanent Shared Global Sidebar with active Spark ✨ navigation */}
        <HavenGlobalSidebar
          activeSection="spark"
          variant="light"
          onNavigate={handleNavigate}
          onNotificationClick={() => alert("[Demonstration Action] Notifications opened")}
          onSettingsClick={() => alert("[Demonstration Action] Settings opened")}
          onProfileClick={() => router.push("/profile")}
        />

        {/* Panel 3: SPARK Finding Your Spark Matching View */}
        <SparkMatchingView
          onBackToVibe={() => router.push("/spark/vibe")}
          onCancel={() => router.push("/spark/vibe")}
        />
      </div>
    </main>
  );
}
