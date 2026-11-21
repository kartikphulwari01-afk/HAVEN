"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Search, UserPlus, UserCheck, Check } from "lucide-react";
import { ProfileFanFaveUser } from "@/types/profile";

interface FansFavesModalProps {
  isOpen: boolean;
  initialTab?: "fans" | "faves";
  fansList: ProfileFanFaveUser[];
  favesList: ProfileFanFaveUser[];
  onClose: () => void;
  onToggleFave: (userId: string) => void;
}

export function FansFavesModal({
  isOpen,
  initialTab = "fans",
  fansList,
  favesList,
  onClose,
  onToggleFave,
}: FansFavesModalProps) {
  const [activeTab, setActiveTab] = useState<"fans" | "faves">(initialTab);
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const currentList = activeTab === "fans" ? fansList : favesList;
  const filteredList = currentList.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.handle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.bio.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#171025] border border-[#382361] rounded-[26px] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(139,53,255,0.2)] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header & Tabs */}
        <div className="flex items-center justify-between pb-3 border-b border-[#311E52]">
          <div className="flex items-center gap-2">
            {/* Tab: Fans */}
            <button
              onClick={() => setActiveTab("fans")}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all focus:outline-none ${
                activeTab === "fans"
                  ? "bg-gradient-to-r from-[#8B35FF] to-[#6E2FE0] text-white shadow-[0_2px_10px_rgba(139,53,255,0.5)]"
                  : "text-[#A294C7] hover:text-white"
              }`}
            >
              Fans ({fansList.length})
            </button>

            {/* Tab: Faves */}
            <button
              onClick={() => setActiveTab("faves")}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all focus:outline-none ${
                activeTab === "faves"
                  ? "bg-gradient-to-r from-[#8B35FF] to-[#6E2FE0] text-white shadow-[0_2px_10px_rgba(139,53,255,0.5)]"
                  : "text-[#A294C7] hover:text-white"
              }`}
            >
              Faves ({favesList.length})
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#1F1438] hover:bg-[#8B35FF] text-[#A294C7] hover:text-white flex items-center justify-center transition-colors focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="my-3">
          <div className="w-full bg-[#1F1438] border border-[#482B7D] rounded-full px-3 py-1.5 flex items-center gap-2 focus-within:border-purple-400">
            <Search className="w-3.5 h-3.5 text-[#A294C7]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab === "fans" ? "fans" : "faves"}...`}
              className="w-full bg-transparent text-xs text-white placeholder:text-[#A294C7] focus:outline-none"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-1">
          {filteredList.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#A294C7]">
              No {activeTab === "fans" ? "fans" : "faves"} found.
            </div>
          ) : (
            filteredList.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-2 rounded-[16px] bg-[#1F1438]/60 hover:bg-[#1F1438] border border-[#382361]/50 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-purple-500/50 flex-shrink-0">
                    <Image
                      src={user.avatar}
                      alt={user.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-white truncate block">
                        {user.name}
                      </span>
                      {user.isVerified && (
                        <span className="w-3 h-3 rounded-full bg-[#8B35FF] flex items-center justify-center text-white text-[8px] font-bold">
                          ✓
                        </span>
                      )}
                    </div>
                    <span className="text-[10.5px] text-[#A294C7] truncate block">
                      {user.handle}
                    </span>
                    <p className="text-[10px] text-[#D8CDF0] truncate max-w-[190px]">
                      {user.bio}
                    </p>
                  </div>
                </div>

                {/* Follow / Fave toggle button */}
                <button
                  onClick={() => onToggleFave(user.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center gap-1 focus:outline-none flex-shrink-0 ${
                    user.isFave
                      ? "bg-[#2A1B4E] border border-[#482B7D] text-[#D8CDF0] hover:border-pink-500 hover:text-pink-300"
                      : "bg-gradient-to-r from-[#8B35FF] to-[#A94DFF] text-white shadow-[0_2px_8px_rgba(139,53,255,0.4)]"
                  }`}
                >
                  {user.isFave ? (
                    <>
                      <UserCheck className="w-3 h-3 text-purple-300" />
                      <span>Faved</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3 h-3" />
                      <span>Fave</span>
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
