# Skeleton

A shimmering placeholder that stands in for content while it loads. It supplies only the fill color and the animation: its shape is up to you.

**When to use:** first loads of lists, cards and profiles, where the layout is known but the data isn't. Draw placeholders roughly the shape of the real content so nothing jumps when it arrives. For short waits inside a button or next to text, use Spinner; for measurable work, use Progress.

**Shape:** set `width`, `height`, `border-radius`, margins and layout through `className` or `style`; Skeleton sets none of these. Reuse the system's radii (`radius-full` for avatars and pills, `radius-sm` or `radius-lg` for text lines, `radius-panel` for card covers) so the placeholder matches what replaces it. Use `as="span"` inside a line of text. Children size it: they keep their space in the layout but are hidden, so `<Skeleton>示例标题</Skeleton>` is exactly one title tall and wide.

**Behavior:**
- Each Skeleton is `aria-hidden`. Mark the loading region itself with `aria-busy="true"` and an accessible name such as "加载中", then remove both when the content arrives.
- The shimmer is painted against the viewport (`background-attachment: fixed`), so every skeleton on the page sweeps as one band no matter its size. iOS Safari ignores fixed backgrounds, so there each skeleton shimmers on its own.
- With reduced motion, the shimmer stops and only the flat fill remains.

Values: `packages/react/src/recipes/skeleton.ts`; props: `packages/core/src/skeleton.ts`.
