export type Theme = 'light' | 'dark';
export type Locale = 'zh-CN' | 'en';
export type StylePreset =
  | 'default'
  | 'obsidian'
  | 'editorial'
  | 'swiss'
  | 'glass'
  | 'terminal'
  | 'botanical'
  | 'brutalist'
  | 'atelier'
  | 'nordic'
  | 'cyber'
  | 'terracotta'
  | 'blueprint'
  | 'pastel'
  | 'zen'
  | 'quant'
  | 'solarpunk';

export const STYLE_PRESETS: {
  id: StylePreset;
  defaultTheme?: Theme;
  label: { 'zh-CN': string; en: string };
}[] = [
  { id: 'default', label: { 'zh-CN': 'W 默认', en: 'W Default' } },
  {
    id: 'obsidian',
    defaultTheme: 'dark',
    label: { 'zh-CN': '01 暗夜指令', en: '01 Obsidian' },
  },
  {
    id: 'editorial',
    defaultTheme: 'light',
    label: { 'zh-CN': '02 纸墨画廊', en: '02 Editorial' },
  },
  {
    id: 'swiss',
    defaultTheme: 'light',
    label: { 'zh-CN': '03 瑞士蓝格', en: '03 Swiss Bento' },
  },
  {
    id: 'glass',
    defaultTheme: 'dark',
    label: { 'zh-CN': '04 空间流体', en: '04 Spatial Glass' },
  },
  {
    id: 'terminal',
    defaultTheme: 'dark',
    label: { 'zh-CN': '05 终端极客', en: '05 Terminal' },
  },
  {
    id: 'botanical',
    defaultTheme: 'light',
    label: { 'zh-CN': '06 森系自然', en: '06 Botanical' },
  },
  {
    id: 'brutalist',
    defaultTheme: 'light',
    label: { 'zh-CN': '07 工业硬朗', en: '07 Brutalist' },
  },
  {
    id: 'atelier',
    defaultTheme: 'dark',
    label: { 'zh-CN': '08 暖金黑曜', en: '08 Atelier' },
  },
  {
    id: 'nordic',
    defaultTheme: 'light',
    label: { 'zh-CN': '09 极简北欧', en: '09 Nordic' },
  },
  {
    id: 'cyber',
    defaultTheme: 'dark',
    label: { 'zh-CN': '10 赛博霓虹', en: '10 Cyber' },
  },
  {
    id: 'terracotta',
    defaultTheme: 'light',
    label: { 'zh-CN': '11 陶土工艺', en: '11 Terracotta' },
  },
  {
    id: 'blueprint',
    defaultTheme: 'dark',
    label: { 'zh-CN': '12 蓝图工程', en: '12 Blueprint' },
  },
  {
    id: 'pastel',
    defaultTheme: 'light',
    label: { 'zh-CN': '13 柔雾粉彩', en: '13 Pastel' },
  },
  {
    id: 'zen',
    defaultTheme: 'light',
    label: { 'zh-CN': '14 日式禅墨', en: '14 Zen' },
  },
  {
    id: 'quant',
    defaultTheme: 'dark',
    label: { 'zh-CN': '15 金融终端', en: '15 Quant' },
  },
  {
    id: 'solarpunk',
    defaultTheme: 'light',
    label: { 'zh-CN': '16 太阳朋克', en: '16 Solarpunk' },
  },
];

export function getStyleDefaultTheme(style: StylePreset): Theme | null {
  return (
    STYLE_PRESETS.find((preset) => preset.id === style)?.defaultTheme ?? null
  );
}

const validStyleSet = new Set<string>(STYLE_PRESETS.map((s) => s.id));

const themeKey = 'w-frontend:theme';
const localeKey = 'w-frontend:locale';
const styleKey = 'w-frontend:style';

export function isStylePreset(
  value: string | null | undefined,
): value is StylePreset {
  return typeof value === 'string' && validStyleSet.has(value);
}

export function readStyleFromDocument(): StylePreset {
  const val = document.documentElement.dataset.wStyle;
  return isStylePreset(val) ? val : 'default';
}

export function readStoredStyle(): StylePreset | null {
  try {
    const value = window.localStorage.getItem(styleKey);
    return isStylePreset(value) ? value : null;
  } catch {
    return null;
  }
}

export function getPreservedSearch(
  searchStr: string,
): Record<string, string> | undefined {
  const params = new URLSearchParams(searchStr);
  const langParam = params.get('lang');
  const styleParam = params.get('style');
  if (!langParam && !styleParam) {
    return undefined;
  }
  return {
    ...(langParam ? { lang: langParam } : {}),
    ...(styleParam ? { style: styleParam } : {}),
  };
}

export function setStylePreset(style: StylePreset, persist = true): void {
  document.documentElement.dataset.wStyle = style;

  if (persist) {
    try {
      window.localStorage.setItem(styleKey, style);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  try {
    if (window.location?.search) {
      const url = new URL(window.location.href);
      if (
        url.searchParams.has('style') &&
        url.searchParams.get('style') !== style
      ) {
        url.searchParams.set('style', style);
        window.history?.replaceState?.(
          window.history.state,
          '',
          url.toString(),
        );
      }
    }
  } catch {
    return;
  }
}

export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(themeKey);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function clearStoredTheme(): void {
  try {
    window.localStorage.removeItem(themeKey);
  } catch {
    return;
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
