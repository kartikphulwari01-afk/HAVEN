"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Camera, Check } from "lucide-react";
import { UserProfile } from "@/types/profile";

interface EditProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (updatedProfile: Partial<UserProfile>) => void;
}

export function EditProfileModal({
  isOpen,
  profile,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [about, setAbout] = useState(profile.about);
  const [location, setLocation] = useState(profile.location);
  const [organization, setOrganization] = useState(profile.organization);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [coverImage, setCoverImage] = useState(profile.coverImage);

  if (!isOpen) return null;

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(URL.createObjectURL(file));
    }
  };

  const handleCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      handle,
      bio,
      about,
      location,
      organization,
      avatar,
      coverImage,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#171025] border border-[#382361] rounded-[26px] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(139,53,255,0.2)] max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#311E52] mb-4">
          <h2 className="text-base font-black text-white tracking-tight">
            Edit Profile
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#1F1438] hover:bg-[#8B35FF] text-[#A294C7] hover:text-white flex items-center justify-center transition-colors focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover & Avatar Preview */}
          <div className="relative rounded-[18px] overflow-hidden border border-[#382361] h-32 group">
            <Image
              src={coverImage}
              alt="Cover preview"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
            <label className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold cursor-pointer flex items-center gap-1.5 transition-all">
              <Camera className="w-3.5 h-3.5 text-purple-300" />
              <span>Change Cover</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverFile}
                className="hidden"
              />
            </label>

            {/* Overlapping Avatar */}
            <div className="absolute bottom-2 left-4 flex items-center gap-3">
              <div className="relative w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#8B35FF] to-[#D946EF]">
                <div className="w-full h-full rounded-full overflow-hidden relative">
                  <Image
                    src={avatar}
                    alt="Avatar preview"
                    fill
                    className="object-cover"
                  />
                </div>
                <label className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1F1438] border border-[#8B35FF] text-white flex items-center justify-center cursor-pointer hover:bg-[#8B35FF] transition-all">
                  <Camera className="w-3 h-3" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Name & Handle */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
                Handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Headline / Bio */}
          <div>
            <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
              Bio / Headline
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none resize-none leading-relaxed"
            />
          </div>

          {/* About Me */}
          <div>
            <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
              About Me
            </label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              rows={3}
              className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Location & Organization */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#A294C7] uppercase tracking-wider mb-1">
                Institution / Company
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full bg-[#1F1438] border border-[#482B7D] focus:border-purple-400 rounded-[14px] px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#311E52]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-[#1F1438] hover:bg-[#2A1B4E] text-[#A294C7] hover:text-white text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#8B35FF] to-[#A94DFF] hover:brightness-110 text-white text-xs font-bold shadow-[0_4px_16px_rgba(139,53,255,0.4)] transition-all"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
