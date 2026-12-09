# Button

Koi's button: five colors, four variants, three sizes, and two shapes, `rounded` (the default) and the blog's `pill`.

**When to use:** any action. Choose `color` for what the action means and `variant` for how loud it should be.

**Color:**
- `primary` (sky): the main action of a view.
- `accent` (amber): a highlight action, such as a promotion or "new" call to action. Use it at most once per view, and never right beside a solid `primary`.
- `secondary` (gray): neutral actions such as cancel, back and close.
- `warning` (yellow): actions with consequences worth a second look ("强制同步").
- `error` (red): destructive actions such as delete or remove, usually confirmed in a Dialog.

**Variant:**
- `solid`: full fill; the strongest. Solids may sit side by side, such as a `secondary` solid beside the `primary` one; their colors tell them apart. The `accent` rule above still holds.
- `soft`: tinted fill; for alternatives next to a solid button.
- `outline`: transparent with a colored edge; for secondary actions on busy surfaces.
- `ghost`: text only; for toolbars, dialogs and low-emphasis actions.

**Shape:** rounded is the default and the dense shape: at `sm` its sides are tighter than a pill's, so adjacent actions in a table row or toolbar don't read as spread apart, while a pill keeps wider sides so it reads as a pill. Use `pill` (or a pill `ShapeProvider` around a page) for the blog's softer voice. Table cells and Dialog footers keep `rounded` for the buttons inside them, even inside a pill page.

**Behavior:**
- No variant has a shadow: buttons stay flat, and color alone sets their weight. On release, a soft ripple in the button's solid color spreads from the edge and fades to nothing. It's a transition, so a quick click plays it in full, and reduced motion skips it.
- Heights are floors: a label that doesn't fit on one line (a long translation, a compound word) wraps and the button grows taller instead of overflowing its container.
- `loading` puts a Spinner in place of `iconStart`, disables the button and marks it `aria-busy`. It looks disabled but keeps its spinner turning and shows a `progress` cursor. A button without a start icon gets wider by the spinner while it loads.

- Do keep labels to one line; wrapping is the fallback for translations, not the design.
- Do put the main action last in a row of actions, after the secondary ones, as in a Dialog footer.
- Do show a set of toggles (`aria-pressed`) as `soft` `primary` for the pressed one and `ghost` `secondary` for the rest, so only the current choice carries a fill.
- Don't use color alone to signal danger: say it in the label too ("删除").
- Pick one shape per group of buttons.

Values: `packages/react/src/recipes/button.ts`; props: `packages/core/src/button.ts`.
