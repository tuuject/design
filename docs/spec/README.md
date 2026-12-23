Koi (こい, 恋) is a soft, rounded interface system grown out of tcdw's Koi blog theme: rounded and pill-shaped controls, frosted glass over color, sky-blue actions and amber links. Every component works in light and dark, following the reader's system setting.

This book says how to choose; the values live in code. Colors, type styles, spacing, radii, shadows and sizes are in `packages/tokens/src/tokens.json`, each with a `usage` note; component values are in `packages/react/src/recipes/`, props and defaults in `packages/core/src/`.

## Using it

- Install `@tuuject/koi-react` on the web or `@tuuject/koi-native` in Expo; setup is in `packages/react/README.md` and `agent-doc/consuming-koi.md`.
- Wrap the app once in `ToastProvider` if you use toasts.
- Style your own UI with the role tokens (`surface`, `text-muted`, `action`, `border-control`…), not the raw scales. Use the scales only for illustration and charts.

## Content fundamentals

- Write UI copy in Simplified Chinese, short and plain. Buttons are verbs ("保存", "发布文章", "删除"); navigation is nouns ("首页", "归档").
- Mixed Chinese/English copy is normal. `text-autospace: normal` is on the body, so let the browser add the CJK/Latin spacing; don't type spaces by hand.
- The tone is casual and warm, a little playful (Koi's own README signs off "好康！！！" and "谢谢w"), but never at the expense of clarity in errors. Write errors as the fix: "邮箱格式不太对，请检查一下。"
- Never use a middle dot as a separator, in copy or in code comments: give each inline item ("author, date") its own element and space them with a layout gap, and in a sentence use Chinese punctuation (，、). Content keeps its own dots (a transliterated name, a title). `scripts/check-dots.mjs` enforces it.
- No emoji in the UI. Dates are short, like "Oct 7, 2026". Mark optional fields with "（选填）" rather than marking every required one, unless most fields are optional.

## Color

- **Sky primary means action:** primary buttons, the current page, checked controls.
- **Amber accent means link and highlight.** Inline links are Link; navigation rows such as breadcrumbs use Link's `plain` variant. An `accent` Button is allowed for one highlight action per view, never beside a solid `primary`. Don't use amber for status.
- **Status:** info (sky), warning (yellow) and error (red) are for alerts, badges and field errors. Always pair a status color with an icon or a word. There is no success scale.
- **Buttons:** color and variant are separate choices. `color` says what the action means; `variant` says how loud it is.
- **Palettes:** sky and amber are the default palette, not the only one. A palette swaps the `primary-*` and `accent-*` scales and every role follows; Koi stays recognizable through its shapes, glass, roundness and motion, which a palette doesn't touch. `secondary`, `warning` and `error` never change. Pick an accent that's bright at its 400 step, like amber: the accent solid is the 400 step with dark text, so a dark accent (violet) still passes contrast but loses the light, warm highlight.
- **Contrast:** every text pair meets 4.5:1, and every control edge, focus ring and icon 3:1, in both themes and every built-in palette. Where the blog fell short, Koi goes one step darker (links and hover states in light mode). `pnpm contrast` checks the pairs in `packages/tokens/src/contrast-pairs.json`; a component that puts a token on a new background adds its pair there.

## Type

- One family token, `sans`, which every component uses. By default it's the system stack (PingFang, Microsoft YaHei and friends). `<html data-font="chill">` switches it to the rounded ChillRoundF (寒蝉全圆体, SIL OFL; Latin from Varela Round). ChillRoundF has two weights, 400 and 700, so under it anything asking for 600 renders at 700.
- **14px is the base.** `body` is the default for all UI text, and every component is sized around it. `display` is for one title per page at most. `prose` (16px) is the one exception to the 14px base, for long-form reading such as articles and docs; rendered rich text (markdown, CMS HTML) goes in Prose.
- Line heights are fixed px and every control is taller than its line box, so ascenders and Arabic diacritics have room. A new text style keeps at least 1.4× its size for the same reason.
- Arabic falls back to its own faces after the Latin and CJK ones. Font matching is per glyph, so Latin and CJK render exactly as they did. Koi sets no `letter-spacing`: on Arabic it breaks the joins between letters.

## Direction and text expansion

Every page must work when it reads right to left, and when a translation makes a label 40% longer. Both are tested with the stress stories, `KOI_DIR=rtl pnpm shots` and `pnpm rtl-check`; the rules that keep them working:

- **Logical properties for anything the reading direction decides.** Flex and grid already follow `dir`, so never swap `row` for `row-reverse`. A declaration that is genuinely physical (a Drawer pinned to a screen edge, a swipe direction, a measured offset) says why with a `koi-physical` comment; `scripts/check-logical-props.mjs` fails on the rest.
- **Transforms, gradients and measured offsets can't be logical.** A thumb that slides, a panel that slides in, a scroll fade at the inline end: give them a `:dir(rtl)` variant (or a mirrored gradient), never a language check in JavaScript. A floating panel's `placement` is reading-direction relative: `start` and `end` mirror in RTL.
- **An app turns RTL on twice**: `<html dir="rtl" lang="ar">` (or `dir`/`lang` on the root of the RTL region) for the browser, and `DirectionProvider` for component behaviour (floating placement, arrow keys). Portalled content (floating panels, toasts) keeps the direction of the subtree it was opened from.
- **Directional icons mirror, everything else never does.** `Icon`'s `mirrored` (Koi's chevrons and `ArrowRightIcon` set it) flips the drawing in RTL; close, check, search, play and logos stay as drawn. Never `scaleX(-1)` a page or a container.
- **Text wraps; it is not truncated to fit.** Buttons, badges, tags, menu and nav rows, field messages, dialog and toast copy grow a line instead of overflowing or clipping. No shrinking the type, no arbitrary fixed widths, no blanket `nowrap`. Where one line is the right call (a breadcrumb crumb, a SelectPanel's value, the NavMenu brand), the full string stays reachable as a `title` and the accessible name is never shortened. Hyphenation (`hyphens: auto`) leans on the page's `lang`, so a German compound breaks with a hyphen and Chinese is unchanged.
- **Technical strings are isolated LTR runs.** A key, model id, URL or path inside translated copy renders as `<bdi dir="ltr">` (or `unicode-bidi: isolate` with `direction: ltr`), or the bidi algorithm reorders it around the surrounding text. `isolate` alone is not enough: the run keeps the inherited RTL base direction, so `/srv/app` shows its leading slash at the end. Where the content may itself be either direction, `unicode-bidi: plaintext` lets its first strong character decide (`Prose` does this for `code`/`kbd`; `pre` is `direction: ltr`). Use markup, never invisible control characters, so copying yields the exact string.

## Shape, space and depth

- **Roundness is the identity.** Buttons, icon buttons and page numbers are rounded by default; tabs, tags, badges and switches are always pills. `shape="pill"` (or a pill `ShapeProvider` around a page, as on the blog) turns buttons into pills; Dialog footers and table cells stay rounded even then. Use one shape per group of buttons: a table's rounded row actions can sit above a pill Pagination.
- **Concentric corners.** A panel's radius is the radius of what sits in its corner plus the padding between them, so both corners share a center: `radius-dialog` is the footer buttons' `radius-lg` plus the Dialog's padding. Change the padding or the inner shape and the outer radius follows.
- **Sizes:** controls come in three heights, and components sharing a row use the same one. A reading column is at most `content-max`.
- **Depth comes from translucency, not shadows.** Use glass over imagery or color (the glass Card), and the tinted glass for floating chrome (Toast). Buttons are never shadowed; they stay flat. A shadow marks only what lifts out of a track (the active tab, a switch thumb) or floats over the page (Dialog, CommandPalette, Toast, floating panels). Cards have no shadow. `scripts/check-style-rules.mjs` keeps the list of which recipes may cast which shadow.

## Motion

Durations and curves are not in `tokens.json` yet: this section is their source, implemented in `packages/tokens/scripts/motion.mjs`, and native has to match it.

- Color and border changes take 150ms.
- Things that move use Koi's springy curve, `cubic-bezier(.47,1.64,.41,.8)`, taken from the blog's mobile menu: switch thumbs and progress bars over 400ms, check marks and radio dots over 250ms, floating panels and toasts popping in.
- Dialogs (and CommandPalette) scale in from their center over 300ms, with the backdrop fading in step.
- Things anchored to a viewport edge (a drawer, a side sheet) slide in on the `out` curve (`cubic-bezier(0, 0, .2, 1)`) over 200ms instead. The spring's overshoot would pull them off the edge and show the gap behind them.
- Overlays fade in over 150 to 200ms.
- Under `prefers-reduced-motion` motion stops, except where it is the only sign that work is still going on: Spinner turns more slowly and an indeterminate Progress pulses in place instead of sliding.

## Iconography

- Icons are Font Awesome Free Solid, drawn as inline SVG in `currentColor`. Koi has no icon set of its own: icons are data in Iconify's format (`{ body, width, height }`), so a missing icon can come from another Iconify set or be drawn by hand in the same format. Prefer Solid; when borrowing from another set, pick a filled one so a row of icons keeps one weight.
- The components' own icons (close, check, chevrons, sort, search, external, and info / warning / error / success) are exported by name; anything else goes through `Icon`.
- Font Awesome Free icons are CC BY 4.0: keep the attribution in the package that ships them.
- An icon's size follows the text beside it (the `icon` sizes in `tokens.json`).
- No emoji or icon fonts. An icon-only control needs an accessible name (IconButton's `label`).
- Koi has no logo of its own. Set the product name in `display` type.

## Accessibility

- **Focus:** every interactive element shows the `focus-ring` outline just outside it. Fields draw the ring on their edge. In a menu, listbox or command list the highlighted row shows a fill instead. NavMenu items and Breadcrumb crumbs draw the ring just inside their edge, because their containers clip sideways.
- **Forms:** use Field around every form control so the label, help text and error message are wired to it (`id`, `aria-describedby`, `aria-invalid`).
- **Keyboard:** Dialog traps focus, closes on Esc and returns focus when it closes. Tabs move with the arrow keys and Home/End. Tooltip opens on keyboard focus.
- **Status:** warning and error Alerts and error Toasts use `role="alert"`; info Alerts and the other Toasts use `role="status"`.

## Choosing a component

- Searchable choice from a fixed list is SelectPanel; a modal search over commands or site results is CommandPalette. A dropdown of actions or links is Menu; a panel of controls is Popover; a panel from the screen edge is Drawer; nothing to show is Empty. App navigation is NavMenu, vertical or horizontal. Tables are plain Table parts and DataTable; sorting, filtering and selection logic come from the app or a headless table library.
- A day is DatePicker, a time of day TimePicker, both together DateTimePicker; each has a range version (DateRangePicker, TimeRangePicker, DateTimeRangePicker) for a start and an end picked as one value.
- Not included: free-text autocomplete.

## Source

Colors, type sizes, radii, shadows, blur and the font come from tcdw/koi (the ref is in `tokens.json` `meta`), with palette values from Tailwind. The `secondary`, `warning` and `error` scales and all role tokens were added here. All components are hand-written for this system; the blog's Astro/Svelte components were not imported.
