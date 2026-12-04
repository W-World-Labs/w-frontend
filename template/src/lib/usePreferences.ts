import { createContext, useContext } from 'react';
import type { Locale, Theme } from './preferences';

export type PreferencesContextValue = {
  theme: Theme;
  locale: Locale;
  toggleTheme: () => void;
  toggleLocale: () => void;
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
