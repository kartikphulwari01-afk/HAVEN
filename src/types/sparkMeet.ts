export type SparkVideoEffect = "off" | "glow" | "soft-focus";

export type SparkReactionEmoji = "✨" | "😂" | "❤️" | "👋";

export type SparkReportReason =
  | "Inappropriate behavior"
  | "Harassment"
  | "Fake identity"
  | "Spam"
  | "Other";

export type SparkKeepStatus = "idle" | "pending" | "mutual";

export type SparkMeetingEndReason = "ended" | "blocked" | null;

export interface SparkDemoParticipant {
  id: string;
  tileLabel: string;
  avatarSrc: string;
  /** Private profile fields hidden until mutual Keep the Spark acceptance */
  revealName: string;
  revealHandle: string;
  sharedInterests: string[];
}

export interface SparkFloatingReaction {
  id: string;
  emoji: SparkReactionEmoji;
  offsetX: number;
}

/**
 * Clean service boundary for future WebRTC / SFU integration.
 * Demo mode operates strictly on local placeholder state without requesting device permissions.
 */
export interface SparkMediaEngineState {
  isDemoMode: true;
  localCameraOn: boolean;
  localMicOn: boolean;
  localEffect: SparkVideoEffect;
  localSpeaking: boolean;
  remoteSpeaking: boolean;
}

export interface SparkDemoReportRecord {
  id: string;
  participantId: string;
  reason: SparkReportReason;
  details: string;
  timestamp: string;
}
