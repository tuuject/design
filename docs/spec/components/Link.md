# Link

An inline text link in Koi's signature style: amber text over a dashed underline that fills with a soft tint on hover.

**When to use:** links inside running text. For standalone actions, use Button (`ghost` for a quiet one). For a row of navigation links such as breadcrumbs, use `variant="plain"`.

- `external` is for off-site links: it opens a new tab and adds an arrow glyph and a screen-reader note ("在新窗口打开").
- `plain` is secondary text with no underline and no tint in any state, turning brand on hover: a link that reads as a muted label until pointed at.
- Don't use amber for anything else clickable. Amber means "link". The one exception is `plain`: it's not amber at rest and only turns brand on hover, so keep it to navigation rows, never to inline links.

Values: `packages/react/src/recipes/link.ts`; props: `packages/core/src/link.ts`.
