import { useEffect, useState, type ReactNode } from 'react';
import {
  readLocaleFromDocument,
  readStoredTheme,
  readThemeFromDocument,
  setLocale,
  setTheme,
  type Locale,
  type Theme,
} from './preferences';
import { PreferencesContext } from './usePreferences';

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState<Theme>(readThemeFromDocument);
  const [locale, updateLocale] = useState<Locale>(readLocaleFromDocument);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) {
      return;
    }

    const handleChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme()) {
        return;
      }

      const next: Theme = event.matches ? 'dark' : 'light';
      setTheme(next, false);
      updateTheme(next);
    };

    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    updateTheme(next);
  }

  function toggleLocale() {
    const next: Locale = locale === 'zh-CN' ? 'en' : 'zh-CN';
    setLocale(next);
    updateLocale(next);
  }

  return (
    <PreferencesContext.Provider
      value={{ theme, locale, toggleTheme, toggleLocale }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
