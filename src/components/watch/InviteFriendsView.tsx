/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Check,
  Users,
  Search,
  X,
  Send,
  Share2,
  Hash,
  Link2,
  Copy,
  QrCode,
  Download,
  Eye,
  EyeOff,
  Film,
  Clock,
  Calendar,
  Crown,
  Info,
  Play,
  ArrowRight,
  Sparkles,
  HardDrive,
} from "lucide-react";
import { WATCH_CATALOGUE, HAVEN_FRIENDS_LIST } from "@/data/watchTogetherData";
import { WatchContentItem, WatchRoomSettingsState } from "@/types/watchTogether";
import {
  getPersonalVideo,
  PersonalVideoAsset,
} from "@/lib/personalMediaStore";
import QRCode from "qrcode";

export function InviteFriendsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 1. Resolve selected content & room settings from URL query or sessionStorage
  const [selectedCatalogueItem, setSelectedCatalogueItem] =
    useState<WatchContentItem | null>(null);
  const [personalVideoAsset, setPersonalVideoAsset] =
    useState<PersonalVideoAsset | null>(null);
  const [localVideoMeta, setLocalVideoMeta] = useState<{
    name: string;
    sizeString: string;
    previewUrl?: string;
    assetId?: string;
  } | null>(null);
  const [, setRoomSettings] =
    useState<WatchRoomSettingsState | null>(null);

  // Room details
  const [roomName, setRoomName] = useState<string>("Last Train Home — Watch Party");
  const [, setPrivacy] = useState<"private" | "public">("private");
  const [roomCode] = useState<string>("HAV-8K2Q");
  const [hasPassword, setHasPassword] = useState<boolean>(false);
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Friend list state
  const [friendSearchQuery, setFriendSearchQuery] = useState<string>("");
  const [friendFilter, setFriendFilter] = useState<"all" | "online" | "selected">("all");

  // Pre-select Aarav, Riya, Ishita (3 friends selected, matching approved design)
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("haven_watch_selected_friends");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return ["aarav", "riya", "ishita"];
  });

  const [invitedFriendIds, setInvitedFriendIds] = useState<string[]>([]);
  const [inviteNotification, setInviteNotification] = useState<string | null>(null);

  // Save selected friends to sessionStorage whenever it changes
  useEffect(() => {
    try {
      sessionStorage.setItem(
        "haven_watch_selected_friends",
        JSON.stringify(selectedFriendIds)
      );
    } catch {}
  }, [selectedFriendIds]);

  // Copy feedback states
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedDiscord, setCopiedDiscord] = useState<boolean>(false);
  const [copiedInstagram, setCopiedInstagram] = useState<boolean>(false);

  // Modal for Step 4 Notice
  const [showStep4Modal, setShowStep4Modal] = useState<boolean>(false);

  // Canvas ref for dynamic QR generation
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load state from sessionStorage and URL query params
  useEffect(() => {
    try {
      const storedSettings = sessionStorage.getItem("haven_watch_room_settings");
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings) as WatchRoomSettingsState;
        setRoomSettings(parsed);
        if (parsed.roomName) setRoomName(parsed.roomName);
        if (parsed.privacy) setPrivacy(parsed.privacy);
      }
    } catch (err) {
      console.warn("Failed to read settings from sessionStorage", err);
    }

    // Check query params
    const qContentId = searchParams.get("contentId");
    const qRoomName = searchParams.get("roomName");
    const qSource = searchParams.get("source");
    const qAssetId = searchParams.get("assetId");

    if (qRoomName) {
      setRoomName(qRoomName);
    }

    if (qContentId) {
      const found = WATCH_CATALOGUE.find((item) => item.id === qContentId);
      if (found) {
        setSelectedCatalogueItem(found);
        setPersonalVideoAsset(null);
        setLocalVideoMeta(null);
        return;
      }
    }

    // Check if personal/local video
    if (qAssetId || qSource === "personal" || qSource === "local") {
      const loadPersonal = async () => {
        let loadedAsset: PersonalVideoAsset | null = null;
        if (qAssetId) {
          try {
            loadedAsset = await getPersonalVideo(qAssetId);
          } catch (err) {
            console.warn("Failed to load personal video in InviteFriendsView", err);
          }
        }

        if (!loadedAsset) {
          try {
            const stored = sessionStorage.getItem("haven_watch_room_settings");
            if (stored) {
              const parsed = JSON.parse(stored);
              if (parsed.assetId) {
                loadedAsset = await getPersonalVideo(parsed.assetId);
              }
            }
          } catch {}
        }

        if (!loadedAsset) {
          try {
            const storedLocal = sessionStorage.getItem("haven_local_video_meta");
            if (storedLocal) {
              const parsed = JSON.parse(storedLocal);
              if (parsed.assetId) {
                loadedAsset = await getPersonalVideo(parsed.assetId);
              }
            }
          } catch {}
        }

        if (loadedAsset) {
          setPersonalVideoAsset(loadedAsset);
          setSelectedCatalogueItem(null);
          setLocalVideoMeta(null);
          return;
        }

        // Fallback to localVideoMeta from sessionStorage if not found in IndexedDB
        try {
          const storedLocalMeta = sessionStorage.getItem("haven_local_video_meta");
          if (storedLocalMeta) {
            const parsed = JSON.parse(storedLocalMeta);
            setLocalVideoMeta(parsed);
            setSelectedCatalogueItem(null);
            setPersonalVideoAsset(null);
          }
        } catch (err) {
          console.warn("Failed to read local video meta", err);
        }
      };

      loadPersonal();
      return;
    }

    // Default to "last-train-home" only if NO personal video was specified
    const defaultItem =
      WATCH_CATALOGUE.find((item) => item.id === "last-train-home") ||
      WATCH_CATALOGUE[0];
    setSelectedCatalogueItem(defaultItem);
    setPersonalVideoAsset(null);
    setLocalVideoMeta(null);
  }, [searchParams]);

  // Dynamic Invite URL
  const [inviteUrl, setInviteUrl] = useState<string>(
    `https://haven.app/join/${roomCode}`
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setInviteUrl(`${window.location.origin}/join/${roomCode}`);
    }
  }, [roomCode]);

  // Generate QR Code dynamically using qrcode library
  useEffect(() => {
    if (!qrCanvasRef.current) return;
    try {
      QRCode.toCanvas(
        qrCanvasRef.current,
        inviteUrl,
        {
          width: 120,
          margin: 1,
          errorCorrectionLevel: "H",
          color: {
            dark: "#120924",
            light: "#FFFFFF",
          },
        },
        (err?: Error | null) => {
          if (err) console.error("QR Code generation error:", err);
        }
      );
    } catch (err) {
      console.error("Failed to load QR code generator", err);
    }
  }, [inviteUrl]);

  // Content display variables
  const isCatalogue = Boolean(selectedCatalogueItem);
  const displayTitle =
    roomName ||
    personalVideoAsset?.fileName ||
    selectedCatalogueItem?.title ||
    localVideoMeta?.name ||
    "Last Train Home — Watch Party";
  const displayPoster =
    personalVideoAsset?.thumbnailDataUrl ||
    selectedCatalogueItem?.posterUrl ||
    "/images/watch/last_train_home.jpg";
  const displayCategory = personalVideoAsset
    ? "Personal Video"
    : selectedCatalogueItem?.categoryLabel || "Animation";
  const displayDuration =
    personalVideoAsset?.durationFormatted ||
    selectedCatalogueItem?.duration ||
    localVideoMeta?.sizeString ||
    "12 min";
  const displayYear = personalVideoAsset
    ? undefined
    : selectedCatalogueItem?.releaseYear || 2024;

  // Filtered Friends logic
  const filteredFriends = useMemo(() => {
    return HAVEN_FRIENDS_LIST.filter((friend) => {
      // Search matching
      const matchesSearch = friend.name
        .toLowerCase()
        .includes(friendSearchQuery.toLowerCase());
      if (!matchesSearch) return false;

      // Filter tabs
      if (friendFilter === "online") {
        return friend.status === "online";
      }
      if (friendFilter === "selected") {
        return selectedFriendIds.includes(friend.id);
      }
      return true;
    });
  }, [friendSearchQuery, friendFilter, selectedFriendIds]);

  // Friend counts
  const totalFriendsCount = HAVEN_FRIENDS_LIST.length;
  const onlineFriendsCount = HAVEN_FRIENDS_LIST.filter(
    (f) => f.status === "online"
  ).length;
  const selectedFriendsCount = selectedFriendIds.length;

  // Selected friends objects for avatar stack
  const selectedFriends = useMemo(() => {
    return HAVEN_FRIENDS_LIST.filter((f) => selectedFriendIds.includes(f.id));
  }, [selectedFriendIds]);

  // Toggle friend selection
  const handleToggleFriend = (friendId: string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId]
    );
  };

  // Invite Selected action
  const handleInviteSelected = () => {
    if (selectedFriendIds.length === 0) return;
    setInvitedFriendIds((prev) => Array.from(new Set([...prev, ...selectedFriendIds])));
    setInviteNotification(
      `✓ ${selectedFriendIds.length} friend invitations sent! [Demo Notification]`
    );
    setTimeout(() => {
      setInviteNotification(null);
    }, 4000);
  };

  // Copy Room Code
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // Copy Invite Link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Share Invite Link (Native Web Share or Copy Fallback)
  const handleShareInviteLink = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `Join my HAVEN Watch Party: ${displayTitle}`,
          text: `Hey! Join my private watch party on HAVEN with room code ${roomCode} or this link:`,
          url: inviteUrl,
        });
        return;
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.warn("Share cancelled or failed", err);
        }
      }
    }
    // Fallback: Copy link
    handleCopyLink();
  };

  // Social Sharing
  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Hey! Join my private HAVEN Watch Party for "${displayTitle}"!\nRoom Code: ${roomCode}\nLink: ${inviteUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const handleShareInstagram = async () => {
    const shareMessage = `🎬 Join my private HAVEN Watch Party for "${displayTitle}"!\nRoom Code: ${roomCode}\nLink: ${inviteUrl}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareMessage);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(inviteUrl);
      } catch {}
    }

    setCopiedInstagram(true);
    setTimeout(() => setCopiedInstagram(false), 3500);

    // Open Instagram Direct Inbox
    if (typeof window !== "undefined") {
      window.open(
        "https://www.instagram.com/direct/inbox/",
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  const handleShareDiscord = async () => {
    const discordText = `🎬 **HAVEN Watch Party**\nJoin our private watch room for **${displayTitle}**!\nRoom Code: \`${roomCode}\`\nInvite Link: ${inviteUrl}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(discordText);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(inviteUrl);
      } catch {}
    }

    setCopiedDiscord(true);
    setTimeout(() => setCopiedDiscord(false), 3500);

    // Open Discord (Direct Messages / App)
    if (typeof window !== "undefined") {
      window.open(
        "https://discord.com/channels/@me",
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  // Download QR Code as crisp PNG
  const handleDownloadQR = () => {
    if (!qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current;
    const link = document.createElement("a");
    link.download = `haven-watch-room-qr-${roomCode.toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Share QR Code
  const handleShareQR = async () => {
    if (!qrCanvasRef.current) return;
    try {
      const canvas = qrCanvasRef.current;
      canvas.toBlob(async (blob) => {
        if (
          blob &&
          typeof navigator !== "undefined" &&
          navigator.share &&
          navigator.canShare &&
          navigator.canShare({
            files: [new File([blob], "qr.png", { type: "image/png" })],
          })
        ) {
          const file = new File([blob], `haven-room-qr-${roomCode}.png`, {
            type: "image/png",
          });
          await navigator.share({
            title: `HAVEN Room QR: ${displayTitle}`,
            text: `Scan or use code ${roomCode} to join our watch party: ${inviteUrl}`,
            files: [file],
          });
        } else {
          // Fallback: download image and copy link
          handleDownloadQR();
          handleCopyLink();
        }
      });
    } catch {
      handleDownloadQR();
    }
  };

  // Navigation handlers
  const handleBackToSettings = () => {
    const params = new URLSearchParams();
    if (selectedCatalogueItem?.id) {
      params.set("contentId", selectedCatalogueItem.id);
    } else if (personalVideoAsset) {
      params.set("source", "personal");
      params.set("assetId", personalVideoAsset.assetId);
    } else if (localVideoMeta) {
      params.set("source", "local");
    }
    if (roomName) params.set("roomName", roomName);
    router.push(`/hangout/watch-together/settings?${params.toString()}`);
  };

  const handleBackToContent = () => {
    if (personalVideoAsset) {
      router.push(
        `/hangout/watch-together/create?source=personal&assetId=${encodeURIComponent(
          personalVideoAsset.assetId
        )}`
      );
    } else if (selectedCatalogueItem) {
      router.push(
        `/hangout/watch-together/create?contentId=${selectedCatalogueItem.id}`
      );
    } else {
      router.push("/hangout/watch-together/create");
    }
  };

  const handleContinueToWatchRoom = () => {
    try {
      sessionStorage.setItem(
        "haven_watch_selected_friends",
        JSON.stringify(Array.from(selectedFriendIds))
      );
    } catch {}

    const params = new URLSearchParams();
    if (selectedCatalogueItem?.id) {
      params.set("contentId", selectedCatalogueItem.id);
    } else if (personalVideoAsset) {
      params.set("source", "personal");
      params.set("assetId", personalVideoAsset.assetId);
    } else if (localVideoMeta) {
      params.set("source", "local");
    }
    if (roomName) params.set("roomName", roomName);
    router.push(`/hangout/watch-together/room?${params.toString()}`);
  };

  return (
    <div className="flex-1 h-full bg-[#0B0718] rounded-[24px] lg:rounded-[30px] flex flex-col p-3.5 sm:p-4 lg:p-4.5 gap-2.5 overflow-y-auto relative select-none shadow-[0_0_50px_rgba(118,85,255,0.15)] border border-[#7655FF]/35">
      {/* 1. Breadcrumb and Privacy Indicator Row (Target Height: ~38px) */}
      <div className="w-full h-9 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Back Circle Button + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToSettings}
            className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-md flex-shrink-0"
            aria-label="Back to Room Settings"
            title="Back to Room Settings"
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
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 border border-[#DFFF68]/30 text-xs font-bold tracking-wider text-white/90 uppercase shadow-[0_0_15px_rgba(223,255,104,0.15)] flex-shrink-0">
          <Lock className="w-3.5 h-3.5 text-[#DFFF68] stroke-[2.4]" />
          <span>PRIVATE BY DEFAULT</span>
        </div>
      </div>

      {/* 2. Four-Step Progress Navigation (Target Height: ~50-52px, Centered) */}
      <div className="w-full flex justify-center flex-shrink-0">
        <div className="w-full max-w-4xl h-[48px] sm:h-[50px] flex items-center justify-between gap-2 sm:gap-3 px-4 py-1 rounded-full bg-[#150D2B]/90 border border-[#7655FF]/30 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
          {/* Step 1: Choose Content — Completed */}
          <button
            onClick={handleBackToContent}
            className="w-[170px] sm:w-[190px] lg:w-[200px] h-[36px] sm:h-[38px] flex items-center justify-center gap-2 px-3 rounded-full bg-[#2C194D] hover:bg-[#392163] border border-[#7655FF]/60 text-white transition-all cursor-pointer shadow-sm group flex-shrink-0"
            title="Return to Step 1: Choose Content"
          >
            <span className="w-5 h-5 rounded-full bg-[#7655FF] text-white flex items-center justify-center shadow-xs flex-shrink-0">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span className="text-xs sm:text-[13px] font-bold tracking-tight text-white truncate">
              Choose Content
            </span>
          </button>

          <div className="flex-1 h-0.5 bg-[#7655FF]/60" />

          {/* Step 2: Room Settings — Completed */}
          <button
            onClick={handleBackToSettings}
            className="w-[170px] sm:w-[190px] lg:w-[200px] h-[36px] sm:h-[38px] flex items-center justify-center gap-2 px-3 rounded-full bg-[#2C194D] hover:bg-[#392163] border border-[#7655FF]/60 text-white transition-all cursor-pointer shadow-sm group flex-shrink-0"
            title="Return to Step 2: Room Settings"
          >
            <span className="w-5 h-5 rounded-full bg-[#7655FF] text-white flex items-center justify-center shadow-xs flex-shrink-0">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span className="text-xs sm:text-[13px] font-bold tracking-tight text-white truncate">
              Room Settings
            </span>
          </button>

          <div className="flex-1 h-0.5 bg-[#DFFF68]/70 shadow-[0_0_6px_rgba(223,255,104,0.3)]" />

          {/* Step 3: Invite Friends — Active */}
          <div className="w-[170px] sm:w-[190px] lg:w-[200px] h-[36px] sm:h-[38px] flex items-center justify-center gap-2 px-3 rounded-full bg-[#DFFF68] text-[#120E24] shadow-[0_2px_12px_rgba(223,255,104,0.25)] flex-shrink-0">
            <span className="w-5 h-5 rounded-full bg-[#120E24] text-[#DFFF68] text-[11px] font-black flex items-center justify-center flex-shrink-0">
              3
            </span>
            <span className="text-xs sm:text-[13px] font-black tracking-tight truncate">
              Invite Friends
            </span>
          </div>

          <div className="flex-1 h-px bg-white/15" />

          {/* Step 4: Watch Room — Upcoming */}
          <div
            className="w-[170px] sm:w-[190px] lg:w-[200px] h-[36px] sm:h-[38px] flex items-center justify-center gap-2 px-3 rounded-full bg-white/[0.03] text-white/40 select-none flex-shrink-0"
            title="Step 4: Watch Room (Upcoming Phase)"
          >
            <span className="w-5 h-5 rounded-full bg-white/10 text-white/40 text-[11px] font-black flex items-center justify-center flex-shrink-0">
              4
            </span>
            <span className="text-xs sm:text-[13px] font-bold tracking-tight truncate">
              Watch Room
            </span>
          </div>
        </div>
      </div>

      {/* 3. Hero Banner (Target Height: ~115-125px, Wide Sunset Kingdom City Art) */}
      <div className="w-full h-[115px] sm:h-[125px] rounded-[22px] relative overflow-hidden flex items-center px-6 sm:px-8 border border-[#7655FF]/40 shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex-shrink-0">
        <Image
          src="/assets/hangout/room-settings-hero.jpg"
          alt="Sunset Kingdom City"
          fill
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0718]/95 via-[#0B0718]/75 to-transparent" />

        <div className="relative z-10 flex items-center gap-4 sm:gap-5">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#DFFF68] text-[#120E24] flex items-center justify-center shadow-[0_2px_14px_rgba(223,255,104,0.25)] flex-shrink-0">
            <Users className="w-7 h-7 stroke-[2.4]" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-black tracking-tight leading-none text-white drop-shadow-md">
              Invite{" "}
              <span className="bg-gradient-to-r from-white via-[#E2D8FD] to-[#C4B5FD] bg-clip-text text-transparent">
                Friends
              </span>
            </h1>
            <p className="text-xs sm:text-[14px] text-white/80 font-medium mt-1 drop-shadow-sm">
              Bring your people together for a shared watch experience.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Selected Content and Room Summary Strip (Target Height: ~80-84px) */}
      <div className="w-full h-[80px] sm:h-[84px] rounded-[20px] bg-[#160E2A]/90 border border-[#7655FF]/35 px-4 sm:px-5 flex items-center justify-between gap-4 relative overflow-hidden flex-shrink-0 shadow-[0_4px_25px_rgba(0,0,0,0.4)]">
        {/* Strip Right Side Background Couch & Popcorn Artwork */}
        <div className="absolute right-0 top-0 bottom-0 w-[55%] pointer-events-none opacity-45 overflow-hidden">
          <Image
            src="/assets/hangout/room-settings-strip-bg.jpg"
            alt="Room Ambience Couch and Popcorn"
            fill
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160E2A] via-[#160E2A]/75 to-transparent" />
        </div>

        {/* Left Content Area: Thumbnail + Vertically Centered Title & Metadata */}
        <div className="relative z-10 flex items-center gap-4 sm:gap-5 min-w-0">
          {/* Thumbnail */}
          <div className="relative w-[130px] sm:w-[150px] lg:w-[160px] h-[60px] sm:h-[64px] rounded-[10px] overflow-hidden bg-black/60 border border-white/25 flex-shrink-0 shadow-lg">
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
                <Film className="w-6 h-6" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none">
              <div className="w-6 h-6 rounded-full bg-black/60 backdrop-blur-xs border border-white/35 flex items-center justify-center text-white shadow-md">
                <Play className="w-3 h-3 fill-white ml-0.5" />
              </div>
            </div>
          </div>

          {/* Title and Metadata details */}
          <div className="flex flex-col justify-center min-w-0 py-0.5">
            <h3 className="text-lg sm:text-[20px] lg:text-[22px] font-black text-white tracking-tight leading-tight truncate max-w-[280px] sm:max-w-md lg:max-w-lg drop-shadow-sm">
              {displayTitle}
            </h3>
            <div className="flex items-center gap-3 text-xs sm:text-[13px] text-white/80 font-medium mt-1 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#A78BFA]" />
                <span className="font-semibold text-white/95">{displayCategory}</span>
              </span>
              <span className="text-white/40">·</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#A78BFA]" />
                <span>{displayDuration}</span>
              </span>
              {personalVideoAsset && (
                <>
                  <span className="text-white/40">·</span>
                  <span className="flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#A78BFA]" />
                    <span>{personalVideoAsset.sizeString}</span>
                  </span>
                </>
              )}
              {displayYear && (
                <>
                  <span className="text-white/40">·</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#A78BFA]" />
                    <span>{displayYear}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Badges: Private Room + Host: You */}
        <div className="relative z-10 flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0D071B]/90 border border-[#DFFF68]/30 text-xs font-bold text-white shadow-[0_0_12px_rgba(223,255,104,0.15)] flex-shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#DFFF68]" />
            <span>Private Room</span>
          </div>

          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs sm:text-[13px] font-bold text-white/90 shadow-sm flex-shrink-0">
            <Crown className="w-4 h-4 text-[#DFFF68]" />
            <span>
              Host: <span className="text-white font-extrabold">You</span>
            </span>
          </div>
        </div>
      </div>

      {/* 5. Main Layout — Two Panels (42% Left Friends, 58% Right Share) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 w-full min-h-[420px] lg:min-h-[430px] flex-shrink-0">
        {/* LEFT PANEL — Invite HAVEN Friends (Col span 5 = ~42%) */}
        <div className="lg:col-span-5 min-h-[420px] lg:min-h-[430px] rounded-[24px] bg-gradient-to-br from-[#1E1238] via-[#140C2A] to-[#0D071E] border border-[#7655FF]/45 p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_35px_rgba(118,85,255,0.18)] relative overflow-hidden transition-all duration-300">
          {/* Subtle Ambient Violet Lighting & Diagonal Geometry */}
          <div className="animate-haven-ambient absolute -top-16 -left-16 w-72 h-72 bg-[#7655FF]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-bl from-[#7655FF]/[0.09] via-transparent to-transparent pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex items-center gap-3 mb-2 flex-shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-[#7655FF]/25 border border-[#7655FF]/50 text-[#C4B5FD] flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(118,85,255,0.3)]">
              <Users className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base sm:text-[18px] font-black text-white tracking-tight">
                Invite HAVEN Friends
              </h2>
              <p className="text-xs text-white/65 font-medium">
                Search and invite your friends to the watch party.
              </p>
            </div>
          </div>

          {/* Search Friends Input */}
          <div className="relative z-10 mb-2 flex-shrink-0">
            <div className="h-10 rounded-full bg-[#0D071B]/90 border border-[#7655FF]/35 px-4 flex items-center gap-2.5 focus-within:border-[#7655FF] focus-within:ring-1 focus-within:ring-[#7655FF]/60 transition-all shadow-inner">
              <Search className="w-4 h-4 text-white/45 flex-shrink-0" />
              <input
                type="text"
                value={friendSearchQuery}
                onChange={(e) => setFriendSearchQuery(e.target.value)}
                placeholder="Search friends by name..."
                className="bg-transparent text-xs sm:text-[13px] font-semibold text-white placeholder-white/35 focus:outline-none w-full"
              />
              {friendSearchQuery && (
                <button
                  type="button"
                  onClick={() => setFriendSearchQuery("")}
                  className="text-white/40 hover:text-white transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs: All Friends 24, Online 8, Selected 3 */}
          <div className="relative z-10 flex items-center gap-2.5 mb-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setFriendFilter("all")}
              className={`h-8 px-3.5 rounded-full text-xs sm:text-[12.5px] font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                friendFilter === "all"
                  ? "bg-[#7655FF] text-white shadow-[0_0_14px_rgba(118,85,255,0.5)] border border-[#A78BFA]/50"
                  : "bg-[#130B24] hover:bg-[#1C1236] text-white/65 hover:text-white border border-[#7655FF]/20"
              }`}
            >
              <span>All Friends</span>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-black/35">
                {totalFriendsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFriendFilter("online")}
              className={`h-8 px-3.5 rounded-full text-xs sm:text-[12.5px] font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                friendFilter === "online"
                  ? "bg-[#7655FF] text-white shadow-[0_0_14px_rgba(118,85,255,0.5)] border border-[#A78BFA]/50"
                  : "bg-[#130B24] hover:bg-[#1C1236] text-white/65 hover:text-white border border-[#7655FF]/20"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#DFFF68] shadow-[0_0_4px_rgba(223,255,104,0.4)]" />
              <span>Online</span>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-black/35">
                {onlineFriendsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFriendFilter("selected")}
              className={`h-8 px-3.5 rounded-full text-xs sm:text-[12.5px] font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                friendFilter === "selected"
                  ? "bg-[#7655FF] text-white shadow-[0_0_14px_rgba(118,85,255,0.5)] border border-[#A78BFA]/50"
                  : "bg-[#130B24] hover:bg-[#1C1236] text-white/65 hover:text-white border border-[#7655FF]/20"
              }`}
            >
              <span>Selected</span>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-black/35">
                {selectedFriendsCount}
              </span>
            </button>
          </div>

          {/* Contact List: EXACTLY 3 ROWS VISIBLE AT A TIME, Internally Scrollable */}
          <div className="relative z-10 overflow-y-auto space-y-2.5 pr-1.5 h-[195px] max-h-[195px] flex-shrink-0 scrollbar-thin">
            {filteredFriends.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-6 text-white/40 text-xs">
                <Users className="w-7 h-7 mb-1.5 opacity-40" />
                <p>No friends match your search.</p>
              </div>
            ) : (
              filteredFriends.map((friend) => {
                const isSelected = selectedFriendIds.includes(friend.id);
                const isInvited = invitedFriendIds.includes(friend.id);

                return (
                  <div
                    key={friend.id}
                    onClick={() => handleToggleFriend(friend.id)}
                    className={`h-[56px] px-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer select-none transition-all duration-200 ${
                      isSelected
                        ? "border-2 border-[#DFFF68]/85 bg-[#DFFF68]/[0.06] shadow-[0_0_8px_rgba(223,255,104,0.12)]"
                        : "border border-white/10 bg-[#0D071B]/60 hover:bg-[#0D071B]/90 hover:border-white/20"
                    }`}
                  >
                    {/* Avatar + Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-black/60 border border-white/25 flex-shrink-0 shadow-sm">
                        <Image
                          src={friend.avatar}
                          alt={friend.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm sm:text-[14.5px] font-black text-white truncate leading-tight">
                          {friend.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {friend.status === "online" ? (
                            <>
                              <span className="w-2 h-2 rounded-full bg-[#DFFF68] shadow-[0_0_4px_rgba(223,255,104,0.35)]" />
                              <span className="text-xs font-bold text-white/80">
                                Online
                              </span>
                            </>
                          ) : friend.status === "in-room" ? (
                            <>
                              <Film className="w-3.5 h-3.5 text-[#C4B5FD]" />
                              <span className="text-xs font-bold text-[#C4B5FD]">
                                In a room
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 rounded-full bg-white/30" />
                              <span className="text-xs text-white/50 font-medium">
                                {friend.statusText}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Custom Selection Checkbox */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isInvited && (
                        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#7655FF]/30 border border-[#7655FF]/50 text-[#C4B5FD]">
                          Invited
                        </span>
                      )}
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-[#DFFF68] text-[#120E24] shadow-[0_1px_6px_rgba(223,255,104,0.22)] font-black"
                            : "border-2 border-white/30 bg-transparent hover:border-white/50"
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom of Left Panel: Selected Friends Avatar Stack + Invite Action */}
          <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-3 mt-auto flex-shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Avatar Stack */}
              <div className="flex items-center -space-x-2 flex-shrink-0">
                {selectedFriends.slice(0, 3).map((friend) => (
                  <div
                    key={friend.id}
                    className="relative w-7 h-7 rounded-full overflow-hidden border-2 border-[#1C1236] bg-black/60 shadow-xs"
                  >
                    <Image
                      src={friend.avatar}
                      alt={friend.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <span className="text-xs sm:text-[13px] font-black text-white/95 truncate">
                {selectedFriendsCount}{" "}
                {selectedFriendsCount === 1 ? "friend" : "friends"} selected
              </span>
            </div>

            <button
              type="button"
              onClick={handleInviteSelected}
              disabled={selectedFriendsCount === 0}
              className={`w-[180px] h-[42px] px-4 rounded-full font-black text-xs sm:text-[13px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md flex-shrink-0 ${
                selectedFriendsCount > 0
                  ? "bg-[#DFFF68] hover:bg-[#D5F955] active:scale-95 text-[#120E24] shadow-[0_2px_12px_rgba(223,255,104,0.22)]"
                  : "bg-white/10 text-white/30 cursor-not-allowed"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Invite Selected</span>
            </button>
          </div>

          {/* Temporary Notification Banner */}
          {inviteNotification && (
            <div className="absolute top-3 left-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-[#0D071B]/95 border border-[#DFFF68] text-[#DFFF68] text-xs font-bold shadow-lg flex items-center justify-between animate-haven-scale-in">
              <span>{inviteNotification}</span>
              <button
                type="button"
                onClick={() => setInviteNotification(null)}
                className="text-white/60 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* RIGHT PANEL — Share Your Room (Col span 7 = ~58%) */}
        <div className="lg:col-span-7 min-h-[420px] lg:min-h-[430px] rounded-[24px] bg-gradient-to-br from-[#24113B] via-[#160C2A] to-[#0E0720] border border-[#7655FF]/45 p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_35px_rgba(118,85,255,0.18)] relative overflow-hidden transition-all duration-300 gap-3">
          {/* Subtle Ambient Pink & Violet Lighting */}
          <div className="animate-haven-ambient absolute -top-16 -left-16 w-72 h-72 bg-[#FF729E]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="animate-haven-ambient absolute top-4 right-0 w-80 h-52 bg-[#7655FF]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex items-center gap-3 mb-1 flex-shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-[#FF729E]/15 border border-[#FF729E]/30 text-[#FF8DAF] flex items-center justify-center flex-shrink-0 shadow-[0_2px_10px_rgba(255,114,158,0.18)]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-[18px] font-black text-white tracking-tight">
                Share Your Room
              </h2>
              <p className="text-xs text-white/65 font-medium">
                Invite friends outside HAVEN with a room code, link or QR code.
              </p>
            </div>
          </div>

          {/* Upper Content: Left Details & Right Dedicated QR Card */}
          <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-stretch flex-1">
            {/* Left Sub-area: Room Code + Invite Link + Share Buttons */}
            <div className="flex-1 flex flex-col justify-between min-w-0 space-y-2 py-0.5">
              {/* Room Code Sub-section — Shifted down ~12px */}
              <div className="pt-2 sm:pt-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-[#DFFF68]" />
                    <span className="text-sm sm:text-[14.5px] font-extrabold text-white">
                      Room Code
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-white/60 mt-0.5">
                    Enter this code in HAVEN to join.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 mt-4 sm:mt-4.5">
                  <span className="text-3xl sm:text-[34px] font-black text-[#DFFF68] tracking-widest drop-shadow-[0_2px_8px_rgba(223,255,104,0.2)]">
                    {roomCode}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="h-8.5 px-4 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs sm:text-[13px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Copy Room Code"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#DFFF68]" />
                        <span className="text-[#DFFF68]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Invite Link Sub-section (Spacious, prominent) */}
              <div className="pt-1">
                <div>
                  <div className="flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-[#C4B5FD]" />
                    <span className="text-sm sm:text-[14.5px] font-extrabold text-white">
                      Invite Link
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-white/60 mt-0.5">
                    A private link to join your watch party.
                  </p>
                </div>

                <div className="h-10 sm:h-11 px-3.5 rounded-xl bg-[#070410] border border-[#7655FF]/35 flex items-center justify-between gap-2 shadow-inner mt-1.5">
                  <span className="text-xs sm:text-[13px] text-white/90 font-mono truncate">
                    {inviteUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="text-xs font-bold text-white/85 hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-all flex-shrink-0 cursor-pointer active:scale-95"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#DFFF68]" />
                        <span className="text-[#DFFF68]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Share Buttons Row: Share Button + Quick Socials */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleShareInviteLink}
                  className="h-9 sm:h-9.5 px-4.5 rounded-full bg-[#DFFF68] hover:bg-[#D5F955] active:scale-95 text-[#120E24] font-black text-xs sm:text-[13px] flex items-center justify-center gap-2 shadow-[0_2px_12px_rgba(223,255,104,0.22)] transition-all cursor-pointer flex-shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>

                {/* WhatsApp — Official Brand Glyph */}
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer flex-shrink-0"
                  title="Share on WhatsApp"
                  aria-label="Share on WhatsApp"
                >
                  <svg className="w-4.5 h-4.5 fill-white" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </button>

                {/* Instagram — Official Brand Multicolour Gradient & Glyph */}
                <button
                  type="button"
                  onClick={handleShareInstagram}
                  className="w-9 h-9 rounded-full bg-[linear-gradient(45deg,#f09433_0%,#e6683c_25%,#dc2743_50%,#cc2366_75%,#bc1888_100%)] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer flex-shrink-0"
                  title="Share on Instagram"
                  aria-label="Share on Instagram"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </button>

                {/* Discord */}
                <button
                  type="button"
                  onClick={handleShareDiscord}
                  className="w-9 h-9 rounded-full bg-[#5865F2] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shadow-sm cursor-pointer flex-shrink-0"
                  title={copiedDiscord ? "Discord invite copied!" : "Copy Discord formatted invite"}
                  aria-label="Share on Discord"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </button>

                {/* More options */}
                <button
                  type="button"
                  onClick={handleShareInviteLink}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer flex-shrink-0 font-bold"
                  title="More sharing options"
                  aria-label="More sharing options"
                >
                  ···
                </button>
              </div>

              {copiedInstagram && (
                <p className="text-[11px] text-[#FF729E] font-semibold animate-in fade-in">
                  ✓ Invite copied! Opening Instagram Direct...
                </p>
              )}

              {copiedDiscord && (
                <p className="text-[11px] text-[#C4B5FD] font-semibold animate-in fade-in">
                  ✓ Invite copied! Opening Discord...
                </p>
              )}
            </div>

            {/* Right Sub-area: Dedicated QR Card (Wider, prominent) */}
            <div className="w-full sm:w-[220px] lg:w-[230px] rounded-2xl bg-[#120924]/90 border border-[#7655FF]/40 p-3 sm:p-3.5 flex flex-col items-center justify-between shadow-[0_4px_25px_rgba(0,0,0,0.5)] flex-shrink-0">
              <div className="w-full text-center mb-1">
                <div className="flex items-center justify-center gap-1.5 text-white font-extrabold text-xs sm:text-[13px]">
                  <QrCode className="w-4 h-4 text-[#DFFF68]" />
                  <span>Your Room QR Code</span>
                </div>
                <p className="text-[10px] text-white/55 mt-0.5">
                  Scan to join your private watch party.
                </p>
              </div>

              {/* Crisp Scannable QR Container */}
              <div className="relative w-[125px] h-[125px] bg-white rounded-xl p-1.5 flex items-center justify-center shadow-lg my-0.5">
                <canvas ref={qrCanvasRef} className="w-full h-full" />
                {/* Central HAVEN Logo Emblem Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-7 h-7 rounded-full bg-[#120924] border-2 border-white flex items-center justify-center shadow-md">
                    <Sparkles className="w-3.5 h-3.5 text-[#C4B5FD]" />
                  </div>
                </div>
              </div>

              {/* QR Action Buttons — Increased Dimensions (42px height, readable text) */}
              <div className="w-full flex flex-col gap-2 mt-2">
                <button
                  type="button"
                  onClick={handleShareQR}
                  className="w-full h-[42px] px-4 rounded-full bg-[#DFFF68] hover:bg-[#D5F955] active:scale-95 text-[#120E24] font-black text-[13px] flex items-center justify-center gap-2 shadow-[0_2px_10px_rgba(223,255,104,0.2)] transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share QR Code</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadQR}
                  className="w-full h-[42px] px-4 rounded-full bg-white/10 hover:bg-white/18 active:scale-95 border border-white/25 text-white font-bold text-[13px] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download QR Code</span>
                </button>
              </div>
            </div>
          </div>

          {/* Lower Content: Room Password Card (Full-width, cleanly positioned with proper expanded spacing) */}
          <div className="relative z-10 rounded-2xl bg-[#120924]/85 border border-[#7655FF]/25 p-3.5 sm:p-4 flex flex-col gap-3 shadow-inner mt-1 flex-shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#7655FF]/20 border border-[#7655FF]/40 text-[#C4B5FD] flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-[13.5px] font-extrabold text-white">
                      Room Password
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#7655FF]/25 border border-[#7655FF]/40 text-[#C4B5FD] text-[10px] font-bold">
                      Optional
                    </span>
                  </div>
                  <p className="text-[11px] text-white/55 mt-0.5">
                    Add an extra layer of protection for your room.
                  </p>
                </div>
              </div>

              {/* Password Enable Toggle */}
              <button
                type="button"
                onClick={() => setHasPassword((prev) => !prev)}
                className={`w-11 h-6 rounded-full p-0.5 transition-all duration-200 ease-in-out cursor-pointer flex-shrink-0 ${
                  hasPassword
                    ? "bg-[#DFFF68] shadow-[0_0_8px_rgba(223,255,104,0.28)]"
                    : "bg-white/20 hover:bg-white/30"
                }`}
                aria-label="Toggle Room Password"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    hasPassword ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Password Input Reveal — Generous 44-48px height with comfortable padding */}
            {hasPassword && (
              <div className="pt-2.5 border-t border-white/10 flex flex-col gap-2 animate-haven-scale-in">
                <div className="h-11 sm:h-12 rounded-xl bg-[#070410] border border-[#7655FF]/40 px-4 flex items-center justify-between gap-2 shadow-inner focus-within:border-[#7655FF] focus-within:ring-1 focus-within:ring-[#7655FF]/50 transition-all">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Set private room password..."
                    className="bg-transparent text-xs sm:text-[13px] font-semibold text-white placeholder-white/40 focus:outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-white/50 hover:text-white transition-colors p-1"
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-white/50">
                  Only guests with this password will be permitted to enter the room.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. Bottom Action Bar (Target Height: ~74-78px) */}
      <div className="w-full h-[74px] sm:h-[78px] rounded-[22px] bg-[#160E2A] border border-[#7655FF]/35 px-6 sm:px-8 flex items-center justify-between gap-4 flex-shrink-0 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Left: Back to Settings Outlined Button */}
        <button
          onClick={handleBackToSettings}
          className="h-[46px] sm:h-[48px] px-6 rounded-full border border-white/25 hover:border-white/50 hover:bg-white/10 active:scale-95 text-white text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Settings</span>
        </button>

        {/* Center: Info Hint */}
        <div className="hidden md:flex items-center gap-2 text-xs sm:text-[13px] text-white/70 font-medium">
          <Info className="w-4 h-4 text-[#C4B5FD] flex-shrink-0" />
          <span>You can invite more friends later from the watch room as well.</span>
        </div>

        {/* Right: Continue to Watch Room Button */}
        <button
          onClick={handleContinueToWatchRoom}
          className="h-[46px] sm:h-[48px] px-6 sm:px-7 rounded-full bg-[#DFFF68] hover:bg-[#D5F955] active:scale-95 text-[#120E24] text-sm sm:text-[15px] font-black flex items-center gap-2.5 shadow-[0_2px_14px_rgba(223,255,104,0.25)] transition-all cursor-pointer flex-shrink-0"
        >
          <Play className="w-4 h-4 fill-[#120E24]" />
          <span>Continue to Watch Room</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Notice Modal for Step 4 (Active Watch Room upcoming phase) */}
      {showStep4Modal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[24px] bg-gradient-to-b from-[#1C1236] to-[#0E0820] border border-[#7655FF]/50 p-6 sm:p-7 shadow-2xl text-center relative animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-[#DFFF68]/20 border border-[#DFFF68]/50 text-[#DFFF68] mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(223,255,104,0.3)] mb-4">
              <Play className="w-7 h-7 fill-[#DFFF68] ml-0.5" />
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
              Ready for Step 4!
            </h3>

            <p className="text-sm text-white/75 leading-relaxed mb-6 font-medium">
              <span className="font-bold text-white">Step 3: Invite Friends</span> is complete!{" "}
              {selectedFriendsCount > 0
                ? `${selectedFriendsCount} friends selected and ready.`
                : "Your room is configured."}{" "}
              <br />
              <span className="font-bold text-white">Step 4: Active Watch Room</span> (synchronized video playback, live group chat, and real-time WebRTC reactions) is scheduled for the next phase.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setShowStep4Modal(false)}
                className="w-full py-3.5 rounded-full bg-[#DFFF68] hover:bg-[#D5F955] text-[#120E24] font-black text-sm shadow-[0_0_20px_rgba(223,255,104,0.4)] transition-all cursor-pointer"
              >
                Got It, Keep Preparing Room
              </button>
              <button
                type="button"
                onClick={() => router.push("/hangout")}
                className="w-full py-3 rounded-full bg-white/10 hover:bg-white/18 text-white font-bold text-xs transition-all cursor-pointer"
              >
                Return to Hangout Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
