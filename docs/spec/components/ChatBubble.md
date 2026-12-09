# ChatBubble

A single chat or comment message: a soft panel whose fill and anchor corner tell the reader whose words they are.

**When to use:** chat threads, comment lists, support conversations. Compose the row (avatar, name, time, alignment) in the app; this component is only the bubble.

- `received` is a quiet muted panel; `sent` takes the action fill.
- The anchor corner is tighter than the others so a column of bubbles reads directionally. It sits at the block end on the sender's inline side, and mirrors in RTL.
- Long words wrap; the bubble has a maximum width and never stretches to fill its row.
- No shadow, no transition: the bubble is static; only alignment moves, and that's the app's layout.

**Accessibility:** plain text in a `<div>`. No ARIA needed; the sender's name and time, if shown, are the app's markup.

Values: `packages/react/src/recipes/chat-bubble.ts`; props: `packages/core/src/chat-bubble.ts`.
