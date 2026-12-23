# Composing pages

The Admin template is the reference composition for app pages: read its routes (`apps/admin/src/routes/`) and `agent-doc/admin.md` before inventing a layout. A consumer copies it rather than importing it (`agent-doc/consuming-koi.md`).

## Dashboards and admin pages

- **A list page puts its table straight on the page**, so a long list isn't boxed in. A table that shares the page with other panels (a dashboard's recent orders) goes in a Card.
- **One frame per area, never a frame in a frame.** No card of cards, no card around a component that brings its own border.
- **A card holds one thing.** Don't stack a toolbar, a divider, a table and a pager in one card to make a "table panel".
- **Siblings in a row line up**: same header height, same body shape, same value size; don't give only one of them a description line. Measure in a screenshot; don't eyeball.
- Filter bars lay out by their own width (container queries), not the viewport, so a collapsed sidebar doesn't break them. Search runs on a button or Enter, not per keystroke. The URL holds filter and paging state.
- Loading shows skeletons in the shape of the real content, sized so nothing jumps when data arrives.

## List pages

Top to bottom: PageHeader, filters, toolbar, table, pager, each its own block (`apps/admin/src/routes/_authed.orders.tsx`).

- The toolbar sits on the page, not in a card: actions at the start, selection count and refresh at the end.
- Filter labels stack above their controls; side-by-side labels in a filter bar read as cramped.
- **Size columns against real data.** With `layout="fixed"`, every fixed-content column (ids, amounts, status, times, actions) gets a width that fits its longest value with no ellipsis. **Leave two or more free-text columns unsized**, so spare room splits between them instead of pooling into one wide gap. Give the table a `minWidth` that still fits a 1280px window.
- A list that isn't a table still reads like one: a hairline under its header row and under every row, the last one too, so the list is closed before the pager.

## Workspaces

A page that is one continuous workspace (a list of providers beside the selected one's settings) is **split by `divider` hairlines, not Cards**: Cards frame independent things, and wrapping the parts of one workspace stacks frames. Its sections are unframed headings with their actions on the same row. Split side by side only where both panes fit, not at `md`; below that, stack.

## Status and single-task pages

A page that is one state or one decision (404, a finished flow, an OAuth consent) is one centered column: `apps/admin/src/components/status/NotFound.tsx`, `apps/admin/src/routes/_authed.oauth-success.tsx`, `apps/admin/src/routes/_authed.oauth-consent.tsx`.

- **The numeral or icon is the page's one hero mark, about 64px.** Empty's 24 to 32px icon is for an empty region inside a page, not for a whole page. No type token reaches that size yet, so the numeral is a literal there.
- Space the column by groups, not with one gap: the mark, then the title and its message as one group, then the action or the details.
- A decision is one Card of limited width. Its sections are split by Dividers, and the one main action sits full-width at the bottom.

## Charts

Koi has no chart component.

- Series may use scale steps. Adjacent series differ in lightness, not just hue; check both themes.
- Axis, legend and tooltip text is `small` `text-muted`. Series color goes on a dot or the mark, never on label text.
- Tooltips look like Koi's Popover panel. Values use `tabular-nums` and thousands separators; gridlines use `divider`.

## Content pages (blog-like)

- Reading column at most `content-max`; long-form text in Prose `md`.
- A pill `ShapeProvider` around the page gives the blog's voice.
- Glass Cards go over imagery or color (a banner), never over the flat page.

## Responsive

- The only breakpoint is `md` (768px), set in `packages/react/panda.base.ts`.
- **Design the phone layout as its own composition**: an element may move between breakpoints, not just stack. Render it twice (hidden at one breakpoint each) rather than contorting one element into both roles.
- On a phone, text is start-aligned and flows; edge navigation becomes a Drawer.
- Tables scroll sideways inside their own container; the page never does.
