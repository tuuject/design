import { components as c } from '@tuuject/koi-tokens/dimensions';
import { toPx } from './dimensions.js';
import { state } from './headless.js';

// The button that stands in for a field: SelectPanel's trigger and the date and time pickers'. It draws Input's edge,
// so they all line up in a form. The states come from the headless layer (headless.ts); an open popup keeps the focus
// edge. Invalid and disabled never meet a focused edge, so nothing overlaps.
const OPEN = `:is(:focus, ${state.popupOpen})` as const;
const BAD = `:is([aria-invalid=true], ${state.invalid}):not(${state.disabled})` as const;

export const fieldTrigger = {
  trigger: {
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    width: '100%',
    boxSizing: 'border-box',
    m: '0',
    bg: 'surface',
    borderWidth: `${c.stroke.hairline}px`,
    borderStyle: 'solid',
    borderColor: 'border-control',
    borderRadius: 'xl',
    color: 'text',
    fontFamily: 'sans',
    textAlign: 'start',
    cursor: 'pointer',
    outline: 'none',
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: 'fast',
    [`&:hover:not(${OPEN}, ${state.disabled}, ${BAD})` as const]: { borderColor: 'border-control-hover' },
    [`&${OPEN}:not(${BAD})` as const]: {
      borderColor: 'focus-ring',
      boxShadow: `0 0 0 ${c.stroke.hairline}px {colors.focus-ring}`,
    },
    [`&${BAD}` as const]: { borderColor: 'error-control' },
    [`&${BAD}${OPEN}` as const]: { boxShadow: `0 0 0 ${c.stroke.hairline}px {colors.error-control}` },
    [`&${state.disabled}` as const]: {
      bg: 'surface-muted',
      color: 'text-disabled',
      borderColor: 'border',
      cursor: 'not-allowed',
    },
  },
  value: {
    flex: '1',
    minWidth: '0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    lineHeight: toPx(c.field.lineHeight),
    [`${state.placeholder}:not(${state.disabled}) > &` as const]: { color: 'text-muted' },
  },
} as const;

/** Input's heights and side padding. */
export const fieldTriggerSizes = {
  sm: { height: 'control-sm', px: toPx(c.field.paddingXSm), textStyle: 'small' },
  md: { height: 'control-md', px: toPx(c.field.paddingXMd), textStyle: 'body' },
  lg: { height: 'control-lg', px: toPx(c.field.paddingXLg), textStyle: 'body' },
} as const;
