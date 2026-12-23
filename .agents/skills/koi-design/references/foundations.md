# Foundations: the judgment behind the tokens

The values and what each token is for are in `docs/spec/README.md` and the `usage` lines in `packages/tokens/src/tokens.json`. This file is what those can't say.

## Color

- **Pick the role by what the thing is**, not by the color you want: an object on the page is `surface`, secondary text `text-muted` (not opacity, not a lighter gray), a hairline `divider`. When unsure, read the `usage` lines instead of guessing.
- **If a color looks wrong in one theme, the role is wrong.** Every role carries both themes; never patch one with a per-theme override.
- Use a fill's paired `on-*` text, not `text` or white.
- Scale steps are for illustration and chart series only.
- Amber means link: nothing else clickable is amber, and amber never signals status. An `accent` Button at most once per view.
- Don't lean on "it's blue" to make a design work: Koi must stay recognizable under `rose`, through shape, glass and motion.
- A role on a background it wasn't designed for needs a pair in `packages/tokens/src/contrast-pairs.json`, then `pnpm contrast`. A consumer can't add one: pick an existing pair.

## Type

- **Don't drop to 12px to make something secondary beside 14px content**: 12px table headers and row-action labels read as fine print. Use `text-muted` or weight. `small` is for text that stands on its own (help, captions, tooltips).
- A secondary line stacked under a primary label (an id under a name, a row's meta) is `small` `text-muted`. When it would be the only line, it takes the primary's place: `body` in `text`. A one-line spot (a Select trigger) shows only the primary.
- Numbers that change in place use `tabular-nums`, so the element doesn't change width.

## Size and depth

- `md` wherever the page has room; `sm` only inside dense containers (table cells, tags), never to make a toolbar look tidy. An icon-only control is never `sm`: without a label, 28px is too small a target. One height per row.
- One shape per group of buttons; nested corners stay concentric when padding or shape changes.
- Glass only over imagery or color, never as decoration on a flat page. Prefer whitespace to a Divider.

## Spacing

- **Group first, then space: tight inside a group, loose between groups.** A column of unlike things never shares one gap. If every gap is equal, the hierarchy is missing: wrap what belongs together (a title and its message) and space the groups apart.
- Inside one card, as the Admin consent page does: a heading and the text under it `2` to `3`, items in a list `4`, groups `6`. `1` is only for a label and its `small` second line; a heading 4px from its text reads as one block.
- When in doubt, one spacing step looser.

## Style pitfalls no check catches

- Divider brings its own block margin (`4`). Inside a `gap` stack the two add up to a hole around the line: put the Divider and the groups it separates in a wrapper with no gap, so its margin is the only space.

- Panda spacing takes the step key: `padding: '6'`. `'space-6'` silently generates an empty rule.
- Panda extracts statically: a value computed at runtime is dropped without a warning. Write it as one string literal and reach tokens with `token()`.
- Native: `agent-doc/native.md` (Tamagui keys, no hover on touch).
