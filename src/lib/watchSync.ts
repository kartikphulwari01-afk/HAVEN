// HAVEN Watch Together Real-Time Synchronization Engine
// Provides multi-tab, multi-window, and peer synchronization with clock drift compensation.

export interface WatchSyncState {
  roomCode: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  lastUpdated: number;
  hostId: string;
  controlPolicy: "host-only" | "everyone";
}

export interface WatchChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  isHost?: boolean;
}

export interface WatchReactionEvent {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  emoji: string;
  timestamp: number;
}

export interface WatchParticipant {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  status: "online" | "in-room" | "idle";
  joinedAt: number;
}

export type SyncEventType =
  | "STATE_SYNC"
  | "ACTION_PLAY"
  | "ACTION_PAUSE"
  | "ACTION_SEEK"
  | "ACTION_SPEED"
  | "CHAT_MESSAGE"
  | "REACTION"
  | "PRESENCE_PING"
  | "PARTICIPANT_JOIN"
  | "PARTICIPANT_LEAVE";

export interface SyncMessagePayload {
  type: SyncEventType;
  roomCode: string;
  senderId: string;
  timestamp: number;
  data: any;
}

export class WatchRoomSyncEngine {
  private roomCode: string;
  private clientId: string;
  private channel: BroadcastChannel | null = null;
  private listeners: Map<string, Set<(payload: any, senderId?: string) => void>> = new Map();
  private isDestroyed = false;

  constructor(roomCode: string, clientId?: string) {
    this.roomCode = roomCode;
    this.clientId =
      clientId ||
      (typeof window !== "undefined"
        ? sessionStorage.getItem("haven_client_id") ||
          `client_${Math.random().toString(36).substring(2, 9)}`
        : `client_${Math.random().toString(36).substring(2, 9)}`);

    if (typeof window !== "undefined") {
      sessionStorage.setItem("haven_client_id", this.clientId);
    }

    this.initChannel();
  }

  private initChannel() {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return;
    }

    try {
      this.channel = new BroadcastChannel(`haven_watch_room_${this.roomCode}`);
      this.channel.onmessage = (event: MessageEvent<SyncMessagePayload>) => {
        if (this.isDestroyed) return;
        const msg = event.data;
        if (!msg || msg.roomCode !== this.roomCode) return;
        // Don't echo self messages
        if (msg.senderId === this.clientId) return;

        this.emit(msg.type, msg.data, msg.senderId);
      };
    } catch (e) {
      console.warn("[WatchSyncEngine] BroadcastChannel error:", e);
    }
  }

  public getClientId(): string {
    return this.clientId;
  }

  public subscribe(eventType: SyncEventType | "ALL", callback: (data: any, senderId?: string) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    return () => {
      this.listeners.get(eventType)?.delete(callback);
    };
  }

  private emit(eventType: SyncEventType, data: any, senderId: string) {
    this.listeners.get(eventType)?.forEach((cb) => cb(data, senderId));
    this.listeners.get("ALL")?.forEach((cb) => cb({ type: eventType, data, senderId }));
  }

  public broadcast(type: SyncEventType, data: any) {
    const payload: SyncMessagePayload = {
      type,
      roomCode: this.roomCode,
      senderId: this.clientId,
      timestamp: Date.now(),
      data,
    };

    // Send through BroadcastChannel
    if (this.channel) {
      try {
        this.channel.postMessage(payload);
      } catch (err) {
        console.warn("[WatchSyncEngine] Failed to post message:", err);
      }
    }

    // Local storage trigger fallback for cross-window events
    try {
      if (typeof window !== "undefined") {
        const storageKey = `haven_watch_sync_${this.roomCode}_last_action`;
        localStorage.setItem(
          storageKey,
          JSON.stringify({ ...payload, _nonce: Math.random() })
        );
      }
    } catch {}
  }

  public broadcastPlay(currentTime: number) {
    this.broadcast("ACTION_PLAY", { currentTime, timestamp: Date.now() });
  }

  public broadcastPause(currentTime: number) {
    this.broadcast("ACTION_PAUSE", { currentTime, timestamp: Date.now() });
  }

  public broadcastSeek(currentTime: number) {
    this.broadcast("ACTION_SEEK", { currentTime, timestamp: Date.now() });
  }

  public broadcastSpeed(playbackRate: number) {
    this.broadcast("ACTION_SPEED", { playbackRate, timestamp: Date.now() });
  }

  public broadcastChatMessage(message: WatchChatMessage) {
    this.broadcast("CHAT_MESSAGE", message);
  }

  public broadcastReaction(reaction: WatchReactionEvent) {
    this.broadcast("REACTION", reaction);
  }

  public broadcastState(state: Partial<WatchSyncState>) {
    this.broadcast("STATE_SYNC", { ...state, timestamp: Date.now() });
  }

  public destroy() {
    this.isDestroyed = true;
    if (this.channel) {
      try {
        this.channel.close();
      } catch {}
      this.channel = null;
    }
    this.listeners.clear();
  }
}
