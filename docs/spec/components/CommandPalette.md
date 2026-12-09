# CommandPalette

A modal search box over a list of commands or results, after the Koi blog's site search: type to narrow the list, the arrow keys move, Enter runs.

**When to use:** jumping to a page or running a command from anywhere in an app (usually opened by a shortcut such as ⌘K, which the app binds), and site-wide search whose results open a page. For picking a value for a form field, use SelectPanel; for a handful of actions on one object, use Menu.

**Searching on your own:** with `filter={false}` the palette shows `items` as given, for an app that searches a server or an index and passes the results in; set `loading` while it runs. Such an app usually passes a prompt as `emptyText` while the query is empty and a "not found" after.

**Behavior:**
- It renders into `document.body` as a modal dialog named by `label`. Focus starts in the search box and stays there while the arrow keys move the highlight (the list is announced through `aria-activedescendant`); Tab can't leave the palette, and a press anywhere else in the panel (the icon, a group label, the gaps) leaves focus in the search box.
- The first row is always highlighted, so Enter right after typing runs the best match. ↑ / ↓ move, the pointer highlights the row under it, and Enter or a click chooses: `onSelect(item)` runs, then the palette closes. A row with `href` also follows its link, from the keyboard as well as the pointer. A disabled row can be highlighted, so a screen reader reads it and its description (say, why it's off), but it can't be chosen.
- Matching ignores case and accents. Groups left with no rows are dropped. Arrowing onto a group's first row scrolls its label into view too.
- Esc and a click on the backdrop close it; focus returns to the element that opened it. A visually hidden "关闭" button, outside the tab order, lets a screen reader close it without Esc.
- While `loading`, a spinner takes the search icon's place and the empty text waits: an empty list then means "not yet", not "nothing found". The panel keeps the empty text's height, so it doesn't jump between the prompt and the results. Rows already on screen stay choosable while the next search runs: Enter runs what the reader sees highlighted. An app that would rather not offer them clears `items` when the query changes.
- When the empty text appears, screen readers announce it.

**Look:**
- It shares Dialog's backdrop and scale-in.
- The panel sits high on the screen instead of centered, so it grows downward as results come in rather than jumping; only the list scrolls.
- Rows are transparent at rest; the highlighted row fills `surface-muted`. A highlighted disabled row draws the focus ring just inside its edge instead of the fill, so the highlight stays visible without promising that Enter will run it.

Values: `packages/react/src/recipes/command-palette.ts`; props: `packages/core/src/command-palette.ts`.
