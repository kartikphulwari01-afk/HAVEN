export type SparkLookingFor = "Dating" | "Friendship" | "Casual Chat";

export interface SparkPreferences {
  interests: string[];
  customInterests: string[];
  lookingFor: SparkLookingFor;
  language: string;
  ageRange: string;
  vibe: string;
}

export const DEFAULT_SPARK_PREFERENCES: SparkPreferences = {
  interests: ["Anime", "Gaming"],
  customInterests: [],
  lookingFor: "Friendship",
  language: "English",
  ageRange: "18 – 24",
  vibe: "Chill & Fun",
};

export const INITIAL_INTEREST_OPTIONS = [
  "Anime",
  "Gaming",
  "Music",
  "Movies",
  "Tech",
  "Coding",
  "Art",
  "Photography",
  "Editing",
];

export const LOOKING_FOR_OPTIONS: Array<{
  id: SparkLookingFor;
  label: string;
  icon: "heart" | "users" | "chat";
}> = [
  { id: "Dating", label: "Dating", icon: "heart" },
  { id: "Friendship", label: "Friendship", icon: "users" },
  { id: "Casual Chat", label: "Casual Chat", icon: "chat" },
];

export const LANGUAGE_OPTIONS = [
  "English",
  "Hindi",
  "Hinglish",
  "Spanish",
  "French",
  "German",
  "Japanese",
];

export const AGE_RANGE_OPTIONS = [
  "18 – 24",
  "25 – 30",
  "31 – 35",
  "36 – 45",
  "46+",
];

export const VIBE_OPTIONS = [
  "Chill & Fun",
  "Adventurous",
  "Creative",
  "Introverted",
  "Extroverted",
  "Deep Conversations",
  "Spontaneous",
];
