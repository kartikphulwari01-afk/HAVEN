"use client";

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import { HavenGlobalSidebar } from "@/components/navigation/HavenGlobalSidebar";
import { ActiveWatchRoomView } from "@/components/watch/ActiveWatchRoomView";

function WatchRoomLoading() {
  return (
    <div className="flex-1 h-full bg-[#100C22] rounded-[24px] lg:rounded-[32px] flex items-center justify-center text-white/50">
      Loading HAVEN Watch Room...
    </div>
  );
}

export default function WatchRoomPage() {
  const router = useRouter();

  return (
    <main
      className="w-screen h-screen bg-haven-canvas flex items-center justify-center p-2 lg:p-2.5 select-none overflow-hidden"
      style={{ width: "100vw", height: "100vh", overflow: "hidden", position: "relative" }}
    >
      <div className="w-full h-full flex gap-2.5 lg:gap-3 overflow-hidden">
        <HavenGlobalSidebar
          activeSection="hangout"
          onNavigate={(sec) => {
            if (sec === "chats") router.push("/");
            else router.push("/" + sec);
          }}
          onCameraClick={() => alert("[Demonstration Action] Camera quick snap preview")}
          onNotificationClick={() => alert("[Demonstration Action] Notifications opened")}
          onSettingsClick={() => alert("[Demonstration Action] Settings opened")}
          onProfileClick={() => alert("[Demonstration Action] Viewing profile of @kartikphulwari")}
        />
        <Suspense fallback={<WatchRoomLoading />}>
          <ActiveWatchRoomView />
        </Suspense>
      </div>
    </main>
  );
}
