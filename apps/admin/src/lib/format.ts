import i18n from './i18n';

// Numbers and dates follow the active language (separators, symbol placement, month names: German gets a decimal
// comma, Arabic its own month names; CLDR gives `ar` Western digits). Formatters are built once per language and reused.
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, make: () => T): T {
  const hit = cache.get(key);
  if (hit) {
    return hit as T;
  }
  const made = make();
  cache.set(key, made);
  return made;
}

/**
 * An amount in yuan (the mock data's currency), written the active language's way. The currency symbol is wrapped in a
 * first-strong isolate (FSI … PDI): Arabic writes `51.65 CN¥`, and in a right-to-left line the trailing `¥` (a neutral
 * after the Latin `CN`) would otherwise land on the far side and read `¥CN`. For display only; never write it to a file.
 */
export function formatMoney(value: number) {
  const language = i18n.language;
  return cached(`money:${language}`, () => new Intl.NumberFormat(language, { style: 'currency', currency: 'CNY' }))
    .formatToParts(value)
    .map((part) => (part.type === 'currency' ? `\u2068${part.value}\u2069` : part.value))
    .join('');
}

/** A count, with the active language's digits and grouping; `fractionDigits` fixes the decimals ("0.00", "0,00"). */
export function formatNumber(value: number, fractionDigits?: number) {
  const language = i18n.language;
  const digits =
    fractionDigits === undefined
      ? {}
      : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };
  return cached(`number:${language}:${fractionDigits ?? ''}`, () => new Intl.NumberFormat(language, digits)).format(
    value,
  );
}

/** Short date + time, like "Oct 7, 14:30" in English: Koi writes dates short (docs/spec/README.md), in each language's form. */
export function formatDateTime(ts: number) {
  const language = i18n.language;
  return cached(
    `datetime:${language}`,
    () =>
      new Intl.DateTimeFormat(language, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
  ).format(ts);
}

/**
 * Sortable, Excel-friendly `2026-01-18 10:58:15`; also what the CSV export writes and the import parses. A technical
 * format, the same in every language: show it in a `TechText` so a right-to-left page doesn't swap the date and the
 * time around the space.
 */
export function formatDateTimeFull(ts: number) {
  const d = new Date(ts);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
