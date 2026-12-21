// App-shell metrics. These are template chrome, not library sizes (the design system only owns
// component sizes); they stay below Koi's overlay layers (dialog 900 / popup 950 / toast 1000).
import { sizes, space } from '@tuuject/koi-tokens/dimensions';

export const SIDEBAR_WIDTH = '248px';
export const SIDEBAR_WIDTH_COLLAPSED = '72px';
/**
 * Air above, below and between the header rows, the same 8px (space-2) the rows use between their own
 * controls and the nav row uses between its groups: the header reads as one grid instead of three different
 * rhythms. It sits on the sticky block, not on the rows, so the gap between the two rows isn't the sum of two
 * paddings.
 */
export const HEADER_ROW_PADDING = '2';
/** A header row is exactly one control-md; the air around it belongs to the block. */
export const HEADER_ROW_HEIGHT = `${sizes['control-md']}px`;
/** One row plus its air on both sides: the header height in the sidebar layout. */
export const HEADER_HEIGHT = `${sizes['control-md'] + space['2'] * 2}px`;
/** Two rows with the same 8px above, between and below: the horizontal layout's header at md and up. */
export const HEADER_HEIGHT_HORIZONTAL = `${sizes['control-md'] * 2 + space['2'] * 3}px`;
/**
 * The horizontal layout reads as one centered column: header rows and page content share this cap, so on
 * wide screens the navigation doesn't stretch across the whole monitor. The sidebar layout stays full width.
 */
export const CONTENT_MAX_WIDTH = '1280px';
/**
 * Total height of the sticky header block, as a CSS variable set by AppShell: the topbar alone in the
 * sidebar layout, topbar plus nav row in the horizontal one. Sticky offsets in pages read it instead of
 * hard-coding the chrome, so a jump target never lands under the header.
 */
export const HEADER_OFFSET = '--app-header-offset';

// Safe area (defined from env() in index.css). Rows on a window edge pad by max(own padding, inset): a cutout
// inset already includes its own margin, so adding the row's padding on top would leave a double gap. The inline
// edges are logical: index.css maps the physical insets onto start / end, so in RTL the sidebar's edge (start)
// takes the right-hand inset.
export const SAFE_TOP = 'var(--app-safe-top)';
export const SAFE_END = 'var(--app-safe-end)';
export const SAFE_BOTTOM = 'var(--app-safe-bottom)';
export const SAFE_START = 'var(--app-safe-start)';
/**
 * How far the first header row keeps its content from the window's start / end edge: past a cutout, or past
 * the window controls. Only the top row needs this; the controls sit in the title-bar strip and nothing below it
 * is covered. Controls on the left are macOS traffic lights, reported with their margin on both sides, so the
 * row starts right after them and the gap matches the margin. Caption buttons on the right sit flush with the
 * window edge: the row's own 8px control gap keeps it off them (index.css, --app-titlebar-clear-*).
 */
export const TOP_ROW_CLEAR_START = `max(${SAFE_START}, var(--app-titlebar-clear-start))`;
export const TOP_ROW_CLEAR_END = `max(${SAFE_END}, var(--app-titlebar-clear-end))`;
/**
 * Space between the window edge and the centered column (0 once the window is narrower than the cap), for
 * padding on a capped row: % in padding resolves against the full-width parent. The column keeps its usual
 * padding until an inset actually reaches into it, so on wide windows the brand still lines up with the page.
 */
export const COLUMN_OFFSET = `max(0px, (100% - ${CONTENT_MAX_WIDTH}) / 2)`;
/**
 * `value` while a desktop shell draws window controls over the page (Electron's title-bar overlay, an installed
 * PWA's Window Controls Overlay), 0 otherwise. `height * 1000` is a CSS-only "is it non-zero": 0 stays 0,
 * anything else caps at `value`. Only for non-negative lengths. Staying in CSS keeps the DOM fixed, so macOS
 * fullscreen (the overlay goes away) changes the layout without remounting the page.
 */
export const withTitlebar = (value: string) => `min(calc(var(--app-titlebar-height) * 1000), ${value})`;
/**
 * The mobile drawer covers the header, so window controls on its edge (macOS traffic lights, in a left-to-right
 * layout) sit over its top corner: it starts below a title-bar strip, like a native macOS sidebar. Controls on the
 * other edge (Windows) leave it alone. From md the header runs across the sidebar instead and holds the controls
 * (AppShell).
 */
export const SIDEBAR_TITLEBAR_STRIP = 'min(calc(var(--app-titlebar-inset-start) * 1000), var(--app-titlebar-height))';
// The sidebar always holds the window's start edge (as the drawer and as the desktop column): it widens by that
// inset so the content inside keeps its usual geometry, and its background still reaches the edge.
export const SIDEBAR_OUTER_WIDTH = `calc(${SIDEBAR_WIDTH} + ${SAFE_START})`;
export const SIDEBAR_OUTER_WIDTH_COLLAPSED = `calc(${SIDEBAR_WIDTH_COLLAPSED} + ${SAFE_START})`;
/** Height of the strip window controls are drawn in (0 without a desktop shell). */
export const TITLEBAR_HEIGHT = 'var(--app-titlebar-height)';
/** The sticky header block: below every Koi overlay (dialog 900, popup 950, toast 1000), above the page. */
export const TOPBAR_Z_INDEX = 40;

/** Koi's keyboard focus outline (mirrors recipes/dimensions.ts focusRing; that helper isn't exported). */
export const focusRing = {
  outlineWidth: '2px',
  outlineStyle: 'solid',
  outlineColor: 'focus-ring',
  outlineOffset: '2px',
} as const;
