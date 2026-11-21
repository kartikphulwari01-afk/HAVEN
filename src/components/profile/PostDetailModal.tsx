"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Heart, MessageCircle, Share2, Eye, Send } from "lucide-react";
import { ProfilePost, UserProfile } from "@/types/profile";

interface PostDetailModalProps {
  post: ProfilePost | null;
  profile: UserProfile;
  onClose: () => void;
  onLikeToggle?: (postId: string) => void;
}

export function PostDetailModal({
  post,
  profile,
  onClose,
  onLikeToggle,
}: PostDetailModalProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post?.likes || 0);
  const [comments, setComments] = useState<string[]>([
    "Insane lighting in this one! 🔥",
    "Zoro looks unreal bro 🗡️",
  ]);
  const [newComment, setNewComment] = useState("");

  if (!post) return null;

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    onLikeToggle?.(post.id);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      setComments([...comments, newComment.trim()]);
      setNewComment("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#171025] border border-[#382361] rounded-[26px] overflow-hidden shadow-[0_15px_50px_rgba(0,0,0,0.8),0_0_35px_rgba(139,53,255,0.25)] flex flex-col md:flex-row max-h-[85vh]">
        {/* Left Side: Post Artwork */}
        <div className="relative flex-1 bg-black min-h-[260px] md:min-h-[420px] flex items-center justify-center">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-contain"
          />

          {/* Views count pill */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-purple-300" />
            <span>{post.views} views</span>
          </div>
        </div>

        {/* Right Side: Creator info, caption, comments */}
        <div className="w-full md:w-72 bg-[#171025] p-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#311E52]">
          {/* Top creator row */}
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#311E52]">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-purple-400">
                  <Image
                    src={profile.avatar}
                    alt={profile.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block leading-tight">
                    {profile.name}
                  </span>
                  <span className="text-[10px] text-[#A294C7] block leading-none">
                    {profile.handle}
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-[#1F1438] hover:bg-[#8B35FF] text-[#A294C7] hover:text-white flex items-center justify-center transition-colors focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Title / Caption */}
            <div className="py-3 border-b border-[#311E52]">
              <h3 className="text-sm font-bold text-white">{post.title}</h3>
              <span className="text-[10px] text-purple-300 font-medium block mt-0.5">
                {post.category} • {post.createdAt}
              </span>
            </div>

            {/* Comments list */}
            <div className="py-2 space-y-2 max-h-40 overflow-y-auto no-scrollbar">
              {comments.map((c, i) => (
                <div key={i} className="text-[11px] bg-[#1F1438] p-2 rounded-xl">
                  <span className="text-purple-300 font-bold block text-[10px]">
                    User_{i + 1}
                  </span>
                  <p className="text-white mt-0.5">{c}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom actions & comment input */}
          <div className="pt-3 border-t border-[#311E52]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLike}
                  className="flex items-center gap-1 text-xs font-bold text-white hover:text-pink-400 transition-colors focus:outline-none"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isLiked ? "text-pink-500 fill-pink-500" : "text-white"
                    }`}
                  />
                  <span>{likesCount}</span>
                </button>
                <div className="flex items-center gap-1 text-xs font-bold text-white">
                  <MessageCircle className="w-4 h-4 text-purple-300" />
                  <span>{comments.length}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Post link copied to clipboard!");
                }}
                className="text-[#A294C7] hover:text-white transition-colors"
                title="Share Post"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-[#1F1438] border border-[#482B7D] rounded-full px-3 py-1.5 text-xs text-white placeholder:text-[#A294C7] focus:outline-none"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-[#8B35FF] hover:bg-[#A94DFF] text-white flex items-center justify-center transition-colors focus:outline-none"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
