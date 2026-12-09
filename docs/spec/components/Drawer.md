# Drawer

A panel that slides in from an edge of the viewport, on the dialog's backdrop.

**When to use:** navigation on small screens, filters, a help panel: content that belongs beside the page rather than in front of it. Use Dialog when the panel should sit in the middle of the screen and needs an answer, and Menu or Popover for a small panel anchored to a trigger.

**Side:** `left` and `right` are physical screen edges: a panel pinned to the left stays there in an RTL page. `start` and `end` are the inline edges, so `side="start"` opens on the right in RTL; use them for a navigation or filter drawer that should follow the reading direction. The default stays the physical `left`, which is what the prop meant before `start`/`end` existed.

**Behavior:**
- It renders into `document.body`.
- Focus moves into the panel and is trapped while it's open.
- Esc and a click on the backdrop close it; focus returns to the element that opened it.
- The page behind it doesn't scroll.
- It's labelled by its title (or by `label`), and described by its description. With `hideTitle` the heading stays in the accessibility tree but isn't drawn: use it when the content already starts with its own header (a brand and a nav list, say).
- It slides in and out on the `out` curve, not the spring: the spring's overshoot would pull the panel off the edge it's anchored to and show a gap behind it. On the logical sides the slide is mirrored in RTL.
- The hairline edge sits on the panel's inner edge, against the page. Footer actions are rounded and wrap onto a second row when they don't fit; a long title wraps rather than pushing the close button off the panel.

Values: `packages/react/src/recipes/drawer.ts`; props: `packages/core/src/drawer.ts`.
