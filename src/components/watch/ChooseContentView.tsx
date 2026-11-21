/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Clapperboard,
  Film,
  Layers,
  ShieldCheck,
  UploadCloud,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { WATCH_CATALOGUE } from "@/data/watchTogetherData";
import { WatchContentItem } from "@/types/watchTogether";
import {
  savePersonalVideo,
  getPersonalVideo,
  PersonalVideoAsset,
  formatBytes,
} from "@/lib/personalMediaStore";

export interface SelectedLocalVideo {
  file?: File;
  assetId?: string;
  name: string;
  sizeString: string;
  previewUrl: string;
  durationFormatted?: string;
  thumbnailUrl?: string;
}

const SUPPORTED_VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".ogg"];
const SUPPORTED_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/ogg",
];

export function ChooseContentView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Local file input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Selection states
  const [selectedCatalogueItem, setSelectedCatalogueItem] =
    useState<WatchContentItem | null>(null);
  const [selectedLocalVideo, setSelectedLocalVideo] =
    useState<SelectedLocalVideo | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);

  // Check URL query parameters for selected catalogue item or personal video
  useEffect(() => {
    const contentId = searchParams.get("contentId");
    if (contentId) {
      const matched = WATCH_CATALOGUE.find((item) => item.id === contentId);
      if (matched) {
        setSelectedCatalogueItem(matched);
        // Clear local video if switching from catalogue
        setSelectedLocalVideo((prev) => {
          if (prev?.previewUrl && !prev.thumbnailUrl) URL.revokeObjectURL(prev.previewUrl);
          return null;
        });
      }
    } else {
      const source = searchParams.get("source");
      const assetId = searchParams.get("assetId");

      if (assetId) {
        getPersonalVideo(assetId)
          .then((asset) => {
            if (asset) {
              setSelectedLocalVideo({
                assetId: asset.assetId,
                name: asset.fileName,
                sizeString: asset.sizeString,
                durationFormatted: asset.durationFormatted,
                thumbnailUrl: asset.thumbnailDataUrl,
                previewUrl: asset.thumbnailDataUrl || "",
              });
              setSelectedCatalogueItem(null);
            }
          })
          .catch((err) => {
            console.warn("Could not load personal video by assetId", err);
          });
      } else if (source === "personal" || source === "local") {
        try {
          const stored = sessionStorage.getItem("haven_local_video_meta");
          if (stored) {
            const meta = JSON.parse(stored);
            if (meta.assetId) {
              getPersonalVideo(meta.assetId).then((asset) => {
                if (asset) {
                  setSelectedLocalVideo({
                    assetId: asset.assetId,
                    name: asset.fileName,
                    sizeString: asset.sizeString,
                    durationFormatted: asset.durationFormatted,
                    thumbnailUrl: asset.thumbnailDataUrl,
                    previewUrl: asset.thumbnailDataUrl || "",
                  });
                  setSelectedCatalogueItem(null);
                }
              });
            } else {
              setSelectedLocalVideo({
                name: meta.name,
                sizeString: meta.sizeString || "Personal Video",
                previewUrl: meta.previewUrl || meta.thumbnailUrl || "",
                thumbnailUrl: meta.thumbnailUrl,
                durationFormatted: meta.durationFormatted,
              });
              setSelectedCatalogueItem(null);
            }
          }
        } catch (err) {
          console.warn("Could not restore local video meta", err);
        }
      }
    }
  }, [searchParams]);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (selectedLocalVideo?.previewUrl && !selectedLocalVideo.thumbnailUrl) {
        URL.revokeObjectURL(selectedLocalVideo.previewUrl);
      }
    };
  }, [selectedLocalVideo]);

  // Handlers
  const handleBackToLobby = () => {
    router.push("/hangout/watch-together");
  };

  const handleOpenExploreCatalogue = () => {
    router.push("/hangout/watch-together/explore?from=create");
  };

  const handleCard2Click = () => {
    setFileError(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so same file can be re-selected if removed
    e.target.value = "";

    const fileNameLower = file.name.toLowerCase();
    const isExtensionValid = SUPPORTED_VIDEO_EXTENSIONS.some((ext) =>
      fileNameLower.endsWith(ext)
    );
    const isMimeValid =
      file.type.startsWith("video/") ||
      SUPPORTED_MIME_TYPES.includes(file.type.toLowerCase());

    if (!isExtensionValid && !isMimeValid) {
      setFileError(
        `"${file.name}" is not a supported format. Please select an MP4, WebM, MOV, or M4V video file.`
      );
      return;
    }

    setFileError(null);
    setIsProcessingFile(true);

    try {
      // Save directly to IndexedDB, extracting metadata and canvas thumbnail
      const asset = await savePersonalVideo(file);

      // Clean up previous temporary object URL if any
      if (selectedLocalVideo?.previewUrl && !selectedLocalVideo.thumbnailUrl) {
        URL.revokeObjectURL(selectedLocalVideo.previewUrl);
      }

      setSelectedLocalVideo({
        file,
        assetId: asset.assetId,
        name: asset.fileName,
        sizeString: asset.sizeString,
        durationFormatted: asset.durationFormatted,
        thumbnailUrl: asset.thumbnailDataUrl,
        previewUrl: asset.thumbnailDataUrl || "",
      });

      // Save metadata to sessionStorage for fast hydration across routes
      try {
        sessionStorage.setItem(
          "haven_local_video_meta",
          JSON.stringify({
            assetId: asset.assetId,
            name: asset.fileName,
            sizeString: asset.sizeString,
            durationFormatted: asset.durationFormatted,
            thumbnailUrl: asset.thumbnailDataUrl,
          })
        );
      } catch (err) {
        console.warn("Could not save to sessionStorage", err);
      }

      // Unselect catalogue item
      setSelectedCatalogueItem(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to process video file.";
      console.error("Failed to save personal video:", err);
      setFileError(message);
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleRemoveLocalVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedLocalVideo?.previewUrl && !selectedLocalVideo.thumbnailUrl) {
      URL.revokeObjectURL(selectedLocalVideo.previewUrl);
    }
    setSelectedLocalVideo(null);
    setFileError(null);
  };

  const handleRemoveCatalogueItem = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCatalogueItem(null);
  };

  const hasSelection = Boolean(selectedCatalogueItem || selectedLocalVideo);

  const handleContinueToSettings = () => {
    if (!hasSelection) return;

    if (selectedCatalogueItem) {
      router.push(`/hangout/watch-together/settings?contentId=${selectedCatalogueItem.id}`);
    } else if (selectedLocalVideo) {
      const assetId = selectedLocalVideo.assetId || "";
      try {
        sessionStorage.setItem(
          "haven_local_video_meta",
          JSON.stringify({
            assetId: selectedLocalVideo.assetId,
            name: selectedLocalVideo.name,
            sizeString: selectedLocalVideo.sizeString,
            durationFormatted: selectedLocalVideo.durationFormatted,
            thumbnailUrl: selectedLocalVideo.thumbnailUrl,
          })
        );
      } catch (err) {
        console.warn("Could not save local video meta to sessionStorage", err);
      }
      router.push(
        `/hangout/watch-together/settings?source=personal${
          assetId ? `&assetId=${encodeURIComponent(assetId)}` : ""
        }&name=${encodeURIComponent(selectedLocalVideo.name)}`
      );
    }
  };

  // Avatar strip list
  const avatars = [
    { src: "/images/maya.jpg", alt: "Maya" },
    { src: "/images/arjun.jpg", alt: "Arjun" },
    { src: "/images/riya.jpg", alt: "Riya" },
    { src: "/images/alex.jpg", alt: "Alex" },
  ];

  return (
    <div className="flex-1 h-full bg-[#0B0718] rounded-[24px] lg:rounded-[30px] flex flex-col justify-between p-4 sm:p-5 lg:p-6 gap-3 sm:gap-4 overflow-y-auto relative select-none shadow-2xl border border-[#7655FF]/15">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.webm,.mov,.m4v"
        className="hidden"
      />

      {/* 1. Breadcrumb Header Row (Target Height: 40-44px) */}
      <div className="w-full h-10 sm:h-11 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Back circle button + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToLobby}
            className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 active:scale-95 border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer shadow-md flex-shrink-0"
            aria-label="Back to Watch Together"
            title="Back to Watch Together"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
          </button>

          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold tracking-wider uppercase text-white/70">
            <span
              onClick={() => router.push("/hangout")}
              className="hover:text-white cursor-pointer transition-colors"
            >
              HANGOUT
            </span>
            <span className="text-white/40">/</span>
            <span
              onClick={handleBackToLobby}
              className="hover:text-white cursor-pointer transition-colors"
            >
              WATCH TOGETHER
            </span>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold">CREATE ROOM</span>
          </div>
        </div>

        {/* Right: Private by default indicator pill */}
        <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/15 text-[11px] font-bold tracking-wider text-white/80 uppercase shadow-sm flex-shrink-0">
          <Lock className="w-3.5 h-3.5 text-[#DFFF68] stroke-[2.2]" />
          <span>PRIVATE BY DEFAULT</span>
        </div>
      </div>

      {/* 2. Choose Your Content Hero Banner (Positioned Directly Below Breadcrumb Row, Target Height: 176-180px, Rounded 22px) */}
      <div className="w-full h-[176px] lg:h-[180px] rounded-[22px] relative overflow-hidden border border-white/10 p-5 sm:p-6 flex items-center shadow-xl flex-shrink-0 group">
        {/* Background Image Container */}
        <Image
          src="/assets/hangout/hangout-hero.webp"
          alt="Choose Your Content Hero"
          fill
          priority
          className="object-cover object-[center_35%] pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.01]"
        />

        {/* Left Dark Gradient Overlay for Contrast (keeps central/right artwork bright) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0718]/95 via-[#0B0718]/65 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-black/15 pointer-events-none" />

        {/* Hero Content Left */}
        <div className="relative z-10 flex items-center gap-4 sm:gap-5">
          <div className="w-13 sm:w-14 h-13 sm:h-14 rounded-2xl bg-[#DFFF68] text-[#120E24] flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(223,255,104,0.35)]">
            <Clapperboard className="w-6 sm:w-7 h-6 sm:h-7 stroke-[2.2]" />
          </div>

          <div className="flex flex-col">
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-white tracking-tight leading-tight">
              <span>Choose Your </span>
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#DFFF68] bg-clip-text text-transparent">
                Content
              </span>
            </h1>
            <p className="text-base sm:text-lg lg:text-[19px] font-semibold text-white/95 mt-1 leading-snug">
              What are we watching today?
            </p>
            <p className="text-xs sm:text-[13.5px] text-white/70 mt-1 leading-relaxed max-w-xl">
              Pick a source to continue. You can invite friends and set up your room next.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Four-Step Progress Navigation (Positioned Directly Below Hero Banner, Anchored Section) */}
      <div className="w-full h-11 sm:h-12 flex items-center justify-between sm:justify-center gap-2 sm:gap-3 px-4 py-1.5 rounded-2xl bg-[#140D26]/70 border border-white/[0.07] backdrop-blur-sm flex-shrink-0">
        {/* Step 1: Choose Content — Active */}
        <div className="flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#DFFF68] text-[#120E24] shadow-[0_2px_12px_rgba(223,255,104,0.35)]">
          <span className="w-4 h-4 rounded-full bg-[#120E24] text-[#DFFF68] text-[10px] font-black flex items-center justify-center">
            1
          </span>
          <span className="text-xs sm:text-[13px] font-extrabold tracking-tight">
            Choose Content
          </span>
        </div>

        <div className="flex-1 max-w-[36px] sm:max-w-[56px] h-px bg-[#DFFF68]/60" />

        {/* Step 2: Room Settings */}
        <div
          onClick={hasSelection ? handleContinueToSettings : undefined}
          className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border transition-all ${
            hasSelection
              ? "bg-white/[0.08] hover:bg-white/[0.14] border-white/20 text-white/80 cursor-pointer"
              : "bg-white/[0.04] border-white/10 text-white/45 cursor-not-allowed"
          }`}
          title={
            hasSelection
              ? "Proceed to Room Settings"
              : "Room Settings (Select content first)"
          }
        >
          <span className="w-4 h-4 rounded-full bg-white/10 text-white/50 text-[10px] font-bold flex items-center justify-center">
            2
          </span>
          <span className="text-xs sm:text-[13px] font-medium">Room Settings</span>
        </div>

        <div className="flex-1 max-w-[36px] sm:max-w-[56px] h-px bg-white/10" />

        {/* Step 3: Invite Friends — Upcoming */}
        <div
          className="flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-white/45"
          title="Invite Friends (Upcoming Step)"
        >
          <span className="w-4 h-4 rounded-full bg-white/10 text-white/50 text-[10px] font-bold flex items-center justify-center">
            3
          </span>
          <span className="text-xs sm:text-[13px] font-medium">Invite Friends</span>
        </div>

        <div className="flex-1 max-w-[36px] sm:max-w-[56px] h-px bg-white/10" />

        {/* Step 4: Watch Room — Upcoming */}
        <div
          className="flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-white/45"
          title="Watch Room (Upcoming Step)"
        >
          <span className="w-4 h-4 rounded-full bg-white/10 text-white/50 text-[10px] font-bold flex items-center justify-center">
            4
          </span>
          <span className="text-xs sm:text-[13px] font-medium">Watch Room</span>
        </div>
      </div>

      {/* Unsupported File Warning Alert (if any) */}
      {fileError && (
        <div className="w-full p-3 rounded-2xl bg-[#FF729E]/15 border border-[#FF729E]/40 flex items-center justify-between gap-3 text-xs text-[#FF88AE] animate-in fade-in duration-200 flex-shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="font-medium">{fileError}</span>
          </div>
          <button
            onClick={() => setFileError(null)}
            className="w-5 h-5 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. Main Content Cards (Two-Column CSS Grid, Surface: #17102A, Target Card Height: ~380px) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 w-full flex-shrink-0">
        {/* CARD 1 — Haven Store */}
        <div
          onClick={handleOpenExploreCatalogue}
          className={`relative rounded-[22px] border ${
            selectedCatalogueItem
              ? "border-[#7655FF] ring-2 ring-[#7655FF]/70 shadow-[0_0_35px_rgba(118,85,255,0.4)]"
              : "border-[#7655FF]/30 hover:border-[#7655FF]/70 hover:shadow-[0_8px_30px_rgba(118,85,255,0.25)]"
          } bg-[#17102A] overflow-hidden group transition-all duration-300 flex flex-col h-[380px] cursor-pointer select-none`}
        >
          {/* Upper Image Area (Target Height: 215px, Dedicated Wrapper, object-cover) */}
          <div className="relative w-full h-[215px] overflow-hidden rounded-t-[22px] flex-shrink-0">
            <Image
              src="/assets/hangout/watch-together.webp"
              alt="Haven Store"
              fill
              className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out pointer-events-none"
            />
            {/* Low-opacity subtle bottom gradient for gentle transition into content area */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#17102A] to-transparent pointer-events-none" />

            {/* Active Selection Badge (if chosen) */}
            {selectedCatalogueItem && (
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7655FF] text-white text-xs font-bold shadow-lg">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#DFFF68]" />
                <span>SELECTED</span>
              </div>
            )}
          </div>

          {/* Lower Content Area (Target Height: 165px, Surface: #17102A below image) */}
          <div className="h-[165px] bg-[#17102A] p-4 sm:p-5 flex flex-col justify-between rounded-b-[22px] flex-shrink-0 border-t border-white/5">
            {selectedCatalogueItem ? (
              /* Selected Catalogue Item State */
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl bg-black/40 border border-[#7655FF]/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-9 rounded-lg overflow-hidden bg-black/50 border border-white/20 flex-shrink-0">
                    <Image
                      src={selectedCatalogueItem.posterUrl}
                      alt={selectedCatalogueItem.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">
                      {selectedCatalogueItem.title}
                    </h4>
                    <p className="text-xs text-white/60">
                      {selectedCatalogueItem.categoryLabel} · {selectedCatalogueItem.duration}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleOpenExploreCatalogue}
                    className="px-3 py-1.5 rounded-lg bg-[#7655FF] hover:bg-[#8869FF] text-white text-xs font-semibold transition-colors"
                  >
                    Change
                  </button>
                  <button
                    onClick={handleRemoveCatalogueItem}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                    title="Remove selection"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Default State: Icon + Heading + Description + Arrow Button */
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#DFFF68] text-[#120E24] flex items-center justify-center flex-shrink-0 shadow-md">
                    <Clapperboard className="w-6 h-6 stroke-[2.2]" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-[22px] font-black text-white tracking-tight leading-snug">
                      <span>Haven </span>
                      <span className="text-[#A78BFA]">Store</span>
                    </h2>
                    <p className="text-xs sm:text-[14px] text-white/70 mt-1 leading-relaxed line-clamp-2">
                      Browse our collection and choose something to watch together.
                    </p>
                  </div>
                </div>

                <div className="w-11 h-11 rounded-full bg-[#7655FF] group-hover:bg-[#8869FF] text-white flex items-center justify-center shadow-lg transform group-hover:translate-x-1 transition-all flex-shrink-0">
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>
            )}

            {/* Feature Chips Row */}
            <div className="flex items-center gap-2 flex-wrap pt-2">
              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-white/85 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#A78BFA]" />
                <span>Full catalogue</span>
              </span>

              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-white/85 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#A78BFA]" />
                <span>Multiple genres</span>
              </span>

              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-[#DFFF68] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DFFF68]" />
                <span>Authorised content</span>
              </span>
            </div>
          </div>
        </div>

        {/* CARD 2 — Play Your Own Videos */}
        <div
          onClick={handleCard2Click}
          className={`relative rounded-[22px] border ${
            selectedLocalVideo
              ? "border-[#FF729E] ring-2 ring-[#FF729E]/70 shadow-[0_0_35px_rgba(255,114,158,0.4)]"
              : "border-[#FF729E]/30 hover:border-[#FF729E]/70 hover:shadow-[0_8px_30px_rgba(255,114,158,0.25)]"
          } bg-[#17102A] overflow-hidden group transition-all duration-300 flex flex-col h-[380px] cursor-pointer select-none`}
        >
          {/* Upper Image Area (Target Height: 215px, Dedicated Wrapper, object-cover) */}
          <div className="relative w-full h-[215px] overflow-hidden rounded-t-[22px] flex-shrink-0">
            <Image
              src="/assets/hangout/play-your-own-videos.jpg"
              alt="Play Your Own Videos"
              fill
              className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out pointer-events-none"
            />
            {/* Low-opacity subtle bottom gradient for gentle transition into content area */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#17102A] to-transparent pointer-events-none" />

            {/* Active Selection Badge (if chosen) */}
            {selectedLocalVideo && (
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF729E] text-white text-xs font-bold shadow-lg">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <span>VIDEO SELECTED</span>
              </div>
            )}
          </div>

          {/* Lower Content Area (Target Height: 165px, Surface: #17102A below image) */}
          <div className="h-[165px] bg-[#17102A] p-4 sm:p-5 flex flex-col justify-between rounded-b-[22px] flex-shrink-0 border-t border-white/5">
            {selectedLocalVideo ? (
              /* Selected Local Video State */
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl bg-black/40 border border-[#FF729E]/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-14 h-9 rounded-lg overflow-hidden bg-black border border-white/20 flex-shrink-0 flex items-center justify-center">
                    {selectedLocalVideo.thumbnailUrl ? (
                      <img
                        src={selectedLocalVideo.thumbnailUrl}
                        alt={selectedLocalVideo.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={selectedLocalVideo.previewUrl}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                        preload="metadata"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate max-w-[180px] sm:max-w-[220px]">
                      {selectedLocalVideo.name}
                    </h4>
                    <p className="text-xs text-white/60">
                      {selectedLocalVideo.sizeString}
                      {selectedLocalVideo.durationFormatted
                        ? ` · ${selectedLocalVideo.durationFormatted}`
                        : ""}{" "}
                      · Personal Video
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleCard2Click}
                    className="px-3 py-1.5 rounded-lg bg-[#FF729E] hover:bg-[#FF88AE] text-white text-xs font-semibold transition-colors"
                  >
                    Change
                  </button>
                  <button
                    onClick={handleRemoveLocalVideo}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                    title="Remove selection"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Default State: Icon + Heading + Description + Arrow Button */
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#FF729E]/25 border border-[#FF729E]/50 text-[#FF729E] flex items-center justify-center flex-shrink-0 shadow-md">
                    <UploadCloud className="w-6 h-6 stroke-[2.2]" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-[22px] font-black text-white tracking-tight leading-snug">
                      <span>Play Your </span>
                      <span className="text-[#FF729E]">Own Videos</span>
                    </h2>
                    <p className="text-xs sm:text-[14px] text-white/70 mt-1 leading-relaxed line-clamp-2">
                      Choose any video from your device and watch it together with your friends.
                    </p>
                  </div>
                </div>

                <div className="w-11 h-11 rounded-full bg-[#FF729E] group-hover:bg-[#FF88AE] text-white flex items-center justify-center shadow-lg transform group-hover:translate-x-1 transition-all flex-shrink-0">
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>
            )}

            {/* Feature Chips Row */}
            <div className="flex items-center gap-2 flex-wrap pt-2">
              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-white/85 flex items-center gap-1.5">
                <UploadCloud className="w-3.5 h-3.5 text-[#FF729E]" />
                <span>Upload from device</span>
              </span>

              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-white/85 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#FF729E]" />
                <span>Watch with friends</span>
              </span>

              <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs sm:text-[12.5px] font-medium text-[#FF729E] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#FF729E]" />
                <span>Private & secure</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Information Bar (Surface: #17102A, Target Height: 68-72px, Rounded 18-20px) */}
      <div className="w-full min-h-[68px] lg:h-[72px] rounded-[18px] lg:rounded-[20px] bg-[#17102A] border border-white/10 px-4 sm:px-6 py-2.5 sm:py-0 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-4 text-xs sm:text-[13px] text-white/75 shadow-lg flex-shrink-0">
        {/* Left: Shield Icon + Text */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#DFFF68]/15 border border-[#DFFF68]/30 flex items-center justify-center text-[#DFFF68] flex-shrink-0 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-[#DFFF68]" />
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-white/80 leading-tight">
            Only content from an authorised source or files you have the right to share can be played in a room.
          </p>
        </div>

        {/* Divider */}
        <div className="hidden xl:block w-px h-7 bg-white/15 flex-shrink-0" />

        {/* Center: Friend Avatars Strip + Text */}
        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center -space-x-2">
            {avatars.map((av, idx) => (
              <div
                key={idx}
                className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden border-2 border-[#17102A] shadow-xs"
              >
                <Image
                  src={av.src}
                  alt={av.alt}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-[12.5px] font-medium text-white/80">
            Make it a movie night, wherever your friends are.
          </p>
        </div>

        {/* Right: Prominent Continue to Room Settings Button */}
        <button
          onClick={handleContinueToSettings}
          disabled={!hasSelection}
          className={`px-4 sm:px-5 py-2.5 rounded-full font-bold text-xs sm:text-[13px] flex items-center gap-2 transition-all duration-200 flex-shrink-0 shadow-md ${
            hasSelection
              ? "bg-gradient-to-r from-[#DFFF68] via-[#B8F742] to-[#88EC1B] text-[#120E24] shadow-[0_0_20px_rgba(223,255,104,0.35)] hover:shadow-[0_0_28px_rgba(223,255,104,0.6)] cursor-pointer active:scale-95"
              : "bg-white/10 text-white/30 cursor-not-allowed border border-white/5"
          }`}
          title={
            hasSelection
              ? "Proceed to Room Settings"
              : "Select a movie from Haven Store or upload a video to continue"
          }
        >
          <span>Continue to Room Settings</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
