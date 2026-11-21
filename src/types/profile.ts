export type ProfileTab =
  | "posts"
  | "media"
  | "reels"
  | "highlights"
  | "collections"
  | "activity";

export interface ProfilePost {
  id: string;
  type: "image" | "video" | "reel" | "highlight";
  title: string;
  image: string;
  views: string;
  likes: number;
  comments: number;
  pinned?: boolean;
  category: string;
  createdAt: string;
}

export interface ProfileBadge {
  id: string;
  name: string;
  icon: string;
  description: string;
  rarity: "Legendary" | "Epic" | "Rare" | "Common";
  unlockedAt: string;
}

export interface ProfileFanFaveUser {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  isVerified?: boolean;
  isFave: boolean; // currently following
  fansCount: string;
}

export interface SocialLink {
  id: string;
  platform: "github" | "youtube" | "instagram" | "twitter" | "custom";
  label: string;
  url: string;
  icon?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  havenId: string;
  isVerified: boolean;
  avatar: string;
  coverImage: string;
  bio: string;
  about: string;
  location: string;
  organization: string;
  presence: "Online" | "Away" | "Offline";
  joinDate: string;
  stats: {
    postsCount: number;
    fansCount: string;
    fansNumeric: number;
    favesCount: number;
  };
  streaks: {
    days: number;
    label: string;
  };
  badges: ProfileBadge[];
  currently: {
    listening: {
      title: string;
      subtitle: string;
      icon?: string;
    };
    watching: {
      title: string;
      subtitle: string;
      icon?: string;
    };
    playing: {
      title: string;
      subtitle: string;
      status: string;
      icon?: string;
    };
  };
  interests: string[];
  links: SocialLink[];
  pinnedProject: {
    title: string;
    subtitle: string;
    tag: string;
    url: string;
    image: string;
  };
}
