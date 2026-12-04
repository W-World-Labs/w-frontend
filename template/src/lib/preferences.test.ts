import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getLocaleTargetLabel, setLocale } from './preferences';

const indexHtml = readFileSync(
  new URL('../../index.html', import.meta.url),
  'utf8',
);
const titleMarkup = indexHtml.match(/<title([^>]*)>([\s\S]*?)<\/title>/);
const bootstrapScript = indexHtml.match(/<script>([\s\S]*?)<\/script>/)?.[1];

if (!titleMarkup || !bootstrapScript) {
  throw new Error('The page title and locale bootstrap script are required');
}

const titleAttributes = titleMarkup[1]!;
const titleData = {
  wTitleZhCn: titleAttributes.match(/data-w-title-zh-cn="([^"]+)"/)?.[1],
  wTitleEn: titleAttributes.match(/data-w-title-en="([^"]+)"/)?.[1],
};

if (!titleData.wTitleZhCn || !titleData.wTitleEn) {
  throw new Error('Both localized page titles are required');
}

function createDocument() {
  const root = { dataset: {} as Record<string, string>, lang: '' };
  const titleElement = { dataset: titleData };
  const document = {
    documentElement: root,
    title: 'W-Frontend 应用模板',
    querySelector: () => titleElement,
  };

  return { document, root };
}

describe('locale document preferences', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses the visible next-locale name as the toggle label', () => {
    expect(getLocaleTargetLabel('zh-CN')).toBe('English');
    expect(getLocaleTargetLabel('en')).toBe('简体中文');
  });

  it('initializes the English root attributes and title from stored locale', () => {
    const { document, root } = createDocument();
    const localStorage = {
      getItem: (key: string) => (key === 'w-frontend:locale' ? 'en' : null),
    };

    runInNewContext(bootstrapScript, {
      document,
      localStorage,
      URLSearchParams,
      window: {
        matchMedia: () => ({ matches: false }),
        location: { search: '' },
      },
    });

    expect(root.dataset.wLocale).toBe('en');
    expect(root.lang).toBe('en');
    expect(document.title).toBe(titleData.wTitleEn);
  });

  it('honors the ?lang=zh-CN URL parameter over stored English locale', () => {
    const { document, root } = createDocument();
    const localStorage = {
      getItem: (key: string) => (key === 'w-frontend:locale' ? 'en' : null),
    };

    runInNewContext(bootstrapScript, {
      document,
      localStorage,
      URLSearchParams,
      window: {
        matchMedia: () => ({ matches: false }),
        location: { search: '?lang=zh-CN' },
      },
    });

    expect(root.dataset.wLocale).toBe('zh-CN');
    expect(root.lang).toBe('zh-CN');
    expect(document.title).toBe(titleData.wTitleZhCn);
  });

  it('still honors ?lang=en when localStorage throws', () => {
    const { document, root } = createDocument();
    const localStorage = {
      getItem: () => {
        throw new Error('storage blocked');
      },
    };

    runInNewContext(bootstrapScript, {
      document,
      localStorage,
      URLSearchParams,
      window: {
        matchMedia: () => ({ matches: false }),
        location: { search: '?lang=en' },
      },
    });

    expect(root.dataset.wLocale).toBe('en');
    expect(root.lang).toBe('en');
    expect(document.title).toBe(titleData.wTitleEn);
  });

  it.each([
    { locale: 'zh-CN' as const, title: titleData.wTitleZhCn },
    { locale: 'en' as const, title: titleData.wTitleEn },
  ])(
    'updates the root attributes and title for $locale',
    ({ locale, title }) => {
      const { document, root } = createDocument();
      const localStorage = { setItem: vi.fn() };
      vi.stubGlobal('document', document);
      vi.stubGlobal('window', { localStorage });

      setLocale(locale);

      expect(root.dataset.wLocale).toBe(locale);
      expect(root.lang).toBe(locale);
      expect(document.title).toBe(title);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'w-frontend:locale',
        locale,
      );
    },
  );
});
