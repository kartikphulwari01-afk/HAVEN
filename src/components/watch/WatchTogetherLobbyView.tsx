"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { WatchHeaderHero } from "./WatchHeaderHero";
import { WatchRoomActionsBanner } from "./WatchRoomActionsBanner";
import { WatchCatalogueSection } from "./WatchCatalogueSection";
import { CreateRoomModal } from "./CreateRoomModal";
import { JoinRoomModal } from "./JoinRoomModal";
import { ContentDetailsModal } from "./ContentDetailsModal";
import { WatchContentItem } from "@/types/watchTogether";

interface WatchTogetherLobbyViewProps {
  onBackToHangout?: () => void;
  onNavigateToExplore?: () => void;
}

export function WatchTogetherLobbyView({
  onBackToHangout,
  onNavigateToExplore,
}: WatchTogetherLobbyViewProps) {
  const router = useRouter();

  // Modal & Selection States
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [joinModalCode, setJoinModalCode] = useState<string | null>(null);
  const [selectedDetailContent, setSelectedDetailContent] = useState<WatchContentItem | null>(null);
  const [roomContent, setRoomContent] = useState<WatchContentItem | null>(null);

  const handleBack = () => {
    if (onBackToHangout) {
      onBackToHangout();
    } else {
      router.push("/hangout");
    }
  };

  const handleExploreMore = () => {
    if (onNavigateToExplore) {
      onNavigateToExplore();
    } else {
      router.push("/hangout/watch-together/explore");
    }
  };

  return (
    <div className="flex-1 h-full bg-[#100C22] rounded-[24px] lg:rounded-[32px] flex flex-col justify-between p-3.5 sm:p-4 lg:p-5 gap-3.5 sm:gap-4 overflow-y-auto lg:overflow-hidden relative select-none shadow-2xl border border-white/5">
      {/* Ambient Lighting Glow Orbs */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 w-[550px] h-[550px] bg-[#7655FF]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-20 w-[400px] h-[400px] bg-[#FF729E]/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-10 right-10 w-[350px] h-[350px] bg-[#65E7F2]/6 rounded-full blur-[110px] pointer-events-none" />

      {/* 1. Header & Hero Area */}
      <WatchHeaderHero onBack={handleBack} />

      {/* 2. Room Action Banner: Start a room & Join a room */}
      <WatchRoomActionsBanner
        onCreateRoom={() => router.push("/hangout/watch-together/create")}
        onJoinRoom={(code) => setJoinModalCode(code)}
      />

      {/* 3. Pick something to watch Catalogue Section */}
      <WatchCatalogueSection
        onExploreMore={handleExploreMore}
        onSelectContent={(content) => setSelectedDetailContent(content)}
      />

      {/* Modals */}
      <CreateRoomModal
        isOpen={isCreateRoomOpen}
        onClose={() => setIsCreateRoomOpen(false)}
        selectedContent={roomContent}
        onOpenCatalogue={handleExploreMore}
      />

      <JoinRoomModal
        isOpen={!!joinModalCode}
        onClose={() => setJoinModalCode(null)}
        roomCode={joinModalCode || ""}
      />

      <ContentDetailsModal
        content={selectedDetailContent}
        onClose={() => setSelectedDetailContent(null)}
        isSelected={roomContent?.id === selectedDetailContent?.id}
        onSelectForRoom={(item) => {
          setRoomContent(item);
          router.push(`/hangout/watch-together/create?contentId=${item.id}`);
        }}
      />
    </div>
  );
}
