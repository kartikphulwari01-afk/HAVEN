export type WatchCategory =
  | "all"
  | "short-films"
  | "animation"
  | "documentaries"
  | "creator-picks";

export interface WatchContentItem {
  id: string;
  title: string;
  description: string;
  category: WatchCategory;
  categoryLabel: string;
  duration: string;
  durationMinutes: number;
  posterUrl: string;
  source: string;
  isPlayable: boolean;
  availabilityNotice: string;
  releaseYear: number;
  isFeaturedInLobby?: boolean;
  rating?: string;
  videoUrl?: string;
  sourceType?: "catalogue" | "personal";
  assetId?: string;
  fileName?: string;
  fileSizeBytes?: number;
}

export interface WatchRoomState {
  roomId: string | null;
  roomName: string;
  isPrivate: boolean;
  selectedContent: WatchContentItem | null;
  participantsCount: number;
  inviteCode: string;
}

export type PlaybackControlPermission = "host-only" | "everyone";

export interface WatchRoomSettingsState {
  contentId: string | null;
  contentSource: "catalogue" | "local" | "personal";
  assetId?: string;
  fileName?: string;
  contentTitle: string;
  categoryLabel?: string;
  duration?: string;
  releaseYear?: number;
  posterUrl?: string;
  roomName: string;
  privacy: "private" | "public";
  playbackControl: PlaybackControlPermission;
  liveChatEnabled: boolean;
  reactionsEnabled: boolean;
  participantListVisible: boolean;
}

export type FriendPresenceStatus = "online" | "in-room" | "offline";

export interface HavenFriendItem {
  id: string;
  name: string;
  avatar: string;
  status: FriendPresenceStatus;
  statusText?: string;
  lastSeen?: string;
}

export interface WatchRoomInviteState extends WatchRoomSettingsState {
  roomCode: string;
  inviteUrl: string;
  selectedFriendIds: string[];
  invitedFriendIds: string[];
  hasPassword: boolean;
  password?: string;
}

