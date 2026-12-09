# Spinner

A small rotating ring for short, unmeasured waits.

**When to use:** inside buttons (Button's `loading` uses it), next to "加载中…" text, or centered in an area that's loading. For long or measurable work, use Progress.

- It draws in `currentColor`, so it takes the surrounding text color. Set `text-brand` on its parent for a branded spinner.
- Under reduced motion it turns more slowly instead of stopping: the spin is the only sign that something is still happening.

Values: `packages/react/src/recipes/spinner.ts`; props: `packages/core/src/spinner.ts`.
