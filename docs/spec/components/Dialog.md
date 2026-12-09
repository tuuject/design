# Dialog

A modal panel on a flat black scrim for decisions and short focused tasks.

**When to use:** confirmations (use `role="alertdialog"`) and short forms that need the user's full attention. Don't use it for content that could live on the page, or for messages that need no answer (use Toast).

**Footer:** actions in order: cancel as a `secondary` `ghost` Button, then the confirming solid Button: `primary`, or `error` when it destroys something. Footer buttons are rounded even when a pill `ShapeProvider` wraps the page; pass `shape="pill"` only to override.

**Behavior:**
- It renders into `document.body`.
- Focus moves to the first field or button and is trapped while the dialog is open. An `alertdialog` starts on the first footer button, the least destructive action.
- Esc, the × and a click on the backdrop call `onOpenChange(false)`. `dismissible={false}` stops the backdrop click, and an `alertdialog` never closes from the backdrop. `hideClose` drops the × for a confirmation that needs an explicit answer.
- When it closes, focus returns to the element that opened it.
- It's labelled by its title and described by its description.
- Long content: only the body scrolls; the title, description, × and footer stay put. The body's scrollbar runs along the panel edge inside the rounded corners, and the focus rings of the controls it holds aren't clipped.
- Title, description and body wrap and hyphenate with the page's `lang`; the footer wraps its buttons onto another row at phone widths instead of overflowing the panel.
- It scales in from just under full size around its center (no slide) and back out the same way, with the backdrop fading in step. The scrim has no blur: its opacity alone separates the overlay from the page.

**Shape:** the panel radius is the footer buttons' radius plus the panel padding, so the corners of the panel and of the end button are concentric. Change the padding or the button shape and the panel radius should follow.

Values: `packages/react/src/recipes/dialog.ts`; props: `packages/core/src/dialog.ts`.
