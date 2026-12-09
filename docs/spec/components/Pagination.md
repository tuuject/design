# Pagination

Page navigation in three shapes: `numbered`; `simple`, which is the blog's two large buttons around "n / m"; and `compact`, page numbers between two circular icon-only buttons.

**When to use:** lists split into pages. Use `simple` for reading flows like blog lists, `numbered` when people jump around, and `compact` where the row shouldn't stretch across the page (a table footer, a narrow panel).

- Page numbers and prev/next follow the surrounding shape: rounded by default, pills inside a pill `ShapeProvider` (the blog wraps `simple` in one). `compact` is always pills, page numbers included, so the row reads as one set of circles.
- In `compact`, prev and next are chevrons only; `prevLabel`/`nextLabel` become their accessible names and tooltips.
- `numbered` and `simple` push prev/next to the ends; `compact` packs everything together.
- The current page takes the action fill and `aria-current="page"`.
- Direction: the prev/next chevrons mirror (prev points along the reading direction, next against it), and the row's order, gaps and page numbers follow `dir` on their own. Long `prevLabel`/`nextLabel` wrap the row rather than overflowing it.

Values: `packages/react/src/recipes/pagination.ts`; props: `packages/core/src/pagination.ts`.
