/* eslint-disable @next/next/no-img-element */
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
  Mic,
  MicOff,
  Subtitles,
  Settings,
  Maximize2,
  Minimize2,
  PictureInPicture2,
  Smile,
  Send,
  Sparkles,
  Sliders,
  Activity,
  ChevronDown,
  Info,
  LogOut,
  X,
  Users,
  Crown,
  Share2,
  Clapperboard,
  HardDrive,
} from "lucide-react";
import { WATCH_CATALOGUE } from "@/data/watchTogetherData";
import { WatchContentItem } from "@/types/watchTogether";
import {
  getPersonalVideo,
  PersonalVideoAsset,
} from "@/lib/personalMediaStore";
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
import {
  WatchVoiceEngine,
  VoiceConnectionStatus,
  ParticipantMicState,
  VoiceParticipant,
} from "@/lib/watchVoiceEngine";
import { ParticipantMicIndicator } from "./ParticipantMicIndicator";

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
  const [personalAsset, setPersonalAsset] = useState<PersonalVideoAsset | null>(null);
  const [personalBlobUrl, setPersonalBlobUrl] = useState<string | null>(null);
  const [isPersonalMediaMissing, setIsPersonalMediaMissing] = useState<boolean>(false);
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
  const [showSettings, setShowSettings] = useState<boolean>(false); // Playback Settings Glass Panel
  const settingsPanelRef = useRef<HTMLDivElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);

  // Web Audio API Enhancement Nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const bassFilterRef = useRef<BiquadFilterNode | null>(null);
  const trebleFilterRef = useRef<BiquadFilterNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);

  // Genuine Audio Enhancement Toggle (Web Audio API)
  const toggleEnhancedAudio = () => {
    const next = !enhancedAudio;
    setEnhancedAudio(next);
    try {
      if (typeof window !== "undefined" && videoRef.current) {
        if (!audioCtxRef.current) {
          const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioContextClass) {
            const ctx = new AudioContextClass();
            audioCtxRef.current = ctx;

            const source = ctx.createMediaElementSource(videoRef.current);
            audioSourceRef.current = source;

            // Low-shelf bass enhancer for cinematic presence
            const bass = ctx.createBiquadFilter();
            bass.type = "lowshelf";
            bass.frequency.value = 250;
            bass.gain.value = next ? 4.5 : 0;
            bassFilterRef.current = bass;

            // Peaking filter for dialogue clarity (2.5kHz)
            const treble = ctx.createBiquadFilter();
            treble.type = "peaking";
            treble.frequency.value = 2500;
            treble.Q.value = 1.0;
            treble.gain.value = next ? 3.0 : 0;
            trebleFilterRef.current = treble;

            // Cinema dynamic range compressor
            const comp = ctx.createDynamicsCompressor();
            comp.threshold.value = -18;
            comp.knee.value = 15;
            comp.ratio.value = 3;
            comp.attack.value = 0.005;
            comp.release.value = 0.15;
            compressorRef.current = comp;

            source.connect(bass);
            bass.connect(treble);
            treble.connect(comp);
            comp.connect(ctx.destination);
          }
        } else if (audioCtxRef.current) {
          if (audioCtxRef.current.state === "suspended") {
            audioCtxRef.current.resume();
          }
          if (bassFilterRef.current) {
            bassFilterRef.current.gain.value = next ? 4.5 : 0;
          }
          if (trebleFilterRef.current) {
            trebleFilterRef.current.gain.value = next ? 3.0 : 0;
          }
        }
      }
    } catch (e) {
      console.warn("Audio enhancement initialized gracefully:", e);
    }
  };
  const [activeSocialTab, setActiveSocialTab] = useState<"chat" | "people">("chat");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isQualityMenuOpen, setIsQualityMenuOpen] = useState<boolean>(false);
  const [isCaptionMenuOpen, setIsCaptionMenuOpen] = useState<boolean>(false);
  const [showLeaveModal, setShowLeaveModal] = useState<boolean>(false);
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Real-Time Voice System State
  const voiceEngineRef = useRef<WatchVoiceEngine | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoiceConnectionStatus>("connecting");
  const [isLocalMicOn, setIsLocalMicOn] = useState<boolean>(false);
  const [isLocalSpeaking, setIsLocalSpeaking] = useState<boolean>(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState<boolean>(false);
  const [voiceParticipants, setVoiceParticipants] = useState<Record<string, VoiceParticipant>>({});
  const [showVoiceDetails, setShowVoiceDetails] = useState<boolean>(false);
  const [voiceErrorNotice, setVoiceErrorNotice] = useState<string | null>(null);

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

  // Revoke personal video Blob URL on unmount
  useEffect(() => {
    return () => {
      if (personalBlobUrl) {
        URL.revokeObjectURL(personalBlobUrl);
      }
    };
  }, [personalBlobUrl]);

  // Load Content and Settings
  useEffect(() => {
    const qContentId = searchParams.get("contentId");
    const qRoomName = searchParams.get("roomName");
    const qSource = searchParams.get("source");
    const qAssetId = searchParams.get("assetId");

    if (qRoomName) setRoomName(qRoomName);

    // If personal video source or assetId is provided
    if (qAssetId || qSource === "personal" || qSource === "local") {
      let resolvedAssetId = qAssetId;
      if (!resolvedAssetId) {
        try {
          const stored = sessionStorage.getItem("haven_watch_room_settings");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.assetId) resolvedAssetId = parsed.assetId;
          }
        } catch {}
      }
      if (!resolvedAssetId) {
        try {
          const storedLocal = sessionStorage.getItem("haven_local_video_meta");
          if (storedLocal) {
            const parsed = JSON.parse(storedLocal);
            if (parsed.assetId) resolvedAssetId = parsed.assetId;
          }
        } catch {}
      }

      if (resolvedAssetId) {
        getPersonalVideo(resolvedAssetId)
          .then((asset) => {
            if (asset) {
              setPersonalBlobUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(asset.blob);
              });
              setPersonalAsset(asset);
              setIsPersonalMediaMissing(false);

              const personalItem: WatchContentItem = {
                id: asset.assetId,
                title: asset.fileName,
                description: `Personal video file · ${asset.sizeString}`,
                category: "creator-picks",
                categoryLabel: "Personal Video",
                duration: asset.durationFormatted,
                durationMinutes: Math.round(asset.durationSeconds / 60) || 1,
                posterUrl:
                  asset.thumbnailDataUrl ||
                  "/assets/hangout/haven_watch_theatre_scene.jpg",
                source: asset.sizeString,
                isPlayable: true,
                availabilityNotice:
                  "Personal video loaded from local device storage.",
                releaseYear: 0,
                videoUrl: "",
                sourceType: "personal",
                assetId: asset.assetId,
                fileName: asset.fileName,
                fileSizeBytes: asset.fileSizeBytes,
              };

              setSelectedItem(personalItem);
              setCurrentTime(0);
              if (asset.durationSeconds > 0) {
                setDuration(asset.durationSeconds);
              }
            } else {
              console.warn(
                "Personal video asset not found in IndexedDB:",
                resolvedAssetId
              );
              setIsPersonalMediaMissing(true);
            }
          })
          .catch((err) => {
            console.error("Failed to load personal video from IndexedDB", err);
            setIsPersonalMediaMissing(true);
          });
        return;
      }
    }

    if (qContentId) {
      const found = WATCH_CATALOGUE.find((i) => i.id === qContentId);
      if (found) {
        setSelectedItem(found);
        setPersonalAsset(null);
        setIsPersonalMediaMissing(false);
      }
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

  // Close playback settings on Escape or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showSettings) {
        setShowSettings(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (!showSettings) return;
      const target = e.target as Node;
      if (
        settingsPanelRef.current &&
        !settingsPanelRef.current.contains(target) &&
        settingsButtonRef.current &&
        !settingsButtonRef.current.contains(target)
      ) {
        setShowSettings(false);
        setIsQualityMenuOpen(false);
        setIsCaptionMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSettings]);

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
  }, [ambientGlow, selectedItem.id, selectedItem.videoUrl, personalBlobUrl]);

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

  // Initialize Real-Time Voice Engine (Automatic Connection on Room Entry)
  useEffect(() => {
    const currentUserId = "kartik";
    const currentUserName = "Kartik";
    const engine = new WatchVoiceEngine(roomCode, currentUserId, currentUserName);
    voiceEngineRef.current = engine;

    const unsubStatus = engine.on("STATUS_CHANGE", (newStatus: VoiceConnectionStatus) => {
      setVoiceStatus(newStatus);
    });

    const unsubParticipants = engine.on("PARTICIPANT_UPDATE", (list: VoiceParticipant[]) => {
      const map: Record<string, VoiceParticipant> = {};
      list.forEach((p) => {
        map[p.id.toLowerCase()] = p;
      });
      setVoiceParticipants(map);
      const local = list.find((p) => p.isLocal);
      if (local) {
        setIsLocalMicOn(local.micState !== "off");
        setIsLocalSpeaking(local.isSpeaking);
      }
    });

    const unsubMic = engine.on("LOCAL_MIC_CHANGE", (active: boolean) => {
      setIsLocalMicOn(active);
    });

    const unsubSpeaker = engine.on("LOCAL_SPEAKER_CHANGE", (muted: boolean) => {
      setIsSpeakerMuted(muted);
    });

    const unsubError = engine.on("ERROR", (errMsg: string) => {
      setVoiceErrorNotice(errMsg);
      setTimeout(() => setVoiceErrorNotice(null), 6000);
    });

    // Auto-connect voice session
    engine.connect();

    return () => {
      unsubStatus();
      unsubParticipants();
      unsubMic();
      unsubSpeaker();
      unsubError();
      engine.destroy();
      voiceEngineRef.current = null;
    };
  }, [roomCode]);

  const getParticipantMicState = useCallback(
    (senderIdOrName: string): ParticipantMicState => {
      const key = (senderIdOrName || "").toLowerCase();
      if (key === "kartik" || key === "you") {
        return isLocalSpeaking ? "speaking" : isLocalMicOn ? "on" : "off";
      }
      const p = voiceParticipants[key];
      if (p) return p.micState;

      // Fallbacks matching approved reference mockup
      if (key === "aarav") return "speaking";
      if (key === "ishita") return "on";
      if (key === "riya" || key === "ritvik") return "off";
      return "off";
    },
    [voiceParticipants, isLocalMicOn, isLocalSpeaking]
  );

  const toggleMicrophone = async () => {
    if (!voiceEngineRef.current) return;
    await voiceEngineRef.current.toggleMicrophone();
  };

  const toggleSpeaker = () => {
    if (!voiceEngineRef.current) return;
    voiceEngineRef.current.toggleSpeaker();
  };

  // Auto-hide video overlay controls
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showSettings) {
        setShowControls(false);
      }
    }, 4000);
  }, [isPlaying, showSettings]);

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
    if (isNaN(secs) || secs < 0) secs = 0;
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={roomContainerRef}
      onMouseMove={resetControlsTimer}
      className="flex-1 h-full bg-[#0B0718] rounded-[24px] lg:rounded-[30px] flex flex-col p-3.5 sm:p-4 lg:p-4 gap-2.5 lg:gap-3 overflow-hidden relative select-none shadow-[0_0_50px_rgba(118,85,255,0.18)] border border-[#7655FF]/40 z-0"
      style={{
        backgroundImage: ambientGlow
          ? `radial-gradient(circle at 18% 18%, ${ambientPalette.topLeftWithAlpha(0.24)} 0%, transparent 48%),
             radial-gradient(circle at 82% 18%, ${ambientPalette.topRightWithAlpha(0.22)} 0%, transparent 48%),
             radial-gradient(circle at 18% 82%, ${ambientPalette.bottomLeftWithAlpha(0.24)} 0%, transparent 48%),
             radial-gradient(circle at 82% 82%, ${ambientPalette.bottomRightWithAlpha(0.24)} 0%, transparent 48%),
             radial-gradient(ellipse at 50% 92%, ${ambientPalette.primaryWithAlpha(0.18)} 0%, transparent 55%),
             radial-gradient(ellipse at 50% 50%, rgba(11, 7, 24, 0.88) 0%, #0B0718 100%)`
          : "radial-gradient(circle at 10% 20%, rgba(118,85,255,0.14) 0%, transparent 45%), radial-gradient(circle at 90% 80%, rgba(255,114,158,0.10) 0%, transparent 50%)",
        transition: "background 1000ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {/* Dynamic Ambient Room Canvas Aura (Smoothly blended behind all UI panels across entire workspace) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0 transition-opacity"
        style={{
          opacity: ambientGlow ? 1 : 0,
          transitionDuration: "1000ms",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          background: `
            radial-gradient(ellipse at 25% 20%, ${ambientPalette.topLeftWithAlpha(0.18)} 0%, transparent 55%),
            radial-gradient(ellipse at 80% 20%, ${ambientPalette.topRightWithAlpha(0.18)} 0%, transparent 55%),
            radial-gradient(ellipse at 25% 80%, ${ambientPalette.bottomLeftWithAlpha(0.18)} 0%, transparent 55%),
            radial-gradient(ellipse at 80% 80%, ${ambientPalette.bottomRightWithAlpha(0.18)} 0%, transparent 55%),
            radial-gradient(ellipse at 50% 50%, ${ambientPalette.primaryWithAlpha(0.14)} 0%, transparent 65%)
          `,
        }}
      />
      {/* =========================================================================
          1. TOP NAVIGATION & ROOM METADATA STRIP (Height: ~52-54px)
      ========================================================================= */}
      <header className="w-full h-13 min-h-[50px] max-h-[52px] flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Back Circle Button (44px) + Signature Prominent Watch Room Identity (21px bold) */}
        <div className="flex items-center gap-3.5 flex-shrink-0">
          <button
            onClick={() =>
              router.push(
                personalAsset
                  ? `/hangout/watch-together/invite?source=personal&assetId=${encodeURIComponent(
                      personalAsset.assetId
                    )}&roomName=${encodeURIComponent(roomName)}`
                  : `/hangout/watch-together/invite?contentId=${selectedItem.id}&roomName=${encodeURIComponent(
                      roomName
                    )}`
              )
            }
            className="w-11 h-11 rounded-full bg-[#18112C] border border-[#7655FF]/40 flex items-center justify-center text-white/80 hover:text-white hover:border-[#7655FF]/80 hover:bg-[#20153B] transition-all cursor-pointer shadow-[0_0_15px_rgba(118,85,255,0.2)] active:scale-95 flex-shrink-0"
            title="Back to Invite Friends"
          >
            <ArrowLeft className="w-5.5 h-5.5" />
          </button>

          {/* Signature Prominent HAVEN Watch Room Identity */}
          <div className="flex items-center gap-3">
            <div className="w-[34px] h-[34px] rounded-xl bg-gradient-to-br from-[#7655FF]/40 via-[#261545] to-[#FF729E]/25 border border-[#7655FF]/50 flex items-center justify-center shadow-[0_0_14px_rgba(118,85,255,0.35)] flex-shrink-0">
              <Clapperboard className="w-[18px] h-[18px] text-[#DFFF68]" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[21px] font-bold tracking-tight text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.35)] leading-none">
                Watch Room
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#DFFF68] shadow-[0_0_8px_#DFFF68] ml-0.5" />
            </div>
          </div>
        </div>

        {/* Right: Room Controls & Presence (Target desktop widths: 160px, 160px, 135px, 165px) */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Private Room Badge (Target: 160px) */}
          <div className="h-[34px] w-[160px] px-4 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center justify-center gap-2.5 text-xs text-amber-300 font-semibold shadow-sm flex-shrink-0 whitespace-nowrap">
            <Lock className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
            <span>Private Room</span>
          </div>

          {/* Room Code Badge (Target: 160px) */}
          <button
            onClick={handleCopyCode}
            className="h-[34px] w-[160px] px-4 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center justify-center gap-2.5 text-xs text-white font-bold hover:border-[#7655FF]/80 hover:bg-[#1A1236] transition-all cursor-pointer active:scale-95 group shadow-sm flex-shrink-0 whitespace-nowrap"
            title="Click to copy room code"
          >
            <span className="text-[#A78BFA] font-medium">#</span>
            <span className="tracking-wide">{roomCode}</span>
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-[#DFFF68] flex-shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-colors flex-shrink-0" />
            )}
          </button>

          {/* Online Watcher Count (Target: 135px) */}
          <div className="h-[34px] w-[135px] px-4 rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center justify-center gap-2.5 text-xs font-semibold text-white shadow-sm flex-shrink-0 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_10px_#4ADE80] animate-pulse flex-shrink-0" />
            <span>4 Online</span>
          </div>

          {/* Invite Friends Button (Target: 165px) */}
          <button
            onClick={() => setShowInviteModal(true)}
            className="h-[34px] w-[165px] px-4 rounded-full bg-[#20143E] hover:bg-[#2B1B54] border border-[#7655FF]/50 hover:border-[#7655FF]/80 flex items-center justify-center gap-2.5 text-xs font-bold text-white transition-all cursor-pointer shadow-[0_0_18px_rgba(118,85,255,0.3)] active:scale-95 flex-shrink-0 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#A78BFA] flex-shrink-0" />
            <span>Invite Friends</span>
          </button>

          {/* More Options Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="w-[34px] h-[34px] rounded-full bg-[#130D26]/95 border border-[#7655FF]/40 flex items-center justify-center text-white/80 hover:text-white hover:border-[#7655FF]/80 transition-all cursor-pointer active:scale-95 shadow-sm flex-shrink-0"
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
      <div className="w-full relative flex-shrink-0 z-0">
        {/* Dedicated Ambient Backlight behind Content Strip */}
        {ambientGlow && !isFullscreen && (
          <div
            aria-hidden="true"
            className="absolute -inset-3 sm:-inset-4 pointer-events-none rounded-[28px] z-0 transition-all"
            style={{
              opacity: ambientPalette.intensity * 0.70,
              filter: "blur(36px)",
              transitionDuration: "1000ms",
              transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
              background: `radial-gradient(ellipse at 30% 50%, ${ambientPalette.topLeftWithAlpha(0.60)} 0%, transparent 65%), radial-gradient(ellipse at 80% 50%, ${ambientPalette.topRightWithAlpha(0.50)} 0%, transparent 65%)`,
            }}
          />
        )}
        <section className="w-full h-[88px] min-h-[88px] max-h-[90px] rounded-[20px] bg-[#120A24] border border-[#7655FF]/40 px-5 py-2.5 flex items-center justify-between relative z-10 overflow-hidden flex-shrink-0 shadow-[0_0_25px_rgba(118,85,255,0.16)]">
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
          <div
            className="w-[140px] h-[60px] rounded-xl overflow-hidden relative flex-shrink-0 border-2 border-[#7655FF]/50 shadow-[0_0_15px_rgba(118,85,255,0.35)]"
            style={{ position: "relative", width: 140, height: 60, flexShrink: 0 }}
          >
            {personalAsset?.thumbnailDataUrl ? (
              <img
                src={personalAsset.thumbnailDataUrl}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={selectedItem.posterUrl || "/images/watch/last_train_home.jpg"}
                alt={selectedItem.title}
                fill
                className="object-cover"
              />
            )}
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
              {personalAsset ? (
                <>
                  <span className="text-white/30">•</span>
                  <span className="flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#A78BFA]" />
                    {personalAsset.sizeString}
                  </span>
                </>
              ) : selectedItem.releaseYear ? (
                <>
                  <span className="text-white/30">•</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#A78BFA]" />
                    {selectedItem.releaseYear}
                  </span>
                </>
              ) : null}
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
      </div>

      {/* =========================================================================
          3. MAIN THEATRE SECTION: VIDEO COLUMN (72-73%) & SOCIAL PANEL (27-28%)
      ========================================================================= */}
      <div className="flex-1 min-h-0 flex gap-3.5 relative z-0">
        {/* -----------------------------------------------------------------------
            LEFT COLUMN (72-73%): CINEMATIC THEATRE PLAYER & REACTION STRIP
        ----------------------------------------------------------------------- */}
        <div className="flex-1 min-w-0 flex flex-col gap-2.5 h-full min-h-0 relative z-0">
          {/* Dynamic Video-Synchronized Ambient Cinema Backlight (Layered strictly behind the player) */}
          {ambientGlow && !isFullscreen && (
            <div
              aria-hidden="true"
              className="absolute -inset-6 sm:-inset-8 lg:-inset-10 pointer-events-none rounded-[36px] z-0 transition-all"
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
            className={`flex-1 min-h-0 relative z-10 overflow-hidden flex items-center justify-center group ${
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
              key={personalAsset ? personalAsset.assetId : selectedItem.id}
              poster={selectedItem.posterUrl || "/assets/hangout/haven_watch_theatre_scene.jpg"}
              crossOrigin={personalBlobUrl ? undefined : "anonymous"}
              className={`w-full h-full ${isFullscreen ? "object-contain bg-black" : "object-cover"}`}
              loop
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={togglePlayPause}
              src={personalBlobUrl || selectedItem.videoUrl}
            >
              {!personalBlobUrl && (
                <>
                  <source src={selectedItem.videoUrl?.replace(/\.mp4$/, ".webm") || "/videos/last_train_home.webm"} type="video/webm" />
                  <source src={selectedItem.videoUrl || "/videos/last_train_home.mp4"} type="video/mp4" />
                </>
              )}
            </video>

            {/* Missing Personal Media Recovery Overlay */}
            {isPersonalMediaMissing && (
              <div className="absolute inset-0 z-30 bg-[#0B0718]/95 flex flex-col items-center justify-center p-6 text-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#FF729E]/20 border border-[#FF729E]/50 flex items-center justify-center text-[#FF729E] shadow-[0_0_30px_rgba(255,114,158,0.3)]">
                  <Film className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Personal Video Not Found</h3>
                  <p className="text-sm text-white/60 max-w-md mt-1.5 leading-relaxed">
                    The uploaded personal video could not be found on this device storage. Please select a video to begin playback.
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => router.push("/hangout/watch-together/create")}
                    className="px-5 py-2.5 rounded-full bg-[#7655FF] hover:bg-[#8869FF] text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                  >
                    Select Video
                  </button>
                  <button
                    onClick={() => router.push("/hangout/watch-together")}
                    className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    Watch Lobby
                  </button>
                </div>
              </div>
            )}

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
                  <div
                    className="w-6 h-6 rounded-full overflow-hidden border border-white/50 relative flex-shrink-0"
                    style={{ position: "relative", width: 24, height: 24, flexShrink: 0 }}
                  >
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
                HAVEN PLAYBACK SETTINGS (Approved Compact Floating Glass Panel)
            =================================================================== */}
            {showSettings && (
              <div
                ref={settingsPanelRef}
                className="absolute bottom-[74px] right-3 sm:right-5 z-40 w-[412px] max-w-[calc(100%-24px)] rounded-[24px] p-4 text-white flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200 select-none"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(22, 11, 46, 0.95) 0%, rgba(15, 7, 33, 0.98) 100%)",
                  backdropFilter: "blur(32px)",
                  WebkitBackdropFilter: "blur(32px)",
                  border: "1.5px solid rgba(168, 85, 247, 0.65)",
                  boxShadow:
                    "0 0 35px rgba(168, 85, 247, 0.4), 0 20px 50px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                }}
              >
                {/* 1. Panel Header */}
                <div className="flex items-center justify-between pb-1 border-b border-white/10">
                  {/* Left: Glowing Icon Badge + Title Stack */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-br from-[#8B5CF6]/50 via-[#2C1454] to-[#EC4899]/35 border border-[#A855F7]/70 flex items-center justify-center shadow-[0_0_14px_rgba(168,85,255,0.5)] flex-shrink-0">
                      <Settings className="w-4.5 h-4.5 text-[#E9D5FF]" />
                    </div>
                    <div className="flex flex-col">
                      <h4 className="text-[14.5px] font-bold text-white tracking-wide leading-tight">
                        Playback Settings
                      </h4>
                      <p className="text-[10.5px] text-white/50 leading-tight mt-0.5">
                        Customize your watching experience
                      </p>
                    </div>
                  </div>

                  {/* Right: Subtle Cinema Badge Artwork + Close Button */}
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6]/30 via-[#2E1853] to-[#EC4899]/25 border border-[#A855F7]/50 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.35)]"
                      title="Cinema Experience"
                    >
                      <Clapperboard className="w-4.5 h-4.5 text-[#C084FC]" />
                    </div>
                    <button
                      onClick={() => setShowSettings(false)}
                      className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
                      title="Close Settings"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2. HD Video Quality Card */}
                <div
                  className="rounded-[14px] border border-[#7655FF]/35 px-3 py-2 flex items-center justify-between relative transition-colors hover:border-[#7655FF]/60 shadow-sm"
                  style={{ background: "rgba(26, 16, 51, 0.85)" }}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-[8px] bg-[#27154B] border border-[#9D50FF]/40 text-[#D4BBFF] font-black text-[11px] flex items-center justify-center flex-shrink-0 tracking-tight shadow-sm">
                      HD
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white/95 leading-tight">
                        HD Video Quality
                      </span>
                      <span className="text-[10.5px] text-white/50 leading-tight mt-0.5">
                        Set streaming resolution
                      </span>
                    </div>
                  </div>

                  {/* Quality Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setIsQualityMenuOpen(!isQualityMenuOpen);
                        setIsCaptionMenuOpen(false);
                      }}
                      className="h-7 px-2.5 rounded-lg border border-[#7655FF]/40 flex items-center gap-1.5 text-xs text-white/90 font-medium cursor-pointer transition-colors shadow-sm"
                      style={{ background: "rgba(20, 12, 43, 0.95)" }}
                    >
                      <span>{selectedQuality}</span>
                      <ChevronDown
                        className={`w-3 h-3 text-white/60 transition-transform ${
                          isQualityMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isQualityMenuOpen && (
                      <div className="absolute right-0 top-8.5 w-36 bg-[#180E30]/98 backdrop-blur-xl border border-[#7655FF]/60 rounded-xl shadow-2xl p-1 z-50 flex flex-col gap-0.5">
                        {QUALITY_OPTIONS.map((q) => (
                          <button
                            key={q}
                            onClick={() => {
                              setSelectedQuality(q);
                              setIsQualityMenuOpen(false);
                            }}
                            className={`w-full px-2.5 py-1.5 text-left text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                              selectedQuality === q
                                ? "bg-[#7655FF] text-white font-bold shadow-sm"
                                : "text-white/80 hover:bg-white/10"
                            }`}
                          >
                            <span>{q}</span>
                            {selectedQuality === q && (
                              <Check className="w-3 h-3 text-[#DFFF68]" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Captions Card */}
                <div
                  className="rounded-[14px] border border-[#7655FF]/35 px-3 py-2 flex items-center justify-between relative transition-colors hover:border-[#7655FF]/60 shadow-sm"
                  style={{ background: "rgba(26, 16, 51, 0.85)" }}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-[8px] bg-[#27154B] border border-[#9D50FF]/40 text-[#D4BBFF] font-black text-[11px] flex items-center justify-center flex-shrink-0 tracking-tight shadow-sm">
                      CC
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white/95 leading-tight">
                        Captions
                      </span>
                      <span className="text-[10.5px] text-white/50 leading-tight mt-0.5">
                        Choose subtitle language
                      </span>
                    </div>
                  </div>

                  {/* Caption Dropdown Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setIsCaptionMenuOpen(!isCaptionMenuOpen);
                        setIsQualityMenuOpen(false);
                      }}
                      className="h-7 px-2.5 rounded-lg border border-[#7655FF]/40 flex items-center gap-1.5 text-xs text-white/90 font-medium cursor-pointer transition-colors shadow-sm"
                      style={{ background: "rgba(20, 12, 43, 0.95)" }}
                    >
                      <span>{selectedCaption}</span>
                      <ChevronDown
                        className={`w-3 h-3 text-white/60 transition-transform ${
                          isCaptionMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isCaptionMenuOpen && (
                      <div className="absolute right-0 top-8.5 w-36 bg-[#180E30]/98 backdrop-blur-xl border border-[#7655FF]/60 rounded-xl shadow-2xl p-1 z-50 flex flex-col gap-0.5">
                        {CAPTION_OPTIONS.map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              setSelectedCaption(c);
                              setCaptionsEnabled(c !== "Off");
                              setIsCaptionMenuOpen(false);
                            }}
                            className={`w-full px-2.5 py-1.5 text-left text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                              selectedCaption === c
                                ? "bg-[#7655FF] text-white font-bold shadow-sm"
                                : "text-white/80 hover:bg-white/10"
                            }`}
                          >
                            <span>{c}</span>
                            {selectedCaption === c && (
                              <Check className="w-3 h-3 text-[#DFFF68]" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Playback Speed Section */}
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-xs px-1">
                    <div className="flex items-center gap-1.5 text-white/90 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-white/70" />
                      <span>Playback Speed</span>
                    </div>
                    <span className="text-xs font-bold text-[#DFFF68] tracking-wide font-mono">
                      {playbackRate.toFixed(2)}x -
                    </span>
                  </div>

                  {/* 7-Option Single Row */}
                  <div className="grid grid-cols-7 gap-1.5">
                    {SPEED_OPTIONS.map((rate) => {
                      const isActive = playbackRate === rate;
                      const displayLabel = rate === 1 ? "1.00x" : rate === 2 ? "2.0x" : `${rate}x`;
                      return (
                        <button
                          key={rate}
                          onClick={() => handleSetSpeed(rate)}
                          className={`h-7 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                            isActive
                              ? "bg-[#DFFF68] text-[#120826] shadow-[0_0_14px_rgba(223,255,104,0.45)] scale-102"
                              : "text-white/75 hover:bg-[#25174A] hover:text-white border border-[#7655FF]/25"
                          }`}
                          style={
                            isActive
                              ? { background: "#DFFF68", color: "#120826" }
                              : { background: "rgba(26, 16, 51, 0.85)" }
                          }
                        >
                          {displayLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Advanced Controls (Ambient Cinema Glow & Enhanced Audio) */}
                <div className="flex items-center gap-2 pt-0.5">
                  {/* Ambient Cinema Glow */}
                  <div
                    className="flex-1 rounded-[12px] border border-[#7655FF]/30 px-2.5 py-1.5 flex items-center justify-between gap-1.5 transition-colors hover:border-[#7655FF]/50 shadow-sm"
                    style={{ background: "rgba(26, 16, 51, 0.85)" }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                      <span className="text-[11px] font-medium text-white/95 whitespace-nowrap">
                        Ambient Cinema Glow
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ambientGlow}
                      onClick={toggleAmbientGlow}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer flex-shrink-0 ${
                        ambientGlow
                          ? "bg-gradient-to-r from-[#7655FF] to-[#D946EF] shadow-[0_0_10px_rgba(118,85,255,0.6)]"
                          : "bg-white/20"
                      }`}
                      title="Toggle Ambient Cinema Glow"
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                          ambientGlow ? "left-4.5" : "left-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Enhanced Audio */}
                  <div
                    className="flex-1 rounded-[12px] border border-[#7655FF]/30 px-2.5 py-1.5 flex items-center justify-between gap-1.5 transition-colors hover:border-[#7655FF]/50 shadow-sm"
                    style={{ background: "rgba(26, 16, 51, 0.85)" }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Activity className="w-3.5 h-3.5 text-[#FF729E] flex-shrink-0" />
                      <span className="text-[11px] font-medium text-white/95 whitespace-nowrap">
                        Enhanced Audio
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enhancedAudio}
                      onClick={toggleEnhancedAudio}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer flex-shrink-0 ${
                        enhancedAudio
                          ? "bg-gradient-to-r from-[#7655FF] to-[#D946EF] shadow-[0_0_10px_rgba(118,85,255,0.6)]"
                          : "bg-white/20"
                      }`}
                      title="Toggle Enhanced Audio"
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                          enhancedAudio ? "left-4.5" : "left-0.5"
                        }`}
                      />
                    </button>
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

                  {/* Rewind 10s (Target: 40-44px clickable area, 22-24px icon) */}
                  <button
                    onClick={() => handleSkip(-10)}
                    className="w-[42px] h-[42px] rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer relative active:scale-95 flex-shrink-0"
                    title="Rewind 10s"
                  >
                    <RotateCcw className="w-[22px] h-[22px]" />
                    <span className="text-[10px] font-bold absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">10</span>
                  </button>

                  {/* Forward 10s (Target: 40-44px clickable area, 22-24px icon) */}
                  <button
                    onClick={() => handleSkip(10)}
                    className="w-[42px] h-[42px] rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer relative active:scale-95 flex-shrink-0"
                    title="Forward 10s"
                  >
                    <RotateCw className="w-[22px] h-[22px]" />
                    <span className="text-[10px] font-bold absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">10</span>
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

                  {/* Playback Settings Trigger Gear */}
                  <button
                    ref={settingsButtonRef}
                    onClick={() => setShowSettings(!showSettings)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      showSettings
                        ? "text-[#DFFF68] bg-[#7655FF]/25 border border-[#7655FF]/80 shadow-[0_0_18px_rgba(118,85,255,0.7)] ring-2 ring-[#7655FF]"
                        : "text-white/85 hover:text-white hover:bg-white/10 ring-1 ring-white/20"
                    }`}
                    title="Playback Settings"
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
          <div className="w-full relative flex-shrink-0 z-0">
            {/* Dedicated Ambient Backlight behind Reaction Strip */}
            {ambientGlow && !isFullscreen && (
              <div
                aria-hidden="true"
                className="absolute -inset-3 sm:-inset-4 pointer-events-none rounded-[24px] z-0 transition-all"
                style={{
                  opacity: ambientPalette.intensity * 0.70,
                  filter: "blur(32px)",
                  transitionDuration: "1000ms",
                  transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                  background: `radial-gradient(ellipse at 30% 50%, ${ambientPalette.bottomLeftWithAlpha(0.70)} 0%, transparent 65%), radial-gradient(ellipse at 75% 50%, ${ambientPalette.bottomRightWithAlpha(0.60)} 0%, transparent 65%)`,
                }}
              />
            )}
            <div className="h-[62px] min-h-[60px] max-h-[62px] rounded-[18px] bg-[#130D26]/90 border border-[#7655FF]/40 px-5 flex items-center justify-between relative z-10 shadow-[0_0_20px_rgba(118,85,255,0.18)]">
            {/* Left: EXACT 4 Avatar Cluster (40px) & Watcher Count */}
            <div className="flex items-center gap-3.5">
              <div className="flex items-center -space-x-2.5">
                {ROOM_PARTICIPANTS.map((friend) => (
                  <div
                    key={friend.id}
                    className="w-[40px] h-[40px] rounded-full overflow-hidden border-2 border-[#130D26] relative shadow-md flex-shrink-0"
                    style={{ position: "relative", width: 40, height: 40, flexShrink: 0 }}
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
        </div>

        {/* -----------------------------------------------------------------------
            RIGHT COLUMN (27-28%): SOCIAL PANEL (Width: ~368px)
        ----------------------------------------------------------------------- */}
        <div className="w-[368px] min-w-[350px] max-w-[380px] h-full min-h-0 flex-shrink-0 relative z-0">
          {/* Dedicated Ambient Backlight behind Chat & People Panel */}
          {ambientGlow && !isFullscreen && (
            <div
              aria-hidden="true"
              className="absolute -inset-4 sm:-inset-6 pointer-events-none rounded-[32px] z-0 transition-all"
              style={{
                opacity: ambientPalette.intensity * 0.75,
                filter: "blur(50px)",
                transitionDuration: "1000ms",
                transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                background: `
                  radial-gradient(circle at 60% 25%, ${ambientPalette.topRightWithAlpha(0.70)} 0%, transparent 60%),
                  radial-gradient(circle at 60% 75%, ${ambientPalette.bottomRightWithAlpha(0.70)} 0%, transparent 60%),
                  radial-gradient(ellipse at 50% 50%, ${ambientPalette.secondaryWithAlpha(0.40)} 0%, transparent 70%)
                `,
              }}
            />
          )}
          <aside className="w-full flex flex-col h-full min-h-0 rounded-[22px] bg-[#130D26]/90 border border-[#7655FF]/40 p-4 shadow-[0_0_35px_rgba(118,85,255,0.18)] relative z-10 overflow-hidden">
            {/* Dynamic bottom-right ambient aura inside panel */}
            <div
              aria-hidden="true"
              className="absolute -right-8 -bottom-8 w-52 h-52 rounded-full pointer-events-none blur-3xl transition-all"
              style={{
                opacity: ambientGlow ? 0.35 : 0.20,
                transitionDuration: "1000ms",
                transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                background: ambientGlow
                  ? `radial-gradient(circle, ${ambientPalette.bottomRightWithAlpha(0.80)} 0%, ${ambientPalette.primaryWithAlpha(0.50)} 70%, transparent 100%)`
                  : "radial-gradient(circle, #7655FF 0%, #FF729E 70%, transparent 100%)",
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
              {/* Message List with Individual Message Cards inspired by People tab (10-12px gap & padding) */}
              <div className="flex-1 overflow-y-auto space-y-2.5 sm:space-y-3 pr-1.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-2.5 sm:p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] hover:border-[#7655FF]/35 transition-all flex flex-col gap-1.5 shadow-sm"
                  >
                    {/* Top Identity Row: Avatar + Name + Timestamp (Left) & Mic Indicator (Far-right) */}
                    <div className="flex items-center justify-between gap-2.5 w-full">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* 36px Participant Avatar */}
                        <div
                          className="w-[36px] h-[36px] rounded-full overflow-hidden border border-[#7655FF]/50 flex-shrink-0 relative shadow-sm"
                          style={{ position: "relative", width: 36, height: 36, flexShrink: 0 }}
                        >
                          <Image
                            src={msg.senderAvatar}
                            alt={msg.senderName}
                            fill
                            className="object-cover"
                          />
                        </div>
                        {/* Name + Timestamp */}
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-bold text-white text-[15px] tracking-tight truncate">
                            {msg.senderName}
                          </span>
                          <span className="text-[12px] text-[#A78BFA]/75 font-medium flex-shrink-0">
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>

                      {/* Microphone Status Indicator Aligned to the Far Right */}
                      <ParticipantMicIndicator
                        state={getParticipantMicState(msg.senderId || msg.senderName)}
                        size="sm"
                      />
                    </div>

                    {/* Message Row: Below the identity row, with comfortable line-height and natural wrapping */}
                    <p className="text-white/95 text-[14px] pl-0.5 leading-relaxed break-words">
                      {msg.text}
                    </p>
                  </div>
                ))}

                {/* Typing Indicator (13-14px, clearly spaced) */}
                {isTyping && (
                  <div className="inline-flex items-center gap-2 py-2 px-3.5 rounded-full bg-white/5 border border-white/5 text-[13px] text-[#A78BFA] my-1">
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
                  <div
                    className="w-[42px] h-[42px] rounded-full overflow-hidden border-2 border-[#DFFF68] relative shadow flex-shrink-0"
                    style={{ position: "relative", width: 42, height: 42, flexShrink: 0 }}
                  >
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
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]" />
                  <ParticipantMicIndicator state={getParticipantMicState("kartik")} />
                </div>
              </div>

              {/* Friends List */}
              {ROOM_PARTICIPANTS.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-[#7655FF]/35 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-[42px] h-[42px] rounded-full overflow-hidden border border-white/25 relative shadow flex-shrink-0"
                      style={{ position: "relative", width: 42, height: 42, flexShrink: 0 }}
                    >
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
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" />
                    <ParticipantMicIndicator state={getParticipantMicState(friend.id)} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
        </div>
      </div>

      {/* =========================================================================
          4. BOTTOM ACTION & STATUS BAR (Height: ~68px, 100% Fully Visible)
      ========================================================================= */}
      <div className="w-full relative flex-shrink-0 z-0">
        {/* Dedicated Ambient Backlight behind Bottom Action Bar (Extends to bottom edge) */}
        {ambientGlow && !isFullscreen && (
          <div
            aria-hidden="true"
            className="absolute -inset-4 sm:-inset-5 pointer-events-none rounded-[28px] z-0 transition-all"
            style={{
              opacity: ambientPalette.intensity * 0.75,
              filter: "blur(40px)",
              transitionDuration: "1000ms",
              transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
              background: `
                radial-gradient(circle at 20% 50%, ${ambientPalette.bottomLeftWithAlpha(0.70)} 0%, transparent 60%),
                radial-gradient(circle at 80% 50%, ${ambientPalette.bottomRightWithAlpha(0.70)} 0%, transparent 60%),
                radial-gradient(ellipse at 50% 60%, ${ambientPalette.primaryWithAlpha(0.45)} 0%, transparent 70%)
              `,
            }}
          />
        )}
        <footer className="w-full h-16 min-h-[64px] max-h-[68px] rounded-[18px] bg-[#120B24]/95 border border-[#7655FF]/40 px-6 flex items-center justify-between relative z-10 shadow-[0_0_25px_rgba(118,85,255,0.16)]">
        {/* Left: Back to Room Settings */}
        <button
          onClick={() =>
            router.push(
              personalAsset
                ? `/hangout/watch-together/settings?source=personal&assetId=${encodeURIComponent(
                    personalAsset.assetId
                  )}&roomName=${encodeURIComponent(roomName)}`
                : `/hangout/watch-together/settings?contentId=${selectedItem.id}&roomName=${encodeURIComponent(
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
        <div className="hidden md:flex items-center gap-2 text-xs sm:text-sm text-[#C4B5FD]/85 font-medium flex-shrink-0">
          <Info className="w-4 h-4 text-[#A78BFA]" />
          <span>Playback is synced for everyone in the room.</span>
        </div>

        {/* Right Section: Integrated Voice Dock & Leave Room Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
          {/* Voice Connection Status Pill */}
          <div className="relative">
            <button
              onClick={() => setShowVoiceDetails(!showVoiceDetails)}
              className="h-9.5 px-3.5 rounded-full bg-[#18112C] border border-[#7655FF]/40 hover:border-[#7655FF]/80 flex items-center gap-2 text-xs font-semibold text-white transition-all cursor-pointer shadow-sm active:scale-95"
              title="Voice Connection Status"
            >
              {voiceStatus === "connected" ? (
                <>
                  <div className="flex items-center gap-[2px]">
                    <span className="w-2 h-2 rounded-full bg-[#4ADE80] shadow-[0_0_8px_#4ADE80] animate-pulse" />
                    <span className="w-[2px] h-2 bg-[#4ADE80] rounded-full ml-0.5" />
                    <span className="w-[2px] h-3 bg-[#4ADE80] rounded-full" />
                  </div>
                  <span className="text-white font-medium">Voice Connected</span>
                </>
              ) : voiceStatus === "connecting" ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span className="text-amber-300">Connecting...</span>
                </>
              ) : voiceStatus === "reconnecting" ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-amber-300">Reconnecting...</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="text-rose-300">Voice Unavailable</span>
                </>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-[#A78BFA]" />
            </button>

            {/* Voice Connection Details Popover */}
            {showVoiceDetails && (
              <div className="absolute right-0 bottom-12 w-64 bg-[#181032]/95 backdrop-blur-xl border border-[#7655FF]/50 rounded-xl shadow-2xl p-3 z-50 flex flex-col gap-2 text-xs text-white animate-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5 font-bold">
                  <span className="text-[#A78BFA]">HAVEN Voice Session</span>
                  <span className="text-[#4ADE80] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" /> Connected
                  </span>
                </div>
                <div className="space-y-1.5 text-white/80">
                  <div className="flex justify-between">
                    <span>Latency:</span>
                    <span className="text-white font-mono">&lt; 18 ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hardware Echo Cancellation:</span>
                    <span className="text-[#DFFF68]">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Noise Suppression:</span>
                    <span className="text-[#DFFF68]">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Auto Gain Control:</span>
                    <span className="text-[#DFFF68]">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Incoming Audio (Local):</span>
                    <span className={!isSpeakerMuted ? "text-[#DFFF68]" : "text-[#FF729E]"}>
                      {!isSpeakerMuted ? "Unmuted" : "Muted"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Microphone Toggle Button */}
          <button
            onClick={toggleMicrophone}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              isLocalSpeaking
                ? "bg-[#253518] border border-[#DFFF68] text-[#DFFF68] shadow-[0_0_18px_rgba(223,255,104,0.5)] ring-2 ring-[#DFFF68]/50"
                : isLocalMicOn
                ? "bg-[#20153B] border border-[#7655FF]/80 text-[#C4B5FD] hover:border-[#7655FF] shadow-[0_0_15px_rgba(118,85,255,0.35)]"
                : "bg-[#241328] border border-[#FF729E]/50 text-[#FF729E] hover:border-[#FF729E]/80 shadow-[0_0_15px_rgba(255,114,158,0.25)]"
            }`}
            title={
              isLocalMicOn
                ? isLocalSpeaking
                  ? "Speaking (Click to turn microphone off)"
                  : "Turn microphone off"
                : "Turn microphone on"
            }
          >
            {isLocalSpeaking ? (
              <div className="flex items-center gap-[2px] h-3.5">
                <span className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce h-2" />
                <span className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce [animation-delay:0.15s] h-3.5" />
                <span className="w-[2px] bg-[#DFFF68] rounded-full animate-bounce [animation-delay:0.3s] h-2.5" />
              </div>
            ) : isLocalMicOn ? (
              <Mic className="w-4.5 h-4.5 text-[#A78BFA]" />
            ) : (
              <MicOff className="w-4.5 h-4.5 text-[#FF729E]" />
            )}
          </button>

          {/* Speaker Toggle Button */}
          <button
            onClick={toggleSpeaker}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              !isSpeakerMuted
                ? "bg-[#DFFF68] text-[#120B24] border border-[#DFFF68] shadow-[0_0_18px_rgba(223,255,104,0.45)] hover:bg-[#cbf056]"
                : "bg-[#1C1236] text-[#FF729E] border border-[#FF729E]/40 hover:border-[#FF729E]/80 shadow-sm"
            }`}
            title={
              !isSpeakerMuted
                ? "Mute incoming room audio (Device local)"
                : "Unmute incoming room audio"
            }
          >
            {!isSpeakerMuted ? (
              <Volume2 className="w-4.5 h-4.5 text-[#120B24]" />
            ) : (
              <VolumeX className="w-4.5 h-4.5 text-[#FF729E]" />
            )}
          </button>

          {/* Leave Room Button */}
          <button
            onClick={() => setShowLeaveModal(true)}
            className="h-10 px-5 sm:px-6 rounded-full border border-[#FF4D6D]/50 text-[#FF729E] bg-[#FF4D6D]/10 hover:bg-[#FF4D6D]/20 flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-[0_0_18px_rgba(255,77,109,0.2)] active:scale-95"
          >
            <LogOut className="w-4 h-4 text-[#FF729E]" />
            <span>Leave Room</span>
          </button>
        </div>
      </footer>
      </div>

      {/* Voice Notification Alert (Dismissible permission/hardware guidance) */}
      {voiceErrorNotice && (
        <div className="fixed bottom-22 right-8 z-50 max-w-sm bg-[#220D1A]/95 border border-[#FF729E]/60 rounded-2xl p-3.5 shadow-2xl text-xs text-white flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-200">
          <MicOff className="w-4.5 h-4.5 text-[#FF729E] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold text-[#FF729E] block mb-0.5">Microphone Notice</span>
            <p className="text-white/85 leading-relaxed">{voiceErrorNotice}</p>
          </div>
          <button
            onClick={() => setVoiceErrorNotice(null)}
            className="text-white/40 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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
                      <div
                        className="w-[34px] h-[34px] rounded-full overflow-hidden relative flex-shrink-0"
                        style={{ position: "relative", width: 34, height: 34, flexShrink: 0 }}
                      >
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
