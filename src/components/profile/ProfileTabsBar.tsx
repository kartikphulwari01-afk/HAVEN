"use client";

import React from "react";
import {
  LayoutGrid,
  Image as ImageIcon,
  PlayCircle,
  Sparkles,
  Layers,
  Activity,
} from "lucide-react";
import { ProfileTab } from "@/types/profile";

interface ProfileTabsBarProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
}

export function ProfileTabsBar({ activeTab, onTabChange }: ProfileTabsBarProps) {
  const tabs: Array<{
    id: ProfileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "posts",
      label: "Posts",
      icon: LayoutGrid,
    },
    {
      id: "media",
      label: "Media",
      icon: ImageIcon,
    },
    {
      id: "reels",
      label: "Reels",
      icon: PlayCircle,
    },
    {
      id: "highlights",
      label: "Highlights",
      icon: Sparkles,
    },
    {
      id: "collections",
      label: "Collections",
      icon: Layers,
    },
    {
      id: "activity",
      label: "Activity",
      icon: Activity,
    },
  ];

  return (
    <nav
      className="w-full bg-[#171025] border border-[#382361]/70 rounded-[20px] p-1.5 flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)] select-none"
      aria-label="Profile Sections"
    >
      <div className="w-full flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 min-w-[90px] flex items-center justify-center gap-2 px-3 py-2 rounded-[14px] text-xs font-bold transition-all duration-200 focus:outline-none ${
                isActive
                  ? "bg-gradient-to-r from-[#8B35FF] to-[#6E2FE0] text-white shadow-[0_2px_14px_rgba(139,53,255,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)]"
                  : "text-[#A294C7] hover:text-white hover:bg-[#201438]"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-[#A294C7]"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
