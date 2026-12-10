export interface NicolasPreferences {
  assistantEnabled: boolean;
  popupsEnabled: boolean;
  onboardingCompleted: boolean;
  dismissedPageTips: string[];
}

export const NICOLAS_STORAGE_KEY = "nicolas_preferences";
export const DEFAULT_NICOLAS_PREFERENCES: NicolasPreferences = {
  assistantEnabled: true,
  popupsEnabled: true,
  onboardingCompleted: false,
  dismissedPageTips: [],
};

export function parseNicolasPreferences(stored: string | null): NicolasPreferences {
  try {
    const value = stored ? JSON.parse(stored) : {};
    return {
      assistantEnabled: typeof value?.assistantEnabled === "boolean" ? value.assistantEnabled : true,
      popupsEnabled: typeof value?.popupsEnabled === "boolean" ? value.popupsEnabled : true,
      onboardingCompleted: value?.onboardingCompleted === true,
      dismissedPageTips: Array.isArray(value?.dismissedPageTips) ? value.dismissedPageTips.filter((path: unknown) => typeof path === "string") : [],
    };
  } catch { return { ...DEFAULT_NICOLAS_PREFERENCES }; }
}