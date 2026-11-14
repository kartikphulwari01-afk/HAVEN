"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Search,
  X,
  Play,
  Film,
  Clock,
  Sparkles,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { WatchCategory, WatchContentItem } from "@/types/watchTogether";
import { WATCH_CATEGORIES, WATCH_CATALOGUE } from "@/data/watchTogetherData";
import { ContentDetailsModal } from "./ContentDetailsModal";
import { CreateRoomModal } from "./CreateRoomModal";

interface ExploreMoreViewProps {
  onBackToLobby?: () => void;
}

export function ExploreMoreView({ onBackToLobby }: ExploreMoreViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromCreate = searchParams?.get("from") === "create";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<WatchCategory>("all");
  const [selectedContent, setSelectedContent] = useState<WatchContentItem | null>(null);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [roomContent, setRoomContent] = useState<WatchContentItem | null>(null);

  const handleBack = () => {
    if (fromCreate) {
      router.push("/hangout/watch-together/create");
    } else if (onBackToLobby) {
      onBackToLobby();
    } else {
      router.push("/hangout/watch-together");
    }
  };

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: WATCH_CATALOGUE.length };
    WATCH_CATALOGUE.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  // Filtered and searched items
  const filteredItems = useMemo(() => {
    return WATCH_CATALOGUE.filter((item) => {
      // 1. Category match
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;

      // 2. Search query match
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  return (
    <div className="flex-1 h-full bg-[#100C22] rounded-[24px] lg:rounded-[32px] flex flex-col justify-between p-3.5 sm:p-4 lg:p-5 gap-3.5 sm:gap-4 overflow-hidden relative select-none shadow-2xl border border-white/5">
      {/* Ambient Lighting Glow Orbs */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 w-[550px] h-[550px] bg-[#7655FF]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-20 w-[400px] h-[400px] bg-[#FF729E]/8 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header Bar */}
      <div className="w-full flex items-center justify-between gap-4 pb-2 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Back Button */}
          <button
            onClick={handleBack}
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 active:scale-95 border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
            aria-label="Back to Watch Together"
            title="Back to Watch Together"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-white/70">
            <span
              onClick={() => router.push("/hangout")}
              className="hover:text-white cursor-pointer transition-colors"
            >
              HANGOUT
            </span>
            <span className="text-white/40">/</span>
            <span
              onClick={() => router.push("/hangout/watch-together")}
              className="hover:text-white cursor-pointer transition-colors"
            >
              WATCH TOGETHER
            </span>
            <span className="text-white/40">/</span>
            {fromCreate ? (
              <>
                <span
                  onClick={() => router.push("/hangout/watch-together/create")}
                  className="hover:text-white cursor-pointer transition-colors"
                >
                  CREATE ROOM
                </span>
                <span className="text-white/40">/</span>
              </>
            ) : null}
            <span className="text-white font-bold text-[#A78BFA]">
              EXPLORE CONTENT
            </span>
          </div>
        </div>

        {/* Live inventory badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
          <Sparkles className="w-3.5 h-3.5 text-[#DFFF68]" />
          <span>{WATCH_CATALOGUE.length} Available Titles</span>
        </div>
      </div>

      {/* Page Title & Search / Filter Controls */}
      <div className="flex flex-col gap-3 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <span>Explore Content</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#7655FF]/30 text-[#A78BFA] border border-[#7655FF]/40">
                Lobby Catalogue
              </span>
            </h1>
            <p className="text-xs text-white/60 mt-0.5">
              Browse indie animations, short films, documentaries and creator picks available for watch parties.
            </p>
          </div>

          {/* Real-time Title / Keyword Search Bar */}
          <div className="relative w-full sm:w-72 md:w-80">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, genres, sources..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#7655FF] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition-colors"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills Row */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-2 flex-shrink-0">
            {WATCH_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-[#7655FF] text-white shadow-[0_2px_12px_rgba(118,85,255,0.45)]"
                      : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? "bg-white/20 text-white" : "bg-white/10 text-white/60"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {(searchQuery || selectedCategory !== "all") && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-[11px] font-medium text-[#DFFF68] flex items-center gap-1 transition-colors flex-shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid (Scrollable) */}
      <div className="flex-1 overflow-y-auto pr-1 min-h-0">
        {filteredItems.length === 0 ? (
          /* Empty Search / Filter State */
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 mb-3">
              <Film className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">
              No matching titles found
            </h3>
            <p className="text-xs text-white/60 max-w-sm mb-4 leading-relaxed">
              We couldn&apos;t find any titles matching &ldquo;{searchQuery}&rdquo; in {selectedCategory === "all" ? "the catalogue" : selectedCategory}. Try another keyword or reset filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-[#7655FF] hover:bg-[#8869FF] text-white text-xs font-semibold shadow-md transition-colors"
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          /* Catalogue Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 pb-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedContent(item)}
                className="rounded-2xl bg-[#16112C] border border-white/10 hover:border-[#7655FF]/60 hover:shadow-[0_8px_25px_rgba(118,85,255,0.25)] transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer group select-none relative"
              >
                {/* Poster Artwork Area */}
                <div className="relative w-full aspect-[16/10] overflow-hidden rounded-t-2xl bg-black/40">
                  <Image
                    src={item.posterUrl}
                    alt={item.title}
                    fill
                    className="object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16112C] via-transparent to-black/25 pointer-events-none" />

                  {/* Category Chip */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10.5px] font-semibold text-white/85">
                    {item.categoryLabel}
                  </span>

                  {/* Play Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/35 backdrop-blur-[2px] transition-all">
                    <div className="w-10 h-10 rounded-full bg-[#7655FF] text-white flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-transform">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Bottom Information Row */}
                <div className="p-3.5 pt-2 flex flex-col gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight truncate group-hover:text-[#DFFF68] transition-colors">
                    {item.title}
                  </h3>

                  <div className="flex items-center justify-between text-[11px] text-white/60">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.duration}
                    </span>
                    <span className="text-white/40">{item.releaseYear}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Legal / Authorised Source Policy Banner */}
      <div className="rounded-[16px] lg:rounded-[18px] bg-[#16112C]/90 border border-white/5 px-4 py-2 sm:py-2.5 flex items-center justify-between gap-3 text-xs text-white/65 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 rounded-full bg-[#DFFF68]/15 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#DFFF68]" />
          </div>
          <p className="text-[11.5px] font-medium leading-tight">
            Only content from an authorised source can be played in a room.
          </p>
        </div>
        <span className="text-[11px] text-white/40 hidden md:inline">
          Demo catalogue · Playback capability connects in future release
        </span>
      </div>

      {/* Details Modal */}
      <ContentDetailsModal
        content={selectedContent}
        onClose={() => setSelectedContent(null)}
        isSelected={roomContent?.id === selectedContent?.id}
        onSelectForRoom={(item) => {
          if (fromCreate) {
            router.push(`/hangout/watch-together/create?contentId=${item.id}`);
          } else {
            setRoomContent(item);
            setIsCreateRoomOpen(true);
          }
        }}
      />

      {/* Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateRoomOpen}
        onClose={() => setIsCreateRoomOpen(false)}
        selectedContent={roomContent}
      />
    </div>
  );
}
