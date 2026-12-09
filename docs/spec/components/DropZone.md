# DropZone

A dashed area that collects files: drop them on it, or click, Space or Enter to open the platform picker.

**When to use:** importing files where drag and drop is a shortcut, never the only path. Validation, progress and the result list stay in the app; the component only hands over the files.

- The dashed edge is the same quiet line as cards and tags, and hover raises it only a step, still quieter than a control edge. While files are dragged over it, it takes the action tint.
- With no title it is named "选择文件".
- Disabled, neither a click nor a drop does anything.

**Accessibility:** the area is a `role="button"` in the tab order, opened by Enter or Space, and carries `aria-disabled` when disabled. The file input is hidden and sits outside the button, because a button may not contain another labelable control.

Values: `packages/react/src/recipes/drop-zone.ts`; props: `packages/core/src/drop-zone.ts`.
