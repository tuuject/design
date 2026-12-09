# Empty

A quiet placeholder for a place with nothing to show: an icon over a short title, with an optional description and a way out.

**When to use:** a list, table, search result or detail view with no content, whether nothing has been created yet, nothing matched the filters, or loading failed. It's a state of the page, not a container: don't wrap it in a Card for its own sake. For a one-line field hint, use the Field's description; while content is still arriving, use Skeleton.

- All the copy is the consumer's. The description says what happened and what to do next.
- The generous block padding is what makes it read as a state rather than a paragraph; the title is the one line that stands out from the muted copy.
- The icon is decorative and has no size of its own: an `Icon` or an illustration keeps the size it was given. A 24 to 32px icon reads best.
- The action is usually one Button; it keeps the surrounding shape (a pill page gives a pill button).
- No background, border or radius of its own: it takes whatever it sits on, the page or a Card.

**In a table:** TableEmpty renders the `plain` variant inside its cell, so a table's empty row and a page's empty state share one layout while the row still reads as table text. See Table.

Values: `packages/react/src/recipes/empty.ts`; props: `packages/core/src/empty.ts`.
