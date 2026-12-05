import { Link, useRouterState } from '@tanstack/react-router';
import {
  getLocaleTargetLabel,
  STYLE_PRESETS,
  type StylePreset,
} from '../lib/preferences';
import { usePreferences } from '../lib/usePreferences';
import { Button } from './Button';
import { Icon } from './Icon';

const headerCopy = {
  'zh-CN': {
    navLabel: '主导航',
    routes: {
      modules: '产品模块',
      styles: '风格对比',
      admin: '后台面板',
      settings: '系统设置',
      home: '设计语言',
    },
    themeSwitchTo: '切换到',
    themeNames: { light: '浅色', dark: '深色' },
    styleLabel: '全局设计风格',
  },
  en: {
    navLabel: 'Primary navigation',
    routes: {
      modules: 'Modules',
      styles: 'Style Lab',
      admin: 'Admin Console',
      settings: 'Settings',
      home: 'Design System',
    },
    themeSwitchTo: 'Switch to',
    themeNames: { light: 'Light', dark: 'Dark' },
    styleLabel: 'Global design style',
  },
} as const;

export function SiteHeader() {
  const {
    theme,
    locale,
    stylePreset = 'default',
    toggleTheme,
    toggleLocale,
    setStylePreset,
  } = usePreferences();
  const { pathname, searchStr } = useRouterState({
    select: (state) => ({
      pathname: state.location.pathname,
      searchStr: state.location.searchStr,
    }),
  });
  const params = new URLSearchParams(searchStr);
  const langParam = params.get('lang');
  const styleParam = params.get('style');
  const preservedSearch =
    langParam || styleParam
      ? {
          ...(langParam ? { lang: langParam } : {}),
          ...(styleParam ? { style: styleParam } : {}),
        }
      : undefined;
  const copy = headerCopy[locale];
  const localeTargetLabel = getLocaleTargetLabel(locale);

  const navItems = [
    { to: '/modules' as const, label: copy.routes.modules },
    { to: '/styles' as const, label: copy.routes.styles },
    { to: '/admin' as const, label: copy.routes.admin },
    { to: '/settings' as const, label: copy.routes.settings },
    { to: '/' as const, label: copy.routes.home },
  ];

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link
          aria-label="W Frontend"
          className="brand"
          search={preservedSearch}
          to="/"
        >
          <span aria-hidden="true" className="brand__mark">
            W
          </span>
          <span className="brand__name">Frontend</span>
          <span className="brand__tag">v1</span>
        </Link>

        <nav aria-label={copy.navLabel} className="site-nav">
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? pathname === '/' || pathname === ''
                : pathname.startsWith(item.to);

            return (
              <Link
                aria-current={active ? 'page' : undefined}
                className={active ? 'site-nav__link--active' : undefined}
                key={item.to}
                search={preservedSearch}
                to={item.to}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="site-tools">
          <select
            aria-label={copy.styleLabel}
            className="tool-select"
            onChange={(e) => setStylePreset?.(e.target.value as StylePreset)}
            value={stylePreset}
          >
            {STYLE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label[locale]}
              </option>
            ))}
          </select>
          <Button
            aria-label={`${copy.themeSwitchTo} ${copy.themeNames[theme === 'light' ? 'dark' : 'light']}`}
            aria-pressed={theme === 'dark'}
            className="tool-button"
            onClick={toggleTheme}
            size="sm"
            variant="secondary"
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            <span>{copy.themeNames[theme === 'light' ? 'dark' : 'light']}</span>
          </Button>
          <Button
            aria-label={localeTargetLabel}
            className="tool-button locale-button"
            onClick={toggleLocale}
            size="sm"
            variant="secondary"
          >
            {localeTargetLabel}
          </Button>
        </div>
      </div>
    </header>
  );
}
