# CommandPalette

A modal search box over a list of commands or results, after the Koi blog's site search: type to narrow the list, the arrow keys move, Enter runs.

**When to use:** jumping to a page or running a command from anywhere in an app (usually opened by a shortcut such as ⌘K, which the app binds), and site-wide search whose results open a page. For picking a value for a form field, use SelectPanel; for a handful of actions on one object, use Menu.

**The consumer supplies:** `open` and `onOpenChange`, `items` and usually `onSelect(item)`.
- `items` are rows (`{value, label, description?, icon?, keywords?, href?, disabled?}`) or titled groups of them (`{label, items}`). `description` is a second line (what a command does, a result's excerpt); `keywords` are extra words the filter matches but nobody sees (an English name, synonyms); `href` makes the row a link.
- Search text: uncontrolled (it starts empty each time the palette opens; `defaultQuery` to prefill) or `query` / `onQueryChange`.
- `filter`: `true` (default) shows the rows whose label or keywords contain the query. `false` shows `items` as given, for an app that searches on its own (a server or an index) and passes the results in; set `loading` while it runs.
- Optionally `placeholder` (default "输入关键词搜索", also the search box's accessible name), `label` (the palette's accessible name, default "命令面板") and `emptyText` (default "无匹配项"; an app searching on its own usually passes a prompt while the query is empty and a "not found" after). `className` lands on the panel, and `classNames` (keyed `backdrop`, `viewport`, `search`, `searchIcon`, `input`, `list`, `empty`, `group`, `groupLabel`, `item`, `itemIcon`, `itemText`, `itemDescription`, `close`) adds classes to the other parts.

**Behavior:**
- It renders into `document.body` as a modal dialog named by `label`. Focus starts in the search box and stays there while the arrow keys move the highlight (the list is announced through `aria-activedescendant`); Tab can't leave the palette, and a press anywhere else in the panel (the icon, a group label, the gaps) leaves focus in the search box.
- The first row is always highlighted, so Enter right after typing runs the best match. ↑ / ↓ move, the pointer highlights the row under it, and Enter or a click chooses: `onSelect(item)` runs, then the palette closes. A row with `href` also follows its link, from the keyboard as well as the pointer. A disabled row can be highlighted, so a screen reader reads it and its description (say, why it's off), but it can't be chosen.
- Matching ignores case and accents. Groups left with no rows are dropped.
- Esc and a click on the backdrop close it; focus returns to the element that opened it. A visually hidden "关闭" button, outside the tab order, lets a screen reader close it without Esc.
- While `loading`, a spinner takes the search icon's place and the empty text waits: an empty list then means "not yet", not "nothing found". The panel keeps the empty text's height, so it doesn't jump between the prompt and the results. Rows already on screen stay choosable while the next search runs: Enter runs what the reader sees highlighted. An app that would rather not offer them clears `items` when the query changes.
- When the empty text appears, screen readers announce it.

**Styling:**
- Backdrop: Dialog's, `backdrop` (black at 60%) with no blur, fading with the panel over 300ms.
- Panel: `surface`, `radius-panel` (24px) corners, `shadow-float`, at most 672px wide, centered horizontally with a 16px gutter and 48px from the top of the viewport (not centered vertically, so it grows downward as results come in). It scales in from 96% around its center over 300ms, like Dialog. At most the viewport height minus 48px top and bottom; only the list scrolls.
- Search row: 64px tall, an 18px (`icon-lg`) search icon in `text-muted` centered in a 64px square, then the input in `body`. It has a 1px `divider` line below; while the input is focused (always, in practice) the row fills `surface-muted` and the line fades into it.
- List: 16px padding, 8px between rows, 16px between groups. Group labels are `small` `text-muted`, inset 8px.
- Rows: `surface-muted`, `radius-lg` (8px; with the list's 16px padding, concentric with the panel's 24px corners), at least 44px tall (`control-lg`). The icon sits in a 44px square at the start, so it centers on the label's line however many lines follow; without an icon the text starts 16px in. Label in `body` `text`, description in `small` `text-muted`, 4px apart; both wrap. The highlighted row fills `action` with `on-action` text, description and icon. Disabled rows are `text-disabled`; highlighted, they keep their fill and draw the 2px `focus-ring` just inside their edge instead. Arrowing onto a group's first row scrolls its label into view too.
- Empty text: `text-muted`, centered, 64px above and below.
- Direction: logical layout throughout; in RTL the icon and text start at the right.
