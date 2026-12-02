"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { HavenGlobalSidebar, HavenNavSection } from "@/components/navigation/HavenGlobalSidebar";
import { SparkMeetView } from "@/components/spark/SparkMeetView";

export default function SparkMeetPage() {
  const router = useRouter();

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

        {/* Panel 4: SPARK Live Video Meet */}
        <SparkMeetView
          onReturnToMatching={() => router.push("/spark/matching")}
          onReturnToHome={() => router.push("/spark")}
        />
      </div>
    </main>
  );
}
