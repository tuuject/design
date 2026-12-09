# Tooltip

A small inverted bubble that names or explains the element it's attached to, on hover or keyboard focus.

**When to use:** to name icon-only buttons and add brief, non-essential hints. Never put essential information or interactive content in a tooltip. Touch users may never see it.

- Give it exactly one focusable child and a short phrase.
- Copy longer than the bubble's width wraps and hyphenates with the page's `lang`, and the portalled bubble carries the `DirectionProvider`'s direction.

**Accessibility:** it opens on keyboard focus as well as hover. The trigger gets `aria-describedby` while the tooltip is shown, and Esc hides it.

Values: `packages/react/src/recipes/tooltip.ts`; props: `packages/core/src/tooltip.ts`.
