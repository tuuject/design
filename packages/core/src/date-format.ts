import type { WeekStart } from './date-time.js';

/** How the date and time pickers write in one language. */
export interface DateFormats {
  /** "2026年10月7日", "Oct 7, 2026" */
  date(d: Date): string;
  /** "09:30": always the 24-hour clock, like the pickers' columns. */
  time(d: Date): string;
  /** "2026年10月7日 09:30" */
  dateTime(d: Date): string;
  /** "2026年10月7日 – 10月14日": where the year comes first, the end leaves out one it shares with the start. */
  dateRange(start: Date, end: Date): string;
  /** "2026年10月7日 09:00 – 18:00": and a day it shares, in every language. */
  dateTimeRange(start: Date, end: Date): string;
  /** "10月7日", "Oct 7" */
  monthDay(d: Date): string;
  /** "2026年10月7日星期三": a day's accessible name. */
  fullDate(d: Date): string;
  /** "2026年10月" */
  monthYear(d: Date): string;
  /** "10月", "Oct" */
  month(d: Date): string;
  /** "2026年", "2026" */
  year(d: Date): string;
  /** "7", in the language's own digits. */
  day(d: Date): string;
  /** "三", "Wed": as short as the language's seven names stay distinct. */
  weekday(d: Date): string;
  /** "09" from "09", in the language's own digits. */
  twoDigits(value: string): string;
  /** Whether the year is written before the month. */
  yearFirst: boolean;
  weekStart: WeekStart;
}

/** `Intl.Locale`'s week data, which is a method or a getter depending on the engine, and absent from some. */
interface WeekInfoLocale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}

function weekStartOf(locale: string): WeekStart {
  const l = new Intl.Locale(locale) as unknown as WeekInfoLocale;
  const first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1;
  // 1 to 7 from Monday; Sunday is 0 here.
  return (first % 7) as WeekStart;
}

/** The text without the year that leads it: "10月14日". Unchanged where the year isn't first. */
function withoutYear(format: Intl.DateTimeFormat, d: Date): string {
  const parts = format.formatToParts(d);
  return parts[0].type === 'year'
    ? parts
        .slice(2)
        .map((p) => p.value)
        .join('')
    : format.format(d);
}

function build(locale: string): DateFormats {
  // The grid is Gregorian, so the names have to be too: th-TH and fa-IR default to other calendars.
  const make = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...options });
  const date = make({ dateStyle: 'medium' });
  const time = make({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const dateTime = make({ dateStyle: 'medium', timeStyle: 'short', hourCycle: 'h23' });
  const monthDay = make({ month: 'short', day: 'numeric' });
  const full = make({ dateStyle: 'full' });
  const monthYear = make({ year: 'numeric', month: 'long' });
  const month = make({ month: 'short' });
  const year = make({ year: 'numeric' });
  // Not `{ day: 'numeric' }`, which writes "7日".
  const day = new Intl.NumberFormat(locale, { useGrouping: false });
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const narrow = make({ weekday: 'narrow' });
  const short = make({ weekday: 'short' });
  // 2026-02-01 is a Sunday, so these seven days are one of each.
  const week = Array.from({ length: 7 }, (_, i) => new Date(2026, 1, i + 1));
  const weekday = new Set(week.map((d) => narrow.format(d))).size === 7 ? narrow : short;
  const rangeEnd = (format: Intl.DateTimeFormat, start: Date, end: Date) =>
    start.getFullYear() === end.getFullYear() ? withoutYear(format, end) : format.format(end);
  const parts = monthYear.formatToParts(week[0]).map((p) => p.type);

  return {
    date: (d) => date.format(d),
    time: (d) => time.format(d),
    dateTime: (d) => dateTime.format(d),
    dateRange: (start, end) => `${date.format(start)} – ${rangeEnd(date, start, end)}`,
    dateTimeRange: (start, end) =>
      `${dateTime.format(start)} – ${
        start.toDateString() === end.toDateString() ? time.format(end) : rangeEnd(dateTime, start, end)
      }`,
    monthDay: (d) => monthDay.format(d),
    fullDate: (d) => full.format(d),
    monthYear: (d) => monthYear.format(d),
    month: (d) => month.format(d),
    year: (d) => year.format(d),
    day: (d) => day.format(d.getDate()),
    weekday: (d) => weekday.format(d),
    twoDigits: (value) => digits.format(Number(value)),
    yearFirst: parts.indexOf('year') < parts.indexOf('month'),
    weekStart: weekStartOf(locale),
  };
}

const cache = new Map<string, DateFormats>();

/** The formats for a BCP 47 tag, built once per language: an Intl formatter is slow to construct. */
export function dateFormats(locale: string): DateFormats {
  let formats = cache.get(locale);
  if (!formats) {
    formats = build(locale);
    cache.set(locale, formats);
  }
  return formats;
}
