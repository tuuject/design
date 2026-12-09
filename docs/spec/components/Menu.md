# Menu

A dropdown list of actions or links that opens from a trigger.

**When to use:** row actions, the signed-in user's menu, a grouped navigation flyout. For choosing a value from a list, use SelectPanel (it tracks the choice); for a panel of controls, use Popover.

- A row with `href` is a real anchor, so middle-click and copy-link work. With client-side routing, call `details.event.preventDefault()` in `onSelect` and navigate yourself.
- `placement` is reading-direction relative: `bottom-start` aligns with the trigger's start edge, so it mirrors in RTL, and `right-start` opens toward the inline end (to the left in RTL).
- `finalFocus(interactionType)` (web only) chooses where focus goes when the menu closes: return an element to focus, or `false` to leave focus alone. By default it returns to the trigger. `ChangeSummary` uses it to jump to the field that was picked.

**Behavior:** ↓ / Enter / Space open it, arrow keys move, typing jumps to a matching row, Enter chooses, Esc closes and returns focus to the trigger, and a click outside closes it. `openOnHover` also opens it from the mouse, for navigation flyouts; a hover-opened menu is never modal. `modal` locks the page scroll and blocks outside clicks while it's open; set it to false when choosing a row starts a scroll or a navigation, so neither is swallowed.

**Look:**
- It shares its panel with Popover, and reads the same as SelectPanel's, so every floating list in Koi looks alike.
- Past the panel's maximum height only the rows scroll; the header and footer stay put, and the scrollbar runs along the panel edge inside its rounded corners.
- A label longer than the panel is wide wraps onto a second line and the row grows (with hyphenation when the page's `lang` allows it).
- The current row is bold, with `aria-current="page"`.

Values: `packages/react/src/recipes/floating-panel.ts`; props: `packages/core/src/menu.ts`.
