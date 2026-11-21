"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { HavenGlobalSidebar } from "@/components/navigation/HavenGlobalSidebar";
import { CreateView } from "@/components/create/CreateView";

export default function CreatePage() {
  const router = useRouter();

  return (
    <main className="w-screen h-screen bg-haven-canvas flex items-center justify-center p-2.5 lg:p-3 select-none overflow-hidden">
      <div className="w-full h-full flex gap-2.5 lg:gap-3 overflow-hidden">
        <HavenGlobalSidebar
          activeSection="create"
          onNavigate={(sec) => {
            if (sec === "chats") router.push("/");
            else if (sec === "profile") router.push("/profile");
            else router.push("/" + sec);
          }}
          onCameraClick={() => alert("[Demonstration Action] Camera quick snap preview")}
          onNotificationClick={() => alert("[Demonstration Action] Notifications opened")}
          onSettingsClick={() => alert("[Demonstration Action] Settings opened")}
          onProfileClick={() => router.push("/profile")}
        />
        <CreateView onPostPublished={() => router.push("/roam")} />
      </div>
    </main>
  );
}
