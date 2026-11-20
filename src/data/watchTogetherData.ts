import { WatchContentItem, WatchCategory } from "@/types/watchTogether";

export const WATCH_CATEGORIES: { id: WatchCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "short-films", label: "Short Films" },
  { id: "animation", label: "Animation" },
  { id: "documentaries", label: "Documentaries" },
  { id: "creator-picks", label: "Creator Picks" },
];

export const WATCH_CATALOGUE: WatchContentItem[] = [
  // 1. Beyond the Tide (Mockup item #1)
  {
    id: "beyond-the-tide",
    title: "Beyond the Tide",
    description:
      "A young cartographer ventures past the enchanted edge of the kingdom's sea, discovering hidden floating islands and ancient coastal sanctuaries.",
    category: "animation",
    categoryLabel: "Fantasy",
    duration: "18 min",
    durationMinutes: 18,
    posterUrl: "/images/watch/beyond_the_tide.jpg",
    source: "HAVEN Indie Animation Studio",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2025,
    isFeaturedInLobby: true,
    rating: "PG",
    videoUrl: "/videos/blue_below.mp4",
  },

  // 2. Last Train Home (Mockup item #2)
  {
    id: "last-train-home",
    title: "Last Train Home",
    description:
      "An atmospheric visual journey across a nocturnal star-lit viaduct high above rolling cloud banks, celebrating the bittersweet quiet of midnight returns.",
    category: "animation",
    categoryLabel: "Animation",
    duration: "12 min",
    durationMinutes: 12,
    posterUrl: "/images/watch/last_train_home.jpg",
    source: "Studio Nocturne / Open Creative Lab",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: true,
    rating: "G",
    videoUrl: "/videos/last_train_home.mp4",
  },

  // 3. Blue Below (Mockup item #3)
  {
    id: "blue-below",
    title: "Blue Below",
    description:
      "A deep-sea research diver encounters ancient bioluminescent sea leviathans in the uncharted Marianas Abyssal trench.",
    category: "documentaries",
    categoryLabel: "Documentary",
    duration: "24 min",
    durationMinutes: 24,
    posterUrl: "/images/watch/blue_below.jpg",
    source: "Oceanic Archive Collective",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2025,
    isFeaturedInLobby: true,
    rating: "PG",
    videoUrl: "/videos/blue_below.mp4",
  },

  // 4. Afterglow (Mockup item #4)
  {
    id: "afterglow",
    title: "Afterglow",
    description:
      "Walking through neon-drenched Tokyo alleys in the misty twilight drizzle, where memory and warm synth tones intertwine.",
    category: "short-films",
    categoryLabel: "Short film",
    duration: "9 min",
    durationMinutes: 9,
    posterUrl: "/images/watch/afterglow.jpg",
    source: "Rainy Day Films",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: true,
    rating: "PG-13",
    videoUrl: "/videos/purple_fire.mp4",
  },

  // 5. Alpine Reverie (Explore More entry)
  {
    id: "alpine-reverie",
    title: "Alpine Reverie",
    description:
      "Sweeping drone panoramas over glacial valleys, pine forests and morning mist cascading through Swiss mountain villages.",
    category: "documentaries",
    categoryLabel: "Documentary",
    duration: "31 min",
    durationMinutes: 31,
    posterUrl: "/images/roam/post_switzerland.jpg",
    source: "Highland Media Productions",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: false,
    rating: "G",
    videoUrl: "/videos/last_train_home.mp4",
  },

  // 6. Midnight Horizon (Explore More entry)
  {
    id: "Midnight Horizon",
    title: "Midnight Horizon",
    description:
      "Golden hour transitions into a glittering metropolis skyline as young dreamers reflect from urban rooftops.",
    category: "creator-picks",
    categoryLabel: "Creator Pick",
    duration: "16 min",
    durationMinutes: 16,
    posterUrl: "/images/roam/post_sunset_city.jpg",
    source: "Kartik Phulwari / HAVEN Creator Circle",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2025,
    isFeaturedInLobby: false,
    rating: "PG",
    videoUrl: "/videos/dark_abyss.mp4",
  },

  // 7. Wild Whispers (Explore More entry)
  {
    id: "wild-whispers",
    title: "Wild Whispers: Apex Predators",
    description:
      "An intimate look into the silent grace and endangered habitat of Bengal tigers deep within the misty Sundarbans mangrove forests.",
    category: "documentaries",
    categoryLabel: "Documentary",
    duration: "42 min",
    durationMinutes: 42,
    posterUrl: "/images/roam/post_tiger.jpg",
    source: "Earth Chronicles Film Trust",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2023,
    isFeaturedInLobby: false,
    rating: "PG",
    videoUrl: "/videos/wild_whispers.mp4",
  },

  // 8. The Cosy Corner (Explore More entry)
  {
    id: "the-cosy-corner",
    title: "The Cosy Corner",
    description:
      "A lo-fi visual narrative exploring late-night study sessions, hot chocolate and comforting rain taps on city windowpanes.",
    category: "animation",
    categoryLabel: "Animation",
    duration: "14 min",
    durationMinutes: 14,
    posterUrl: "/images/roam/post_cozy.jpg",
    source: "Lofi Beats & Animation Lab",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2025,
    isFeaturedInLobby: false,
    rating: "G",
    videoUrl: "/videos/last_train_home.mp4",
  },

  // 9. Dawn on the Horizon (Explore More entry)
  {
    id: "dawn-horizon",
    title: "Dawn on the Horizon",
    description:
      "An adventurous pirate crew gazes across endless azure oceans under a golden sunrise, dreaming of liberty and ancient treasure.",
    category: "animation",
    categoryLabel: "Animation",
    duration: "21 min",
    durationMinutes: 21,
    posterUrl: "/images/roam/post_onepiece.jpg",
    source: "Sea Horizon Animation",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: false,
    rating: "PG",
    videoUrl: "/videos/blue_below.mp4",
  },

  // 10. Neon Pulse (Explore More entry)
  {
    id: "neon-pulse",
    title: "Neon Pulse",
    description:
      "Retro arcade vibes, analog synthesizers, and the rise of cyber culture in the late 1980s.",
    category: "creator-picks",
    categoryLabel: "Creator Pick",
    duration: "19 min",
    durationMinutes: 19,
    posterUrl: "/images/neon_room.jpg",
    source: "Synthwave Collective",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2025,
    isFeaturedInLobby: false,
    rating: "PG-13",
    videoUrl: "/videos/purple_fire.mp4",
  },

  // 11. Pixel Gladiators (Explore More entry)
  {
    id: "pixel-gladiators",
    title: "Pixel Gladiators: Esports Roots",
    description:
      "From lan party basements to world stage arenas: the evolution of competitive teamwork and community-driven tournaments.",
    category: "short-films",
    categoryLabel: "Short film",
    duration: "27 min",
    durationMinutes: 27,
    posterUrl: "/images/communities/gaming_banner.jpg",
    source: "HAVEN Gaming Zone",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: false,
    rating: "PG",
    videoUrl: "/videos/purple_fire.mp4",
  },

  // 12. Golden Shores (Explore More entry)
  {
    id: "golden-shores",
    title: "Golden Shores",
    description:
      "A serene meditation on coastal tides, summer sunsets and friends gathering along the evening surf.",
    category: "short-films",
    categoryLabel: "Short film",
    duration: "11 min",
    durationMinutes: 11,
    posterUrl: "/images/beach.jpg",
    source: "Sun & Salt Independent Media",
    isPlayable: false,
    availabilityNotice:
      "Demo preview entry. Synchronized watch-room streaming is scheduled for upcoming phase.",
    releaseYear: 2024,
    isFeaturedInLobby: false,
    rating: "G",
    videoUrl: "/videos/blue_below.mp4",
  },
];

export const HAVEN_FRIENDS_LIST = [
  {
    id: "aarav",
    name: "Aarav",
    avatar: "/images/aarav.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "riya",
    name: "Riya",
    avatar: "/images/riya.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "ishita",
    name: "Ishita",
    avatar: "/images/ishita.jpg",
    status: "in-room" as const,
    statusText: "In a room",
  },
  {
    id: "ritvik",
    name: "Ritvik",
    avatar: "/images/ritvik.jpg",
    status: "offline" as const,
    statusText: "Offline · 2h ago",
  },
  {
    id: "alex",
    name: "Alex",
    avatar: "/images/alex.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "maya",
    name: "Maya",
    avatar: "/images/maya.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "aaryan",
    name: "Aaryan",
    avatar: "/images/roam/aaryan.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "aditya",
    name: "Aditya",
    avatar: "/images/roam/aditya.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "karan",
    name: "Karan",
    avatar: "/images/roam/karan.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "shreya",
    name: "Shreya",
    avatar: "/images/roam/shreya.jpg",
    status: "online" as const,
    statusText: "Online",
  },
  {
    id: "saksham",
    name: "Saksham",
    avatar: "/images/roam/saksham.jpg",
    status: "offline" as const,
    statusText: "Offline · 4h ago",
  },
  {
    id: "sana",
    name: "Sana",
    avatar: "/images/roam/sana.jpg",
    status: "offline" as const,
    statusText: "Offline · 1d ago",
  },
  {
    id: "ritika",
    name: "Ritika",
    avatar: "/images/roam/ritika.jpg",
    status: "in-room" as const,
    statusText: "In a room",
  },
  {
    id: "madhav",
    name: "Madhav",
    avatar: "/images/roam/madhav.jpg",
    status: "offline" as const,
    statusText: "Offline · 5h ago",
  },
  {
    id: "zoya",
    name: "Zoya",
    avatar: "/images/roam/aesthetic7.jpg",
    status: "offline" as const,
    statusText: "Offline · yesterday",
  },
  {
    id: "dev",
    name: "Dev",
    avatar: "/images/roam/kartik.jpg",
    status: "offline" as const,
    statusText: "Offline · 3d ago",
  },
  {
    id: "ananya",
    name: "Ananya",
    avatar: "/images/roam/shreya.jpg",
    status: "offline" as const,
    statusText: "Offline · 2h ago",
  },
  {
    id: "kabir",
    name: "Kabir",
    avatar: "/images/roam/aditya.jpg",
    status: "offline" as const,
    statusText: "Offline · 6h ago",
  },
  {
    id: "tara",
    name: "Tara",
    avatar: "/images/maya.jpg",
    status: "offline" as const,
    statusText: "Offline · 1h ago",
  },
  {
    id: "rohan",
    name: "Rohan",
    avatar: "/images/roam/aaryan.jpg",
    status: "offline" as const,
    statusText: "Offline · yesterday",
  },
  {
    id: "priya",
    name: "Priya",
    avatar: "/images/roam/ritika.jpg",
    status: "offline" as const,
    statusText: "Offline · 5d ago",
  },
  {
    id: "vikram",
    name: "Vikram",
    avatar: "/images/roam/karan.jpg",
    status: "offline" as const,
    statusText: "Offline · 3h ago",
  },
  {
    id: "tanvi",
    name: "Tanvi",
    avatar: "/images/riya.jpg",
    status: "offline" as const,
    statusText: "Offline · 1w ago",
  },
  {
    id: "meera",
    name: "Meera",
    avatar: "/images/ishita.jpg",
    status: "offline" as const,
    statusText: "Offline · 2d ago",
  },
];

