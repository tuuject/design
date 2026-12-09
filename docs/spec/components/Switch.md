# Switch

A pill toggle whose thumb slides on Koi's springy curve.

**When to use:** a setting that takes effect immediately, such as a preference or feature toggle. If the change only applies after a Save button, use Checkbox instead.

- It renders a `button` with `role="switch"` and `aria-checked`.
- The off track keeps 3:1 against `surface`, so the control is visible before it's on.
- Direction: the thumb rests at the inline start and slides toward the inline end, so in RTL it travels the other way. The label wraps under a long translation and the track stays aligned with its first line.

Values: `packages/react/src/recipes/switch.ts`; props: `packages/core/src/switch.ts`.
