"use client";

import React from "react";
import Image from "next/image";
import {
  User,
  Bookmark,
  Layers,
  Activity,
  Settings,
} from "lucide-react";
import {
  HavenChatIcon,
  HavenRoamIcon,
  HavenCommunitiesIcon,
  HavenBingeIcon,
  HavenCreateIcon,
  HavenHangoutIcon,
  HavenSettingsIcon,
  HavenBellIcon,
} from "./HavenNavIcons";

export type HavenNavSection =
  | "chats"
  | "roam"
  | "communities"
  | "binge"
  | "create"
  | "hangout"
  | "profile"
  | "saved"
  | "collections"
  | "activity"
  | "settings";

interface HavenGlobalSidebarProps {
  activeSection: HavenNavSection;
  onNavigate: (section: HavenNavSection) => void;
  variant?: "light" | "dark";
  onCameraClick?: () => void;
  onNotificationClick?: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
}

export function HavenGlobalSidebar({
  activeSection = "chats",
  onNavigate,
  variant = "light",
  onNotificationClick,
  onSettingsClick,
  onProfileClick,
}: HavenGlobalSidebarProps) {
  const isDark = variant === "dark";

  const navItems: Array<{
    id: HavenNavSection;
    label: string;
    icon: React.ComponentType<{ size?: number; isActive?: boolean; className?: string }>;
    badge?: string;
  }> = [
    {
      id: "chats",
      label: "Chats",
      icon: HavenChatIcon,
      badge: isDark ? "3" : undefined,
    },
    {
      id: "roam",
      label: "Roam",
      icon: HavenRoamIcon,
    },
    {
      id: "communities",
      label: "Communities",
      icon: HavenCommunitiesIcon,
    },
    {
      id: "binge",
      label: "Binge",
      icon: HavenBingeIcon,
    },
    {
      id: "create",
      label: "Create",
      icon: HavenCreateIcon,
    },
    {
      id: "hangout",
      label: "Hangout",
      icon: HavenHangoutIcon,
    },
  ];

  const mySpaceItems: Array<{
    id: HavenNavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "profile",
      label: "Profile",
      icon: User,
    },
    {
      id: "saved",
      label: "Saved",
      icon: Bookmark,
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
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <aside
      className={`w-[210px] lg:w-[220px] flex-shrink-0 rounded-[28px] flex flex-col justify-between h-full select-none overflow-hidden relative z-20 transition-colors duration-300 ${
        isDark
          ? "bg-[#160E27] border border-[#382361]/80 shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
          : "bg-white border border-haven-border/40 shadow-[0_4px_24px_rgba(118,85,255,0.06)]"
      }`}
      aria-label="HAVEN Global Navigation"
    >
      {/* 1. Top Section: Brand & Nav Items */}
      <div className="p-3.5 pb-2 z-10 relative overflow-y-auto no-scrollbar">
        {/* Brand Emblem & Wordmark */}
        <div
          onClick={() => onNavigate("chats")}
          className="flex items-center gap-2.5 mb-3 px-1 cursor-pointer group focus:outline-none"
          title="HAVEN Home"
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300 shadow-xs border ${
              isDark
                ? "bg-gradient-to-tr from-[#7B35FF] to-[#D946EF] border-purple-400/40 text-white shadow-[0_0_12px_rgba(139,53,255,0.5)]"
                : "bg-haven-primary-subtle border-haven-border/50 text-haven-text"
            }`}
          >
            <svg
              viewBox="0 0 36 36"
              className={`w-5 h-5 ${isDark ? "fill-white" : "fill-current text-haven-primary"}`}
            >
              <path d="M18 2L20.5 12L28 6.5L24 15.5L34 18L24 20.5L28 29.5L20.5 24L18 34L15.5 24L8 29.5L12 20.5L2 18L12 15.5L8 6.5L15.5 12Z" />
            </svg>
          </div>
          <span
            className={`font-black text-[15px] tracking-wide ${
              isDark ? "text-white" : "text-haven-text"
            }`}
          >
            HAVEN
          </span>
        </div>

        {/* Primary Route-Aware Navigation Items */}
        <nav className="flex flex-col gap-0.5" aria-label="Main Destinations">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-2xl motion-safe:transition-all duration-150 text-[13.5px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-haven-primary ${
                  isActive
                    ? isDark
                      ? "bg-gradient-to-r from-[#8B35FF] to-[#6741FF] text-white shadow-[0_4px_16px_rgba(139,53,255,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]"
                      : "bg-gradient-to-r from-[#7B59FF] to-[#6741FF] text-white shadow-[0_6px_20px_-3px_rgba(118,85,255,0.4),inset_0_1px_1px_rgba(255,255,255,0.35)]"
                    : isDark
                    ? "text-[#A294C7] hover:text-white hover:bg-[#201438] motion-safe:hover:translate-x-0.5"
                    : "text-haven-secondary hover:text-haven-text hover:bg-haven-primary-subtle motion-safe:hover:translate-x-1"
                }`}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
              >
                <Icon size={18} isActive={isActive} />
                <span>{item.label}</span>

                {/* Pink Badge for Chats if applicable */}
                {item.badge && (
                  <span className="ml-auto w-4 h-4 rounded-full bg-[#FF4CCB] text-[10px] font-black text-white flex items-center justify-center shadow-[0_0_6px_rgba(255,76,203,0.8)]">
                    {item.badge}
                  </span>
                )}

                {/* Active indicator */}
                {isActive && !item.badge && (
                  <span className="w-1.5 h-1.5 rounded-full bg-haven-lime ml-auto mr-0.5 shadow-[0_0_6px_#DFFF68]" />
                )}
              </button>
            );
          })}

          {/* Reserved slot for future navigation option immediately after Hangout */}
          <div
            className="w-full h-[34px] rounded-2xl pointer-events-none"
            aria-hidden="true"
          />
        </nav>

        {/* My Space Section - Positioned lower after the reserved slot */}
        <div className={`mt-2.5 pt-2.5 border-t ${isDark ? "border-[#382361]/50" : "border-haven-border/40"}`}>
          <span
            className={`text-[10.5px] font-bold tracking-wider uppercase px-3 mb-1.5 block ${
              isDark ? "text-[#8E7FA8]" : "text-haven-secondary"
            }`}
          >
            My Space
          </span>

          <nav className="flex flex-col gap-0.5" aria-label="My Space">
            {mySpaceItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-1.5 rounded-2xl motion-safe:transition-all duration-150 text-[13.5px] font-semibold focus:outline-none ${
                    isActive
                      ? isDark
                        ? "bg-gradient-to-r from-[#8B35FF] to-[#6741FF] text-white shadow-[0_4px_16px_rgba(139,53,255,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]"
                        : "bg-gradient-to-r from-[#7B59FF] to-[#6741FF] text-white shadow-[0_6px_20px_-3px_rgba(118,85,255,0.4),inset_0_1px_1px_rgba(255,255,255,0.35)]"
                      : isDark
                      ? "text-[#A294C7] hover:text-white hover:bg-[#201438] motion-safe:hover:translate-x-0.5"
                      : "text-haven-secondary hover:text-haven-text hover:bg-haven-primary-subtle motion-safe:hover:translate-x-1"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : isDark ? "text-[#A294C7]" : "text-haven-secondary"}`} />
                  <span>{item.label}</span>

                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-haven-lime ml-auto mr-0.5 shadow-[0_0_6px_#DFFF68]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* 2. Middle & Lower Section: Scenic Illustration with Traveler & Alpha Gradient Mask */}
      <div className="flex-1 relative overflow-hidden flex flex-col justify-end select-none min-h-[100px]">
        {/* Scenic mountain illustration with smooth top-to-bottom alpha transition (zero white blur strip) */}
        <div
          className="absolute inset-x-0 bottom-14 h-48 z-0 overflow-hidden pointer-events-none"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.12) 18%, rgba(0,0,0,0.5) 38%, rgba(0,0,0,0.85) 62%, rgba(0,0,0,1) 82%, rgba(0,0,0,1) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.12) 18%, rgba(0,0,0,0.5) 38%, rgba(0,0,0,0.85) 62%, rgba(0,0,0,1) 82%, rgba(0,0,0,1) 100%)",
          }}
        >
          <Image
            src="/images/roam/nav_scenic.jpg"
            alt="Scenic mountain landscape"
            fill
            className="object-cover object-bottom"
          />
        </div>

        {/* 3. Bottom User Profile & Utility Bar */}
        <div
          className={`p-3 z-20 backdrop-blur-md border-t flex items-center justify-between ${
            isDark
              ? "bg-[#160E27]/95 border-[#382361]/60"
              : "bg-white/95 border-haven-border/40"
          }`}
        >
          <div
            onClick={onProfileClick || (() => onNavigate("profile"))}
            className="flex items-center gap-2 min-w-0 cursor-pointer group"
            title="View Profile"
          >
            <div
              className={`w-8 h-8 rounded-full overflow-hidden flex-shrink-0 group-hover:ring-2 transition-all ${
                isDark
                  ? "border border-purple-400/80 group-hover:ring-[#8B35FF]"
                  : "border border-haven-border/70 group-hover:ring-haven-primary"
              }`}
            >
              <Image
                src="/images/profile/avatar_kartik.png"
                alt="Kartik"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span
                className={`text-[12.5px] font-bold block truncate leading-tight transition-colors ${
                  isDark
                    ? "text-white group-hover:text-purple-300"
                    : "text-haven-text group-hover:text-haven-primary"
                }`}
              >
                Kartik
              </span>
              <span
                className={`text-[10px] block truncate leading-none mt-0.5 ${
                  isDark ? "text-[#A294C7]" : "text-haven-secondary"
                }`}
              >
                @kartikphulwari
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Notification Utility Action */}
            <button
              onClick={onNotificationClick}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors focus:outline-none ${
                isDark
                  ? "text-[#A294C7] hover:text-white hover:bg-[#201438]"
                  : "text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle"
              }`}
              title="Notifications"
              aria-label="Notifications"
            >
              <HavenBellIcon size={14} hasNotification={true} />
            </button>

            {/* Settings Utility Action */}
            <button
              onClick={onSettingsClick || (() => onNavigate("settings"))}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors focus:outline-none ${
                isDark
                  ? "text-[#A294C7] hover:text-white hover:bg-[#201438]"
                  : "text-haven-secondary hover:text-haven-primary hover:bg-haven-primary-subtle"
              }`}
              title="Settings"
              aria-label="Settings"
            >
              <HavenSettingsIcon size={14} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
