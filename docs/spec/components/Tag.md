# Tag

An outlined pill chip for keywords, filters and removable selections.

**When to use:** article tags, active filters, and entered values like recipients. For pure status, use Badge.

- For a filter chip, pass `selected` and `onSelectedChange`: the tag becomes a toggle button with `aria-pressed`. `selected` on its own is only the look.
- `onRemove` adds a × button named "移除 <label>".
- A long keyword wraps and the pill grows rather than overflowing.

Values: `packages/react/src/recipes/tag.ts`; props: `packages/core/src/tag.ts`.
