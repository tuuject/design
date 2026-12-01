import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { focusRingInside, toPx } from './dimensions.js';
import { state } from './headless.js';

const search = c.commandPalette.searchHeight;

// docs/spec/components/CommandPalette.md, after the Koi blog's site search. The backdrop isn't here: the component
// uses Dialog's, so the two scrims are the same. Popup transitions from `state.entering` when it opens and to
// `state.exiting` when it closes, in step with that backdrop.
export const commandPalette = defineSlotRecipe({
  className: 'koi-command-palette',
  slots: [
    'viewport',
    'popup',
    'search',
    'searchIcon',
    'input',
    'list',
    'empty',
    'group',
    'groupLabel',
    'item',
    'itemIcon',
    'itemText',
    'itemDescription',
    'close',
  ],
  base: {
    // High on the screen rather than centered: the panel grows downward as results come in, so it doesn't jump.
    viewport: {
      position: 'fixed',
      inset: '0',
      zIndex: 'dialog',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      px: '4',
      py: toPx(c.commandPalette.inset),
    },
    popup: {
      position: 'relative',
      boxSizing: 'border-box',
      width: '100%',
      maxWidth: `${c.commandPalette.width}px`,
      // dvh: on a phone the panel stays above the browser's bottom toolbar.
      maxHeight: `calc(100dvh - ${2 * c.commandPalette.inset}px)`,
      display: 'flex',
      flexDirection: 'column',
      // Clips the search row's fill and the list's scrollbar to the rounded corners.
      overflow: 'hidden',
      bg: 'surface',
      color: 'text',
      fontFamily: 'sans',
      textStyle: 'body',
      // radius-panel (24px) = the rows' radius-lg (8px) + the list's space-4 (16px) padding: concentric corners.
      borderRadius: 'panel',
      boxShadow: 'float',
      outline: 'none',
      // Dialog's motion: grows from and shrinks to its center over the backdrop's 300ms.
      transitionProperty: 'opacity, transform',
      transitionDuration: 'dialog',
      transformOrigin: 'center',
      [`&${state.entering}, &${state.exiting}` as const]: { opacity: '0', transform: 'scale(.96)' },
    },
    search: {
      display: 'flex',
      alignItems: 'center',
      flex: 'none',
      height: toPx(search),
      borderBottomWidth: `${c.stroke.hairline}px`,
      borderBottomStyle: 'solid',
      borderBottomColor: 'divider',
      transitionProperty: 'background-color, border-color',
      transitionDuration: 'fast',
      // The blog's search field: focused, the row fills and its line fades into the fill. Focus stays here while
      // the arrow keys move the highlight, so this and the caret are the focus indicator.
      '&:focus-within': { bg: 'surface-muted', borderBottomColor: 'transparent' },
    },
    searchIcon: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 'none',
      width: toPx(search),
      height: '100%',
      color: 'text-muted',
      '& > svg': { width: 'icon-lg', height: 'icon-lg' },
    },
    input: {
      flex: '1',
      minWidth: '0',
      height: '100%',
      m: '0',
      p: '0',
      pe: '4',
      borderWidth: '0',
      outline: 'none',
      bg: 'transparent',
      color: 'text',
      font: 'inherit',
      _placeholder: { color: 'text-muted' },
    },
    list: {
      flex: '1',
      minHeight: '0',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      display: 'flex',
      flexDirection: 'column',
      gap: '2',
      p: '4',
      scrollPaddingBlock: '4',
      outline: 'none',
      _empty: { display: 'none' },
    },
    // Base UI announces this region's text as it changes, so it stays mounted: with no text it only loses its padding.
    empty: {
      py: '16',
      px: '4',
      textAlign: 'center',
      color: 'text-muted',
      overflowWrap: 'break-word',
      _empty: { p: '0' },
    },
    group: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2',
      '& + &': { mt: '2' },
    },
    groupLabel: {
      px: '2',
      textStyle: 'small',
      color: 'text-muted',
      userSelect: 'none',
    },
    // The blog's result card: a quiet fill at rest, the solid action color while highlighted (pointer or arrow keys).
    item: {
      display: 'flex',
      alignItems: 'flex-start',
      boxSizing: 'border-box',
      minHeight: 'control-lg',
      // Content-based, so a flex row can't stretch the row to a taller sibling (`minHeight` is only the floor).
      height: 'fit-content',
      pe: '4',
      borderRadius: 'lg',
      bg: 'surface-muted',
      color: 'text',
      textDecoration: 'none',
      cursor: 'pointer',
      userSelect: 'none',
      outline: 'none',
      // The list's scroll padding already keeps a row clear of the edge; a margin here would add to it.
      transitionProperty: 'background-color, color',
      transitionDuration: 'fast',
      [`&${state.highlighted}:not(${state.disabled})` as const]: { bg: 'action', color: 'on-action' },
      [`&${state.disabled}` as const]: { color: 'text-disabled', cursor: 'not-allowed' },
      // Base UI lets the arrow keys land on a disabled row, so a screen reader can read why it's off. It can't run,
      // so it gets the focus ring rather than the action fill: the highlight stays visible without promising Enter.
      [`&${state.highlighted}${state.disabled}` as const]: focusRingInside,
      // A group's first row brings its label into view with it: the label's 16px line plus the 8px gap.
      '.koi-command-palette__groupLabel + &': { scrollMarginBlockStart: '6' },
    },
    // A square as tall as a one-line row, so the icon centers on the label's line however many lines follow.
    itemIcon: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 'none',
      width: 'control-lg',
      height: 'control-lg',
      '& > svg': { width: 'icon-lg', height: 'icon-lg' },
    },
    itemText: {
      flex: '1',
      minWidth: '0',
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
      py: '3',
      overflowWrap: 'break-word',
      hyphens: 'auto',
      // No icon box before it: the text keeps the end padding's distance from the start edge.
      '&:first-child': { ps: '4' },
    },
    itemDescription: {
      textStyle: 'small',
      color: 'text-muted',
      [`:is(${state.highlighted}, ${state.disabled}) > * > &` as const]: { color: 'inherit' },
    },
    close: { srOnly: true },
  },
});
