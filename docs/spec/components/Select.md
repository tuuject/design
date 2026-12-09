# Select

A native dropdown styled like Input, with a chevron.

**When to use:** picking one option from a short list (up to about 15 items) when the options don't need to be visible at once. For 2 to 5 options that should stay visible, use a RadioGroup. For grouped or rich options, or a search box, use SelectPanel.

- It stays a native `<select>`, so it opens the platform picker on phones and is fully keyboard accessible. `<option>` and `<optgroup>` children work as well as `options`.
- It looks identical to Input, with the chevron at the inline end.
- A long option label is cut off inside the control rather than widening it, and nothing shows the full value; when labels run long, use SelectPanel, whose trigger carries the full text as a `title`.

Values: `packages/react/src/recipes/select.ts`; props: `packages/core/src/select.ts`.
