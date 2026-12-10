import { useState, useEffect } from 'react';
import { DEFAULT_NICOLAS_PREFERENCES as DEFAULT_PREFERENCES, NICOLAS_STORAGE_KEY as STORAGE_KEY, parseNicolasPreferences, type NicolasPreferences } from '@/lib/nicolasPreferences';

export const useNicolasPreferences = () => {
  const [preferences, setPreferences] = useState<NicolasPreferences>(DEFAULT_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      try { setPreferences(parseNicolasPreferences(localStorage.getItem(STORAGE_KEY))); }
      catch { setPreferences(DEFAULT_PREFERENCES); }
    };
    sync();
    window.addEventListener('nicolas-preferences-changed', sync);
    window.addEventListener('storage', sync);
    setIsLoaded(true);
    return () => {
      window.removeEventListener('nicolas-preferences-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const savePreferences = (newPrefs: NicolasPreferences) => {
    setPreferences(newPrefs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPrefs));
      window.dispatchEvent(new Event('nicolas-preferences-changed'));
    } catch (error) {
      console.error('Error saving Nicolas preferences:', error);
    }
  };

  const toggleAssistant = (enabled: boolean) => {
    savePreferences({ ...preferences, assistantEnabled: enabled });
  };

  const togglePopups = (enabled: boolean) => {
    savePreferences({ ...preferences, popupsEnabled: enabled });
  };

  const completeOnboarding = () => {
    savePreferences({ ...preferences, onboardingCompleted: true });
  };

  const dismissPageTip = (pagePath: string) => {
    if (!preferences.dismissedPageTips.includes(pagePath)) {
      savePreferences({
        ...preferences,
        dismissedPageTips: [...preferences.dismissedPageTips, pagePath],
      });
    }
  };

  const resetOnboarding = () => {
    savePreferences({
      ...DEFAULT_PREFERENCES,
      assistantEnabled: preferences.assistantEnabled,
      popupsEnabled: preferences.popupsEnabled,
    });
  };

  return {
    preferences,
    isLoaded,
    toggleAssistant,
    togglePopups,
    completeOnboarding,
    dismissPageTip,
    resetOnboarding,
  };
};
