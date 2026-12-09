# Card

A rounded container that groups related content. Its `glass` variant is Koi's frosted content panel.

**When to use:** list items with a title and actions, settings groups, summaries. Use `glass` only over imagery or color, as the blog does over its banner. Don't nest cards.

- `media` is full-bleed, flush with the rounded top edge. `padding="none"` is for content that brings its own.
- Footer actions sit at the inline end and wrap onto more rows when they don't fit. Title, description and body wrap.
- No shadow. Koi layers with translucency, not elevation.

Values: `packages/react/src/recipes/card.ts`; props: `packages/core/src/card.ts`.
