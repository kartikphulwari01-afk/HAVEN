"use client";

import React from "react";
import Image from "next/image";
import { Eye, Play, Heart, MessageCircle } from "lucide-react";
import { ProfilePost, ProfileTab } from "@/types/profile";

interface ProfileMediaGridProps {
  posts: ProfilePost[];
  activeTab: ProfileTab;
  onPostClick: (post: ProfilePost) => void;
}

export function ProfileMediaGrid({
  posts,
  activeTab,
  onPostClick,
}: ProfileMediaGridProps) {
  if (posts.length === 0) {
    return (
      <div className="w-full py-12 flex flex-col items-center justify-center bg-[#171025] border border-[#382361]/60 rounded-[20px] text-center select-none">
        <p className="text-sm font-bold text-white mb-1">No items yet</p>
        <p className="text-xs text-[#A294C7]">
          Nothing has been posted in this section yet.
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full select-none"
      aria-label="Profile Media Grid"
    >
      {posts.map((post) => (
        <div
          key={post.id}
          onClick={() => onPostClick(post)}
          className="relative aspect-[1.38/1] rounded-[20px] overflow-hidden border border-[#382361]/80 hover:border-purple-400 shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:shadow-[0_4px_20px_rgba(139,53,255,0.4)] group cursor-pointer transition-all duration-300"
          title={post.title}
        >
          {/* Main Visual Image */}
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          {/* Vignette / Bottom Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

          {/* Top-Right Reel or Highlight Badge if applicable */}
          {post.type === "reel" && (
            <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 backdrop-blur-xs flex items-center justify-center text-white border border-white/20">
              <Play className="w-3 h-3 fill-white ml-0.5" />
            </div>
          )}

          {/* Bottom Views Counter (Eye + Count) */}
          <div className="absolute bottom-2 left-2.5 z-10 flex items-center gap-1.5 text-white text-[11px] font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            <Eye className="w-3.5 h-3.5 text-purple-300" />
            <span>{post.views}</span>
          </div>

          {/* Hover Likes & Comments reveal */}
          <div className="absolute bottom-2 right-2.5 z-10 flex items-center gap-2 text-white text-[10.5px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-pink-400 fill-pink-400" />
              {post.likes}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3 text-purple-300" />
              {post.comments}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
