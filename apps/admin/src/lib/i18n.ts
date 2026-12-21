import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from '../locales/resources';

/** Where the chosen language is kept, next to `koi-admin-ui` and `koi-admin-auth`. */
export const LANGUAGE_KEY = 'koi-admin-language';

export type AppLanguage = 'zh-CN' | 'en' | 'de-DE' | 'ar';

export type TextDirection = 'ltr' | 'rtl';

export const LANGUAGES: readonly AppLanguage[] = ['zh-CN', 'en', 'de-DE', 'ar'];

/** The template's own language: the source catalog, and what an unrecognised browser language gets. */
export const DEFAULT_LANGUAGE: AppLanguage = 'zh-CN';

/** Each language named in itself, so it stays recognisable whatever the current language. */
export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  'zh-CN': '中文', // i18n-ignore: each language is named in itself
  en: 'English',
  'de-DE': 'Deutsch',
  ar: 'العربية',
};

/**
 * The one place that knows a language's writing direction. Components ask `useTextDirection()` (or Koi's
 * `useDirection()`) and never test the language themselves.
 */
const LANGUAGE_DIRECTIONS: Record<AppLanguage, TextDirection> = {
  'zh-CN': 'ltr',
  en: 'ltr',
  'de-DE': 'ltr',
  ar: 'rtl',
};

/** A stored preference, a browser language tag or `i18next.language` mapped onto a supported language. */
export function toAppLanguage(value: string | undefined): AppLanguage {
  if (value !== undefined && (LANGUAGES as readonly string[]).includes(value)) {
    return value as AppLanguage;
  }
  const lower = (value ?? '').toLowerCase();
  if (lower.startsWith('zh')) {
    return 'zh-CN';
  }
  if (lower.startsWith('en')) {
    return 'en';
  }
  if (lower.startsWith('de')) {
    return 'de-DE';
  }
  if (lower.startsWith('ar')) {
    return 'ar';
  }
  return DEFAULT_LANGUAGE;
}

/** The stored choice wins (like the theme and the nav layout), then the browser language, then Chinese. */
export function resolveInitialLanguage(): AppLanguage {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored !== null && (LANGUAGES as readonly string[]).includes(stored)) {
      return stored as AppLanguage;
    }
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
    return toAppLanguage(navigator.language);
  }
  return DEFAULT_LANGUAGE;
}

export function directionFor(language: AppLanguage): TextDirection {
  return LANGUAGE_DIRECTIONS[language];
}

/** The active language as an `AppLanguage` (react-i18next hands out `i18n.language` as a plain string). */
export function currentLanguage(language: string | undefined = i18next.language): AppLanguage {
  return toAppLanguage(language);
}

/**
 * `<html lang dir>`: `lang` for fonts, hyphenation and screen readers, `dir` for the layout (logical properties,
 * `:dir()`, bidi). Koi's DirectionProvider (`index.tsx`) tells the components the same direction; the two never
 * disagree because both follow `i18next.language`.
 */
function applyDocumentLanguage(language: AppLanguage): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.lang = language;
  document.documentElement.dir = directionFor(language);
}

void i18next.use(initReactI18next).init({
  resources,
  lng: resolveInitialLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  returnNull: false,
  // React already escapes what it renders.
  interpolation: { escapeValue: false },
});

applyDocumentLanguage(currentLanguage());
// One listener for every way the language changes (the topbar menu, the login page, tests).
i18next.on('languageChanged', () => applyDocumentLanguage(currentLanguage()));

export function setLanguage(language: AppLanguage): void {
  void i18next.changeLanguage(language);
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // Storage blocked: the choice lasts until the page reloads.
  }
}

export default i18next;
