"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { HavenGlobalSidebar, HavenNavSection } from "../navigation/HavenGlobalSidebar";
import { ProfileTopBar } from "./ProfileTopBar";
import { ProfileHeaderCard } from "./ProfileHeaderCard";
import { ProfileTabsBar } from "./ProfileTabsBar";
import { PinnedFeatureCard } from "./PinnedFeatureCard";
import { ProfileMediaGrid } from "./ProfileMediaGrid";
import { ProfileRightSidebar } from "./ProfileRightSidebar";
import { EditProfileModal } from "./EditProfileModal";
import { FansFavesModal } from "./FansFavesModal";
import { AllBadgesModal } from "./AllBadgesModal";
import { PostDetailModal } from "./PostDetailModal";
import {
  INITIAL_USER_PROFILE,
  PROFILE_POSTS,
  PROFILE_REELS,
  PROFILE_HIGHLIGHTS,
  INITIAL_FANS_LIST,
  INITIAL_FAVES_LIST,
} from "@/data/profileData";
import { UserProfile, ProfileTab, ProfilePost, ProfileFanFaveUser } from "@/types/profile";

export function PersonalProfileView() {
  const router = useRouter();

  // 1. Profile State
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [activeTab, setActiveTab] = useState<ProfileTab>("posts");

  // 2. Fans & Faves State
  const [fansList, setFansList] = useState<ProfileFanFaveUser[]>(INITIAL_FANS_LIST);
  const [favesList, setFavesList] = useState<ProfileFanFaveUser[]>(INITIAL_FAVES_LIST);

  // 3. Modals State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFansFavesOpen, setIsFansFavesOpen] = useState(false);
  const [fansFavesInitialTab, setFansFavesInitialTab] = useState<"fans" | "faves">("fans");
  const [isBadgesModalOpen, setIsBadgesModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ProfilePost | null>(null);

  // Optional toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Switch displayed posts based on active tab
  const getTabPosts = (): ProfilePost[] => {
    switch (activeTab) {
      case "reels":
        return PROFILE_REELS;
      case "highlights":
        return PROFILE_HIGHLIGHTS;
      case "media":
        return PROFILE_POSTS;
      case "collections":
        return PROFILE_POSTS.slice(0, 2);
      case "activity":
        return PROFILE_POSTS.slice(2, 4);
      case "posts":
      default:
        return PROFILE_POSTS;
    }
  };

  // Handle saving profile changes
  const handleSaveProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...updated,
    }));
    showToast("Profile updated successfully!");
  };

  // Handle direct avatar change
  const handleAvatarChange = (newAvatarUrl: string) => {
    setProfile((prev) => ({
      ...prev,
      avatar: newAvatarUrl,
    }));
    showToast("Profile picture updated!");
  };

  // Handle direct cover change
  const handleCoverChange = (newCoverUrl: string) => {
    setProfile((prev) => ({
      ...prev,
      coverImage: newCoverUrl,
    }));
    showToast("Cover banner updated!");
  };

  // Handle Fans / Faves click
  const handleOpenFans = () => {
    setFansFavesInitialTab("fans");
    setIsFansFavesOpen(true);
  };

  const handleOpenFaves = () => {
    setFansFavesInitialTab("faves");
    setIsFansFavesOpen(true);
  };

  // Toggle Fave (follow / unfollow)
  const handleToggleFave = (userId: string) => {
    setFavesList((prev) => {
      const exists = prev.some((u) => u.id === userId);
      let updated: ProfileFanFaveUser[];
      if (exists) {
        updated = prev.filter((u) => u.id !== userId);
        showToast("Removed from Faves");
      } else {
        const foundInFans = fansList.find((u) => u.id === userId);
        if (foundInFans) {
          updated = [...prev, { ...foundInFans, isFave: true }];
        } else {
          updated = prev;
        }
        showToast("Added to Faves!");
      }
      setProfile((p) => ({
        ...p,
        stats: {
          ...p.stats,
          favesCount: updated.length,
        },
      }));
      return updated;
    });

    // Also update fan list fave flag
    setFansList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isFave: !u.isFave } : u))
    );
  };

  // Interest management
  const handleAddInterest = (interest: string) => {
    if (!profile.interests.includes(interest)) {
      setProfile((prev) => ({
        ...prev,
        interests: [...prev.interests, interest],
      }));
      showToast(`Added "${interest}" to interests`);
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setProfile((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== interest),
    }));
    showToast(`Removed "${interest}"`);
  };

  // Share profile
  const handleShareProfile = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      showToast("Profile link copied to clipboard! ✨");
    }
  };

  // More options
  const handleMoreOptions = () => {
    navigator.clipboard.writeText(profile.havenId);
    showToast(`HAVEN ID ${profile.havenId} copied to clipboard!`);
  };

  // Global navigation handler
  const handleNavigate = (section: HavenNavSection) => {
    if (section === "profile") return;
    if (section === "chats") router.push("/");
    else if (section === "hangout") router.push("/hangout");
    else if (section === "roam") router.push("/roam");
    else if (section === "communities") router.push("/communities");
    else if (section === "binge") router.push("/binge");
    else if (section === "create") router.push("/create");
    else {
      showToast(`Navigating to ${section}...`);
    }
  };

  return (
    <main className="w-screen h-screen bg-[#100B1B] text-white flex flex-col p-2.5 lg:p-3 overflow-hidden select-none relative">
      {/* 1. Global Top Navigation Bar */}
      <ProfileTopBar
        onSearch={(q) => {
          if (q.trim()) console.log("Search:", q);
        }}
        onNotificationClick={() => showToast("Notifications opened")}
        onHangoutClick={() => router.push("/hangout")}
      />

      {/* 2. Main 3-Column Content Body */}
      <div className="flex-1 w-full flex gap-3 overflow-hidden min-h-0 relative z-10">
        {/* Left Column: HAVEN Global Navigation Sidebar */}
        <HavenGlobalSidebar
          activeSection="profile"
          variant="dark"
          onNavigate={handleNavigate}
          onNotificationClick={() => showToast("Notifications opened")}
          onSettingsClick={() => showToast("Settings opened")}
          onProfileClick={() => {}}
        />

        {/* Center Column: Central Profile Feed */}
        <div className="flex-1 h-full overflow-y-auto no-scrollbar space-y-3 pr-0.5">
          {/* Profile Header Card */}
          <ProfileHeaderCard
            profile={profile}
            onEditProfileClick={() => setIsEditModalOpen(true)}
            onShareProfileClick={handleShareProfile}
            onMoreOptionsClick={handleMoreOptions}
            onFansClick={handleOpenFans}
            onFavesClick={handleOpenFaves}
            onPostsClick={() => setActiveTab("posts")}
            onAvatarChange={handleAvatarChange}
            onCoverChange={handleCoverChange}
          />

          {/* Profile Content Tabs Bar */}
          <ProfileTabsBar
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
          />

          {/* Pinned Feature Card ("The Zoro Project") */}
          <PinnedFeatureCard
            title={profile.pinnedProject.title}
            subtitle={profile.pinnedProject.subtitle}
            tag={profile.pinnedProject.tag}
            image={profile.pinnedProject.image}
            url={profile.pinnedProject.url}
            onOpenProject={() => showToast("Opening The Zoro Project... ⚔️")}
          />

          {/* 4-Column Visual Media Grid */}
          <ProfileMediaGrid
            posts={getTabPosts()}
            activeTab={activeTab}
            onPostClick={(post) => setSelectedPost(post)}
          />
        </div>

        {/* Right Column: Profile Information Sidebar */}
        <div className="w-[350px] xl:w-[380px] h-full overflow-y-auto no-scrollbar flex-shrink-0 pl-0.5">
          <ProfileRightSidebar
            profile={profile}
            onEditAboutClick={() => setIsEditModalOpen(true)}
            onEditInterestsClick={() => setIsEditModalOpen(true)}
            onAddInterest={handleAddInterest}
            onRemoveInterest={handleRemoveInterest}
            onViewBadgesClick={() => setIsBadgesModalOpen(true)}
            onAddLinkClick={() => setIsEditModalOpen(true)}
          />
        </div>
      </div>

      {/* =========================================================================
          Interactive Modals
          ========================================================================= */}

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        profile={profile}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* Fans & Faves Modal */}
      <FansFavesModal
        isOpen={isFansFavesOpen}
        initialTab={fansFavesInitialTab}
        fansList={fansList}
        favesList={favesList}
        onClose={() => setIsFansFavesOpen(false)}
        onToggleFave={handleToggleFave}
      />

      {/* All Badges Modal */}
      <AllBadgesModal
        isOpen={isBadgesModalOpen}
        badges={profile.badges}
        onClose={() => setIsBadgesModalOpen(false)}
      />

      {/* Post Detail Modal */}
      <PostDetailModal
        post={selectedPost}
        profile={profile}
        onClose={() => setSelectedPost(null)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1F1438] border border-purple-500/80 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-[0_4px_20px_rgba(139,53,255,0.6)] animate-bounce flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </main>
  );
}
