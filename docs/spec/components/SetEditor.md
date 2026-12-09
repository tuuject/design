# SetEditor

A list of unique values: drag handle, one field, remove button, and an add button underneath.

**When to use:** editing a small set a form persists, such as tags, allowed hosts or feature flags. When the values pair a name with a value use MapEditor; a single pick from a known list is a Select or SelectPanel.

The render prop hands the control `value`, `onChange`, `disabled`, `readOnly` and `invalid`; give the control an accessible name.

**Data:**
- Values are unique. A duplicate is never deduplicated: both rows keep the value and show "值不能重复" until one changes. `validateValue` runs only once the value is unique; its message replaces the built-in one when it returns a string.
- `value` is an array in display order. The app converts it to a `Set` after validating.
- Rows have internal ids, so typing never remounts a field. When the parent replaces the array, entries are matched by `equals` (default `Object.is`); unmatched rows get new ids. Pass a comparator for object values.
- `sortable` controls the UI only: `false` hides the handle and the drag context, while the array keeps whatever order it came in.

**Layout and accessibility:** the same as MapEditor without the key column and the arrow: `[handle] [value] [remove]`, the field taking the rest of the row.

Values: `packages/react/src/recipes/collection-editor.ts`; props: `packages/core/src/set-editor.ts`.
