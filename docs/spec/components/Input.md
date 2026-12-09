# Input

A single-line text field with soft rounded corners.

**When to use:** short free text, such as names, emails, URLs and search. Wrap it in a Field to give it a label, help text and errors. Use Textarea for multi-line text and Select for a fixed list.

- Outside a Field, give it an `aria-label`.
- Don't use a placeholder as a label.
- Its edge keeps 3:1 against `surface`; focused, the edge itself becomes the focus ring.

Values: `packages/react/src/recipes/input.ts`; props: `packages/core/src/input.ts`.
