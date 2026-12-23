import { parseTimeValue } from '@tuuject/koi-core';

/** '09:30' as a Date for the formatter to read; its day means nothing. Null when it isn't a time. */
export function clockTime(value: string | null | undefined): Date | null {
  const t = parseTimeValue(value);
  return t && new Date(2026, 0, 1, t.hour, t.minute);
}
