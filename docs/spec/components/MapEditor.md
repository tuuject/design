# MapEditor

A list of key-value rows: drag handle, key field, an arrow, value field, remove button, and an add button underneath.

**When to use:** editing a small map a form persists, such as HTTP headers, query parameters, environment variables or metadata. For a fixed set of named fields use Field with Inputs; for a single list of values use SetEditor.

The render props hand the control `value`, `onChange`, `disabled`, `readOnly` and `invalid`. Give the control an accessible name, because a row has no visible label.

**Data:**
- Keys are unique. A duplicate is never merged or dropped: both rows keep the value and show "键名不能重复" until one changes. `validateKey` runs only once the key is unique; its message replaces the built-in one when it returns a string.
- `value` is an array in display order. The app converts it to a `Map` after validating.
- Rows have internal ids, so typing never remounts a field. When the parent replaces the array, entries are matched by `keyEquals` + `valueEquals` (default `Object.is`); unmatched rows get new ids. Pass comparators for object keys or values.
- `sortable` controls the UI only: `false` hides the handle and the drag context, while the array keeps whatever order it came in.

**Layout:**
- One row is `[handle] [key] → [value] [remove]`, top-aligned so an error under one field doesn't move the others. Handle and remove are IconButtons of the fields' size; key and value split the width evenly. The arrow is decorative (`aria-hidden`).
- A dragged row lifts above its siblings. Errors render through Field. Add is a `ghost` secondary Button at the start under the rows; remove is a `ghost` error IconButton.
- Disabled dims the whole editor and disables every control; read-only drops the handle, remove and add, and hands `readOnly` to the fields.

**Accessibility:** rows are `<li>`s in a `<ul>`. The handle is a real button named "拖动排序" with a drag role description; a pointer has to move a few pixels before a drag starts, so a click doesn't start one. The keyboard grabs with Space or Enter, moves with the arrow keys, drops with Space or Enter and cancels with Esc; announcements and instructions are Chinese. Inputs inside a row keep their selection, cursor and copy/paste. The row order is committed once, on drop.

Values: `packages/react/src/recipes/collection-editor.ts`; props: `packages/core/src/map-editor.ts`.
