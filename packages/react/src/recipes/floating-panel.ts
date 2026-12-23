import { components as c } from '@tuuject/koi-tokens/dimensions';
import { defineSlotRecipe } from '@pandacss/dev/define';
import { toPx } from './dimensions.js';
import { state, vars } from './headless.js';

// The panel Menu, Popover and the date and time pickers share: Menu draws rows in it, the others their own content.
// Same look as SelectPanel's panel (docs/spec/components/Menu.md), so every floating list in Koi reads the same.
// Popup, header and body transition from `state.entering` when they open and to `state.exiting` when they close.
export const floatingPanel = defineSlotRecipe({
  className: 'koi-floating-panel',
  slots: [
    'positioner',
    'popup',
    'header',
    'body',
    'footer',
    'group',
    'groupLabel',
    'separator',
    'item',
    'itemIcon',
    'itemText',
    'itemEnd',
  ],
  base: {
    positioner: {
      // Portaled to <body>: above a Dialog, below a Tooltip (the `layer` tokens).
      zIndex: 'popup',
      outline: 'none',
    },
    popup: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      // Flipping can't shrink a panel, so on a narrow or zoomed viewport both bounds give way to the room left.
      minWidth: `min(${c.floatingPanel.minWidth}px, ${vars.availableWidth})`,
      maxWidth: `min(${c.floatingPanel.maxWidth}px, ${vars.availableWidth})`,
      maxHeight: `min(${c.floatingPanel.maxHeight}px, ${vars.availableHeight})`,
      // Clips the body's scrollbar to the rounded corners.
      overflow: 'hidden',
      bg: 'surface',
      borderWidth: `${c.stroke.hairline}px`,
      borderStyle: 'solid',
      borderColor: 'border',
      borderRadius: 'xl',
      boxShadow: 'float',
      color: 'text',
      fontFamily: 'sans',
      textStyle: 'body',
      outline: 'none',
      // Pops from the trigger on the spring; the fade stays on `out` so it doesn't dip.
      transformOrigin: vars.transformOrigin,
      transition: 'opacity {durations.fast} {easings.out}, transform {durations.check} {easings.spring}',
      [`&${state.entering}, &${state.exiting}` as const]: { opacity: '0', transform: 'scale(.96)' },
      [`&${state.exiting}` as const]: { transitionTimingFunction: 'out' },
    },
    header: {
      flex: 'none',
      px: '4',
      py: '3',
      borderBottomWidth: `${c.stroke.hairline}px`,
      borderBottomStyle: 'solid',
      borderBottomColor: 'divider',
    },
    // The scroll container, edge to edge in the popup: the panel's inner padding is here, not on the popup, so the
    // scrollbar runs along the panel's edge instead of 4px in from it.
    body: {
      flex: '1',
      minHeight: '0',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      outline: 'none',
    },
    footer: {
      flex: 'none',
      px: '4',
      py: '3',
      borderTopWidth: `${c.stroke.hairline}px`,
      borderTopStyle: 'solid',
      borderTopColor: 'divider',
    },
    group: {
      '& + &': { mt: '1' },
    },
    groupLabel: {
      px: '3',
      pt: '2',
      pb: '1',
      textStyle: 'small',
      color: 'text-muted',
      userSelect: 'none',
    },
    // Edge to edge: the negative margins cancel the body's 4px padding.
    separator: {
      height: `${c.stroke.hairline}px`,
      my: '1',
      mx: '-1',
      bg: 'divider',
    },
    item: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      boxSizing: 'border-box',
      minHeight: 'control-md',
      // Content-based, so a flex row can't stretch the row to a taller sibling (`minHeight` is only the floor).
      height: 'fit-content',
      px: '3',
      py: '2',
      // radius-lg (8px) inside the popup's radius-xl (12px) and the body's 4px padding: concentric.
      borderRadius: 'lg',
      color: 'text',
      lineHeight: toPx(c.field.lineHeight),
      // A long label (a translated one, a German compound) wraps and the row grows, rather than running under the
      // panel's edge: the panel has a max width, the row has no reason to be one line.
      whiteSpace: 'normal',
      overflowWrap: 'break-word',
      textDecoration: 'none',
      cursor: 'pointer',
      userSelect: 'none',
      outline: 'none',
      scrollMarginBlock: '1',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      [`&${state.highlighted}` as const]: { bg: 'surface-muted' },
      [`&${state.disabled}` as const]: { color: 'text-disabled', cursor: 'not-allowed' },
      // The current page keeps the fill the navigation gives it, so the panel says where you are.
      '&[aria-current=page]': { bg: 'nav-item-active', fontWeight: 'bold' },
    },
    itemIcon: {
      display: 'inline-flex',
      flex: 'none',
      color: 'text-muted',
      '& > svg': { width: 'icon', height: 'icon' },
    },
    // Hyphenation needs the page's `lang`; without one (zh) this does nothing and words break only where they may.
    itemText: { flex: '1', minWidth: '0', overflowWrap: 'break-word', hyphens: 'auto' },
    itemEnd: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      flex: 'none',
      color: 'text-muted',
      textStyle: 'small',
    },
  },
  variants: {
    content: {
      // 4px around the rows: their radius-lg sits concentric in the panel's corners.
      list: { body: { p: '1' } },
      // A Popover holds arbitrary markup: give it the panel's inner air.
      panel: { body: { p: '3' } },
      // A date or time picker: a calendar has a fixed size, so the panel takes its content's, up to the viewport's.
      picker: {
        popup: { minWidth: '0', maxWidth: vars.availableWidth, maxHeight: vars.availableHeight },
        // Scrolled to a focused day, it leaves room for the ring.
        body: { p: '3', scrollPaddingBlock: '2' },
        footer: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2', p: '3' },
      },
    },
  },
  defaultVariants: { content: 'list' },
});
