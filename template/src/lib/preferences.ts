export type Theme = 'light' | 'dark';
export type Locale = 'zh-CN' | 'en';

const themeKey = 'w-frontend:theme';
const localeKey = 'w-frontend:locale';

export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(themeKey);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function readThemeFromDocument(): Theme {
  return document.documentElement.dataset.wTheme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme: Theme, persist = true): void {
  document.documentElement.dataset.wTheme = theme;

  if (persist) {
    try {
      window.localStorage.setItem(themeKey, theme);
    } catch {
      return;
    }
  }
}

export function readLocaleFromDocument(): Locale {
  return document.documentElement.dataset.wLocale === 'en' ? 'en' : 'zh-CN';
}

export function getLocaleTargetLabel(locale: Locale): string {
  return locale === 'zh-CN' ? 'English' : '简体中文';
}

export function setLocale(locale: Locale): void {
  const root = document.documentElement;
  root.dataset.wLocale = locale;
  root.lang = locale;

  const titleElement = document.querySelector('title');
  const localizedTitle =
    locale === 'en'
      ? titleElement?.dataset.wTitleEn
      : titleElement?.dataset.wTitleZhCn;

  if (localizedTitle) {
    document.title = localizedTitle;
  }

  try {
    window.localStorage.setItem(localeKey, locale);
  } catch {
    // Ignore storage failures in restricted contexts
  }

  try {
    if (window.location?.search) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', locale);
        window.history?.replaceState?.(null, '', url.toString());
      }
    }
  } catch {
    return;
  }
}
