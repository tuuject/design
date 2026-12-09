# Popover

A small panel of controls anchored to a trigger.

**When to use:** a filter form, a view or density switcher, a short set of controls that would crowd the page. For a list of actions or links, use Menu; for a panel that needs the user's full attention, use Dialog; for a panel from the screen edge, use Drawer.

- The panel pads its content but adds no spacing inside it, so give the content its own.
- `placement` is reading-direction relative, so it mirrors in RTL.
- Give it a `label` when its content doesn't name the panel.

**Behavior:** a click on the trigger opens it, ↓ / Enter / Space open it from the keyboard, Esc and a click outside close it, and focus returns to the trigger. By default a popover is a small panel of controls, not a dialog, and leaves the page alone; `modal` traps focus and locks the page scroll.

**Look:** the panel Menu uses, so the two read the same. Taller content scrolls with the padding inside the scroll area, so the scrollbar runs along the panel edge, inside its rounded corners. It pops in from the trigger.

Values: `packages/react/src/recipes/floating-panel.ts`; props: `packages/core/src/popover.ts`.
