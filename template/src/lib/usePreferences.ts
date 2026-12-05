import { createContext, useContext } from 'react';
import type { Locale, StylePreset, Theme } from './preferences';

export type PreferencesContextValue = {
  theme: Theme;
  locale: Locale;
  stylePreset?: StylePreset;
  toggleTheme: () => void;
  toggleLocale: () => void;
  setStylePreset?: (style: StylePreset) => void;
};

export const PreferencesContext = createContext<PreferencesContextValue | null>(
  null,
);

export function usePreferences(): PreferencesContextValue {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return value;
}
