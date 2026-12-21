/**
 * Catalog contract for the translations. Simplified Chinese (`src/locales/zh-CN/**`) is the source, as the template
 * was written in it: every other language carries every key with the same nesting and the same leaf type, so a
 * missing key, an extra key or a typo in a nested object fails `tsc` instead of silently falling back to Chinese.
 *
 * Counts are the one place a translation adds keys: a string that takes `{{count}}` is keyed `<base>_other` in the
 * source (Chinese has one plural form), and i18next looks up `<base>_<CLDR category>` for the active language
 * (`_one` in English and German; `_zero`, `_one`, `_two`, `_few` and `_many` too in Arabic). `Catalog<T>` therefore
 * allows those variants beside every `_other` key; `test/catalog.test.ts` checks each language provides exactly
 * the categories `Intl.PluralRules` gives it.
 *
 * Area files are plain object literals with no runtime import (only `import type`), so Node can load them for the
 * catalog test without a bundler.
 */

type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

/** `total_other` → `total`; any other key → never. */
type PluralBaseOf<K> = K extends `${infer Base}_other` ? Base : never;

type PluralVariants<T> = {
  readonly [K in keyof T & string as `${PluralBaseOf<K>}_${PluralCategory}`]?: string;
};

/** Every source key, same nesting, same leaf types, plus the CLDR variants of every `_other` key. */
export type Catalog<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : T[K] extends object ? Catalog<T[K]> : T[K];
} & PluralVariants<T>;
