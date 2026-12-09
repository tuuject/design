# Alert

An inline message box for information, warnings and errors related to the page or a section.

**When to use:** persistent messages that belong to the content, such as a failed save, a notice or a quota warning. For brief confirmations that disappear on their own, use Toast. For field-level problems, use the Field's `error`.

- Every tone has its own icon, so the meaning never depends on color alone.
- Title and body wrap, and the close button keeps its own room, so a long message never runs under the ×.

**Accessibility:** warning and error alerts use `role="alert"`, info uses `role="status"`.

Values: `packages/react/src/recipes/alert.ts`; props: `packages/core/src/alert.ts`.
