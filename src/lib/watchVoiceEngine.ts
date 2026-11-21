/**
 * HAVEN — Integrated Watch Room Voice Engine
 *
 * Real-time WebRTC Peer-to-Peer Voice Service with:
 * - Automatic background room voice session connection
 * - Hardware echo cancellation, noise suppression & auto gain control
 * - Web Audio API live speech level & active speaker detection (RMS energy)
 * - BroadcastChannel / LocalStorage peer signaling (SDP Offer/Answer & ICE)
 * - Device-local speaker mute without affecting microphone transmission
 * - Full audio device permission handling & clean lifecycle disposal
 */

export type VoiceConnectionStatus = "connecting" | "connected" | "reconnecting" | "unavailable";
export type ParticipantMicState = "off" | "on" | "speaking";

export interface VoiceParticipant {
  id: string;
  name: string;
  micState: ParticipantMicState;
  isSpeaking: boolean;
  audioLevel: number; // 0.0 to 1.0
  isLocal: boolean;
  isOnline: boolean;
}

export type VoiceEventType =
  | "STATUS_CHANGE"
  | "PARTICIPANT_UPDATE"
  | "LOCAL_MIC_CHANGE"
  | "LOCAL_SPEAKER_CHANGE"
  | "ERROR";

interface VoiceSignalMessage {
  type: "VOICE_JOIN" | "VOICE_LEAVE" | "VOICE_OFFER" | "VOICE_ANSWER" | "VOICE_ICE" | "VOICE_STATE";
  roomCode: string;
  senderId: string;
  senderName: string;
  targetId?: string;
  payload: any;
  timestamp: number;
}

// Initial mockup participant states matching approved design
const INITIAL_DEMO_PARTICIPANTS: Record<string, { micState: ParticipantMicState; isSpeaking: boolean }> = {
  aarav: { micState: "speaking", isSpeaking: true },
  riya: { micState: "off", isSpeaking: false },
  ishita: { micState: "on", isSpeaking: false },
  ritvik: { micState: "off", isSpeaking: false },
};

export class WatchVoiceEngine {
  private roomCode: string;
  private localUserId: string;
  private localUserName: string;
  private status: VoiceConnectionStatus = "connecting";

  // WebRTC & Audio
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private remoteAudioElements: Map<string, HTMLAudioElement> = new Map();
  private localStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private speechCheckInterval: number | null = null;

  // Local Controls
  private isLocalMicOn: boolean = false;
  private isLocalSpeaking: boolean = false;
  private isSpeakerMuted: boolean = false;
  private speechDecayTimer: NodeJS.Timeout | null = null;
  private demoSpeechInterval: NodeJS.Timeout | null = null;

  // Signaling & Presence
  private channel: BroadcastChannel | null = null;
  private participants: Map<string, VoiceParticipant> = new Map();
  private listeners: Map<VoiceEventType, Set<(...args: any[]) => void>> = new Map();
  private isDestroyed: boolean = false;

  private readonly RTC_CONFIG: RTCConfiguration = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  constructor(roomCode: string, localUserId: string, localUserName: string) {
    this.roomCode = roomCode;
    this.localUserId = localUserId;
    this.localUserName = localUserName;

    // Seed mock participants matching the approved reference
    this.initMockParticipants();
  }

  private initMockParticipants() {
    this.participants.set("aarav", {
      id: "aarav",
      name: "Aarav",
      micState: "speaking",
      isSpeaking: true,
      audioLevel: 0.75,
      isLocal: false,
      isOnline: true,
    });
    this.participants.set("riya", {
      id: "riya",
      name: "Riya",
      micState: "off",
      isSpeaking: false,
      audioLevel: 0,
      isLocal: false,
      isOnline: true,
    });
    this.participants.set("ishita", {
      id: "ishita",
      name: "Ishita",
      micState: "on",
      isSpeaking: false,
      audioLevel: 0,
      isLocal: false,
      isOnline: true,
    });
    this.participants.set("ritvik", {
      id: "ritvik",
      name: "Ritvik",
      micState: "off",
      isSpeaking: false,
      audioLevel: 0,
      isLocal: false,
      isOnline: true,
    });

    // Add local user
    this.participants.set(this.localUserId, {
      id: this.localUserId,
      name: this.localUserName,
      micState: "off",
      isSpeaking: false,
      audioLevel: 0,
      isLocal: true,
      isOnline: true,
    });
  }

  public async connect(): Promise<void> {
    if (this.isDestroyed) return;
    this.setStatus("connecting");

    // 1. Initialize Signaling Transport
    this.initSignaling();

    // 2. Start mock speech rhythm for demo participant (Aarav) so the approved waveform pulses naturally
    this.startDemoSpeechRhythm();

    // 3. Mark connected
    setTimeout(() => {
      if (!this.isDestroyed) {
        this.setStatus("connected");
        // Announce presence to other real peers in the room
        this.broadcastSignal("VOICE_JOIN", {
          micState: this.isLocalMicOn ? "on" : "off",
        });
      }
    }, 450);
  }

  private setStatus(newStatus: VoiceConnectionStatus) {
    this.status = newStatus;
    this.emit("STATUS_CHANGE", newStatus);
  }

  public getStatus(): VoiceConnectionStatus {
    return this.status;
  }

  public getParticipants(): VoiceParticipant[] {
    return Array.from(this.participants.values());
  }

  public getParticipant(id: string): VoiceParticipant | undefined {
    return this.participants.get(id);
  }

  public getLocalMicState(): boolean {
    return this.isLocalMicOn;
  }

  public getLocalSpeakingState(): boolean {
    return this.isLocalSpeaking;
  }

  public getSpeakerMuted(): boolean {
    return this.isSpeakerMuted;
  }

  // --------------------------------------------------------------------------
  // Signaling via BroadcastChannel & LocalStorage fallback
  // --------------------------------------------------------------------------
  private initSignaling() {
    if (typeof window === "undefined") return;

    try {
      this.channel = new BroadcastChannel(`haven_voice_signaling_${this.roomCode}`);
      this.channel.onmessage = (event: MessageEvent<VoiceSignalMessage>) => {
        this.handleSignalMessage(event.data);
      };

      // Storage event fallback for cross-process communication
      window.addEventListener("storage", this.handleStorageEvent);
    } catch (e) {
      console.warn("[WatchVoiceEngine] Signaling initialization failed:", e);
    }
  }

  private handleStorageEvent = (e: StorageEvent) => {
    if (this.isDestroyed || !e.key || !e.newValue) return;
    if (e.key === `haven_voice_sig_${this.roomCode}`) {
      try {
        const msg = JSON.parse(e.newValue) as VoiceSignalMessage;
        this.handleSignalMessage(msg);
      } catch {}
    }
  };

  private broadcastSignal(type: VoiceSignalMessage["type"], payload: any, targetId?: string) {
    if (this.isDestroyed) return;
    const msg: VoiceSignalMessage = {
      type,
      roomCode: this.roomCode,
      senderId: this.localUserId,
      senderName: this.localUserName,
      targetId,
      payload,
      timestamp: Date.now(),
    };

    if (this.channel) {
      try {
        this.channel.postMessage(msg);
      } catch {}
    }

    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `haven_voice_sig_${this.roomCode}`,
          JSON.stringify({ ...msg, _nonce: Math.random() })
        );
      }
    } catch {}
  }

  private async handleSignalMessage(msg: VoiceSignalMessage) {
    if (this.isDestroyed || !msg || msg.roomCode !== this.roomCode) return;
    if (msg.senderId === this.localUserId) return; // Ignore self messages

    // If targeted, ensure it is meant for this client
    if (msg.targetId && msg.targetId !== this.localUserId) return;

    switch (msg.type) {
      case "VOICE_JOIN": {
        // Register or update peer participant
        this.participants.set(msg.senderId, {
          id: msg.senderId,
          name: msg.senderName,
          micState: msg.payload?.micState || "off",
          isSpeaking: false,
          audioLevel: 0,
          isLocal: false,
          isOnline: true,
        });
        this.emit("PARTICIPANT_UPDATE", this.getParticipants());

        // Deterministic peer connection caller: client with smaller ID initiates offer
        if (this.localUserId < msg.senderId) {
          this.initiatePeerCall(msg.senderId);
        } else {
          // Send join response so the smaller ID client knows we are present
          this.broadcastSignal("VOICE_JOIN", {
            micState: this.isLocalMicOn ? (this.isLocalSpeaking ? "speaking" : "on") : "off",
          }, msg.senderId);
        }
        break;
      }

      case "VOICE_STATE": {
        const existing = this.participants.get(msg.senderId);
        if (existing) {
          existing.micState = msg.payload.micState;
          existing.isSpeaking = msg.payload.isSpeaking;
          existing.audioLevel = msg.payload.audioLevel || (msg.payload.isSpeaking ? 0.7 : 0);
          this.emit("PARTICIPANT_UPDATE", this.getParticipants());
        }
        break;
      }

      case "VOICE_OFFER": {
        await this.handleRemoteOffer(msg.senderId, msg.payload.sdp);
        break;
      }

      case "VOICE_ANSWER": {
        await this.handleRemoteAnswer(msg.senderId, msg.payload.sdp);
        break;
      }

      case "VOICE_ICE": {
        await this.handleRemoteIceCandidate(msg.senderId, msg.payload.candidate);
        break;
      }

      case "VOICE_LEAVE": {
        this.closePeer(msg.senderId);
        this.participants.delete(msg.senderId);
        this.emit("PARTICIPANT_UPDATE", this.getParticipants());
        break;
      }
    }
  }

  // --------------------------------------------------------------------------
  // WebRTC Peer Connection Management
  // --------------------------------------------------------------------------
  private getOrCreatePeer(peerId: string): RTCPeerConnection {
    let pc = this.peerConnections.get(peerId);
    if (pc && pc.signalingState !== "closed") return pc;

    pc = new RTCPeerConnection(this.RTC_CONFIG);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.broadcastSignal("VOICE_ICE", { candidate: event.candidate }, peerId);
      }
    };

    pc.ontrack = (event) => {
      this.attachRemoteTrack(peerId, event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      if (pc?.connectionState === "failed" || pc?.connectionState === "closed") {
        this.closePeer(peerId);
      }
    };

    // Add local audio tracks if microphone is active
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        pc!.addTrack(track, this.localStream!);
      });
    }

    this.peerConnections.set(peerId, pc);
    return pc;
  }

  private async initiatePeerCall(peerId: string) {
    try {
      const pc = this.getOrCreatePeer(peerId);
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
      });
      await pc.setLocalDescription(offer);
      this.broadcastSignal("VOICE_OFFER", { sdp: pc.localDescription }, peerId);
    } catch (err) {
      console.warn("[WatchVoiceEngine] Offer initiation error:", err);
    }
  }

  private async handleRemoteOffer(peerId: string, sdp: RTCSessionDescriptionInit) {
    try {
      const pc = this.getOrCreatePeer(peerId);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.broadcastSignal("VOICE_ANSWER", { sdp: pc.localDescription }, peerId);
    } catch (err) {
      console.warn("[WatchVoiceEngine] Remote offer handle error:", err);
    }
  }

  private async handleRemoteAnswer(peerId: string, sdp: RTCSessionDescriptionInit) {
    try {
      const pc = this.peerConnections.get(peerId);
      if (pc && pc.signalingState === "have-local-offer") {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      }
    } catch (err) {
      console.warn("[WatchVoiceEngine] Remote answer handle error:", err);
    }
  }

  private async handleRemoteIceCandidate(peerId: string, candidate: RTCIceCandidateInit) {
    try {
      const pc = this.peerConnections.get(peerId);
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
    } catch (err) {
      console.warn("[WatchVoiceEngine] ICE Candidate error:", err);
    }
  }

  private attachRemoteTrack(peerId: string, stream: MediaStream) {
    let audioEl = this.remoteAudioElements.get(peerId);
    if (!audioEl) {
      audioEl = document.createElement("audio");
      audioEl.autoplay = true;
      audioEl.style.display = "none";
      document.body.appendChild(audioEl);
      this.remoteAudioElements.set(peerId, audioEl);
    }

    audioEl.srcObject = stream;
    audioEl.muted = this.isSpeakerMuted;
    audioEl.play().catch((err) => {
      console.warn("[WatchVoiceEngine] Autoplay prevented, waiting for interaction:", err);
    });

    // Attach speech analyser to remote audio stream
    this.monitorRemoteSpeech(peerId, stream);
  }

  private monitorRemoteSpeech(peerId: string, stream: MediaStream) {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      const interval = window.setInterval(() => {
        if (this.isDestroyed || !this.remoteAudioElements.has(peerId)) {
          clearInterval(interval);
          ctx.close().catch(() => {});
          return;
        }

        analyser.getByteTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i++) {
          const val = (buffer[i] - 128) / 128;
          sumSq += val * val;
        }
        const rms = Math.sqrt(sumSq / buffer.length);
        const isSpeaking = rms > 0.038;

        const p = this.participants.get(peerId);
        if (p && p.isSpeaking !== isSpeaking) {
          p.isSpeaking = isSpeaking;
          p.micState = isSpeaking ? "speaking" : "on";
          p.audioLevel = Math.min(1, rms * 5);
          this.emit("PARTICIPANT_UPDATE", this.getParticipants());
        }
      }, 80);
    } catch {}
  }

  private closePeer(peerId: string) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      try {
        pc.close();
      } catch {}
      this.peerConnections.delete(peerId);
    }

    const audioEl = this.remoteAudioElements.get(peerId);
    if (audioEl) {
      audioEl.pause();
      audioEl.srcObject = null;
      audioEl.remove();
      this.remoteAudioElements.delete(peerId);
    }
  }

  // --------------------------------------------------------------------------
  // Local Microphone Toggle & Speech Level Analysis
  // --------------------------------------------------------------------------
  public async toggleMicrophone(): Promise<boolean> {
    if (this.isLocalMicOn) {
      this.muteMicrophone();
      return false;
    } else {
      const ok = await this.unmuteMicrophone();
      return ok;
    }
  }

  public async unmuteMicrophone(): Promise<boolean> {
    try {
      if (!this.localStream) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          this.emit("ERROR", "Microphone not supported on this device/browser.");
          return false;
        }

        // Request microphone with echo cancellation, noise suppression & AGC
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });

        // Add track to all existing peer connections
        this.localStream.getAudioTracks().forEach((track) => {
          this.peerConnections.forEach((pc) => {
            pc.addTrack(track, this.localStream!);
          });
        });
      }

      // Enable tracks
      this.localStream.getAudioTracks().forEach((t) => (t.enabled = true));
      this.isLocalMicOn = true;

      // Start Web Audio API speech detection
      this.startLocalSpeechDetection();

      // Update local participant state
      const localP = this.participants.get(this.localUserId);
      if (localP) {
        localP.micState = "on";
        localP.isSpeaking = false;
      }

      this.emit("LOCAL_MIC_CHANGE", true);
      this.emit("PARTICIPANT_UPDATE", this.getParticipants());

      // Broadcast to other room members
      this.broadcastSignal("VOICE_STATE", {
        micState: "on",
        isSpeaking: false,
        audioLevel: 0,
      });

      return true;
    } catch (err: any) {
      console.warn("[WatchVoiceEngine] Microphone access denied or failed:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        this.emit("ERROR", "Microphone access was denied in browser permissions. Please allow microphone access to speak.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        this.emit("ERROR", "No microphone device found on this system.");
      } else {
        this.emit("ERROR", "Could not start microphone. Please check your audio settings.");
      }
      return false;
    }
  }

  public muteMicrophone(): void {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => (t.enabled = false));
    }
    this.isLocalMicOn = false;
    this.isLocalSpeaking = false;
    this.stopLocalSpeechDetection();

    // Update local state
    const localP = this.participants.get(this.localUserId);
    if (localP) {
      localP.micState = "off";
      localP.isSpeaking = false;
      localP.audioLevel = 0;
    }

    this.emit("LOCAL_MIC_CHANGE", false);
    this.emit("PARTICIPANT_UPDATE", this.getParticipants());

    // Broadcast muted status
    this.broadcastSignal("VOICE_STATE", {
      micState: "off",
      isSpeaking: false,
      audioLevel: 0,
    });
  }

  private startLocalSpeechDetection() {
    if (!this.localStream) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;

      if (!this.audioContext) {
        this.audioContext = new AudioCtxClass();
      }
      if (this.audioContext.state === "suspended") {
        this.audioContext.resume().catch(() => {});
      }

      const source = this.audioContext.createMediaStreamSource(this.localStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.4;
      source.connect(this.analyser);

      const buffer = new Uint8Array(this.analyser.frequencyBinCount);

      if (this.speechCheckInterval) clearInterval(this.speechCheckInterval);
      this.speechCheckInterval = window.setInterval(() => {
        if (!this.isLocalMicOn || !this.analyser) return;

        this.analyser.getByteTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i++) {
          const val = (buffer[i] - 128) / 128;
          sumSq += val * val;
        }
        const rms = Math.sqrt(sumSq / buffer.length);
        const speakingNow = rms > 0.035;

        if (speakingNow) {
          if (this.speechDecayTimer) {
            clearTimeout(this.speechDecayTimer);
            this.speechDecayTimer = null;
          }
          if (!this.isLocalSpeaking) {
            this.setLocalSpeaking(true, Math.min(1, rms * 5));
          }
        } else if (this.isLocalSpeaking && !this.speechDecayTimer) {
          // 350ms decay to prevent flickering
          this.speechDecayTimer = setTimeout(() => {
            this.setLocalSpeaking(false, 0);
            this.speechDecayTimer = null;
          }, 350);
        }
      }, 60);
    } catch (e) {
      console.warn("[WatchVoiceEngine] AudioContext analyser setup error:", e);
    }
  }

  private stopLocalSpeechDetection() {
    if (this.speechCheckInterval) {
      clearInterval(this.speechCheckInterval);
      this.speechCheckInterval = null;
    }
    if (this.speechDecayTimer) {
      clearTimeout(this.speechDecayTimer);
      this.speechDecayTimer = null;
    }
  }

  private setLocalSpeaking(isSpeaking: boolean, audioLevel: number) {
    this.isLocalSpeaking = isSpeaking;
    const localP = this.participants.get(this.localUserId);
    if (localP) {
      localP.isSpeaking = isSpeaking;
      localP.micState = isSpeaking ? "speaking" : "on";
      localP.audioLevel = audioLevel;
    }

    this.emit("PARTICIPANT_UPDATE", this.getParticipants());
    this.broadcastSignal("VOICE_STATE", {
      micState: isSpeaking ? "speaking" : "on",
      isSpeaking,
      audioLevel,
    });
  }

  // --------------------------------------------------------------------------
  // Local Speaker (Incoming Room Audio) Mute Control
  // --------------------------------------------------------------------------
  public toggleSpeaker(): boolean {
    this.isSpeakerMuted = !this.isSpeakerMuted;

    // Mute/unmute all incoming audio elements locally
    this.remoteAudioElements.forEach((el) => {
      el.muted = this.isSpeakerMuted;
    });

    this.emit("LOCAL_SPEAKER_CHANGE", this.isSpeakerMuted);
    return this.isSpeakerMuted;
  }

  public setSpeakerMuted(muted: boolean): void {
    this.isSpeakerMuted = muted;
    this.remoteAudioElements.forEach((el) => {
      el.muted = muted;
    });
    this.emit("LOCAL_SPEAKER_CHANGE", muted);
  }

  // --------------------------------------------------------------------------
  // Demo Mock Speech Rhythm (Simulates natural speech pulses for Aarav)
  // --------------------------------------------------------------------------
  private startDemoSpeechRhythm() {
    let tick = 0;
    this.demoSpeechInterval = setInterval(() => {
      if (this.isDestroyed) return;
      tick++;
      const aarav = this.participants.get("aarav");
      if (aarav) {
        // Natural speech cadence: speaking for 4s, brief pause for 1.5s
        const isSpeaking = tick % 6 !== 0;
        if (aarav.isSpeaking !== isSpeaking) {
          aarav.isSpeaking = isSpeaking;
          aarav.micState = isSpeaking ? "speaking" : "on";
          aarav.audioLevel = isSpeaking ? 0.72 : 0;
          this.emit("PARTICIPANT_UPDATE", this.getParticipants());
        }
      }
    }, 1200);
  }

  // --------------------------------------------------------------------------
  // Event Emitter Subscription System
  // --------------------------------------------------------------------------
  public on(event: VoiceEventType, callback: (...args: any[]) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  private emit(event: VoiceEventType, ...args: any[]) {
    this.listeners.get(event)?.forEach((cb) => {
      try {
        cb(...args);
      } catch (err) {
        console.error("[WatchVoiceEngine] Event listener error:", err);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Cleanup & Teardown
  // --------------------------------------------------------------------------
  public destroy() {
    this.isDestroyed = true;
    this.broadcastSignal("VOICE_LEAVE", {});

    if (this.demoSpeechInterval) {
      clearInterval(this.demoSpeechInterval);
      this.demoSpeechInterval = null;
    }

    this.stopLocalSpeechDetection();

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    this.peerConnections.forEach((pc) => {
      try {
        pc.close();
      } catch {}
    });
    this.peerConnections.clear();

    this.remoteAudioElements.forEach((el) => {
      el.pause();
      el.srcObject = null;
      el.remove();
    });
    this.remoteAudioElements.clear();

    if (this.channel) {
      try {
        this.channel.close();
      } catch {}
      this.channel = null;
    }

    if (typeof window !== "undefined") {
      window.removeEventListener("storage", this.handleStorageEvent);
    }

    this.listeners.clear();
  }
}
