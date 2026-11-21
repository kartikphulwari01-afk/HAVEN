/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Settings,
  Film,
  Clock,
  Calendar,
  ArrowLeftRight,
  Pencil,
  Info,
  Check,
  Users,
  Play,
  SlidersHorizontal,
  Crown,
  MessageSquare,
  Heart,
  UserPlus,
  ArrowRight,
  HardDrive,
  ShieldCheck,
  Clapperboard,
  X,
  Sparkles,
} from "lucide-react";
import { WATCH_CATALOGUE } from "@/data/watchTogetherData";
import { WatchContentItem, PlaybackControlPermission } from "@/types/watchTogether";
import {
  getPersonalVideo,
  PersonalVideoAsset,
} from "@/lib/personalMediaStore";

export interface StoredLocalVideoMeta {
  name: string;
  sizeString: string;
  previewUrl: string;
  assetId?: string;
}

export function RoomSettingsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Content selection states
  const [selectedCatalogueItem, setSelectedCatalogueItem] =
    useState<WatchContentItem | null>(null);
  const [personalVideoAsset, setPersonalVideoAsset] =
    useState<PersonalVideoAsset | null>(null);
  const [localVideoMeta, setLocalVideoMeta] =
    useState<StoredLocalVideoMeta | null>(null);

  // Form states
  const [roomName, setRoomName] = useState<string>("Beyond the Tide — Watch Party");
  const [nameError, setNameError] = useState<string | null>(null);
  const [privacy] = useState<"private" | "public">("private"); // Public is disabled / coming later
  const [playbackControl, setPlaybackControl] =
    useState<PlaybackControlPermission>("host-only");
  const [liveChatEnabled, setLiveChatEnabled] = useState<boolean>(true);
  const [reactionsEnabled, setReactionsEnabled] = useState<boolean>(true);
  const [participantListVisible, setParticipantListVisible] =
    useState<boolean>(true);

  // Step 3 Notice Modal state
  const [showStep3Modal, setShowStep3Modal] = useState<boolean>(false);

  // Input ref for auto-focus on error
  const roomNameInputRef = useRef<HTMLInputElement>(null);

  // Hydrate content selection from query params or sessionStorage
  useEffect(() => {
    const contentId = searchParams.get("contentId");
    const source = searchParams.get("source");
    const assetId = searchParams.get("assetId");

    if (contentId) {
      const matched = WATCH_CATALOGUE.find((item) => item.id === contentId);
      if (matched) {
        setSelectedCatalogueItem(matched);
        setPersonalVideoAsset(null);
        setLocalVideoMeta(null);
        setRoomName(`${matched.title} — Watch Party`);
        return;
      }
    }

    if (assetId || source === "personal" || source === "local") {
      const loadPersonal = async () => {
        let loadedAsset: PersonalVideoAsset | null = null;
        if (assetId) {
          try {
            loadedAsset = await getPersonalVideo(assetId);
          } catch (err) {
            console.warn("Failed to load personal video from IndexedDB", err);
          }
        }

        if (!loadedAsset) {
          try {
            const stored = sessionStorage.getItem("haven_local_video_meta");
            if (stored) {
              const meta = JSON.parse(stored);
              if (meta.assetId) {
                loadedAsset = await getPersonalVideo(meta.assetId);
              }
            }
          } catch {}
        }

        if (loadedAsset) {
          setPersonalVideoAsset(loadedAsset);
          setSelectedCatalogueItem(null);
          setLocalVideoMeta(null);
          const cleanName = loadedAsset.fileName.replace(/\.[^/.]+$/, "");
          setRoomName(`${cleanName} — Watch Party`);
          return;
        }

        // Fallback to localVideoMeta from sessionStorage if asset not found in IndexedDB
        try {
          const stored = sessionStorage.getItem("haven_local_video_meta");
          if (stored) {
            const meta: StoredLocalVideoMeta = JSON.parse(stored);
            setLocalVideoMeta(meta);
            setSelectedCatalogueItem(null);
            setPersonalVideoAsset(null);
            const cleanName = meta.name.replace(/\.[^/.]+$/, "");
            setRoomName(`${cleanName} — Watch Party`);
            return;
          }
        } catch {}
      };

      loadPersonal();
      return;
    }

    // Default fallback to "beyond-the-tide" as requested in the reference mockup
    const defaultItem =
      WATCH_CATALOGUE.find((item) => item.id === "beyond-the-tide") ||
      WATCH_CATALOGUE[0];
    if (defaultItem) {
      setSelectedCatalogueItem(defaultItem);
      setPersonalVideoAsset(null);
      setLocalVideoMeta(null);
      setRoomName(`${defaultItem.title} — Watch Party`);
    }
  }, [searchParams]);

  // Handlers
  const handleBackToContent = () => {
    if (selectedCatalogueItem) {
      router.push(
        `/hangout/watch-together/create?contentId=${selectedCatalogueItem.id}`
      );
    } else if (personalVideoAsset) {
      router.push(
        `/hangout/watch-together/create?source=personal&assetId=${encodeURIComponent(
          personalVideoAsset.assetId
        )}`
      );
    } else if (localVideoMeta) {
      router.push(`/hangout/watch-together/create?source=local`);
    } else {
      router.push("/hangout/watch-together/create");
    }
  };

  const handleChangeContent = () => {
    handleBackToContent();
  };

  const handleRoomNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length <= 60) {
      setRoomName(val);
      if (val.trim().length > 0) {
        setNameError(null);
      }
    }
  };

  const handleContinueToInvite = () => {
    if (!roomName.trim()) {
      setNameError("Room name cannot be empty. Please enter a title.");
      roomNameInputRef.current?.focus();
      return;
    }
    setNameError(null);

    // Persist configured settings in sessionStorage for subsequent steps
    try {
      sessionStorage.setItem(
        "haven_watch_room_settings",
        JSON.stringify({
          roomName: roomName.trim(),
          privacy,
          playbackControl,
          liveChatEnabled,
          reactionsEnabled,
          participantListVisible,
          contentId: selectedCatalogueItem?.id || null,
          contentSource: personalVideoAsset
            ? "personal"
            : localVideoMeta
            ? "local"
            : "catalogue",
          assetId: personalVideoAsset?.assetId,
          contentTitle:
            personalVideoAsset?.fileName ||
            selectedCatalogueItem?.title ||
            localVideoMeta?.name ||
            "Watch Room",
          duration:
            personalVideoAsset?.durationFormatted ||
            selectedCatalogueItem?.duration,
          posterUrl:
            personalVideoAsset?.thumbnailDataUrl ||
            selectedCatalogueItem?.posterUrl,
          sizeString:
            personalVideoAsset?.sizeString || localVideoMeta?.sizeString,
        })
      );
    } catch (err) {
      console.warn("Failed to store settings in sessionStorage", err);
    }

    // Navigate to Step 3: Invite Friends with full source preservation
    const params = new URLSearchParams();
    if (selectedCatalogueItem?.id) {
      params.set("contentId", selectedCatalogueItem.id);
    } else if (personalVideoAsset) {
      params.set("source", "personal");
      params.set("assetId", personalVideoAsset.assetId);
    } else if (localVideoMeta) {
      params.set("source", "local");
    }
    if (roomName.trim()) params.set("roomName", roomName.trim());
    router.push(`/hangout/watch-together/invite?${params.toString()}`);
  };

  // Content display variables
  const isCatalogue = Boolean(selectedCatalogueItem);
  const displayTitle =
    personalVideoAsset?.fileName ||
    selectedCatalogueItem?.title ||
    localVideoMeta?.name ||
    "Beyond the Tide";
  const displayPoster =
    personalVideoAsset?.thumbnailDataUrl ||
    selectedCatalogueItem?.posterUrl ||
    "/images/watch/beyond_the_tide.jpg";
  const displayCategory = personalVideoAsset
    ? "Personal Video"
    : selectedCatalogueItem?.categoryLabel || "Local Video";
  const displayDuration =
    personalVideoAsset?.durationFormatted ||
    selectedCatalogueItem?.duration ||
    localVideoMeta?.sizeString ||
    "18 min";
  const displayYear = selectedCatalogueItem?.releaseYear;

  return (
    <div className="flex-1 h-full bg-[#0B0718] rounded-[24px] lg:rounded-[30px] flex flex-col p-3.5 sm:p-4 lg:p-4.5 gap-2.5 overflow-y-auto relative select-none shadow-[0_0_50px_rgba(118,85,255,0.15)] border border-[#7655FF]/35">
      {/* 1. Breadcrumb and Privacy Indicator Row (Target Height: ~40px) */}
      <div className="w-full h-10 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Back Circle Button + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToContent}
            className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-md flex-shrink-0"
            aria-label="Back to Choose Content"
            title="Back to Choose Content"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
          </button>

          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold tracking-wider uppercase text-white/75">
            <span
              onClick={() => router.push("/hangout")}
              className="hover:text-white cursor-pointer transition-colors"
            >
              HANGOUT
            </span>
            <span className="text-white/40">/</span>
            <span
              onClick={() => router.push("/hangout/watch-together")}
              className="hover:text-white cursor-pointer transition-colors"
            >
              WATCH TOGETHER
            </span>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold text-white/95">CREATE ROOM</span>
          </div>
        </div>

        {/* Right: Private by default indicator pill */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 border border-[#DFFF68]/30 text-xs font-bold tracking-wider text-white/90 uppercase shadow-[0_0_15px_rgba(223,255,104,0.15)] flex-shrink-0">
          <Lock className="w-3.5 h-3.5 text-[#DFFF68] stroke-[2.4]" />
          <span>PRIVATE BY DEFAULT</span>
        </div>
      </div>

      {/* 2. Four-Step Progress Navigation (Target Height: ~54px, Width: ~70-75% centered) */}
      <div className="w-full flex justify-center flex-shrink-0">
        <div className="w-full max-w-4xl h-[52px] sm:h-[54px] flex items-center justify-between gap-2.5 sm:gap-3.5 px-4 py-1.5 rounded-full bg-[#150D2B]/90 border border-[#7655FF]/30 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
          {/* Step 1: Choose Content — Completed (Clickable) */}
          <button
            onClick={handleBackToContent}
            className="w-[180px] sm:w-[200px] lg:w-[210px] h-[40px] sm:h-[42px] lg:h-[44px] flex items-center justify-center gap-2.5 px-3.5 rounded-full bg-[#2C194D] hover:bg-[#392163] border border-[#7655FF]/60 text-white transition-all cursor-pointer shadow-sm group flex-shrink-0"
            title="Return to Step 1: Choose Content"
          >
            <span className="w-5 h-5 rounded-full bg-[#7655FF] text-white flex items-center justify-center shadow-xs flex-shrink-0">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span className="text-xs sm:text-[13.5px] font-bold tracking-tight text-white group-hover:text-white truncate">
              Choose Content
            </span>
          </button>

          <div className="flex-1 h-0.5 bg-[#DFFF68] shadow-[0_0_10px_rgba(223,255,104,0.6)]" />

          {/* Step 2: Room Settings — Active */}
          <div className="w-[180px] sm:w-[200px] lg:w-[210px] h-[40px] sm:h-[42px] lg:h-[44px] flex items-center justify-center gap-2.5 px-3.5 rounded-full bg-[#DFFF68] text-[#120E24] shadow-[0_0_22px_rgba(223,255,104,0.55)] flex-shrink-0">
            <span className="w-5 h-5 rounded-full bg-[#120E24] text-[#DFFF68] text-[11px] font-black flex items-center justify-center flex-shrink-0">
              2
            </span>
            <span className="text-xs sm:text-[13.5px] font-black tracking-tight truncate">
              Room Settings
            </span>
          </div>

          <div className="flex-1 h-px bg-white/15" />

          {/* Step 3: Invite Friends — Upcoming */}
          <div
            className="w-[180px] sm:w-[200px] lg:w-[210px] h-[40px] sm:h-[42px] lg:h-[44px] flex items-center justify-center gap-2.5 px-3.5 rounded-full bg-white/[0.04] border border-white/10 text-white/45 cursor-not-allowed flex-shrink-0"
            title="Step 3: Invite Friends (Upcoming Phase)"
          >
            <span className="w-5 h-5 rounded-full bg-white/10 text-white/50 text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              3
            </span>
            <span className="text-xs sm:text-[13.5px] font-medium truncate">
              Invite Friends
            </span>
          </div>

          <div className="flex-1 h-px bg-white/15" />

          {/* Step 4: Watch Room — Upcoming */}
          <div
            className="w-[180px] sm:w-[200px] lg:w-[210px] h-[40px] sm:h-[42px] lg:h-[44px] flex items-center justify-center gap-2.5 px-3.5 rounded-full bg-white/[0.04] border border-white/10 text-white/45 cursor-not-allowed flex-shrink-0"
            title="Step 4: Watch Room (Upcoming Phase)"
          >
            <span className="w-5 h-5 rounded-full bg-white/10 text-white/50 text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              4
            </span>
            <span className="text-xs sm:text-[13.5px] font-medium truncate">
              Watch Room
            </span>
          </div>
        </div>
      </div>

      {/* 3. Room Settings Hero Banner (Target Height: ~143px, Rounded: ~24px, Icon: ~68x68px, Title: 36-38px) */}
      <div className="w-full h-[138px] sm:h-[142px] rounded-[24px] relative overflow-hidden border border-[#7655FF]/30 p-5 sm:p-6 lg:p-7 flex items-center shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex-shrink-0 group">
        {/* Background Image: Sunset Coastal Kingdom */}
        <Image
          src="/assets/hangout/room-settings-hero.jpg"
          alt="Room Settings Kingdom Background"
          fill
          priority
          className="object-cover object-[center_45%] pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
        />

        {/* Left Dark Gradient Overlay for optimal text contrast without overexposing */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0718]/90 via-[#0B0718]/45 to-transparent pointer-events-none" />

        {/* Hero Content Left */}
        <div className="relative z-10 flex items-center gap-5 sm:gap-6">
          <div className="w-[64px] sm:w-[68px] h-[64px] sm:h-[68px] rounded-2xl bg-[#DFFF68] text-[#120E24] flex items-center justify-center flex-shrink-0 shadow-[0_0_28px_rgba(223,255,104,0.5)]">
            <Settings className="w-8 sm:w-9 h-8 sm:h-9 stroke-[2.2]" />
          </div>

          <div className="flex flex-col">
            <h1 className="text-3xl sm:text-[36px] lg:text-[38px] font-black text-white tracking-tight leading-tight drop-shadow-md">
              Room Settings
            </h1>
            <p className="text-base sm:text-[19px] lg:text-[20px] font-semibold text-white/90 mt-1 leading-snug drop-shadow-sm">
              Set up your watch room your way.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Selected Content Summary Strip (Enhanced Hierarchy: Title ~26-28px, Vertically Centered) */}
      <div className="w-full h-[106px] sm:h-[110px] rounded-[22px] bg-[#160E2A] border border-[#7655FF]/45 relative overflow-hidden px-5 sm:px-6 flex items-center justify-between shadow-[0_4px_30px_rgba(118,85,255,0.18)] flex-shrink-0 group">
        {/* Right Side Background Artwork: Couch & Popcorn with rich ambient lighting */}
        <div className="absolute right-0 top-0 bottom-0 w-[55%] pointer-events-none overflow-hidden">
          <Image
            src="/assets/hangout/room-settings-strip-bg.jpg"
            alt="Cozy Room Couch"
            fill
            className="object-cover object-[center_40%] opacity-95 group-hover:scale-[1.02] transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160E2A] via-[#160E2A]/75 to-transparent" />
        </div>

        {/* Left Content Area: Thumbnail + Vertically Centered Title & Metadata */}
        <div className="relative z-10 flex items-center gap-5 sm:gap-6 min-w-0">
          {/* Large Thumbnail: ~220x90px with 12px radius */}
          <div className="relative w-[180px] sm:w-[210px] lg:w-[220px] h-[82px] sm:h-[88px] lg:h-[90px] rounded-[12px] overflow-hidden bg-black/60 border border-white/25 flex-shrink-0 shadow-lg">
            {personalVideoAsset?.thumbnailDataUrl ? (
              <img
                src={personalVideoAsset.thumbnailDataUrl}
                alt={displayTitle}
                className="w-full h-full object-cover"
              />
            ) : isCatalogue ? (
              <Image
                src={displayPoster}
                alt={displayTitle}
                fill
                className="object-cover"
              />
            ) : localVideoMeta?.previewUrl ? (
              <video
                src={localVideoMeta.previewUrl}
                className="w-full h-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#2B1B4D] text-[#A78BFA]">
                <Film className="w-7 h-7" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-xs border border-white/35 flex items-center justify-center text-white shadow-md">
                <Play className="w-4 h-4 fill-white ml-0.5" />
              </div>
            </div>
          </div>

          {/* Title and Metadata details — Enhanced Primary Focus (26-28px font, bold, centered) */}
          <div className="flex flex-col justify-center min-w-0 py-0.5">
            <h3 className="text-2xl sm:text-[26px] lg:text-[28px] font-black text-white tracking-tight leading-tight truncate max-w-[320px] sm:max-w-md lg:max-w-lg drop-shadow-sm">
              {displayTitle}
            </h3>
            <div className="flex items-center gap-3 text-sm sm:text-[15px] lg:text-[16px] text-white/80 font-medium mt-1.5 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Film className="w-4 h-4 text-[#A78BFA]" />
                <span className="font-semibold text-white/95">{displayCategory}</span>
              </span>
              <span className="text-white/40">·</span>
              <span className="flex items-center gap-1.5">
                {personalVideoAsset || isCatalogue ? (
                  <Clock className="w-4 h-4 text-[#A78BFA]" />
                ) : (
                  <HardDrive className="w-4 h-4 text-[#A78BFA]" />
                )}
                <span>{displayDuration}</span>
              </span>
              {personalVideoAsset && (
                <>
                  <span className="text-white/40">·</span>
                  <span className="flex items-center gap-1.5">
                    <HardDrive className="w-4 h-4 text-[#A78BFA]" />
                    <span>{personalVideoAsset.sizeString}</span>
                  </span>
                </>
              )}
              {displayYear && (
                <>
                  <span className="text-white/40">·</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#A78BFA]" />
                    <span>{displayYear}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Change Content Button (~48px height) */}
        <div className="relative z-10 flex items-center flex-shrink-0">
          <button
            onClick={handleChangeContent}
            className="h-12 px-5 sm:px-6 rounded-full bg-white/10 hover:bg-white/18 active:scale-95 border border-white/25 text-white text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer shadow-md hover:border-white/40"
            title="Change selected content"
          >
            <ArrowLeftRight className="w-4 h-4 text-[#DFFF68]" />
            <span>Change Content</span>
          </button>
        </div>
      </div>

      {/* 5. Main Settings Area — Two Equal Columns with Rich Layered Backgrounds */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5 w-full min-h-[380px] sm:h-[395px] flex-shrink-0">
        {/* LEFT COLUMN — Room Details (Layered Geometric Violet Depth) */}
        <div className="animate-haven-panel-1 rounded-[24px] bg-gradient-to-br from-[#1C1236] via-[#140C28] to-[#0F0820] border border-[#7655FF]/45 p-5 sm:p-6 lg:p-6.5 flex flex-col justify-between shadow-[0_4px_35px_rgba(118,85,255,0.16)] relative overflow-hidden transition-all duration-300">
          {/* Subtle Layered Ambient Violet Lighting & Diagonal Geometry */}
          <div className="animate-haven-ambient absolute -top-12 -left-12 w-64 h-64 bg-[#7655FF]/18 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 right-0 w-72 h-full bg-gradient-to-bl from-[#7655FF]/[0.08] via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#7655FF]/[0.05] to-transparent pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex items-center gap-3.5 mb-3">
            <div className="animate-haven-icon hover:rotate-6 hover:scale-105 hover:shadow-[0_0_24px_rgba(118,85,255,0.55)] w-11 h-11 rounded-2xl bg-[#7655FF]/25 border border-[#7655FF]/50 text-[#C4B5FD] flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(118,85,255,0.3)] transition-all duration-300 cursor-pointer">
              <Pencil className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-xl sm:text-[23px] lg:text-[24px] font-black text-white tracking-tight">
                Room Details
              </h2>
              <p className="text-xs sm:text-[14px] text-white/65 mt-0.5 font-medium">
                Basic information for your watch room.
              </p>
            </div>
          </div>

          {/* Field: Room Name */}
          <div className="relative z-10 mb-3">
            <label className="text-sm sm:text-[15px] font-bold text-white/90 block mb-1.5">
              Room Name
            </label>
            <div
              className={`h-12 rounded-xl bg-[#0D071B]/90 border transition-all duration-300 ${
                nameError
                  ? "border-[#FF729E] ring-1 ring-[#FF729E]/50 shadow-[0_0_16px_rgba(255,114,158,0.25)]"
                  : "border-[#7655FF]/30 focus-within:border-[#7655FF] focus-within:ring-1 focus-within:ring-[#7655FF]/60 focus-within:shadow-[0_0_20px_rgba(118,85,255,0.35)] shadow-inner"
              } px-4 flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <Clapperboard className="w-4 h-4 text-[#A78BFA] flex-shrink-0 transition-colors duration-200" />
                <input
                  ref={roomNameInputRef}
                  type="text"
                  value={roomName}
                  onChange={handleRoomNameChange}
                  maxLength={60}
                  placeholder="e.g. Beyond the Tide — Watch Party"
                  className="bg-transparent text-sm sm:text-[15px] font-bold text-white placeholder-white/35 focus:outline-none w-full"
                />
              </div>
              <span className="text-xs sm:text-[13px] text-white/45 font-semibold flex-shrink-0">
                {roomName.length} / 60
              </span>
            </div>
            {nameError && (
              <p className="text-xs text-[#FF729E] mt-1.5 font-bold animate-in fade-in">
                {nameError}
              </p>
            )}
          </div>

          {/* Field: Privacy Options */}
          <div className="relative z-10 flex-1 flex flex-col justify-end">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm sm:text-[15px] font-bold text-white/90">Privacy</span>
              <span
                title="Privacy settings control how members access this room"
                className="inline-flex cursor-help"
              >
                <Info className="w-4 h-4 text-white/45 hover:text-white/80 transition-colors duration-200" />
              </span>
            </div>

            {/* Privacy Options Cards */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Private Room Card (Active with Bright Acid Lime Border & Glow + Micro-lift) */}
              <div className="h-[136px] sm:h-[142px] rounded-2xl bg-gradient-to-b from-[#130B24] to-[#0A0516] border-2 border-[#DFFF68] p-3.5 sm:p-4 relative flex flex-col justify-between shadow-[0_0_24px_rgba(223,255,104,0.22)] cursor-pointer select-none transition-all duration-300 hover:-translate-y-[2.5px] hover:shadow-[0_0_32px_rgba(223,255,104,0.32)]">
                <div className="flex items-center justify-between w-full">
                  <Lock className="w-6 h-6 text-[#DFFF68]" />
                  <div className="animate-haven-scale-in w-6 h-6 rounded-full bg-[#DFFF68] text-[#120E24] flex items-center justify-center font-black shadow-[0_0_12px_rgba(223,255,104,0.55)]">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-base sm:text-[17px] font-black text-white">Private Room</h3>
                  <p className="text-xs sm:text-[12.5px] text-white/65 mt-1 leading-snug font-medium">
                    Only invited people with your room link or code can join.
                  </p>
                </div>
              </div>

              {/* Public Room Card (Disabled) */}
              <div
                className="h-[136px] sm:h-[142px] rounded-2xl bg-[#0D071B]/60 border border-white/10 p-3.5 sm:p-4 relative flex flex-col justify-between opacity-55 cursor-not-allowed select-none transition-opacity"
                title="Public rooms will be enabled in an upcoming release"
              >
                <div className="flex items-center justify-between w-full">
                  <Users className="w-6 h-6 text-white/45" />
                  <span className="px-2.5 py-1 rounded-full bg-[#7655FF]/25 border border-[#7655FF]/40 text-[#C4B5FD] text-[11px] font-extrabold">
                    Coming Later
                  </span>
                </div>
                <div className="mt-2">
                  <h3 className="text-base sm:text-[17px] font-bold text-white/70">Public Room</h3>
                  <p className="text-xs sm:text-[12.5px] text-white/45 mt-1 leading-snug">
                    Open for anyone on HAVEN to discover and join.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Playback & Experience (Layered Pink-Violet Depth) */}
        <div className="animate-haven-panel-2 rounded-[24px] bg-gradient-to-br from-[#221035] via-[#160C2A] to-[#0F071F] border border-[#7655FF]/45 p-5 sm:p-6 lg:p-6.5 flex flex-col justify-between shadow-[0_4px_35px_rgba(118,85,255,0.16)] relative overflow-hidden transition-all duration-300">
          {/* Subtle Ambient Pink & Violet Lighting */}
          <div className="animate-haven-ambient absolute -top-12 -left-12 w-64 h-64 bg-[#FF729E]/18 rounded-full blur-3xl pointer-events-none" />
          <div className="animate-haven-ambient absolute top-8 right-0 w-72 h-44 bg-[#7655FF]/16 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-60 h-40 bg-gradient-to-tl from-[#FF729E]/[0.06] to-transparent pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex items-center gap-3.5 mb-2.5">
            <div className="animate-haven-icon hover:rotate-6 hover:scale-105 hover:shadow-[0_0_24px_rgba(255,114,158,0.6)] w-11 h-11 rounded-2xl bg-[#FF729E]/25 border border-[#FF729E]/50 text-[#FF729E] flex items-center justify-center flex-shrink-0 shadow-[0_0_18px_rgba(255,114,158,0.35)] transition-all duration-300 cursor-pointer">
              <Play className="w-5 h-5 fill-[#FF729E] text-[#FF729E]" />
            </div>
            <div>
              <h2 className="text-xl sm:text-[23px] lg:text-[24px] font-black text-white tracking-tight">
                Playback & Experience
              </h2>
              <p className="text-xs sm:text-[14px] text-white/65 mt-0.5 font-medium">
                Control how your watch party feels and works.
              </p>
            </div>
          </div>

          {/* Control: Playback Controls Segmented Control with Smooth Sliding Pill */}
          <div className="relative z-10 pb-2.5 border-b border-white/10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-5 h-5 text-[#C4B5FD]" />
                <span className="text-sm sm:text-[15px] font-bold text-white/95">
                  Playback Controls
                </span>
              </div>

              {/* Segmented Control Container */}
              <div className="relative h-[48px] sm:h-[50px] p-1.5 rounded-full bg-[#0D071B]/95 border border-[#7655FF]/30 shadow-inner flex items-center w-[252px] sm:w-[264px]">
                {/* Smooth Animated Sliding Indicator Pill */}
                <div
                  className={`absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#E2D8FD] shadow-[0_2px_14px_rgba(167,139,250,0.5)] transition-transform duration-250 ease-out pointer-events-none ${
                    playbackControl === "host-only"
                      ? "translate-x-0"
                      : "translate-x-full"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setPlaybackControl("host-only")}
                  className={`relative z-10 w-1/2 h-full rounded-full text-xs sm:text-[13px] font-black transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                    playbackControl === "host-only"
                      ? "text-[#120E24]"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <Crown
                    className={`w-4 h-4 transition-colors duration-200 ${
                      playbackControl === "host-only"
                        ? "fill-[#120E24] text-[#120E24]"
                        : "text-white/65"
                    }`}
                  />
                  <span>Host Only</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlaybackControl("everyone")}
                  className={`relative z-10 w-1/2 h-full rounded-full text-xs sm:text-[13px] font-black transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                    playbackControl === "everyone"
                      ? "text-[#120E24]"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <Users
                    className={`w-4 h-4 transition-colors duration-200 ${
                      playbackControl === "everyone"
                        ? "text-[#120E24]"
                        : "text-white/65"
                    }`}
                  />
                  <span>Everyone</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-[12.5px] text-white/55 text-right mt-1.5 font-medium transition-all duration-200">
              {playbackControl === "host-only"
                ? "Only the room host can play, pause, seek and control the video."
                : "Any room member can play, pause, seek and control the video."}
            </p>
          </div>

          {/* Setting Rows Container with Staggered Entrance & Interactive Micro-Animations */}
          <div className="relative z-10 flex flex-col gap-1.5 pt-1">
            {/* Toggle: Live Chat */}
            <div className="animate-haven-row-1 group flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/[0.08] transition-all duration-200">
              <div className="flex items-center gap-3.5">
                <MessageSquare className="w-5 h-5 text-white/80 group-hover:text-white group-hover:scale-110 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
                <div>
                  <h4 className="text-sm sm:text-[15px] lg:text-[16px] font-bold text-white">
                    Live Chat
                  </h4>
                  <p className="text-xs sm:text-[13px] text-white/65 font-medium mt-0.5">
                    Chat with friends during the watch party.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLiveChatEnabled((prev) => !prev)}
                className={`w-12 h-7 rounded-full p-1 transition-all duration-200 ease-in-out cursor-pointer flex-shrink-0 ${
                  liveChatEnabled
                    ? "bg-[#DFFF68] shadow-[0_0_14px_rgba(223,255,104,0.5)]"
                    : "bg-white/20 hover:bg-white/30"
                }`}
                aria-label="Toggle Live Chat"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    liveChatEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Toggle: Reactions (Vibrant Pink Heart) */}
            <div className="animate-haven-row-2 group flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/[0.08] transition-all duration-200">
              <div className="flex items-center gap-3.5">
                <Heart className="w-5 h-5 text-[#FF729E] fill-[#FF729E]/45 filter drop-shadow-[0_0_8px_rgba(255,114,158,0.55)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
                <div>
                  <h4 className="text-sm sm:text-[15px] lg:text-[16px] font-bold text-white">
                    Reactions
                  </h4>
                  <p className="text-xs sm:text-[13px] text-white/65 font-medium mt-0.5">
                    React in real-time with emojis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReactionsEnabled((prev) => !prev)}
                className={`w-12 h-7 rounded-full p-1 transition-all duration-200 ease-in-out cursor-pointer flex-shrink-0 ${
                  reactionsEnabled
                    ? "bg-[#DFFF68] shadow-[0_0_14px_rgba(223,255,104,0.5)]"
                    : "bg-white/20 hover:bg-white/30"
                }`}
                aria-label="Toggle Reactions"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    reactionsEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Toggle: Show Participant List */}
            <div className="animate-haven-row-3 group flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/[0.08] transition-all duration-200">
              <div className="flex items-center gap-3.5">
                <Users className="w-5 h-5 text-white/80 group-hover:text-white group-hover:scale-110 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0" />
                <div>
                  <h4 className="text-sm sm:text-[15px] lg:text-[16px] font-bold text-white">
                    Show Participant List
                  </h4>
                  <p className="text-xs sm:text-[13px] text-white/65 font-medium mt-0.5">
                    See who&apos;s in the room while watching.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setParticipantListVisible((prev) => !prev)}
                className={`w-12 h-7 rounded-full p-1 transition-all duration-200 ease-in-out cursor-pointer flex-shrink-0 ${
                  participantListVisible
                    ? "bg-[#DFFF68] shadow-[0_0_14px_rgba(223,255,104,0.5)]"
                    : "bg-white/20 hover:bg-white/30"
                }`}
                aria-label="Toggle Participant List"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    participantListVisible ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Bottom Action Bar (Target Height: ~80px, Button Heights: ~50px) */}
      <div className="w-full h-[76px] sm:h-[80px] rounded-[22px] bg-[#160E2A] border border-[#7655FF]/35 px-6 sm:px-8 flex items-center justify-between gap-4 flex-shrink-0 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Left: Back to Content Outlined Button (~50px height) */}
        <button
          onClick={handleBackToContent}
          className="h-[48px] sm:h-[50px] px-6 rounded-full border border-white/25 hover:border-white/50 hover:bg-white/10 active:scale-95 text-white text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
          <span>Back to Content</span>
        </button>

        {/* Center: Info Note */}
        <div className="hidden lg:flex items-center gap-3 text-xs sm:text-[13.5px] text-white/80 font-medium">
          <div className="w-px h-7 bg-white/20" />
          <Info className="w-4 h-4 text-[#DFFF68] flex-shrink-0" />
          <span>You can adjust these settings later before starting the room.</span>
        </div>

        {/* Right: Continue to Invite Friends Button (~50px height) */}
        <button
          onClick={handleContinueToInvite}
          className="h-[48px] sm:h-[50px] px-7 sm:px-8 rounded-full bg-gradient-to-r from-[#DFFF68] via-[#B8F742] to-[#88EC1B] text-[#120E24] shadow-[0_0_28px_rgba(223,255,104,0.55)] hover:shadow-[0_0_38px_rgba(223,255,104,0.75)] text-sm sm:text-[15px] font-black flex items-center gap-2.5 transition-all cursor-pointer active:scale-95 flex-shrink-0"
        >
          <UserPlus className="w-4 h-4 stroke-[2.4]" />
          <span>Continue to Invite Friends</span>
          <ArrowRight className="w-4 h-4 stroke-[2.4]" />
        </button>
      </div>

      {/* Step 3 Notice Modal (Polished Next-Step Transition) */}
      {showStep3Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-[26px] bg-[#17102A] border border-[#7655FF]/50 p-6 sm:p-7 shadow-2xl flex flex-col gap-4 text-center">
            {/* Close button */}
            <button
              onClick={() => setShowStep3Modal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Sparkles icon */}
            <div className="w-14 h-14 rounded-2xl bg-[#DFFF68] text-[#120E24] flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(223,255,104,0.4)]">
              <Sparkles className="w-7 h-7 stroke-[2.2]" />
            </div>

            <div>
              <h3 className="text-xl font-black text-white tracking-tight">
                Room Settings Saved!
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 mt-1">
                Your watch room parameters have been configured.
              </p>
            </div>

            {/* Configuration Summary Card */}
            <div className="rounded-xl bg-[#0F0A1F] border border-white/10 p-3.5 text-left text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-white/50">Room Name:</span>
                <span className="font-bold text-white truncate max-w-[200px]">
                  {roomName}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">Content:</span>
                <span className="font-semibold text-[#DFFF68] truncate max-w-[200px]">
                  {displayTitle}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">Access:</span>
                <span className="font-semibold text-white">Private Room</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">Playback:</span>
                <span className="font-semibold text-white">
                  {playbackControl === "host-only" ? "Host Only" : "Everyone"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">Enabled:</span>
                <span className="text-white/80">
                  {[
                    liveChatEnabled && "Chat",
                    reactionsEnabled && "Reactions",
                    participantListVisible && "Participant List",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            </div>

            {/* Step 3 Scheduled Banner */}
            <div className="p-3 rounded-xl bg-[#7655FF]/15 border border-[#7655FF]/35 text-xs text-white/80 leading-relaxed text-left flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#7655FF] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white">Step 3: Invite Friends</span> is
                scheduled in the upcoming phase. All configurations are safely preserved.
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowStep3Modal(false)}
                className="flex-1 py-2.5 rounded-full border border-white/20 hover:bg-white/10 text-white text-xs font-bold transition-all cursor-pointer"
              >
                Adjust Settings
              </button>
              <button
                onClick={() => router.push("/hangout/watch-together")}
                className="flex-1 py-2.5 rounded-full bg-[#7655FF] hover:bg-[#8869FF] text-white text-xs font-bold transition-all cursor-pointer shadow-md"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
