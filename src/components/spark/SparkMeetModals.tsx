"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ShieldAlert,
  Ban,
  CheckCircle2,
  X,
  Sparkles,
  Heart,
  MessageSquare,
  RotateCcw,
  Home,
} from "lucide-react";
import {
  SparkDemoParticipant,
  SparkMeetingEndReason,
  SparkReportReason,
} from "@/types/sparkMeet";

const REPORT_REASONS: SparkReportReason[] = [
  "Inappropriate behavior",
  "Harassment",
  "Fake identity",
  "Spam",
  "Other",
];

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: SparkReportReason, details: string) => void;
}

export function SparkReportModal({ isOpen, onClose, onSubmit }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<SparkReportReason>(
    "Inappropriate behavior"
  );
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(selectedReason, details);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setDetails("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spark-report-title"
    >
      <div className="relative w-full max-w-md rounded-[24px] bg-gradient-to-b from-[#210d42] to-[#130728] border border-[#a855f7]/50 shadow-[0_16px_48px_rgba(0,0,0,0.7),0_0_32px_rgba(168,85,247,0.25)] p-6 text-white">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close report dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#d8b4fe] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center py-4 flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-[#34d399]/15 border border-[#34d399]/50 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-[#34d399]" />
            </div>
            <h3 id="spark-report-title" className="text-xl font-bold mb-2">
              Report Submitted (Demo)
            </h3>
            <p className="text-sm text-[#d8c7f7] leading-relaxed mb-6">
              Your report for <span className="font-semibold text-white">{selectedReason}</span> has
              been recorded locally in this demo session. Production moderation queues will connect
              in a later release.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#c026d3] hover:opacity-95 text-white font-semibold text-sm transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm}>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-full bg-[#a855f7]/20 border border-[#a855f7]/50 flex items-center justify-center">
                <ShieldAlert className="w-4.5 h-4.5 text-[#e879f9]" />
              </div>
              <div>
                <h3 id="spark-report-title" className="text-lg font-bold">
                  Report Participant
                </h3>
                <p className="text-xs text-[#cbb8ee]">
                  Select a reason to flag this demo encounter locally.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {REPORT_REASONS.map((reason) => {
                const active = selectedReason === reason;
                return (
                  <label
                    key={reason}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 border cursor-pointer transition-all text-sm font-medium ${
                      active
                        ? "bg-[#3b186d]/75 border-[#c084fc] text-white"
                        : "bg-[#1a0a36]/70 border-[#7c3aed]/30 text-[#d6c4f5] hover:border-[#a855f7]/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="spark-report-reason"
                      value={reason}
                      checked={active}
                      onChange={() => setSelectedReason(reason)}
                      className="accent-[#d946ef]"
                    />
                    <span>{reason}</span>
                  </label>
                );
              })}
            </div>

            <div className="mt-4">
              <label
                htmlFor="spark-report-details"
                className="block text-xs font-semibold text-[#cbb8ee] mb-1.5"
              >
                Additional Details (Optional)
              </label>
              <textarea
                id="spark-report-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share extra context..."
                className="w-full rounded-xl bg-[#110526]/90 border border-[#7c3aed]/40 focus:border-[#c084fc] px-3 py-2 text-sm text-white placeholder:text-[#866ea8] outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 mt-5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-full border border-white/20 hover:bg-white/10 text-sm font-semibold text-[#e2d4fa] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#f43f5e] to-[#db2777] hover:opacity-95 text-white text-sm font-bold shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface BlockConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmBlock: () => void;
}

export function SparkBlockModal({
  isOpen,
  onCancel,
  onConfirmBlock,
}: BlockConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spark-block-title"
    >
      <div className="relative w-full max-w-md rounded-[24px] bg-gradient-to-b from-[#250b3d] to-[#130624] border border-[#fb7185]/45 shadow-[0_16px_48px_rgba(0,0,0,0.75),0_0_32px_rgba(244,63,94,0.2)] p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-full bg-[#f43f5e]/20 border border-[#fb7185]/50 flex items-center justify-center flex-shrink-0">
            <Ban className="w-5 h-5 text-[#fda4af]" />
          </div>
          <div>
            <h3 id="spark-block-title" className="text-lg font-bold">
              Block This Participant?
            </h3>
            <p className="text-xs text-[#f5b7c8]">Safety control (Demo State)</p>
          </div>
        </div>

        <p className="text-sm text-[#e0d2f8] leading-relaxed mb-5">
          Blocking will immediately end the current video meeting and prevent further matching with
          this demo participant in future sessions on this browser.
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4.5 py-2 rounded-full border border-white/20 hover:bg-white/10 text-sm font-semibold text-[#e2d4fa] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmBlock}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-[#ef4444] to-[#e11d48] hover:opacity-95 text-white text-sm font-bold shadow-[0_0_20px_rgba(239,68,68,0.45)] transition-all"
          >
            Block Participant
          </button>
        </div>
      </div>
    </div>
  );
}

interface MutualSparkModalProps {
  isOpen: boolean;
  participant: SparkDemoParticipant;
  onContinueToChats: () => void;
  onStayInMeeting: () => void;
}

export function SparkMutualConnectionModal({
  isOpen,
  participant,
  onContinueToChats,
  onStayInMeeting,
}: MutualSparkModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spark-mutual-title"
    >
      <div className="relative w-full max-w-md rounded-[26px] bg-gradient-to-b from-[#29104f] via-[#1c0a38] to-[#120624] border border-[#e879f9]/60 shadow-[0_16px_56px_rgba(0,0,0,0.75),0_0_42px_rgba(217,70,239,0.4)] p-6 text-white text-center">
        <button
          type="button"
          onClick={onStayInMeeting}
          aria-label="Close mutual spark modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#e9d5ff]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e879f9]/15 border border-[#e879f9]/50 text-[#f5d0fe] text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#fde047]" />
          <span>Simulated Demo Mutual Acceptance</span>
        </div>

        <div className="relative w-24 h-24 rounded-full mx-auto mb-3 p-[3px] bg-gradient-to-tr from-[#a855f7] via-[#e879f9] to-[#ff2a85] shadow-[0_0_28px_rgba(232,121,249,0.65)]">
          <div className="w-full h-full rounded-full overflow-hidden border-2 border-white/80 relative">
            <Image
              src={participant.avatarSrc}
              alt={participant.revealName}
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-r from-[#a855f7] to-[#ff2a85] border-2 border-[#1c0a38] flex items-center justify-center">
            <Heart className="w-3.5 h-3.5 text-white fill-white" />
          </div>
        </div>

        <h3 id="spark-mutual-title" className="text-2xl font-extrabold italic tracking-tight">
          You Kept the Spark! ✨
        </h3>
        <p className="text-sm text-[#d8c7f7] mt-1">
          Mutual connection confirmed! Profile unlocked:
        </p>

        <div className="mt-4 rounded-2xl bg-[#120526]/80 border border-[#a855f7]/35 px-4 py-3 text-left flex items-center justify-between">
          <div>
            <p className="text-base font-bold text-white">{participant.revealName}</p>
            <p className="text-xs text-[#c084fc]">{participant.revealHandle}</p>
          </div>
          <div className="flex flex-wrap gap-1 justify-end max-w-[160px]">
            {participant.sharedInterests.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full bg-[#3b186d]/70 border border-[#a855f7]/40 text-[11px] font-semibold text-[#e9d5ff]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={onContinueToChats}
            className="w-full sm:flex-1 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#e838c5] hover:opacity-95 text-white text-sm font-bold shadow-[0_0_24px_rgba(168,85,247,0.5)] flex items-center justify-center gap-2 transition-all"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Continue on HAVEN Chats</span>
          </button>
          <button
            type="button"
            onClick={onStayInMeeting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#a855f7]/45 hover:bg-white/10 text-sm font-semibold text-[#e9d5ff] transition-colors"
          >
            Stay in Call
          </button>
        </div>
      </div>
    </div>
  );
}

interface MeetingEndedModalProps {
  reason: SparkMeetingEndReason;
  durationFormatted: string;
  onFindAnother: () => void;
  onReturnHome: () => void;
}

export function SparkMeetingEndedModal({
  reason,
  durationFormatted,
  onFindAnother,
  onReturnHome,
}: MeetingEndedModalProps) {
  if (!reason) return null;

  const isBlocked = reason === "blocked";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spark-ended-title"
    >
      <div className="w-full max-w-md rounded-[26px] bg-gradient-to-b from-[#230e47] to-[#120624] border border-[#a855f7]/50 shadow-[0_16px_56px_rgba(0,0,0,0.8),0_0_36px_rgba(168,85,247,0.3)] p-6 text-white text-center">
        <div
          className={`w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center border ${
            isBlocked
              ? "bg-[#f43f5e]/20 border-[#fb7185]/60 text-[#fda4af]"
              : "bg-[#a855f7]/20 border-[#c084fc]/60 text-[#e879f9]"
          }`}
        >
          {isBlocked ? <Ban className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        </div>

        <h3 id="spark-ended-title" className="text-2xl font-extrabold tracking-tight">
          {isBlocked ? "Participant Blocked" : "Spark Call Ended"}
        </h3>
        <p className="text-sm text-[#d6c4f5] mt-2 leading-relaxed">
          {isBlocked
            ? "The meeting has ended immediately and this demo participant won't appear in future matches in this browser."
            : `Your demo video meet lasted ${durationFormatted}. Your SPARK preferences remain saved.`}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onFindAnother}
            className="w-full sm:flex-1 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#e838c5] hover:opacity-95 text-white text-sm font-bold shadow-[0_0_24px_rgba(168,85,247,0.5)] flex items-center justify-center gap-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Find Another Spark</span>
          </button>
          <button
            type="button"
            onClick={onReturnHome}
            className="w-full sm:flex-1 px-5 py-2.5 rounded-full border border-[#a855f7]/45 hover:bg-white/10 text-sm font-semibold text-[#e9d5ff] flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>SPARK Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
