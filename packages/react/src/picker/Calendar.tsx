import {
  type ClassNames,
  DayButton as BaseDayButton,
  type DayButtonProps,
  DayPicker,
  type DayPickerLocale,
  type DayProps,
  type DropdownProps,
} from '@daypicker/react';
import {
  type BoundsProps,
  type CalendarOwnProps,
  dateFormats,
  orderedRange,
  parseDateValue,
  toDateValue,
  withinBounds,
} from '@tuuject/koi-core';
import { calendar } from '@tuuject/koi-react/styled-system/recipes';
import { type ComponentPropsWithRef, useState } from 'react';
import { IconButton } from '../button/Button.js';
import { useDirectionAttr } from '../direction.js';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons.js';
import { useWideViewport } from '../media-query.js';
import { useButtonShape } from '../shape.js';
import { useStrings } from '../strings.js';

// DayPicker without its stylesheet: it owns the grid, the keyboard and the focus; the parts below and the `calendar`
// recipe own the look. Dates cross this file's edge as '2026-10-07' strings, so DayPicker's Date never leaves it.

/** The day cell, marked with its place in the picked range (recipes/calendar.ts draws the band from it). */
function Day({ day, modifiers, ...rest }: DayProps) {
  const { hidden, selected, range_start: start, range_end: end, range_middle: middle } = modifiers;
  // The blank cells around a month are in the range too, but only days are drawn as picked.
  const place = hidden
    ? undefined
    : middle
      ? 'middle'
      : start && !end
        ? 'start'
        : end && !start
          ? 'end'
          : selected
            ? 'only'
            : undefined;
  return <td {...(rest as ComponentPropsWithRef<'td'>)} data-koi-range={place} />;
}

/** `aria-current` says "today" in the reader's own language; `aria-pressed` is on the button because focus is. */
function DayButton(props: DayButtonProps) {
  const { selected, today } = props.modifiers;
  return <BaseDayButton {...props} aria-pressed={selected} aria-current={today ? 'date' : undefined} />;
}

/** The year or month: the platform's list behind its current word. */
function Dropdown({ options = [], className, ...rest }: DropdownProps) {
  const s = calendar({ shape: useButtonShape() });
  return (
    <span className={s.dropdown}>
      <span aria-hidden="true">{options.find((o) => o.value === rest.value)?.label}</span>
      <ChevronDownIcon />
      <select {...rest} className={s.dropdownSelect}>
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </span>
  );
}

type NavButtonArgs = Omit<ComponentPropsWithRef<'button'>, 'color' | 'children'>;

// At the last month the button keeps its focus and is only `aria-disabled`, which is DayPicker's doing.
const navState = (props: NavButtonArgs) => ({
  label: props['aria-label'] ?? '',
  'data-disabled': props['aria-disabled'] ? '' : undefined,
});

function PreviousMonth({ children: _, ...rest }: ComponentPropsWithRef<'button'>) {
  return <IconButton {...(rest as NavButtonArgs)} {...navState(rest)} icon={<ChevronLeftIcon />} />;
}

function NextMonth({ children: _, ...rest }: ComponentPropsWithRef<'button'>) {
  return <IconButton {...(rest as NavButtonArgs)} {...navState(rest)} icon={<ChevronRightIcon />} />;
}

// Hoisted: DayPicker remounts the grid when these change identity.
const PARTS = { Day, DayButton, Dropdown, PreviousMonthButton: PreviousMonth, NextMonthButton: NextMonth };

// How far the year list goes without `min` and `max`: a birthday back, an expiry date ahead.
const YEARS_BACK = 100;
const YEARS_AHEAD = 20;

export interface CalendarArgs extends CalendarOwnProps, BoundsProps {}

/** Everything the two calendars pass DayPicker the same way. `shown` is the date whose month opens. */
function useCalendar({ min, max, isDateDisabled, weekStartsOn }: CalendarArgs, shown: string | null) {
  const t = useStrings();
  const formats = dateFormats(t.locale);
  const s = calendar({ shape: useButtonShape() });
  const dir = useDirectionAttr();

  const today = new Date();

  const classNames: Partial<ClassNames> = {
    months: s.months,
    month: s.month,
    month_caption: s.caption,
    button_previous: s.prev,
    button_next: s.next,
    month_grid: s.grid,
    weekday: s.weekday,
    day: s.day,
    day_button: s.dayButton,
  };
  return {
    classNames,
    components: PARTS,
    navLayout: 'around',
    captionLayout: 'dropdown',
    // Six weeks whatever the month, so the panel doesn't change height under the pointer.
    fixedWeeks: true,
    dir,
    lang: t.locale,
    // DayPicker reads only the caption's order from the locale, off a list of tags; every word is formatted below.
    locale: { code: formats.yearFirst ? 'zh' : 'en' } as DayPickerLocale,
    weekStartsOn: weekStartsOn ?? formats.weekStart,
    startMonth: parseDateValue(min) ?? new Date(today.getFullYear() - YEARS_BACK, 0, 1),
    endMonth: parseDateValue(max) ?? new Date(today.getFullYear() + YEARS_AHEAD, 11, 31),
    // Outside those two, DayPicker opens the nearer one: a value that's no longer allowed is there to be replaced.
    defaultMonth: parseDateValue(shown) ?? today,
    disabled: (d: Date) => {
      const value = toDateValue(d);
      return !withinBounds(value, { min, max }) || !!isDateDisabled?.(value);
    },
    formatters: {
      formatCaption: formats.monthYear,
      formatDay: formats.day,
      formatWeekdayName: formats.weekday,
      formatMonthDropdown: formats.month,
      formatYearDropdown: formats.year,
    },
    labels: {
      labelGrid: formats.monthYear,
      labelDayButton: formats.fullDate,
      labelMonthDropdown: () => t.month,
      labelYearDropdown: () => t.year,
      labelPrevious: () => t.prevMonth,
      labelNext: () => t.nextMonth,
    },
  } as const;
}

export interface SingleCalendarArgs extends CalendarArgs {
  value: string | null;
  onPick: (date: string) => void;
}

/** One month to pick a day from. */
export function SingleCalendar({ value, onPick, ...args }: SingleCalendarArgs) {
  return (
    <DayPicker
      {...useCalendar(args, value)}
      mode="single"
      showOutsideDays
      selected={parseDateValue(value) ?? undefined}
      // The day clicked, not the new selection: that is empty when the click is on the chosen day.
      onSelect={(_, day) => onPick(toDateValue(day))}
    />
  );
}

/** A range being picked: the end is null after the first click. */
export interface DateSpan {
  start: string | null;
  end: string | null;
}

export interface RangeCalendarArgs extends CalendarArgs {
  value: DateSpan;
  onPick: (span: DateSpan) => void;
  /** Two months side by side where the viewport has room. */
  wide?: boolean;
}

/** The first click starts a range, the second ends it, in either order; until then the range follows the pointer. */
export function RangeCalendar({ value, onPick, wide = false, ...args }: RangeCalendarArgs) {
  const { start, end } = value;
  const [over, setOver] = useState<string | null>(null);
  const months = useWideViewport() && wide ? 2 : 1;
  const picking = start !== null && end === null;
  const shown = start === null ? null : orderedRange(start, end ?? over ?? start);
  const follow = (day: Date) => setOver(toDateValue(day));
  return (
    <DayPicker
      {...useCalendar(args, start)}
      mode="range"
      numberOfMonths={months}
      // Side by side, the days around one month would repeat the other's.
      showOutsideDays={months === 1}
      selected={
        shown
          ? { from: parseDateValue(shown.start) ?? undefined, to: parseDateValue(shown.end) ?? undefined }
          : undefined
      }
      onSelect={(_, day) => {
        const date = toDateValue(day);
        setOver(null);
        onPick(picking ? orderedRange(start, date) : { start: date, end: null });
      }}
      onDayMouseEnter={follow}
      onDayFocus={follow}
    />
  );
}
