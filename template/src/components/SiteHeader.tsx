import { Link, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import {
  getLocaleTargetLabel,
  getPreservedSearch,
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
      admin: '后台面板',
      settings: '系统设置',
      home: '设计语言',
    },
    themeSwitchTo: '切换到',
    themeNames: { light: '浅色', dark: '深色' },
    styleLabel: '全局设计风格',
    stylePanelTitle: '全站设计风格（16 套 + 默认）',
    stylePanelHint: '即时作用于全站所有模块与页面',
    polarity: { dark: '深', light: '浅', auto: '随系统' },
  },
  en: {
    navLabel: 'Primary navigation',
    routes: {
      modules: 'Modules',
      admin: 'Admin Console',
      settings: 'Settings',
      home: 'Design System',
    },
    themeSwitchTo: 'Switch to',
    themeNames: { light: 'Light', dark: 'Dark' },
    styleLabel: 'Global design style',
    stylePanelTitle: 'Global Design Style (16 + Default)',
    stylePanelHint: 'Applies live across every route & module',
    polarity: { dark: 'Dark', light: 'Light', auto: 'Auto' },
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
  const [styleOpen, setStyleOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const { pathname, searchStr } = useRouterState({
    select: (state) => ({
      pathname: state.location.pathname,
      searchStr: state.location.searchStr,
    }),
  });
  const preservedSearch = getPreservedSearch(searchStr);
  const copy = headerCopy[locale];
  const localeTargetLabel = getLocaleTargetLabel(locale);
  const currentPreset =
    STYLE_PRESETS.find((preset) => preset.id === stylePreset) ??
    STYLE_PRESETS[0]!;

  useEffect(() => {
    if (!styleOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setStyleOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStyleOpen(false);
        pickerRef.current
          ?.querySelector<HTMLButtonElement>('.style-picker__trigger')
          ?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [styleOpen]);

  const navItems = [
    { to: '/modules' as const, label: copy.routes.modules },
    { to: '/admin' as const, label: copy.routes.admin },
    { to: '/settings' as const, label: copy.routes.settings },
    { to: '/' as const, label: copy.routes.home },
  ];

  function handleSelectStyle(id: StylePreset) {
    setStylePreset?.(id);
    setStyleOpen(false);
    pickerRef.current
      ?.querySelector<HTMLButtonElement>('.style-picker__trigger')
      ?.focus();
  }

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
          <div className="style-picker" ref={pickerRef}>
            <Button
              aria-expanded={styleOpen}
              aria-haspopup="true"
              aria-label={copy.styleLabel}
              className="tool-button style-picker__trigger"
              onClick={() => setStyleOpen((prev) => !prev)}
              size="sm"
              variant="secondary"
            >
              <span
                aria-hidden="true"
                className="style-swatch"
                data-swatch={currentPreset.id}
              />
              <span>{currentPreset.label[locale]}</span>
            </Button>

            {styleOpen && (
              <div
                aria-label={copy.styleLabel}
                className="style-popover"
                role="dialog"
              >
                <div className="style-popover__head">
                  <strong className="style-popover__title">
                    {copy.stylePanelTitle}
                  </strong>
                  <span className="style-popover__hint">
                    {copy.stylePanelHint}
                  </span>
                </div>
                <div className="style-popover__grid">
                  {STYLE_PRESETS.map((preset) => {
                    const active = stylePreset === preset.id;
                    const polarityText = preset.defaultTheme
                      ? copy.polarity[preset.defaultTheme]
                      : copy.polarity.auto;

                    return (
                      <button
                        aria-pressed={active}
                        className="style-option"
                        key={preset.id}
                        onClick={() => handleSelectStyle(preset.id)}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className="style-swatch"
                          data-swatch={preset.id}
                        />
                        <span className="style-option__name">
                          {preset.label[locale]}
                        </span>
                        <span className="style-option__mode">
                          {polarityText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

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
