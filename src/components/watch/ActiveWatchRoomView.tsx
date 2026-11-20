"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Copy,
  Check,
  UserPlus,
  MoreHorizontal,
  Film,
  Clock,
  Calendar,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Subtitles,
  Settings,
  Maximize2,
  Minimize2,
  PictureInPicture2,
  Smile,
  Send,
  Sparkles,
  Sliders,
  ChevronDown,
  Info,
  LogOut,
  X,
  Users,
  Crown,
  Share2,
} from "lucide-react";
import { WATCH_CATALOGUE } from "@/data/watchTogetherData";
import { WatchContentItem } from "@/types/watchTogether";
import {
  AmbientLightEngine,
  AmbientPalette,
  DEFAULT_HAVEN_PALETTE,
} from "@/lib/ambientLightEngine";
import {
  WatchRoomSyncEngine,
  WatchChatMessage,
  WatchReactionEvent,
} from "@/lib/watchSync";

interface FloatingReaction {
  id: string;
  senderName: string;
  senderAvatar: string;
  emoji: string;
}

const ROOM_PARTICIPANTS = [
  {
    id: "aarav",
    name: "Aarav",
    avatar: "/images/aarav.jpg",
    statusText: "Online",
    isHost: false,
  },
  {
    id: "ritvik",
    name: "Ritvik",
    avatar: "/images/ritvik.jpg",
    statusText: "Online",
    isHost: false,
  },
  {
    id: "riya",
    name: "Riya",
    avatar: "/images/riya.jpg",
    statusText: "Online",
    isHost: false,
  },
  {
    id: "ishita",
    name: "Ishita",
    avatar: "/images/ishita.jpg",
    statusText: "In a room",
    isHost: false,
  },
];

const DEFAULT_MESSAGES: WatchChatMessage[] = [
  {
    id: "msg-1",
    senderId: "aarav",
    senderName: "Aarav",
    senderAvatar: "/images/aarav.jpg",
    text: "This scene is crazy! 🔥",
    timestamp: "10:24 PM",
  },
  {
    id: "msg-2",
    senderId: "riya",
    senderName: "Riya",
    senderAvatar: "/images/riya.jpg",
    text: "Wait for the next part!!",
    timestamp: "10:25 PM",
  },
  {
    id: "msg-3",
    senderId: "ishita",
    senderName: "Ishita",
    senderAvatar: "/images/ishita.jpg",
    text: "The animation is just 👑💖",
    timestamp: "10:26 PM",
  },
  {
    id: "msg-4",
    senderId: "ritvik",
    senderName: "Ritvik",
    senderAvatar: "/images/ritvik.jpg",
    text: "Bro the visuals are top tier! 😍",
    timestamp: "10:27 PM",
  },
];

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
const QUALITY_OPTIONS = ["Auto (1080p)", "1080p", "720p", "480p"];
const CAPTION_OPTIONS = ["Off", "English (CC)", "Spanish", "Japanese"];

export function ActiveWatchRoomView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Element refs
  const roomContainerRef = useRef<HTMLDivElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null); // Video player container for video-only fullscreen
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Content Selection
  const [selectedItem, setSelectedItem] = useState<WatchContentItem>(() => {
    const qContentId = searchParams?.get("contentId");
    if (qContentId) {
      const found = WATCH_CATALOGUE.find((i) => i.id === qContentId);
      if (found) return found;
    }
    return (
      WATCH_CATALOGUE.find((i) => i.id === "last-train-home") ||
      WATCH_CATALOGUE[0]
    );
  });
  const [roomName, setRoomName] = useState<string>("Last Train Home — Watch Party");
  const [roomCode] = useState<string>("HAV-8K2Q");

  // Sync Engine
  const syncEngineRef = useRef<WatchRoomSyncEngine | null>(null);

  // Playback States
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(267); // 04:27 default matching approved mockup
  const [duration, setDuration] = useState<number>(720); // 12:00 default
  const [volume, setVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [selectedQuality, setSelectedQuality] = useState<string>("Auto (1080p)");
  const [selectedCaption, setSelectedCaption] = useState<string>("English (CC)");
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [ambientGlow, setAmbientGlow] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("haven_ambient_cinema_glow");
      if (saved !== null) return saved === "true";
    }
    return true;
  });
  const [ambientPalette, setAmbientPalette] = useState<AmbientPalette>(DEFAULT_HAVEN_PALETTE);
  const ambientEngineRef = useRef<AmbientLightEngine | null>(null);

  const toggleAmbientGlow = () => {
    setAmbientGlow((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("haven_ambient_cinema_glow", String(next));
      }
      return next;
    });
  };
  const [enhancedAudio, setEnhancedAudio] = useState<boolean>(true);

  // UI Visibility States
  const [showControls, setShowControls] = useState<boolean>(true);
  const [showPrismSettings, setShowPrismSettings] = useState<boolean>(false); // Closed by default in normal playback
  const [activePrismTab, setActivePrismTab] = useState<
    "quality" | "captions" | "settings" | "speed" | "audio"
  >("settings");
  const [activeSocialTab, setActiveSocialTab] = useState<"chat" | "people">("chat");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isQualityMenuOpen, setIsQualityMenuOpen] = useState<boolean>(false);
  const [isCaptionMenuOpen, setIsCaptionMenuOpen] = useState<boolean>(false);
  const [showLeaveModal, setShowLeaveModal] = useState<boolean>(false);
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Chat & Social
  const [messages, setMessages] = useState<WatchChatMessage[]>(DEFAULT_MESSAGES);
  const [chatInput, setChatInput] = useState<string>("");
  const [isTyping] = useState<boolean>(true); // Riya typing indicator from mockup
  const [activeFloatingReactions, setActiveFloatingReactions] = useState<
    FloatingReaction[]
  >([
    {
      id: "initial-reaction",
      senderName: "Riya",
      senderAvatar: "/images/riya.jpg",
      emoji: "❤️",
    },
  ]);

  // Load Content and Settings
  useEffect(() => {
    const qContentId = searchParams.get("contentId");
    const qRoomName = searchParams.get("roomName");

    if (qRoomName) setRoomName(qRoomName);

    if (qContentId) {
      const found = WATCH_CATALOGUE.find((i) => i.id === qContentId);
      if (found) setSelectedItem(found);
    } else {
      try {
        const stored = sessionStorage.getItem("haven_watch_room_settings");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.roomName) setRoomName(parsed.roomName);
          if (parsed.selectedItem) setSelectedItem(parsed.selectedItem);
        }
      } catch {}
    }
  }, [searchParams]);

  // Handle browser native fullscreen changes (e.g. user pressed Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFs = !!document.fullscreenElement;
      setIsFullscreen(isFs);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Dynamic Video-Synchronized Ambient Cinema Light Engine
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!ambientGlow) {
      setAmbientPalette(DEFAULT_HAVEN_PALETTE);
      return;
    }

    const engine = new AmbientLightEngine();
    ambientEngineRef.current = engine;

    engine.attach(video, (newPalette) => {
      setAmbientPalette(newPalette);
    });

    return () => {
      engine.detach();
      ambientEngineRef.current = null;
    };
  }, [ambientGlow, selectedItem.id, selectedItem.videoUrl]);

  // Initialize Real-Time Sync Engine
  useEffect(() => {
    const engine = new WatchRoomSyncEngine(roomCode);
    syncEngineRef.current = engine;

    // Subscriptions
    const unsubPlay = engine.subscribe("ACTION_PLAY", (data) => {
      if (videoRef.current) {
        if (Math.abs(videoRef.current.currentTime - data.currentTime) > 1.2) {
          videoRef.current.currentTime = data.currentTime;
        }
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    });

    const unsubPause = engine.subscribe("ACTION_PAUSE", (data) => {
      if (videoRef.current) {
        videoRef.current.currentTime = data.currentTime;
        videoRef.current.pause();
        setIsPlaying(false);
      }
    });

    const unsubSeek = engine.subscribe("ACTION_SEEK", (data) => {
      if (videoRef.current) {
        videoRef.current.currentTime = data.currentTime;
        setCurrentTime(data.currentTime);
      }
    });

    const unsubSpeed = engine.subscribe("ACTION_SPEED", (data) => {
      if (videoRef.current) {
        videoRef.current.playbackRate = data.playbackRate;
        setPlaybackRate(data.playbackRate);
      }
    });

    const unsubChat = engine.subscribe("CHAT_MESSAGE", (msg: WatchChatMessage) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    });

    const unsubReaction = engine.subscribe(
      "REACTION",
      (reaction: WatchReactionEvent) => {
        triggerFloatingReaction(
          reaction.senderName,
          reaction.senderAvatar,
          reaction.emoji
        );
      }
    );

    return () => {
      unsubPlay();
      unsubPause();
      unsubSeek();
      unsubSpeed();
      unsubChat();
      unsubReaction();
      engine.destroy();
    };
  }, [roomCode]);

  // Auto-hide video overlay controls
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showPrismSettings) {
        setShowControls(false);
      }
    }, 4000);
  }, [isPlaying, showPrismSettings]);

  // Video Events
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 720);
      videoRef.current.volume = volume;
      videoRef.current.playbackRate = playbackRate;
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      syncEngineRef.current?.broadcastPause(videoRef.current.currentTime);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
      syncEngineRef.current?.broadcastPlay(videoRef.current.currentTime);
    }
  };

  const handleSeek = (newTime: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      syncEngineRef.current?.broadcastSeek(newTime);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      const nextTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
      handleSeek(nextTime);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setIsMuted(newVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      const restoredVol = volume === 0 ? 0.85 : volume;
      setVolume(restoredVol);
      if (videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.volume = restoredVol;
      }
    } else {
      setIsMuted(true);
      if (videoRef.current) {
        videoRef.current.muted = true;
      }
    }
  };

  const handleSetSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    syncEngineRef.current?.broadcastSpeed(rate);
  };

  // YouTube-style video-only fullscreen mode
  const toggleFullscreen = async () => {
    if (!playerContainerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await playerContainerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen toggle error:", err);
    }
  };

  const togglePictureInPicture = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.warn("Picture-in-picture error:", err);
    }
  };

  // Reactions
  const triggerFloatingReaction = (
    senderName: string,
    senderAvatar: string,
    emoji: string
  ) => {
    const reactionId = `reaction-${Date.now()}-${Math.random()}`;

    setActiveFloatingReactions((prev) => [
      ...prev.slice(-2),
      { id: reactionId, senderName, senderAvatar, emoji },
    ]);

    setTimeout(() => {
      setActiveFloatingReactions((prev) => prev.filter((r) => r.id !== reactionId));
    }, 4500);
  };

  const handleSendReaction = (emoji: string) => {
    triggerFloatingReaction("Kartik", "/images/aarav.jpg", emoji);
    syncEngineRef.current?.broadcastReaction({
      id: `rx-${Date.now()}`,
      senderId: "kartik",
      senderName: "Kartik",
      senderAvatar: "/images/aarav.jpg",
      emoji,
      timestamp: Date.now(),
    });
  };

  // Chat
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg: WatchChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: "kartik",
      senderName: "Kartik",
      senderAvatar: "/images/aarav.jpg",
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isHost: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setChatInput("");
    syncEngineRef.current?.broadcastChatMessage(newMsg);

    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  // Copy helpers
  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyLink = () => {
    const link = `https://haven.app/join/${roomCode}`;
    navigator.clipboard?.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={roomContainerRef}
      onMouseMove={resetControlsTimer}
      className="flex-1 h-full bg-[#0B0718] rounded-[24px] lg:rounded-[30px] flex flex-col p-3.5 sm:p-4 lg:p-4 gap-2.5 lg:gap-3 overflow-hidden relative select-none shadow-[0_0_50px_rgba(118,85,255,0.18)] border border-[#7655FF]/40"
      style={{
        backgroundImage: ambientGlow
          ? `radial-gradient(circle at 18% 25%, ${ambientPalette.topLeftWithAlpha(0.20)} 0%, transparent 55%), radial-gradient(circle at 82% 25%, ${ambientPalette.topRightWithAlpha(0.18)} 0%, transparent 55%), radial-gradient(circle at 50% 50%, rgba(11, 7, 24, 0.92) 0%, #0B0718 100%)`
          : "radial-gradient(circle at 10% 20%, rgba(118,85,255,0.14) 0%, transparent 45%), radial-gradient(circle at 90% 80%, rgba(255,114,158,0.10) 0%, transparent 50%)",
        transition: "background 1000ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {/* Dynamic Ambient Room Canvas Aura (Smoothly blended behind all UI panels) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none -z-0 transition-opacity"
        style={{
          opacity: ambientGlow ? 1 : 0,
          transitionDuration: "1000ms",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          background: `radial-gradient(ellipse at 35% 38%, ${ambientPalette.primaryWithAlpha(0.18)} 0%, transparent 60%), radial-gradient(ellipse at 75% 65%, ${ambientPalette.secondaryWithAlpha(0.14)} 0%, transparent 65%)`,
        }}
      />
      {/* =========================================================================
          1. TOP NAVIGATION & ROOM METADATA STRIP (Height: ~52-54px)
      ========================================================================= */}
      <header className="w-full h-13 min-h-[50px] max-h-[52px] flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Back Circle Button + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={() =>
              router.push(
                `/hangout/watch-together/invite?contentId=${selectedItem.id}&roomName=${encodeURIComponent(
                  roomName
                )}`
              )
            }
            className="w-9.5 h-9.5 rounded-full bg-[#18112C] border border-[#7655FF]/40 flex items-center justify-center text-white/80 hover:text-white hover:border-[#7655FF]/80 hover:bg-[#20153B] transition-all cursor-pointer shadow-[0_0_15px_rgba(118,85,255,0.2)] active:scale-95"
            title="Back to Invite Friends"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider">
            <span className="text-[#A78BFA]/70">HANGOUT</span>
            <span className="text-[#A78BFA]/40">/</span>
            <span className="text-[#A78BFA]/70">WATCH TOGETHER</span>
            <span className="text-[#A78BFA]/40">/</span>
            <span className="text-white font-bold tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
              WATCH ROOM
            </span>
          </div>
        </div>

        {/* Right: Room Controls & Presence */}
        <div className="flex items-center gap-2.5">
          {/* Private Room Badge */}
          <div className="h-8.5 px-3.5 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center gap-1.5 text-xs text-amber-300 font-semibold shadow-sm">
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>Private Room</span>
          </div>

          {/* Room Code Badge */}
          <button
            onClick={handleCopyCode}
            className="h-8.5 px-3.5 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center gap-1.5 text-xs text-white font-bold hover:border-[#7655FF]/80 hover:bg-[#1A1236] transition-all cursor-pointer active:scale-95 group shadow-sm"
            title="Click to copy room code"
          >
            <span className="text-[#A78BFA] font-medium">#</span>
            <span className="tracking-wide">{roomCode}</span>
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-[#DFFF68]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-colors" />
            )}
          </button>

          {/* Online Watcher Count */}
          <div className="h-8.5 px-3.5 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center gap-2 text-xs font-semibold text-white shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_10px_#4ADE80] animate-pulse" />
            <span>4 Online</span>
          </div>

          {/* Invite Friends Button */}
          <button
            onClick={() => setShowInviteModal(true)}
            className="h-8.5 px-4 rounded-full bg-[#20143E] hover:bg-[#2B1B54] border border-[#7655FF]/50 hover:border-[#7655FF]/80 flex items-center gap-2 text-xs font-bold text-white transition-all cursor-pointer shadow-[0_0_18px_rgba(118,85,255,0.3)] active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span>Invite Friends</span>
          </button>

          {/* More Options Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="w-8.5 h-8.5 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center justify-center text-white/80 hover:text-white hover:border-[#7655FF]/80 transition-all cursor-pointer active:scale-95 shadow-sm"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-10 w-52 bg-[#181032]/95 backdrop-blur-xl border border-[#7655FF]/50 rounded-xl shadow-2xl p-1.5 z-50 flex flex-col gap-1 text-xs text-white">
                <button
                  onClick={() => {
                    handleCopyLink();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left rounded-lg hover:bg-[#7655FF]/20 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#A78BFA]" />
                  <span>Copy Invite Link</span>
                </button>
                <button
                  onClick={() => {
                    toggleFullscreen();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left rounded-lg hover:bg-[#7655FF]/20 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#A78BFA]" />
                  <span>Toggle Fullscreen</span>
                </button>
                <div className="h-px bg-white/10 my-0.5" />
                <button
                  onClick={() => {
                    setShowLeaveModal(true);
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left rounded-lg hover:bg-[#FF4D6D]/20 text-[#FF729E] flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#FF729E]" />
                  <span>Leave Room</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. SELECTED CONTENT & SYNC STATUS STRIP (Height: ~88px)
      ========================================================================= */}
      <section className="w-full h-[88px] min-h-[88px] max-h-[90px] rounded-[20px] bg-[#120A24] border border-[#7655FF]/40 px-5 py-2.5 flex items-center justify-between relative overflow-hidden flex-shrink-0 shadow-[0_0_25px_rgba(118,85,255,0.16)]">
        {/* Bright Popcorn & Cinema Seating Artwork on Right */}
        <div
          className="absolute right-0 top-0 bottom-0 w-[420px] pointer-events-none opacity-95 bg-right bg-cover"
          style={{
            backgroundImage: "url('/assets/hangout/room-settings-strip-bg.jpg')",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
          }}
        />

        {/* Left: Thumbnail + Title + Metadata */}
        <div className="flex items-center gap-4 z-10 min-w-0">
          {/* Thumbnail */}
          <div className="w-[140px] h-[60px] rounded-xl overflow-hidden relative flex-shrink-0 border-2 border-[#7655FF]/50 shadow-[0_0_15px_rgba(118,85,255,0.35)]">
            <Image
              src={selectedItem.posterUrl || "/images/watch/last_train_home.jpg"}
              alt={selectedItem.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
              <div className="w-7.5 h-7.5 rounded-full bg-black/40 border border-white/40 backdrop-blur-sm flex items-center justify-center shadow-lg">
                <Play className="w-3 h-3 text-white fill-white ml-0.5" />
              </div>
            </div>
          </div>

          {/* Title & Metadata row */}
          <div className="flex flex-col min-w-0 gap-0.5">
            <h1 className="text-lg font-bold text-white tracking-tight truncate drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
              {roomName || "Last Train Home — Watch Party"}
            </h1>
            <div className="flex items-center gap-3 text-xs text-[#C4B5FD]/85">
              <span className="flex items-center gap-1.5 font-semibold text-white/90">
                <Film className="w-3.5 h-3.5 text-[#A78BFA]" />
                {selectedItem.categoryLabel || "Animation"}
              </span>
              <span className="text-white/30">•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#A78BFA]" />
                {selectedItem.duration || "12 min"}
              </span>
              <span className="text-white/30">•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#A78BFA]" />
                {selectedItem.releaseYear || "2024"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Dynamic Synced Pill & Caption */}
        <div className="flex items-center gap-3.5 z-10 pr-3">
          <div className="h-8 px-3.5 rounded-full bg-[#DFFF68]/15 border border-[#DFFF68]/60 flex items-center gap-2 shadow-[0_0_16px_rgba(223,255,104,0.35)]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DFFF68] shadow-[0_0_10px_#DFFF68] animate-pulse" />
            <span className="text-xs font-bold text-[#DFFF68] tracking-wider uppercase">
              Synced
            </span>
          </div>
          <span className="hidden lg:inline text-sm text-[#C4B5FD]/95 font-medium drop-shadow-md">
            Everyone is watching together
          </span>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN THEATRE SECTION: VIDEO COLUMN (72-73%) & SOCIAL PANEL (27-28%)
      ========================================================================= */}
      <div className="flex-1 min-h-0 flex gap-3.5 relative">
        {/* -----------------------------------------------------------------------
            LEFT COLUMN (72-73%): CINEMATIC THEATRE PLAYER & REACTION STRIP
        ----------------------------------------------------------------------- */}
        <div className="flex-1 min-w-0 flex flex-col gap-2.5 h-full min-h-0 relative">
          {/* Dynamic Video-Synchronized Ambient Cinema Backlight (Layered strictly behind the player) */}
          {ambientGlow && !isFullscreen && (
            <div
              aria-hidden="true"
              className="absolute -inset-6 sm:-inset-8 lg:-inset-10 pointer-events-none rounded-[36px] -z-10 transition-all"
              style={{
                opacity: ambientPalette.intensity,
                filter: "blur(60px)",
                transitionDuration: "1000ms",
                transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                background: `
                  radial-gradient(circle at 18% 22%, ${ambientPalette.topLeftWithAlpha(0.95)} 0%, transparent 55%),
                  radial-gradient(circle at 82% 22%, ${ambientPalette.topRightWithAlpha(0.95)} 0%, transparent 55%),
                  radial-gradient(circle at 18% 78%, ${ambientPalette.bottomLeftWithAlpha(0.90)} 0%, transparent 55%),
                  radial-gradient(circle at 82% 78%, ${ambientPalette.bottomRightWithAlpha(0.90)} 0%, transparent 55%),
                  radial-gradient(ellipse at 50% 50%, ${ambientPalette.primaryWithAlpha(0.85)} 0%, ${ambientPalette.secondaryWithAlpha(0.60)} 50%, transparent 100%)
                `,
              }}
            />
          )}

          {/* Main Video Player Container (YouTube-style Fullscreen Root) */}
          <div
            ref={playerContainerRef}
            onMouseMove={resetControlsTimer}
            className={`flex-1 min-h-0 relative overflow-hidden flex items-center justify-center group ${
              isFullscreen
                ? "w-screen h-screen bg-black rounded-none fixed inset-0 z-50"
                : "rounded-[22px] bg-black border-[1.5px]"
            }`}
            style={{
              boxShadow: !isFullscreen && ambientGlow
                ? `0 0 28px ${ambientPalette.primaryWithAlpha(0.45)}, 0 0 56px ${ambientPalette.secondaryWithAlpha(0.25)}, inset 0 0 15px rgba(118, 85, 255, 0.12)`
                : !isFullscreen
                ? "0 0 15px rgba(118, 85, 255, 0.25)"
                : undefined,
              borderColor: !isFullscreen && ambientGlow
                ? ambientPalette.primaryWithAlpha(0.70)
                : !isFullscreen
                ? "rgba(118, 85, 255, 0.70)"
                : "transparent",
              transition: "box-shadow 1000ms cubic-bezier(0.4, 0, 0.2, 1), border-color 1000ms cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {/* Fullscreen Video-Reactive Backlight (Soft diffuse light in letterbox margins) */}
            {isFullscreen && ambientGlow && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none -z-10 transition-all"
                style={{
                  opacity: ambientPalette.intensity * 0.85,
                  filter: "blur(72px)",
                  transitionDuration: "1000ms",
                  transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                  background: `
                    radial-gradient(circle at 20% 20%, ${ambientPalette.topLeftWithAlpha(0.85)} 0%, transparent 60%),
                    radial-gradient(circle at 80% 20%, ${ambientPalette.topRightWithAlpha(0.85)} 0%, transparent 60%),
                    radial-gradient(circle at 50% 50%, ${ambientPalette.primary} 0%, ${ambientPalette.secondary} 45%, ${ambientPalette.tertiary} 80%, transparent 100%)
                  `,
                }}
              />
            )}

            {/* Real HTML5 Video Element */}
            <video
              ref={videoRef}
              key={selectedItem.id}
              poster={selectedItem.posterUrl || "/assets/hangout/haven_watch_theatre_scene.jpg"}
              crossOrigin="anonymous"
              className={`w-full h-full ${isFullscreen ? "object-contain bg-black" : "object-cover"}`}
              loop
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={togglePlayPause}
            >
              <source src={selectedItem.videoUrl?.replace(/\.mp4$/, ".webm") || "/videos/last_train_home.webm"} type="video/webm" />
              <source src={selectedItem.videoUrl || "/videos/last_train_home.mp4"} type="video/mp4" />
            </video>

            {/* Floating Live Reactions (Bottom-Left on Video) */}
            <div className="absolute bottom-20 left-7 z-25 pointer-events-none flex flex-col items-start gap-2">
              {/* Floating Hearts Animation */}
              <div className="relative w-20 h-14 ml-8">
                <span
                  className="absolute bottom-0 left-2 text-lg animate-bounce"
                  style={{ animationDuration: "1.8s" }}
                >
                  ❤️
                </span>
                <span
                  className="absolute bottom-5 left-8 text-base animate-bounce"
                  style={{ animationDuration: "2.3s" }}
                >
                  ❤️
                </span>
                <span
                  className="absolute bottom-9 left-2 text-sm animate-bounce"
                  style={{ animationDuration: "1.5s" }}
                >
                  ❤️
                </span>
              </div>

              {activeFloatingReactions.map((reaction) => (
                <div
                  key={reaction.id}
                  className="flex items-center gap-2.5 bg-[#170E30]/95 backdrop-blur-md border border-[#FF729E]/50 rounded-full px-4 py-1.5 shadow-[0_0_25px_rgba(255,114,158,0.45)]"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden border border-white/50 relative">
                    <Image
                      src={reaction.senderAvatar}
                      alt={reaction.senderName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <span className="text-xs font-bold text-white tracking-wide">
                    {reaction.senderName} reacted
                  </span>
                  <span className="text-base">{reaction.emoji}</span>
                </div>
              ))}
            </div>

            {/* ===================================================================
                HAVEN PRISM CONTROLS (Exact Signature Crescent Rail + Glass Panel)
            =================================================================== */}
            {showPrismSettings && (
              <div className="absolute right-6 top-1/2 -translate-y-1/2 z-30 flex items-center animate-in fade-in zoom-in-95 duration-300">
                {/* A. Orbital Crescent Control Dock (Left edge) */}
                <div className="flex flex-col items-center justify-between h-[270px] -mr-4 z-35 relative py-2">
                  {/* Crescent Backplate with luminous purple glow */}
                  <div
                    className="absolute inset-y-0 -left-3 right-2 pointer-events-none rounded-l-full border-l-2 border-y-2 border-[#FF729E]/50"
                    style={{
                      background:
                        "radial-gradient(ellipse at right center, rgba(22,13,48,0.95) 0%, rgba(118,85,255,0.3) 70%, transparent 100%)",
                      boxShadow: "-8px 0 25px rgba(118,85,255,0.4)",
                    }}
                  />

                  {/* 1. HD / Quality Node */}
                  <button
                    onClick={() => setActivePrismTab("quality")}
                    className={`w-[38px] h-[38px] rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer shadow-lg translate-x-2 ${
                      activePrismTab === "quality"
                        ? "bg-[#7655FF] text-white shadow-[0_0_18px_#7655FF] ring-2 ring-white/60"
                        : "bg-[#180F33]/95 text-white/80 hover:text-white border border-[#7655FF]/50"
                    }`}
                    title="Video Quality"
                  >
                    HD
                  </button>

                  {/* 2. CC / Captions Node */}
                  <button
                    onClick={() => setActivePrismTab("captions")}
                    className={`w-[38px] h-[38px] rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer shadow-lg translate-x-0.5 ${
                      activePrismTab === "captions"
                        ? "bg-[#7655FF] text-white shadow-[0_0_18px_#7655FF] ring-2 ring-white/60"
                        : "bg-[#180F33]/95 text-white/80 hover:text-white border border-[#7655FF]/50"
                    }`}
                    title="Captions & Subtitles"
                  >
                    CC
                  </button>

                  {/* 3. Central Master Settings Gear Node */}
                  <button
                    onClick={() => setActivePrismTab("settings")}
                    className={`w-[48px] h-[48px] rounded-full flex items-center justify-center text-white transition-all cursor-pointer -translate-x-3 z-40 ${
                      activePrismTab === "settings"
                        ? "bg-gradient-to-tr from-[#7655FF] to-[#FF729E] shadow-[0_0_28px_rgba(118,85,255,0.9),0_0_45px_rgba(255,114,158,0.6)] ring-2 ring-white/70 scale-110"
                        : "bg-[#180F33]/95 text-white hover:text-white border border-[#7655FF]/50"
                    }`}
                    title="Master Playback Settings"
                  >
                    <Settings className="w-6 h-6 animate-[spin_12s_linear_infinite]" />
                  </button>

                  {/* 4. Playback Speed Node */}
                  <button
                    onClick={() => setActivePrismTab("speed")}
                    className={`w-[38px] h-[38px] rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer shadow-lg translate-x-0.5 ${
                      activePrismTab === "speed"
                        ? "bg-[#7655FF] text-white shadow-[0_0_18px_#7655FF] ring-2 ring-white/60"
                        : "bg-[#180F33]/95 text-white/80 hover:text-white border border-[#7655FF]/50"
                    }`}
                    title="Playback Speed"
                  >
                    <Clock className="w-4.5 h-4.5" />
                  </button>

                  {/* 5. Sliders / Advanced Node */}
                  <button
                    onClick={() => setActivePrismTab("audio")}
                    className={`w-[38px] h-[38px] rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer shadow-lg translate-x-2 ${
                      activePrismTab === "audio"
                        ? "bg-[#7655FF] text-white shadow-[0_0_18px_#7655FF] ring-2 ring-white/60"
                        : "bg-[#180F33]/95 text-white/80 hover:text-white border border-[#7655FF]/50"
                    }`}
                    title="Advanced Audio & Cinema Glow"
                  >
                    <Sliders className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* B. Large Integrated Glass Settings Panel */}
                <div
                  className="w-[430px] rounded-[28px] bg-[#160D30]/95 backdrop-blur-2xl p-5 text-white flex flex-col gap-3.5 relative shadow-2xl"
                  style={{
                    border: "1.5px solid rgba(255, 114, 158, 0.55)",
                    boxShadow:
                      "0 0 35px rgba(118, 85, 255, 0.55), 0 0 70px rgba(255, 114, 158, 0.35), inset 0 0 25px rgba(118, 85, 255, 0.2)",
                  }}
                >
                  {/* Panel Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2 font-bold text-sm tracking-wide">
                      <Sparkles className="w-4 h-4 text-[#DFFF68]" />
                      <span>Playback Settings</span>
                    </div>
                    <button
                      onClick={() => setShowPrismSettings(false)}
                      className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Row 1: Quality Dropdown */}
                  <div className="flex items-center justify-between text-xs relative">
                    <span className="flex items-center gap-2 text-white/85 font-semibold text-xs">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 font-bold border border-white/10">
                        HD
                      </span>
                      Quality
                    </span>
                    <button
                      onClick={() => setIsQualityMenuOpen(!isQualityMenuOpen)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 flex items-center gap-1.5 font-semibold text-xs cursor-pointer transition-colors"
                    >
                      <span>{selectedQuality}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-white/60" />
                    </button>

                    {isQualityMenuOpen && (
                      <div className="absolute right-0 top-9 w-40 bg-[#211642] border border-[#7655FF]/50 rounded-xl shadow-2xl p-1 z-50 flex flex-col gap-0.5">
                        {QUALITY_OPTIONS.map((q) => (
                          <button
                            key={q}
                            onClick={() => {
                              setSelectedQuality(q);
                              setIsQualityMenuOpen(false);
                            }}
                            className={`w-full px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer ${
                              selectedQuality === q
                                ? "bg-[#7655FF] text-white font-bold"
                                : "text-white/80 hover:bg-white/10"
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Row 2: Captions Dropdown */}
                  <div className="flex items-center justify-between text-xs relative">
                    <span className="flex items-center gap-2 text-white/85 font-semibold text-xs">
                      <Subtitles className="w-4 h-4 text-white/60" />
                      Captions
                    </span>
                    <button
                      onClick={() => setIsCaptionMenuOpen(!isCaptionMenuOpen)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 flex items-center gap-1.5 font-semibold text-xs cursor-pointer transition-colors"
                    >
                      <span>{selectedCaption}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-white/60" />
                    </button>

                    {isCaptionMenuOpen && (
                      <div className="absolute right-0 top-9 w-40 bg-[#211642] border border-[#7655FF]/50 rounded-xl shadow-2xl p-1 z-50 flex flex-col gap-0.5">
                        {CAPTION_OPTIONS.map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              setSelectedCaption(c);
                              setCaptionsEnabled(c !== "Off");
                              setIsCaptionMenuOpen(false);
                            }}
                            className={`w-full px-3 py-2 text-left text-xs rounded-lg transition-colors cursor-pointer ${
                              selectedCaption === c
                                ? "bg-[#7655FF] text-white font-bold"
                                : "text-white/80 hover:bg-white/10"
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Row 3: Playback Speed & Speed Pills */}
                  <div className="flex flex-col gap-2 pt-1 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-white/85 font-semibold">
                        <Clock className="w-4 h-4 text-white/60" />
                        Playback Speed
                      </span>
                      <span className="text-xs font-bold text-[#DFFF68] tracking-wide">
                        {playbackRate.toFixed(2)}x ⌄
                      </span>
                    </div>

                    {/* Speed Pills Strip */}
                    <div className="flex items-center justify-between gap-1.5 mt-0.5">
                      {SPEED_OPTIONS.map((rate) => {
                        const isActive = playbackRate === rate;
                        return (
                          <button
                            key={rate}
                            onClick={() => handleSetSpeed(rate)}
                            className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                              isActive
                                ? "bg-[#DFFF68] text-[#0B0718] shadow-[0_0_14px_rgba(223,255,104,0.5)] scale-105"
                                : "bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
                            }`}
                          >
                            {rate === 1 ? "1.00x" : `${rate}x`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 4: Advanced Toggles (Ambient Cinema Glow & Enhanced Audio) */}
                  <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                      Advanced
                    </span>

                    {/* Ambient Cinema Glow */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white/85 font-medium">
                        Ambient Cinema Glow
                      </span>
                      <button
                        onClick={toggleAmbientGlow}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          ambientGlow
                            ? "bg-gradient-to-r from-[#7655FF] to-[#FF729E] shadow-[0_0_12px_rgba(118,85,255,0.5)]"
                            : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                            ambientGlow ? "left-5.5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Enhanced Audio */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white/85 font-medium">
                        Enhanced Audio
                      </span>
                      <button
                        onClick={() => setEnhancedAudio(!enhancedAudio)}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          enhancedAudio
                            ? "bg-gradient-to-r from-[#7655FF] to-[#FF729E] shadow-[0_0_12px_rgba(118,85,255,0.5)]"
                            : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                            enhancedAudio ? "left-5.5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================
                BOTTOM VIDEO OVERLAY CONTROLS (Scale: 38-42px Buttons)
            =================================================================== */}
            <div
              className={`absolute bottom-0 left-0 right-0 z-20 px-6 pb-4 pt-10 bg-gradient-to-t from-black/95 via-black/60 to-transparent transition-opacity duration-300 ${
                showControls ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              {/* Progress Timeline Scrubber (Height: 7px) */}
              <div
                className="w-full h-[7px] rounded-full bg-white/25 cursor-pointer relative mb-3.5 group"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pos = (e.clientX - rect.left) / rect.width;
                  handleSeek(pos * duration);
                }}
              >
                {/* Buffered Rail */}
                <div
                  className="absolute left-0 top-0 bottom-0 bg-white/40 rounded-full"
                  style={{ width: "65%" }}
                />
                {/* Played Progress Rail with Multi-Color Gradient */}
                <div
                  className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#7655FF] via-[#FF729E] to-[#DFFF68] rounded-full shadow-[0_0_14px_rgba(255,114,158,0.9)]"
                  style={{
                    width: `${Math.min(100, (currentTime / (duration || 1)) * 100)}%`,
                  }}
                />
                {/* Prominent Circular Scrubber Thumb */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#DFFF68] shadow-[0_0_10px_#DFFF68] border-2 border-[#160D30]"
                  style={{
                    left: `calc(${Math.min(100, (currentTime / (duration || 1)) * 100)}% - 8px)`,
                  }}
                />
              </div>

              {/* On-Screen Video Controls Row */}
              <div className="flex items-center justify-between text-white">
                {/* Left Controls: Play/Pause, Rewind, Forward, Timestamp */}
                <div className="flex items-center gap-3.5">
                  {/* Play / Pause Toggle Button */}
                  <button
                    onClick={togglePlayPause}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:text-[#DFFF68] hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-5.5 h-5.5 fill-current" />
                    ) : (
                      <Play className="w-5.5 h-5.5 fill-current ml-0.5" />
                    )}
                  </button>

                  {/* Rewind 10s */}
                  <button
                    onClick={() => handleSkip(-10)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer relative"
                    title="Rewind 10s"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span className="text-[9px] font-bold absolute">10</span>
                  </button>

                  {/* Forward 10s */}
                  <button
                    onClick={() => handleSkip(10)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer relative"
                    title="Forward 10s"
                  >
                    <RotateCw className="w-5 h-5" />
                    <span className="text-[9px] font-bold absolute">10</span>
                  </button>

                  {/* Timestamp */}
                  <div className="text-sm font-mono font-semibold text-white/95 ml-2 tracking-wide">
                    <span>{formatTime(currentTime)}</span>
                    <span className="text-white/40 mx-1.5">/</span>
                    <span className="text-white/60">{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Right Controls: Volume, CC, Settings, PiP, Fullscreen */}
                <div className="flex items-center gap-3">
                  {/* Volume Slider */}
                  <div className="flex items-center gap-2 group">
                    <button
                      onClick={toggleMute}
                      className="text-white/80 hover:text-white transition-colors cursor-pointer"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-5 h-5 text-[#FF729E]" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="w-20 h-1.5 bg-white/25 rounded-lg appearance-none cursor-pointer accent-[#7655FF]"
                    />
                  </div>

                  {/* CC Subtitles Button */}
                  <button
                    onClick={() => setCaptionsEnabled(!captionsEnabled)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold border transition-all cursor-pointer ${
                      captionsEnabled
                        ? "border-[#DFFF68] text-[#DFFF68] bg-[#DFFF68]/15 shadow-[0_0_10px_rgba(223,255,104,0.3)]"
                        : "border-white/30 text-white/60 hover:text-white"
                    }`}
                  >
                    CC
                  </button>

                  {/* Signature Prism Settings Trigger Gear */}
                  <button
                    onClick={() => setShowPrismSettings(!showPrismSettings)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      showPrismSettings
                        ? "text-[#DFFF68] bg-white/15 ring-2 ring-[#7655FF] shadow-[0_0_18px_rgba(118,85,255,0.7)]"
                        : "text-white/85 hover:text-white hover:bg-white/10 ring-1 ring-white/20"
                    }`}
                    title="Toggle HAVEN Prism Controls"
                  >
                    <Settings className="w-5 h-5" />
                  </button>

                  {/* PiP */}
                  <button
                    onClick={togglePictureInPicture}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    title="Picture-in-Picture"
                  >
                    <PictureInPicture2 className="w-4.5 h-4.5" />
                  </button>

                  {/* YouTube-style Video Fullscreen */}
                  <button
                    onClick={toggleFullscreen}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4.5 h-4.5" />
                    ) : (
                      <Maximize2 className="w-4.5 h-4.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================================
              PARTICIPANT & REACTION STRIP (Height: ~60-62px, Enlaraged Emojis 26px)
          ===================================================================== */}
          <div className="h-[62px] min-h-[60px] max-h-[62px] rounded-[18px] bg-[#130D26]/90 border border-[#7655FF]/40 px-5 flex items-center justify-between flex-shrink-0 shadow-[0_0_20px_rgba(118,85,255,0.18)]">
            {/* Left: EXACT 4 Avatar Cluster (40px) & Watcher Count */}
            <div className="flex items-center gap-3.5">
              <div className="flex items-center -space-x-2.5">
                {ROOM_PARTICIPANTS.map((friend) => (
                  <div
                    key={friend.id}
                    className="w-[40px] h-[40px] rounded-full overflow-hidden border-2 border-[#130D26] relative shadow-md flex-shrink-0"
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
              <span className="text-sm font-semibold text-white/95 whitespace-nowrap">
                4 watching now
              </span>
            </div>

            {/* Vertical Divider */}
            <div className="h-6 w-px bg-white/20 mx-3 hidden sm:block" />

            {/* Right: Quick Emoji Reaction Buttons (46px Buttons with 26px Emojis) */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white/85 mr-2 hidden sm:inline tracking-wide">
                React
              </span>
              {[
                { emoji: "❤️", glow: "#FF729E" },
                { emoji: "😂", glow: "#DFFF68" },
                { emoji: "🔥", glow: "#FF8A00" },
                { emoji: "👏", glow: "#A78BFA" },
                { emoji: "😮", glow: "#65E7F2" },
                { emoji: "😭", glow: "#65E7F2" },
              ].map((item) => (
                <button
                  key={item.emoji}
                  onClick={() => handleSendReaction(item.emoji)}
                  className="w-[46px] h-[46px] rounded-full bg-white/8 hover:bg-white/20 border border-white/15 flex items-center justify-center text-[26px] leading-none transition-all cursor-pointer hover:scale-125 active:scale-90"
                  style={{
                    boxShadow: `hover:0 0 12px ${item.glow}`,
                  }}
                >
                  {item.emoji}
                </button>
              ))}

              {/* Extra Reaction Picker Button */}
              <button
                onClick={() => handleSendReaction("🎉")}
                className="w-[46px] h-[46px] rounded-full bg-white/8 hover:bg-white/20 border border-white/15 flex items-center justify-center text-lg font-bold text-white/80 hover:text-white transition-all cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* -----------------------------------------------------------------------
            RIGHT COLUMN (27-28%): SOCIAL PANEL (Width: ~368px)
        ----------------------------------------------------------------------- */}
        <aside className="w-[368px] min-w-[350px] max-w-[380px] flex flex-col h-full min-h-0 rounded-[22px] bg-[#130D26]/90 border border-[#7655FF]/40 p-4 shadow-[0_0_35px_rgba(118,85,255,0.18)] flex-shrink-0 relative overflow-hidden">
          {/* Subtle bottom-right purple ambient aura */}
          <div
            className="absolute -right-8 -bottom-8 w-52 h-52 rounded-full pointer-events-none opacity-25 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, #7655FF 0%, #FF729E 70%, transparent 100%)",
            }}
          />

          {/* Top Segmented Navigation: Chat vs People (Height: ~44px) */}
          <div className="w-full bg-[#0B0718]/90 p-1.5 rounded-full flex gap-1.5 border border-[#7655FF]/30 mb-3.5 flex-shrink-0 z-10">
            <button
              onClick={() => setActiveSocialTab("chat")}
              className={`flex-1 py-2 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeSocialTab === "chat"
                  ? "bg-[#7655FF] text-white shadow-[0_0_18px_rgba(118,85,255,0.5)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <span>💬</span>
              <span>Chat</span>
            </button>
            <button
              onClick={() => setActiveSocialTab("people")}
              className={`flex-1 py-2 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeSocialTab === "people"
                  ? "bg-[#7655FF] text-white shadow-[0_0_18px_rgba(118,85,255,0.5)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>People (4)</span>
            </button>
          </div>

          {/* Social Content: Chat or People */}
          {activeSocialTab === "chat" ? (
            <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden z-10">
              {/* Message List with High Readability (Names: 15-16px, Text: 14-15px, Timestamps: 12-13px) */}
              <div className="flex-1 overflow-y-auto space-y-4.5 pr-1.5">
                {messages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3.5">
                    {/* 42px Participant Avatar */}
                    <div className="w-[42px] h-[42px] rounded-full overflow-hidden border border-[#7655FF]/50 flex-shrink-0 relative mt-0.5 shadow-sm">
                      <Image
                        src={msg.senderAvatar}
                        alt={msg.senderName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-bold text-white text-[15px] tracking-tight">
                          {msg.senderName}
                        </span>
                        <span className="text-[12px] text-[#A78BFA]/75 font-medium">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="text-white/95 text-[14px] mt-1 leading-relaxed">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator (13-14px) */}
                {isTyping && (
                  <div className="inline-flex items-center gap-2 py-1.5 px-3.5 rounded-full bg-white/5 border border-white/5 text-[13px] text-[#A78BFA]">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA] animate-bounce [animation-delay:0.4s]" />
                    </div>
                    <span>Riya is typing...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Message Input Bar (Height: ~48px) */}
              <form
                onSubmit={handleSendMessage}
                className="mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2.5 z-10"
              >
                <div className="flex-1 h-11 rounded-full bg-[#1C1236]/95 border border-[#7655FF]/40 px-3.5 flex items-center gap-2.5 focus-within:border-[#7655FF]/90 focus-within:shadow-[0_0_18px_rgba(118,85,255,0.3)] transition-all">
                  <button
                    type="button"
                    onClick={() => handleSendReaction("✨")}
                    className="text-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Message your friends..."
                    className="flex-1 bg-transparent text-[14px] text-white placeholder-white/45 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    chatInput.trim()
                      ? "bg-[#DFFF68] text-[#0B0718] shadow-[0_0_14px_rgba(223,255,104,0.5)] scale-105 active:scale-95"
                      : "bg-[#DFFF68] text-[#0B0718] opacity-90 shadow-[0_0_12px_rgba(223,255,104,0.35)] hover:scale-105 active:scale-95"
                  }`}
                >
                  <Send className="w-4.5 h-4.5 ml-0.5" />
                </button>
              </form>
            </div>
          ) : (
            /* People List View */
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1.5 text-xs z-10">
              {/* Host User */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-[#7655FF]/30">
                <div className="flex items-center gap-3">
                  <div className="w-[42px] h-[42px] rounded-full overflow-hidden border-2 border-[#DFFF68] relative shadow">
                    <Image
                      src="/images/aarav.jpg"
                      alt="Kartik"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-white text-[15px]">Kartik (You)</span>
                    <span className="text-[12px] text-[#DFFF68] font-semibold flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 text-[#DFFF68]" /> Host
                    </span>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]" />
              </div>

              {/* Friends List */}
              {ROOM_PARTICIPANTS.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-[#7655FF]/35 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-full overflow-hidden border border-white/25 relative shadow">
                      <Image
                        src={friend.avatar}
                        alt={friend.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-white text-[15px]">{friend.name}</span>
                      <span className="text-[12px] text-[#A78BFA]/75">
                        {friend.statusText}
                      </span>
                    </div>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" />
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* =========================================================================
          4. BOTTOM ACTION & STATUS BAR (Height: ~68px, 100% Fully Visible)
      ========================================================================= */}
      <footer className="w-full h-16 min-h-[64px] max-h-[68px] rounded-[18px] bg-[#120B24]/95 border border-[#7655FF]/40 px-6 flex items-center justify-between flex-shrink-0 shadow-[0_0_25px_rgba(118,85,255,0.16)]">
        {/* Left: Back to Room Settings */}
        <button
          onClick={() =>
            router.push(
              `/hangout/watch-together/settings?contentId=${selectedItem.id}&roomName=${encodeURIComponent(
                roomName
              )}`
            )
          }
          className="h-10 px-5 rounded-full bg-[#1E1438] hover:bg-[#2A1B4D] border border-[#7655FF]/40 hover:border-[#7655FF]/80 text-white font-semibold text-xs flex items-center gap-2.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(118,85,255,0.2)] active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Room Settings</span>
        </button>

        {/* Center: Sync Status Indicator */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#C4B5FD]/85 font-medium">
          <Info className="w-4 h-4 text-[#A78BFA]" />
          <span>Playback is synced for everyone in the room.</span>
        </div>

        {/* Right: Leave Room (Red Button matching Image 1) */}
        <button
          onClick={() => setShowLeaveModal(true)}
          className="h-10 px-6 rounded-full border border-[#FF4D6D]/50 text-[#FF729E] bg-[#FF4D6D]/10 hover:bg-[#FF4D6D]/20 flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-[0_0_18px_rgba(255,77,109,0.2)] active:scale-95"
        >
          <LogOut className="w-4 h-4 text-[#FF729E]" />
          <span>Leave Room</span>
        </button>
      </footer>

      {/* =========================================================================
          5. LEAVE ROOM CONFIRMATION MODAL
      ========================================================================= */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-[#170E30] border border-[#FF4D6D]/45 p-6 shadow-2xl text-white flex flex-col gap-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#FF4D6D]/15 border border-[#FF4D6D]/40 flex items-center justify-center text-[#FF729E]">
                <LogOut className="w-5.5 h-5.5" />
              </div>
              <div className="flex flex-col">
                <h3 className="font-bold text-base">Leave Watch Room?</h3>
                <p className="text-xs text-white/60">
                  You can rejoin anytime with code #{roomCode}
                </p>
              </div>
            </div>

            <p className="text-xs text-white/75 leading-relaxed">
              Are you sure you want to exit the theatre? Other friends will continue
              watching together.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowLeaveModal(false)}
                className="px-4.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors cursor-pointer"
              >
                Stay
              </button>
              <button
                onClick={() => router.push("/hangout/watch-together")}
                className="px-5 py-2 rounded-full bg-[#FF4D6D] hover:bg-[#FF3355] text-xs font-bold text-white shadow-[0_0_18px_rgba(255,77,109,0.5)] transition-all cursor-pointer"
              >
                Confirm Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          6. QUICK INVITE FRIENDS MODAL
      ========================================================================= */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-[26px] bg-[#170E30] border border-[#7655FF]/50 p-6 shadow-2xl text-white flex flex-col gap-4.5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-[#A78BFA]" />
                <h3 className="font-bold text-base">Invite Friends to Room</h3>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Room Code & Link Section */}
            <div className="flex flex-col gap-3">
              <div className="p-3.5 rounded-xl bg-black/45 border border-[#7655FF]/35 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-white/50 uppercase font-semibold">
                    Room Code
                  </span>
                  <div className="text-lg font-bold text-[#DFFF68] tracking-widest">
                    #{roomCode}
                  </div>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-3.5 py-2 rounded-lg bg-[#7655FF]/25 hover:bg-[#7655FF]/45 text-xs font-semibold text-[#A78BFA] transition-colors cursor-pointer"
                >
                  {copiedCode ? "Copied!" : "Copy Code"}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-black/45 border border-[#7655FF]/35 flex items-center justify-between">
                <div className="truncate mr-2">
                  <span className="text-[10px] text-white/50 uppercase font-semibold">
                    Invite Link
                  </span>
                  <div className="text-xs text-white/80 truncate">
                    https://haven.app/join/{roomCode}
                  </div>
                </div>
                <button
                  onClick={handleCopyLink}
                  className="px-3.5 py-2 rounded-lg bg-[#7655FF]/25 hover:bg-[#7655FF]/45 text-xs font-semibold text-[#A78BFA] transition-colors cursor-pointer flex-shrink-0"
                >
                  {copiedLink ? "Copied!" : "Copy Link"}
                </button>
              </div>
            </div>

            {/* Friend Quick Invite List */}
            <div className="flex flex-col gap-2.5 pt-1">
              <span className="text-xs font-semibold text-white/70">
                Online Friends
              </span>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {ROOM_PARTICIPANTS.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-[34px] h-[34px] rounded-full overflow-hidden relative">
                        <Image
                          src={friend.avatar}
                          alt={friend.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-xs font-medium text-white">
                        {friend.name}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        handleCopyLink();
                        alert(`Invite sent to ${friend.name}!`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#7655FF] text-white text-xs font-bold hover:bg-[#6844F0] transition-colors cursor-pointer"
                    >
                      Invite
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowInviteModal(false)}
                className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
