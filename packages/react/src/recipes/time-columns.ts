import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { focusRingInside, toPx } from './dimensions.js';

// The hour and minute lists in the time pickers: listboxes side by side, each scrolled to its choice.
export const timeColumns = defineSlotRecipe({
  className: 'koi-time-columns',
  slots: ['root', 'heading', 'headingNote', 'columns', 'column', 'option'],
  base: {
    root: { display: 'flex', flexDirection: 'column', gap: '2', flex: '1', minWidth: '0' },
    // A range's "开始" or "结束", with the day or "次日" beside it.
    heading: {
      display: 'flex',
      gap: '2',
      px: '2',
      whiteSpace: 'nowrap',
      textStyle: 'label',
      color: 'text',
    },
    headingNote: { fontWeight: 'normal', color: 'text-muted' },
    // Hours before minutes from the left in every language: right-to-left scripts write a clock's digits that way too.
    columns: { display: 'flex', direction: 'ltr', gap: '1', flex: '1' },
    column: {
      position: 'relative',
      flex: '1',
      // Its rows don't count towards its size: beside a calendar it stretches to the calendar's height, never past it.
      contain: 'size',
      boxSizing: 'border-box',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
      // Keeps the focus ring clear of the chosen row.
      p: '1',
      borderRadius: 'xl',
      outline: 'none',
      _focusVisible: focusRingInside,
      '@media (prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' },
    },
    option: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: 'control-md',
      borderRadius: 'lg',
      color: 'text',
      textStyle: 'body',
      fontVariantNumeric: 'tabular-nums',
      cursor: 'pointer',
      userSelect: 'none',
      transitionProperty: 'background-color, color',
      transitionDuration: 'fast',
      '&:hover:not([aria-selected=true], [aria-disabled=true])': { bg: 'surface-muted' },
      '&[aria-selected=true]': { bg: 'action', color: 'on-action', fontWeight: 'bold' },
      '&[aria-disabled=true]:not([aria-selected=true])': { color: 'text-disabled', cursor: 'not-allowed' },
    },
  },
  variants: {
    /** Under or beside a calendar, instead of being the whole panel. */
    beside: {
      true: {
        column: {
          // Under a calendar the columns share its width.
          minWidth: { base: '0', md: toPx(c.timeColumns.width) },
          minHeight: { base: toPx(c.timeColumns.heightStacked), md: '0' },
        },
      },
      false: { column: { minWidth: toPx(c.timeColumns.width), minHeight: toPx(c.timeColumns.height) } },
    },
  },
  defaultVariants: { beside: false },
});
