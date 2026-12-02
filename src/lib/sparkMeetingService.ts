"use client";

import { SparkPreferences } from "@/types/spark";
import {
  SparkDemoParticipant,
  SparkDemoReportRecord,
  SparkReportReason,
} from "@/types/sparkMeet";

const BLOCKED_STORAGE_KEY = "haven_spark_demo_blocked_v1";
const REPORTS_STORAGE_KEY = "haven_spark_demo_reports_v1";
const ACTIVE_MATCH_KEY = "haven_spark_demo_active_match_v1";
const KEPT_CONNECTIONS_KEY = "haven_spark_demo_kept_connections_v1";

const DEMO_PARTICIPANTS: SparkDemoParticipant[] = [
  {
    id: "spark-demo-01",
    tileLabel: "Stranger",
    avatarSrc: "/images/spark/meet_avatar_stranger.jpg",
    revealName: "Aanya",
    revealHandle: "@aanya.vibes",
    sharedInterests: ["Anime", "Gaming"],
  },
  {
    id: "spark-demo-02",
    tileLabel: "Stranger",
    avatarSrc: "/images/spark/meet_avatar_stranger.jpg",
    revealName: "Meera",
    revealHandle: "@meera.nightowl",
    sharedInterests: ["Music", "Anime"],
  },
];

export function getBlockedDemoIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BLOCKED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function blockDemoParticipant(participantId: string): string[] {
  const existing = getBlockedDemoIds();
  if (existing.includes(participantId)) return existing;
  const updated = [...existing, participantId];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(BLOCKED_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to store demo block state", e);
    }
  }
  return updated;
}

export function submitDemoReport(
  participantId: string,
  reason: SparkReportReason,
  details: string
): SparkDemoReportRecord {
  const record: SparkDemoReportRecord = {
    id: `rep-${Date.now()}`,
    participantId,
    reason,
    details: details.trim(),
    timestamp: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
      const list: SparkDemoReportRecord[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify([...list, record]));
    } catch (e) {
      console.error("Failed to save demo report", e);
    }
  }

  return record;
}

/**
 * Resolves a demo participant for the current matching session.
 * Skips demo participants that were blocked locally, with a graceful demo fallback if all are blocked.
 */
export function resolveDemoMatch(preferences?: SparkPreferences): SparkDemoParticipant {
  const blocked = getBlockedDemoIds();
  const available = DEMO_PARTICIPANTS.filter((p) => !blocked.includes(p.id));
  const selected = available[0] || {
    ...DEMO_PARTICIPANTS[0],
    id: `spark-demo-${Date.now().toString().slice(-4)}`,
  };

  const enriched: SparkDemoParticipant = {
    ...selected,
    sharedInterests:
      preferences?.interests && preferences.interests.length > 0
        ? preferences.interests.slice(0, 3)
        : selected.sharedInterests,
  };

  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(ACTIVE_MATCH_KEY, JSON.stringify(enriched));
    } catch {
      // Ignore storage failures
    }
  }

  return enriched;
}

export function loadActiveDemoMatch(preferences?: SparkPreferences): SparkDemoParticipant {
  if (typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem(ACTIVE_MATCH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SparkDemoParticipant;
        const blocked = getBlockedDemoIds();
        if (!blocked.includes(parsed.id)) {
          return parsed;
        }
      }
    } catch {
      // Fallback below
    }
  }
  return resolveDemoMatch(preferences);
}

/**
 * Isolated mock service for mutual Keep the Spark acceptance.
 * Prepares connection metadata for future HAVEN Chats integration without revealing private details beforehand.
 */
export function requestKeepSparkDemo(
  participant: SparkDemoParticipant,
  delayMs = 2000
): { cancel: () => void; promise: Promise<"mutual"> } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let cancelled = false;

  const promise = new Promise<"mutual">((resolve) => {
    timeoutId = setTimeout(() => {
      if (cancelled) return;
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem(KEPT_CONNECTIONS_KEY);
          const list = raw ? JSON.parse(raw) : [];
          if (!list.some((item: { id: string }) => item.id === participant.id)) {
            localStorage.setItem(
              KEPT_CONNECTIONS_KEY,
              JSON.stringify([
                ...list,
                {
                  id: participant.id,
                  name: participant.revealName,
                  handle: participant.revealHandle,
                  avatarSrc: participant.avatarSrc,
                  connectedAt: new Date().toISOString(),
                  chatReady: true,
                },
              ])
            );
          }
        } catch {
          // Ignore storage errors in demo mode
        }
      }
      resolve("mutual");
    }, delayMs);
  });

  return {
    cancel: () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    },
    promise,
  };
}
