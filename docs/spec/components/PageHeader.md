# PageHeader

The top of a page: its `h1`, an optional one-line description and an optional mark beside the title, with the page's own controls at the inline end.

**When to use:** once, at the top of every page in an app or admin console, so titles, descriptions and page-level actions line up from page to page. It's the page's heading, not a Card header (use Card's `title`) and not a section heading (use an `h2`).

- `info` is a mark that explains the page, usually an IconButton opening a Tooltip. It keeps its size and never squeezes the title; a long unbroken title (an order number, an ID) breaks onto the next line instead of pushing the mark out of the header.
- The description wraps (and hyphenates with the page's `lang`) rather than pushing the actions off the row. Actions are never shrunk; several of them wrap onto more lines.
- Narrow: the header is its own container, and when it gets too narrow for the title and the actions to share a row, the actions take a full row under the title block. The width that matters is the header's, not the viewport's: the same header sits in a full-width page and in a form page's narrow column.

- Do put only page-level controls in `actions`; a control that belongs to one card goes in that card's header.
- Don't repeat the page title in the Breadcrumb and in the PageHeader description; the title belongs here, the trail only says where it is.

Values: `packages/react/src/recipes/page-header.ts`; props: `packages/core/src/page-header.ts`.
