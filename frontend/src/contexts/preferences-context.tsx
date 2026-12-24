import type { ViewMode } from "@/components/explain/HeatmapComparison";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "breastcare-preferences-v1";

export interface UserPreferences {
  defaultGradCamMode: ViewMode;
}

const DEFAULT_PREFS: UserPreferences = {
  defaultGradCamMode: "overlay",
};

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const validModes: ViewMode[] = [
      "original",
      "heatmap",
      "overlay",
      "side-by-side",
    ];
    return {
      defaultGradCamMode:
        parsed.defaultGradCamMode &&
        validModes.includes(parsed.defaultGradCamMode)
          ? parsed.defaultGradCamMode
          : DEFAULT_PREFS.defaultGradCamMode,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

interface PreferencesContextValue {
  preferences: UserPreferences;
  setDefaultGradCamMode: (mode: ViewMode) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined,
);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadPreferences(),
  );

  const persist = useCallback((next: UserPreferences) => {
    setPreferences(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota issues
    }
  }, []);

  const setDefaultGradCamMode = useCallback(
    (mode: ViewMode) => {
      persist({ ...preferences, defaultGradCamMode: mode });
    },
    [persist, preferences],
  );

  const resetPreferences = useCallback(() => {
    persist(DEFAULT_PREFS);
  }, [persist]);

  return (
    <PreferencesContext.Provider
      value={{ preferences, setDefaultGradCamMode, resetPreferences }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
