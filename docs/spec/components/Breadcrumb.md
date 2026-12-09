# Breadcrumb

The trail from the app's home to the page being shown, as one row in a topbar: muted ancestors that turn brand on hover, the current page in bold.

**When to use:** a page inside a hierarchy (an admin console, a documentation site) where the reader benefits from knowing where they are and can jump back up. It's orientation, not navigation: the main way around is the NavMenu. Don't repeat the page title in it on a page that already has a PageHeader title, and don't use it for steps in a sequence (that's a wizard).

**Items:** outermost page first, the current one last. The component knows nothing about a router: the app builds the items from its own routes (the admin template reads each route's `staticData.title`). An item that is both `href` and `current` renders as text. With client-side routing, call `details.event.preventDefault()` in `onSelect` and navigate yourself, but let modified clicks (Ctrl/Cmd/Shift/Alt) through so "open in a new tab" still works.

**Behavior:**
- A `<nav>` landmark around an `<ol>`, in one row with no background, border or padding of its own, so it sits directly in a topbar.
- Ancestors are Link's `plain` variant. The current page is bold `text` with `aria-current="page"` and no link behaviour.
- Separators are chevrons hidden from screen readers, so only the crumbs are read. They point along the reading direction, so they mirror in RTL.
- Truncation: every crumb stays on one line. Ancestors keep their width (a crumb is a section name, not a sentence) and the current page is the one that gives way, so a long title ends in an ellipsis instead of squeezing "首页" to one character or widening the topbar. Every crumb carries its full text as a `title`.
- Keyboard: the crumbs are ordinary links, so Tab walks them and Enter follows. The focus ring is drawn just inside the crumb, because the trail clips sideways to stay in the topbar.

- Do keep labels short: a section name, not a sentence.
- Don't put buttons, menus or counts in a crumb; the trail is text and links only.

Values: `packages/react/src/recipes/breadcrumb.ts`; props: `packages/core/src/breadcrumb.ts`.
