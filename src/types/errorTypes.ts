/**
 * HAVEN — Unified Official Error Page System
 * Type definitions for error configurations and states.
 */

export type HavenErrorCode =
  | "400"
  | "401"
  | "403"
  | "404"
  | "408"
  | "429"
  | "500"
  | "502"
  | "503"
  | "504"
  | "offline"
  | "maintenance"
  | "unknown";

export type ErrorIconType =
  | "server"
  | "lock"
  | "shield"
  | "compass"
  | "clock"
  | "zap"
  | "cloud"
  | "cloud-off"
  | "wifi-off"
  | "wrench"
  | "alert";

export interface HavenErrorConfig {
  code: string;
  badgeLabel: string;
  name: string;
  heading: string;
  headingLine1?: string;
  headingLine2?: string;
  headingAccent?: string;
  description: string;
  recoveryAction: string;
  secondaryAction?: string;
  iconType: ErrorIconType;
}

export interface HavenErrorPageProps {
  code?: HavenErrorCode | number | string;
  error?: Error & { digest?: string };
  reset?: () => void;
  customHeading?: string;
  customDescription?: string;
  onRetry?: () => Promise<void> | void;
  isGlobalLayout?: boolean;
}
