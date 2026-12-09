# Field

A form row that wraps one control with its label, help text and error message, and wires up the accessibility for you.

**When to use:** around every Input, Textarea and Select in a form. Stack Fields with `space-4` between them.

**What it wires up:** the child control receives the `id` the label points at, `aria-describedby` linking the error and help text, and `aria-invalid` when there's an error.

- The error carries an icon, so the meaning doesn't rely on color alone.
- The label, the help text and the error message wrap inside the form column (the error keeps its icon beside the first line) and hyphenate when the page's `lang` allows it. Nothing is truncated.
- Write errors as a fix, not a scolding: "邮箱格式不太对，请检查一下。"

Values: `packages/react/src/recipes/field.ts`; props: `packages/core/src/field.ts`.
