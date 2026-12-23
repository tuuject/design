import type { ReactNode } from 'react';
import type { ChangeDetails } from './change-details.js';
import type { ControlSize } from './common.js';

// Values are wall-clock strings, the ones the platform's own date and time inputs use: '2026-10-07', '09:30',
// '2026-10-07T09:30'. They carry no time zone, so a date can't slip a day on its way through JSON or a URL, and they
// sort as plain text, which is how everything below compares them.

/** Both ends of a range, in the picker's own value format. A range is whole or `null`, never half filled. */
export interface RangeValue {
  start: string;
  end: string;
}

/** What the six pickers share: the trigger (it looks like Select) and the panel it opens. */
export interface PickerOwnProps<E = unknown> {
  /** Shown in the trigger until something is chosen. */
  placeholder?: ReactNode;
  /** sm 28px / md 36px / lg 44px, the same heights as Input and Button. Default md. */
  size?: ControlSize;
  /** Red edge, announced as invalid. Set automatically inside a Field with an error. */
  invalid?: boolean;
  disabled?: boolean;
  /** Shows the value, but the panel doesn't open. */
  readOnly?: boolean;
  /** Puts "清除" in the panel while there is a value; it sets the value to null. */
  clearable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: ChangeDetails<E>) => void;
}

/** One value: a date, a time, or both. */
export interface SingleValueProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

/** A start and an end. */
export interface RangeValueProps {
  value?: RangeValue | null;
  defaultValue?: RangeValue | null;
  onChange?: (value: RangeValue | null) => void;
}

/** 0 is Sunday. */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** The pickers with a calendar. */
export interface CalendarOwnProps {
  /** Days that can't be picked, on top of `min` and `max`. A range may span such a day but not start or end on it. */
  isDateDisabled?: (date: string) => boolean;
  /** The first column of the calendar. Default: the convention of the strings' `locale`. */
  weekStartsOn?: WeekStart;
}

/** The pickers with a time. */
export interface TimeOwnProps {
  /** Minutes between the choices. A value off the step stays listed. Default 1. */
  minuteStep?: number;
}

export interface BoundsProps {
  /** Earliest value that can be picked, in the picker's own format. */
  min?: string;
  /** Latest value that can be picked, in the picker's own format. */
  max?: string;
}

/** `2026-10-07` */
export interface DatePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    SingleValueProps,
    CalendarOwnProps,
    BoundsProps {}

/** `09:30` */
export interface TimePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    SingleValueProps,
    TimeOwnProps,
    BoundsProps {}

/** `2026-10-07T09:30` */
export interface DateTimePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    SingleValueProps,
    CalendarOwnProps,
    TimeOwnProps,
    BoundsProps {}

/** `{ start: '2026-10-07', end: '2026-10-14' }`, both days included. */
export interface DateRangePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    RangeValueProps,
    CalendarOwnProps,
    BoundsProps {}

/** `{ start: '09:00', end: '18:00' }` */
export interface TimeRangePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    RangeValueProps,
    TimeOwnProps,
    BoundsProps {
  /** Lets the end be earlier than the start, meaning the next day (22:00 to 06:00). Default false. */
  overnight?: boolean;
}

/** `{ start: '2026-10-07T09:00', end: '2026-10-14T18:00' }` */
export interface DateTimeRangePickerOwnProps<E = unknown>
  extends PickerOwnProps<E>,
    RangeValueProps,
    CalendarOwnProps,
    TimeOwnProps,
    BoundsProps {}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const pad = (n: number, length = 2) => String(n).padStart(length, '0');

/** A Date's local day as `2026-10-07`. */
export const toDateValue = (d: Date): string =>
  `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** A Date's local time as `09:30`. */
export const toTimeValue = (d: Date): string => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** A Date's local day and time as `2026-10-07T09:30`. */
export const toDateTimeValue = (d: Date): string => `${toDateValue(d)}T${toTimeValue(d)}`;

/** `2026-10-07` as local midnight, or null when it isn't a real day (`2026-02-30`). */
export function parseDateValue(value: string | null | undefined): Date | null {
  const m = value?.match(DATE);
  if (!m) {
    return null;
  }
  const d = new Date(0);
  // Not `new Date(y, m, d)`, which reads the years 0 to 99 as 1900 to 1999.
  d.setFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setHours(0, 0, 0, 0);
  return toDateValue(d) === value ? d : null;
}

/** `09:30` as hours and minutes, or null when it isn't a time of day. */
export function parseTimeValue(value: string | null | undefined): { hour: number; minute: number } | null {
  const m = value?.match(TIME);
  return m ? { hour: Number(m[1]), minute: Number(m[2]) } : null;
}

/** `2026-10-07T09:30` in local time, or null. A string with a time zone is not a wall-clock value, so it's null too. */
export function parseDateTimeValue(value: string | null | undefined): Date | null {
  const parts = splitDateTime(value);
  const d = parseDateValue(parts?.date);
  const t = parseTimeValue(parts?.time);
  if (!d || !t) {
    return null;
  }
  d.setHours(t.hour, t.minute);
  return d;
}

/** The two halves of `2026-10-07T09:30`, or null when either isn't valid. */
export function splitDateTime(value: string | null | undefined): { date: string; time: string } | null {
  const [date, time, ...rest] = value?.split('T') ?? [];
  return date && time && !rest.length && parseDateValue(date) && parseTimeValue(time) ? { date, time } : null;
}

export const withinBounds = (value: string, { min, max }: BoundsProps): boolean =>
  (min === undefined || value >= min) && (max === undefined || value <= max);

/** The earlier one first. */
export const orderedRange = (a: string, b: string): RangeValue =>
  a <= b ? { start: a, end: b } : { start: b, end: a };

/** What a date-time picker's `min` and `max` leave of one day, as times. */
export function timeBoundsOn(date: string | null, { min, max }: BoundsProps): BoundsProps {
  const lo = splitDateTime(min);
  const hi = splitDateTime(max);
  return {
    min: lo && lo.date === date ? lo.time : undefined,
    max: hi && hi.date === date ? hi.time : undefined,
  };
}

/** The narrower of two bounds. */
export function intersectBounds(a: BoundsProps, b: BoundsProps): BoundsProps {
  const min = a.min !== undefined && b.min !== undefined ? (a.min > b.min ? a.min : b.min) : (a.min ?? b.min);
  const max = a.max !== undefined && b.max !== undefined ? (a.max < b.max ? a.max : b.max) : (a.max ?? b.max);
  return { min, max };
}

export interface TimeOption {
  /** Two digits. */
  value: string;
  disabled: boolean;
}

/** The 24 hours; one is disabled when none of its minutes is within the bounds. */
export function hourOptions(bounds: BoundsProps): TimeOption[] {
  return Array.from({ length: 24 }, (_, h) => {
    const value = pad(h);
    return {
      value,
      disabled:
        (bounds.min !== undefined && `${value}:59` < bounds.min) ||
        (bounds.max !== undefined && `${value}:00` > bounds.max),
    };
  });
}

/** The minutes of `hour` on the step, plus `current` when it's off it, so the value on show is always in the list. */
export function minuteOptions(hour: string | undefined, bounds: BoundsProps, step = 1, current?: string): TimeOption[] {
  const every = Math.min(60, Math.max(1, Math.floor(step) || 1));
  const values = Array.from({ length: Math.ceil(60 / every) }, (_, i) => pad(i * every));
  if (current !== undefined && !values.includes(current)) {
    values.push(current);
    values.sort();
  }
  return values.map((value) => ({
    value,
    disabled: hour !== undefined && !withinBounds(`${hour}:${value}`, bounds),
  }));
}

/**
 * The time to show once `hour` is picked: that hour with the minute it had, or the nearest one the bounds and the step
 * allow. Undefined when the hour has none.
 */
export function timeAtHour(
  hour: string,
  minute: string | undefined,
  bounds: BoundsProps,
  step?: number,
): string | undefined {
  const want = Number(minute ?? 0);
  let best: string | undefined;
  for (const o of minuteOptions(hour, bounds, step, minute)) {
    if (!o.disabled && (best === undefined || Math.abs(Number(o.value) - want) < Math.abs(Number(best) - want))) {
      best = o.value;
    }
  }
  return best === undefined ? undefined : `${hour}:${best}`;
}

/** `time` when the bounds allow it, else the nearest choice that they do. Undefined when they allow none. */
export function nearestTime(time: string, bounds: BoundsProps, step?: number): string | undefined {
  if (withinBounds(time, bounds)) {
    return time;
  }
  const hours = hourOptions(bounds).filter((o) => !o.disabled);
  const all = hours.flatMap((h) =>
    minuteOptions(h.value, bounds, step)
      .filter((o) => !o.disabled)
      .map((o) => `${h.value}:${o.value}`),
  );
  return bounds.min !== undefined && time < bounds.min ? all[0] : all.at(-1);
}

/** The last choice of the day on the step: 23:59, or 23:45 every 15 minutes. A range's end starts here. */
export const lastTime = (step?: number): string => `23:${minuteOptions(undefined, {}, step).at(-1)?.value ?? '59'}`;

/** The clock now, moved back to the step. */
export function currentTime(now: Date, step = 1): string {
  const every = Math.max(1, Math.floor(step) || 1);
  return `${pad(now.getHours())}:${pad(now.getMinutes() - (now.getMinutes() % every))}`;
}
