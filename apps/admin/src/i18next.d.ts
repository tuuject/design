import type { TranslationCatalog } from './locales/resources';

// Typed keys: `t('shell.home')` is checked against the Chinese source catalog, and a key that doesn't exist fails tsc.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: {
      translation: TranslationCatalog;
    };
  }
}
