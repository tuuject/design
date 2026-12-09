# Toast

A short, floating confirmation on Koi's frosted glass, the same material as the blog's nav pill.

**When to use:** quick feedback after an action that doesn't need a response ("已保存", "已复制链接"). It disappears on its own after a few seconds. Anything the user must act on belongs in an Alert or a Dialog.

**Setup:** wrap the app once in `<ToastProvider>`, then call `useToast().toast({tone, title, description, action, duration})` from any component. A `duration` of 0 keeps the toast until it's closed. `Toast` can also be rendered on its own.

**Behavior:**
- Material: tinted glass with a backdrop blur and a float shadow, with panel corners like a Card. It has no border: the shadow alone lifts it off the page.
- It rises in on the spring curve. A swipe dismisses it in the direction it was flung, in either reading direction (the gesture is physical, not reading order).
- The stack is centred and its viewport carries the `dir` of the `DirectionProvider`, so a toast opened from an RTL subtree reads RTL even though it is portalled. Title and description wrap and hyphenate with the page's `lang` instead of overflowing the panel.
- Only a few toasts stack at once; a newer one closes the oldest for good.
- Its title and icon are one step above the page's base size on purpose: a toast is glanced at for a few seconds, so it reads larger than the text around it.
- Icons: brand color for info and success, the status text colors for warning and error.

**Accessibility:** error toasts use `role="alert"`; the other tones use `role="status"`.

Values: `packages/react/src/recipes/toast.ts`; props: `packages/core/src/toast.ts`.
