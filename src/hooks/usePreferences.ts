import { UserPreferences } from "../types";
import { useLocalStorage } from "./useLocalStorage";

const STORAGE_KEY = "userPreferences";

const defaultPreferences: UserPreferences = {
  snapshotFilter: "changed",
  trendRange: "30",
};

export const usePreferences = () => {
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    STORAGE_KEY,
    defaultPreferences
  );

  const updatePreferences = (updates: Partial<UserPreferences>) => {
    setPreferences({ ...preferences, ...updates });
  };

  return {
    preferences,
    setPreferences,
    updatePreferences,
  };
};