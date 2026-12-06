import { useEffect, useState, type ReactNode } from 'react';
import {
  clearStoredTheme,
  getStyleDefaultTheme,
  isStylePreset,
  readLocaleFromDocument,
  readStoredStyle,
  readStoredTheme,
  readStyleFromDocument,
  readThemeFromDocument,
  setLocale,
  setStylePreset as applyStylePreset,
  setTheme,
  type Locale,
  type StylePreset,
  type Theme,
} from './preferences';
import {
  applyTableDensity,
  loadWorkspaceSettings,
  workspaceSettingsStorageKey,
} from './settings-store';
import { PreferencesContext } from './usePreferences';

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState<Theme>(readThemeFromDocument);
  const [stylePreset, updateStylePreset] = useState<StylePreset>(
    readStyleFromDocument,
  );

  useEffect(() => {
    applyTableDensity(loadWorkspaceSettings().density);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === workspaceSettingsStorageKey) {
        applyTableDensity(loadWorkspaceSettings().density);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);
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

  useEffect(() => {
    const handlePopState = () => {
      const styleParam = new URLSearchParams(window.location.search).get(
        'style',
      );
      const next: StylePreset = isStylePreset(styleParam)
        ? styleParam
        : (readStoredStyle() ?? 'default');
      applyStylePreset(next, false);
      updateStylePreset(next);
      if (!readStoredTheme()) {
        const signatureTheme = getStyleDefaultTheme(next);
        const resolvedTheme: Theme =
          signatureTheme ??
          (window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
            ? 'dark'
            : 'light');
        setTheme(resolvedTheme, false);
        updateTheme(resolvedTheme);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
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

  function setStylePreset(next: StylePreset) {
    applyStylePreset(next);
    updateStylePreset(next);
    clearStoredTheme();
    const signatureTheme = getStyleDefaultTheme(next);
    const resolvedTheme: Theme =
      signatureTheme ??
      (window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
        ? 'dark'
        : 'light');
    setTheme(resolvedTheme, false);
    updateTheme(resolvedTheme);

    const url = new URL(window.location.href);
    if (url.searchParams.has('style')) {
      if (next === 'default') {
        url.searchParams.delete('style');
      } else {
        url.searchParams.set('style', next);
      }
      window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
  }

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        locale,
        stylePreset,
        toggleTheme,
        toggleLocale,
        setStylePreset,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
