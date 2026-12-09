# SelectPanel

A dropdown whose panel the consumer draws: grouped options, rich rows (an avatar, a second line, a badge), and an optional search box. The trigger looks exactly like Select.

**When to use:** when Select's native picker isn't enough: options in titled groups, rows that need more than a line of text, or lists long enough to need a search (roughly 15 or more items). For a short plain list, use Select; it opens the platform picker on phones.

**Drawing the panel:** `children` is a function that receives the options to show, in the shape `items` has, already filtered by the search (groups left empty are dropped). It returns each option as a `SelectItem` (give it a `label` for type-to-find when its content isn't plain text), optionally inside `SelectGroup` and between `SelectSeparator`s, around any markup. Without `children`, every option is a `SelectItem` and every group a `SelectGroup`.

**Behavior:** a listbox without `searchable`, and a combobox with its input inside the panel with it. Either way: the panel opens below the trigger (flipping above near the viewport edge), at least as wide as the trigger; ↓ / Enter / Space open it, arrow keys move, Enter chooses, Esc closes and returns focus to the trigger. Disabled options can't be chosen. With a search box, focus stays in it while the arrow keys move the highlight.

**Look:**
- The trigger is identical to Select and Input. Its edge stays the focus ring while the panel is open, and the chevron turns over on the spring curve.
- The value keeps one line and ellipsizes, with the full text as the trigger's `title`.
- The panel reads like Menu's; the chosen option shows a check.
- Direction: the panel opens aligned to the trigger's start edge (mirrored in RTL), and its rows and check marks use logical order.

Values: `packages/react/src/recipes/select.ts`; props: `packages/core/src/select.ts`.
