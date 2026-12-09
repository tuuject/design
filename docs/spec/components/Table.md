# Table

A plain, quiet data table: hairline rows, muted bold column headers, and rows with a minimum height. It comes in two layers: table parts you compose yourself (the shape a headless table library such as TanStack Table expects), and DataTable, a ready-made table built from those parts.

**When to use:** records people scan and compare across columns, such as orders, users and logs. A list page puts the table straight on the page, so a long list doesn't feel boxed in; a table that shares the page with other panels, such as a dashboard's recent orders, goes in a Card. For a short list of settings or a single record, use plain layout or a description list instead.

**Parts:** each part renders its native element and passes every native attribute through, so a headless library can drive them directly. Sorting, filtering and selection logic come from the app or that library. Put numbers at `align="end"`.

**Behavior:**
- The table sits in a container that scrolls sideways when the table is wider than it; the page itself never scrolls sideways. Give the table a `min-width` when its columns shouldn't squeeze.
- A sortable header is a real `<button>` inside the `<th>`, so it's reachable with Tab and works with Enter and Space. The sorted column's `<th>` carries `aria-sort` (`ascending` or `descending`). Header cells are `<th scope="col">`.
- `layout="auto"` (default) sizes columns by their content, so they shift whenever the content changes. `layout="fixed"` sizes them by the widths given; columns without a width share the rest, and content that doesn't fit ends in an ellipsis. Use `fixed`, with widths on every column but the one that should stretch, wherever rows load or page in place: nothing moves when skeletons turn into data.
- While DataTable is `loading`, it shows skeleton rows and marks the table `aria-busy`. Each placeholder takes the size of its column's `skeleton` sample (a sample value, or the element itself, such as a Badge) and follows the column's alignment. Set `skeletonRows` to the page size so the table keeps its height.
- The empty row is Empty's `plain` variant in a cell that keeps the table's copy style, so it reads as table text.

**Look:**
- Numbers use tabular figures so they line up. Cells don't wrap.
- Header cells use `label` type in `text-muted`: the muted color and weight set them apart from the body, where a smaller size would read as fine print next to the rows.
- Rows grow past their minimum height for taller content, with content vertically centered.
- The table has no background, border or radius of its own; it takes whatever it sits on, the page or a Card.

**Row actions:** `sm` `ghost` Buttons, next to each other with no gap. Buttons inside a cell default to `shape="rounded"`, whose tight `sm` sides keep a row of actions compact, even when a pill Pagination sits under the table; they keep the cell's label size even at `sm`, so they match the text around them. End-align the actions column and pull the group outward by the buttons' side padding, so the last label lines up with the header. Icon-only actions are `md` IconButtons instead, in a cell with `paddingBlock="none"` so the row keeps its height; the bigger target makes up for the missing label.

- Don't put a `primary` Badge in a row that can be selected: its fill is the selected row's fill, so the badge disappears into it.

Values: `packages/react/src/recipes/table.ts`; props: `packages/core/src/table.ts`.
