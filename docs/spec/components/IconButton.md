# IconButton

An icon-only button, square with rounded corners like Button (a circle with `shape="pill"`), like the RSS and menu buttons in Koi's nav.

**When to use:** compact, familiar actions where an icon is unambiguous: close, subscribe, menu, next. If the meaning isn't obvious, use a Button with a label, or wrap the IconButton in a Tooltip.

- `label` is required: it's the accessible name and the native title (a wrapping Tooltip replaces the title).
- Draw the icon in `currentColor`, usually with `<Icon icon={…} />`. A directional icon (`ChevronLeftIcon`, `ChevronRightIcon`, `ArrowRightIcon`) mirrors in RTL; `Icon`'s `mirrored` marks an app's own.
- The default `secondary` `ghost` is a gray icon that gains a soft gray fill on hover. Colors, variants and shapes follow Button.

Values: `packages/react/src/recipes/button.ts`; props: `packages/core/src/button.ts`.
