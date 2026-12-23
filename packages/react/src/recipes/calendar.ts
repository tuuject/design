import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { focusRing } from './dimensions.js';
import { state } from './headless.js';

// The month grid inside the date pickers. DayPicker renders it (a <table role=grid> of <button>s) and Calendar.tsx
// gives every part one of these classes; none of DayPicker's own CSS is loaded.
// Calendar.tsx puts `data-koi-range` on a picked cell: `only` for a single day, else `start`, `middle` or `end`. The
// band of a range is the cell's fill, the solid ends are the button's, so a rounded end sits on the band.
const ENDS = ':is([data-koi-range=only], [data-koi-range=start], [data-koi-range=end])';

export const calendar = defineSlotRecipe({
  className: 'koi-calendar',
  slots: [
    'months',
    'month',
    'prev',
    'next',
    'caption',
    'dropdown',
    'dropdownSelect',
    'grid',
    'weekday',
    'day',
    'dayButton',
  ],
  base: {
    months: { display: 'flex', gap: '6', justifyContent: 'center' },
    // prev, caption and next share the first row; the grid of days spans the second.
    month: {
      display: 'grid',
      gridTemplateColumns: '{sizes.control-md} 1fr {sizes.control-md}',
      alignItems: 'center',
      alignContent: 'start',
      rowGap: '2',
    },
    prev: { gridColumn: '1', gridRow: '1' },
    next: { gridColumn: '3', gridRow: '1' },
    caption: { gridColumn: '2', gridRow: '1', display: 'flex', justifyContent: 'center' },
    // The year and the month: text that opens the platform's own list. The <select> lies over it, see-through, so
    // the text can be as wide as its own word instead of the widest option.
    dropdown: {
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      height: 'control-md',
      px: '2',
      borderRadius: 'lg',
      color: 'text',
      textStyle: 'label',
      whiteSpace: 'nowrap',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      '&:hover': { bg: 'surface-muted' },
      '&:has(:focus-visible)': focusRing,
      '& > svg': { width: 'icon-xs', height: 'icon-xs', color: 'text-muted' },
    },
    dropdownSelect: {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      m: '0',
      opacity: '0',
      font: 'inherit',
      fontWeight: 'normal',
      cursor: 'pointer',
      appearance: 'none',
      '& option': { color: 'text', bg: 'surface' },
    },
    grid: {
      gridColumn: '1 / -1',
      borderCollapse: 'separate',
      borderSpacing: `[0 ${c.calendar.rowGap}px]`,
      tableLayout: 'fixed',
    },
    weekday: {
      height: 'control-sm',
      p: '0',
      color: 'text-muted',
      textStyle: 'body',
      fontWeight: 'normal',
      textAlign: 'center',
    },
    day: {
      p: '0',
      // A row of blank cells is as tall as any other: six weeks whatever the month.
      height: 'control-md',
      '&:is([data-koi-range=start], [data-koi-range=middle], [data-koi-range=end])': { bg: 'action-subtle' },
      // The band is rounded wherever it breaks: at its ends, at a week's, and at a month's.
      '&:is(:first-child, :not([data-koi-range]) + *)': {
        borderStartStartRadius: 'var(--koi-day-radius)',
        borderEndStartRadius: 'var(--koi-day-radius)',
      },
      '&:is(:last-child, :has(+ :not([data-koi-range])))': {
        borderStartEndRadius: 'var(--koi-day-radius)',
        borderEndEndRadius: 'var(--koi-day-radius)',
      },
    },
    dayButton: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      minWidth: 'control-md',
      height: 'control-md',
      m: '0',
      p: '0',
      borderWidth: '0',
      borderRadius: 'var(--koi-day-radius)',
      bg: 'transparent',
      color: 'text',
      fontFamily: 'sans',
      textStyle: 'body',
      fontVariantNumeric: 'tabular-nums',
      cursor: 'pointer',
      userSelect: 'none',
      transitionProperty: 'background-color, color',
      transitionDuration: 'fast',
      // Above its neighbours, which would cover the ring.
      _focusVisible: { ...focusRing, zIndex: '1' },
      // One state each, so the order Panda emits them in doesn't matter.
      [`:not([data-koi-range], ${state.disabled}) > &:hover` as const]: { bg: 'surface-muted' },
      [`${state.dayOutside}:not([data-koi-range], ${state.disabled}) > &` as const]: { color: 'text-muted' },
      [`${state.dayToday}:not([data-koi-range], ${state.disabled}, ${state.dayOutside}) > &` as const]: {
        color: 'text-brand',
        fontWeight: 'bold',
      },
      [`[data-koi-range=middle]:not(${state.disabled}) > &` as const]: { color: 'on-action-subtle' },
      [`[data-koi-range=middle]:not(${state.disabled}) > &:hover` as const]: { bg: 'action-subtle-hover' },
      [`[data-koi-range=middle]${state.dayToday} > &` as const]: { fontWeight: 'bold' },
      [`${ENDS} > &` as const]: { bg: 'action', color: 'on-action', fontWeight: 'bold' },
      [`${ENDS}:not(${state.disabled}) > &:hover` as const]: { bg: 'action-hover' },
      [`${state.disabled}:not(${ENDS}) > &` as const]: { color: 'text-disabled', cursor: 'not-allowed' },
    },
  },
  variants: {
    /** Follows the buttons around it (ShapeProvider), like Pagination's page numbers. */
    shape: {
      rounded: { months: { '--koi-day-radius': '{radii.lg}' } },
      pill: { months: { '--koi-day-radius': '{radii.full}' }, dropdown: { borderRadius: 'full' } },
    },
  },
  defaultVariants: { shape: 'rounded' },
});
