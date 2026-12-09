# Progress

A rounded progress bar, either determinate or indeterminate.

**When to use:** to show how far along a task with a known length is (uploads, reading progress). Omit `value` when the length is unknown. For small inline waits, use Spinner.

- The bar eases to new values on the spring curve; the indeterminate bar slides continuously. Under reduced motion the indeterminate bar pulses in place instead of sliding, because its movement is the only sign that something is still happening.
- The indeterminate slide runs left to right in RTL too: it's motion, not reading order.

**Accessibility:** it renders `role="progressbar"` with `aria-valuenow`, named by `label`.

Values: `packages/react/src/recipes/progress.ts`; props: `packages/core/src/progress.ts`.
