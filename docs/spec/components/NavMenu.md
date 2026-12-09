# NavMenu

App navigation that renders the same items as a vertical sidebar or a horizontal top bar, with up to three levels, so a product can let each user choose the layout they prefer.

**When to use:** the main navigation of an app or admin console. Switch layouts with `orientation`; the items, sections and current value stay the same. For switching views inside one page, use Tabs instead.

**Items:**
- A parent only opens and closes its children; give the destination its own child item ("全部记录") instead of an `href` on the parent.
- With client-side routing, call `details.event.preventDefault()` in `onSelect` and navigate yourself.
- Item icons are drawn in `currentColor`. Children drop theirs and indent to line up with the parent's label.

**Vertical:** the brand sits on top, sections stack below it, and `footer` pins to the bottom. Items touch (hover and active fills meet), and the nav caps its own width; the sidebar or drawer around it may be narrower.
- A parent shows a chevron that turns over on the spring curve; clicking it expands or collapses its children in place.
- The current item's parents open on their own and show in bold, so the current page is never hidden.
- A list taller than the sidebar scrolls between the brand and the footer, with the scrollbar on the nav's inline-end edge, clear of the rows.

**Horizontal:** a single row with a smaller brand. Section labels are kept for screen readers only, and groups are separated by a short `divider` line. When items don't fit, the row scrolls sideways and its inline end fades out to hint at more, so put the most used items first.
- A parent shows a down chevron. Hovering with a mouse opens its panel below; moving away closes it after a short delay, so the pointer can travel into the panel. On touch, a tap opens it and another tap closes it.
- Level-3 children cascade into a second panel beside the first, like the Windows Start menu, opened the same way.
- A panel closes when an item is chosen, on Esc (focus returns to the parent), on a click outside, when its parent scrolls away (a page or container scroll that carries the nav with it, or the bar itself scrolling sideways) or when the window resizes. Scrolling the panel's own list leaves it open, and so does scrolling the page under a sticky or fixed bar that stays put: the panel follows its parent.
- Keyboard: ↓ on a parent opens its panel and focuses the first item; → or Enter on a level-2 parent opens its side panel, and ← closes it.
- Panels render into `document.body`, so the scrolling bar never clips them, and narrow to the room left on a small viewport. A branch taller than the room below its parent scrolls inside the panel.
- A top-level parent whose branch holds the current page shows the current fill.

**Collapsed rail:** `collapsed` turns the vertical nav into an icon rail, for a sidebar that folds away.
- Badges and chevrons are hidden; labels and the brand's text are kept for screen readers only, so every row and a linked brand keep their names whatever node the label is.
- An in-place panel would have nothing left to show, so every parent opens the same flyout panel as the horizontal bar, beside the rail.
- `collapsed` is ignored when horizontal.

**Shared:**
- The current item is bold and carries `aria-current="page"` (or the `current` value).
- Long labels: in the vertical sidebar a row grows to a second line instead of truncating the destination. The horizontal bar and the rail keep one row (the bar scrolls sideways instead). The brand keeps one line and ellipsizes, with its full name in a `title`.
- Direction: the rail's and the bar's flyouts open toward the inline end, and the submenu chevron mirrors.
- The component has no background of its own, so place it on `page-bg`, `surface` or `surface-muted`.
- Focus: the ring is drawn just inside each item, so it isn't clipped when the horizontal bar scrolls.
- Parents are buttons with `aria-expanded`. A `disabled` parent is a disabled button: it can't be expanded or open its panel, by pointer, hover or keyboard.

- Do keep labels short: two to four characters in Chinese reads best in both layouts.
- Don't go deeper than three levels; a fourth level is ignored. If a branch needs more, move it onto its own page.

Values: `packages/react/src/recipes/nav-menu.ts`; props: `packages/core/src/nav-menu.ts`.
