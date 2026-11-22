"use client";

import { useState, useEffect } from "react";
import {
  SparkPreferences,
  DEFAULT_SPARK_PREFERENCES,
  SparkLookingFor,
} from "@/types/spark";

const STORAGE_KEY = "haven_spark_preferences_v1";

export function loadSparkPreferences(): SparkPreferences {
  if (typeof window === "undefined") return DEFAULT_SPARK_PREFERENCES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SPARK_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SPARK_PREFERENCES,
      ...parsed,
    };
  } catch (e) {
    console.error("Failed to parse spark preferences from storage", e);
    return DEFAULT_SPARK_PREFERENCES;
  }
}

export function saveSparkPreferences(prefs: SparkPreferences): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error("Failed to save spark preferences to storage", e);
  }
}

export function useSparkPreferences() {
  const [preferences, setPreferencesState] = useState<SparkPreferences>(DEFAULT_SPARK_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const initial = loadSparkPreferences();
    setPreferencesState(initial);
    setIsLoaded(true);
  }, []);

  const updatePreferences = (updater: (prev: SparkPreferences) => SparkPreferences) => {
    setPreferencesState((prev) => {
      const next = updater(prev);
      saveSparkPreferences(next);
      return next;
    });
  };

  const toggleInterest = (interest: string) => {
    updatePreferences((prev) => {
      const exists = prev.interests.includes(interest);
      const nextInterests = exists
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: nextInterests };
    });
  };

  const addCustomInterest = (newInterest: string) => {
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    updatePreferences((prev) => {
      // Check case-insensitive duplicate
      const alreadyHas =
        prev.interests.some((i) => i.toLowerCase() === trimmed.toLowerCase()) ||
        prev.customInterests.some((i) => i.toLowerCase() === trimmed.toLowerCase());
      if (alreadyHas) return prev;

      return {
        ...prev,
        customInterests: [...prev.customInterests, trimmed],
        interests: [...prev.interests, trimmed],
      };
    });
  };

  const setLookingFor = (lookingFor: SparkLookingFor) => {
    updatePreferences((prev) => ({ ...prev, lookingFor }));
  };

  const setLanguage = (language: string) => {
    updatePreferences((prev) => ({ ...prev, language }));
  };

  const setAgeRange = (ageRange: string) => {
    updatePreferences((prev) => ({ ...prev, ageRange }));
  };

  const setVibe = (vibe: string) => {
    updatePreferences((prev) => ({ ...prev, vibe }));
  };

  const resetPreferences = () => {
    setPreferencesState(DEFAULT_SPARK_PREFERENCES);
    saveSparkPreferences(DEFAULT_SPARK_PREFERENCES);
  };

  return {
    preferences,
    isLoaded,
    toggleInterest,
    addCustomInterest,
    setLookingFor,
    setLanguage,
    setAgeRange,
    setVibe,
    resetPreferences,
  };
}
