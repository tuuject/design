Koi (こい, 恋) is a soft, rounded interface system grown out of tcdw's Koi blog theme: pill-shaped controls, frosted glass over color, sky-blue actions and amber links, all set in the rounded ChillRoundF. Every component works in light and dark, following the reader's system setting.

## Using it

- Load `components/fonts.css` (ChillRoundF), the tokens, `components/bundle.css`, React 18 and `components/bundle.js`. Components are then on `window.Koi`: `Koi.Button`, `Koi.Field`… Props are typed in `components/index.d.ts`.
- Wrap the app once in `Koi.ToastProvider` if you use toasts.
- Style your own UI with the role tokens (`surface`, `text-muted`, `action`, `border-control`…), not the raw scales. Use the scales (`primary-*`, `accent-*`, `secondary-*`, `warning-*`, `error-*`) only for illustration and charts.

## Content fundamentals

- Write UI copy in Simplified Chinese, short and plain. Buttons are verbs ("保存", "发布文章", "删除"); navigation is nouns ("首页", "归档").
- Mixed Chinese/English copy is normal. `text-autospace: normal` is on the body, so let the browser add the CJK/Latin spacing; don't type spaces by hand.
- The tone is casual and warm, a little playful (Koi's own README signs off "好康！！！" and "谢谢w"), but never at the expense of clarity in errors. Write errors as the fix: "邮箱格式不太对，请检查一下。"
- Never use a middle dot (`U+00B7`, `U+30FB` and look-alikes such as `U+0387`, `U+2027`, `U+22C5`, `U+FF65`) as a separator, in copy or in code comments. To separate inline items like "author, date" or "name, time", put each in its own element and space them with a layout gap (`gap: '3'`); in a sentence, use Chinese punctuation (，、). Content keeps its own dots: a transliterated name or a title is written as it is. `scripts/check-dots.mjs` enforces it; mark a line that carries such content with `koi-allow-dot: <reason>`.
- No emoji in the UI. Dates are short, like "Oct 7, 2026". Mark optional fields with "（选填）" rather than marking every required one, unless most fields are optional.

## Color

- **Grounds:** `page-bg` (white / `secondary-950`), with objects on `surface` and quiet fills on `surface-muted`. Text is `text`, secondary text `text-muted`, disabled text `text-disabled`.
- **Sky primary = action.** `action` (`primary-700`) fills primary buttons, the current page and checked controls (`control-checked`). Tinted actions use `action-subtle`. Brand-colored text uses `text-brand`.
- **Amber accent = links and highlights.** Inline links are `link` with a dashed `link-border` underline; navigation rows such as breadcrumbs use Link's `plain` variant (`text-muted`, `text-brand` on hover); small highlights are `highlight`. An `accent` Button is allowed for one highlight action per view, never beside a solid `primary`. Don't use amber for status.
- **Status:** use `info-*` (sky), `warning-*` (yellow) and `error-*` (red) as surface/border/text triples for alerts, badges and field errors. Always pair a status color with an icon or a word.
- **Buttons:** color and variant are separate choices. `color` (`primary`, `accent`, `secondary`, `warning`, `error`) says what the action means; `variant` (`solid`, `soft`, `outline`, `ghost`) says how loud it is. Each color has its own `<color>-solid`, `-soft`, `-fg` and `-edge` tokens, with matching `on-` text colors.
- **Borders:** `border` is decorative (cards, tags). Control edges use `border-control`, which keeps 3:1 against `surface`, and hairline separators use `divider`.
- **Palettes:** sky and amber are the default palette, not the only one. A palette swaps the `primary-*` and `accent-*` scales and every role follows; Koi stays recognizable through its shapes, glass, roundness and motion, which a palette doesn't touch. `secondary`, `warning` and `error` never change. Pick an accent that's bright at its 400 step, like amber: `accent-solid` is the 400 step with 950-step text, so a dark accent (violet) still passes contrast but loses the light, warm highlight. Built-in palettes: `koi` (default) and `rose`.
- **Contrast:** every text pair meets 4.5:1 in both themes, and every control edge and focus ring meets 3:1. To get there, links and hover states use one step darker than the blog in light mode: `link` is `accent-700` and `action-hover` is `primary-800`. White check marks on the dark `control-checked` are 4.0:1, which is fine for an icon.

## Type

- One family, `sans`: ChillRoundF (寒蝉全圆体, SIL OFL; Latin from Varela Round), falling back to `-apple-system` and "Microsoft YaHei". It has two weights, 400 and 700; anything asking for 600 renders at 700.
- The font ships as 121 unicode-range subsets in `fonts/`, declared by `components/fonts.css`. The browser fetches only the subsets a page uses.
- **14px is the base.** `body` (14px / 20px) is the default for all UI text, and every component is sized around it.
- Headings: `display` 30px (one per page), `heading-1` 24px, `heading-2` 20px (also dialog titles), `heading-3` 16px (also card titles and the NavMenu product name). All are bold.
- Text: `small` (12px / 16px) for help, descriptions and tooltips; `caption` (12px bold) only for badges. `prose` (16px / 1.75) is the one exception to the 14px base, for long-form reading such as articles and docs. Rendered rich text (markdown, CMS HTML) goes in Prose, which sizes everything inside in em so the same styles work at 14px or 16px.
- Controls: `label` (14px bold) for field labels, table headers and alert titles, `button` (14px) and `button-sm` (12px) for buttons (`sm` buttons in table cells keep `button`).
- Line heights are fixed px (20px for 14px text) and every control is taller than its line box, so ascenders and Arabic diacritics have room. A new text style keeps at least 1.4× its size for the same reason.
- Arabic falls back through `SF Arabic`, `Geeza Pro`, `Noto Sans Arabic` and `Tahoma` after the Latin and CJK fonts (see `tokens.json`). Font matching is per glyph, so Latin and CJK render exactly as they did. Never set `letter-spacing` on text that can be Arabic: it breaks the joins between letters.

## Direction and text expansion

Every page must work when it reads right to left, and when a translation makes a label 40% longer. Both are tested with the stress stories and `KOI_DIR=rtl pnpm shots`; the rules that keep them working:

- **Logical properties for anything the reading direction decides.** `ps`/`pe`, `ms`/`me`, `insetInlineStart`/`insetInlineEnd`, `borderInlineStart*`, logical corner radii (`borderEndStartRadius`), `textAlign: 'start'`/`'end'`, `marginInlineStart: 'auto'`. Flex and grid already follow `dir`, so never swap `row` for `row-reverse`. A declaration that is genuinely physical (a Drawer pinned to a screen edge, a swipe direction, a measured offset) keeps its physical form with a `// koi-physical: <reason>` comment; `scripts/check-logical-props.mjs` fails on the rest.
- **Transforms, gradients and measured offsets can't be logical.** A thumb that slides, a panel that slides in, a scroll fade at the inline end: give them a `:dir(rtl)` variant (or a mirrored gradient), never a language check in JavaScript. A floating panel's `placement` is reading-direction relative because its positioner knows the direction: every Koi floating component writes `dir` on its Positioner, and the positioner mirrors `start`/`end` (and resolves `inline-start`/`inline-end`) from it.
- **An app turns RTL on twice**: `<html dir="rtl" lang="ar">` (or `dir`/`lang` on the root of the RTL region) for the browser, and `DirectionProvider` for component behaviour (floating placement, arrow keys). The provider renders no element of its own; Koi writes `dir` on the Positioner/Viewport of everything it portals, so floating content keeps the direction of the subtree it was opened from.
- **Directional icons mirror, everything else never does.** `Icon`'s `mirrored` (Koi's chevrons and `ArrowRightIcon` set it) flips the drawing in RTL; close, check, search, play and logos stay as drawn. Never `scaleX(-1)` a page or a container.
- **Text wraps; it is not truncated to fit.** Buttons, badges, tags, menu and nav rows, field messages, dialog and toast copy grow a line instead of overflowing or clipping. No shrinking the type, no arbitrary fixed widths, no blanket `nowrap`. Where one line is the right call (a breadcrumb crumb, a select's value, the NavMenu brand), the full string stays reachable as a `title` and the accessible name is never shortened. Hyphenation (`hyphens: auto`) leans on the page's `lang`, so a German compound breaks with a hyphen and Chinese is unchanged.
- **Technical strings are isolated LTR runs.** A key, model id, URL or path inside translated copy renders as `<bdi dir="ltr">` (or `unicode-bidi: isolate` with `direction: ltr`), or the bidi algorithm reorders it around the surrounding text. `isolate` alone is not enough: the run keeps the inherited RTL base direction, so `/srv/app` shows its leading slash at the end. Where the content may itself be either direction, `unicode-bidi: plaintext` lets its first strong character decide (`Prose` does this for `code`/`kbd`; `pre` is `direction: ltr`). Use markup, never invisible control characters, so copying yields the exact string.

## Shape, space and depth

- **Roundness is the identity.** Buttons, icon buttons and page numbers are rounded (`radius-lg`, 8px) by default; tabs, tags, badges and switches are pills (`radius-full`). `shape="pill"` (or a pill `ShapeProvider` around a page, as on the blog) turns buttons into pills; Dialog footers and table cells stay rounded even then. Use one shape per group of buttons: a table's rounded row actions can sit above a pill Pagination. Fields and alerts are `radius-xl` (12px), cards and toasts `radius-panel` (24px), dialogs `radius-dialog` (32px, concentric with their 8px buttons). Only checkboxes (`radius-sm`), and tooltips and rounded buttons (`radius-lg`), are tighter.
- **Sizes:** controls come in three heights, `control-sm` 28, `control-md` 36 (default) and `control-lg` 44, and components sharing a row use the same size. Checkboxes and radios are 16px, switches 36 × 20px.
- **Spacing:** use the 4px steps, `space-1`…`space-16`: `space-2` inside controls, `space-4` between fields, `space-6` inside cards and dialogs, `space-8` between groups. A reading column is at most `content-max` (56rem).
- **Depth comes from translucency, not shadows.** Use `surface-glass` with `blur-panel` over imagery or color (the glass Card), and `surface-glass-tint` with `blur-float` for floating chrome (Toast). Shadows: never on buttons, which stay flat (the press ripple fades to nothing); `shadow-raised` on the active tab and switch thumbs; `shadow-float` only for things floating over the page (Dialog, CommandPalette, Toast). Cards have no shadow.

## Motion

- Color and border changes take 150ms.
- Things that move use Koi's springy curve, `cubic-bezier(.47,1.64,.41,.8)`, taken from the blog's mobile menu: switch thumbs and progress bars over 400ms, check marks and radio dots over 250ms, dialogs scaling in from their center over 300ms, and toasts popping in.
- Things anchored to a viewport edge (a drawer, a side sheet) slide in on the `out` curve (`cubic-bezier(0, 0, .2, 1)`) over 200ms instead. The spring's overshoot would pull them off the edge and show the gap behind them.
- Overlays fade in over 150–200ms. The Dialog backdrop is the exception: it fades over 300ms, in step with the panel.
- All motion stops under `prefers-reduced-motion`.

## Iconography

- Icons are Font Awesome Free Solid, drawn as inline SVG in `currentColor`. Koi has no icon set of its own: icons are data in Iconify's format (`{ body, width, height }`), so a missing icon can come from another Iconify set or be drawn by hand in the same format. Prefer Solid; when borrowing from another set, pick a filled one so a row of icons keeps one weight.
- The components' own icons (close, check, chevrons, sort, search, external, and info / warning / error / success) are exported by name; anything else goes through `Icon`.
- Font Awesome Free icons are CC BY 4.0: keep the attribution in the package that ships them.
- Sizes: `icon` (16px) beside 14px text, in md/lg controls, alerts, toasts and menus; `icon-sm` (14px) in small controls and tags.
- No emoji or icon fonts. An icon-only control needs an accessible name (IconButton's `label`).
- Koi has no logo of its own. Set the product name in `display` type.

## Accessibility

- **Focus:** every interactive element shows a 2px `focus-ring` outline at a 2px offset. Fields draw the ring on their edge.
- **Forms:** use Field around every form control so the label, help text and error message are wired to it (`id`, `aria-describedby`, `aria-invalid`).
- **Keyboard:** Dialog traps focus, closes on Esc and returns focus when it closes. Tabs move with the arrow keys and Home/End. Tooltip opens on keyboard focus.
- **Status:** warning and error Alerts use `role="alert"`, and info Alerts and Toasts use `role="status"`.

## Not synced

- **Source:** colors, type sizes, radii, shadows, blur and the font come from tcdw/koi at `main@87c7d4f`, with palette values from Tailwind 4.3.3. `secondary-*`, `warning-*` and `error-*` and all role tokens were added here.
- **Components:** all components are hand-written for this system. The repository's Astro/Svelte components were not imported.
- **Typography specimens:** the Typography view's specimens use the fallback stack. The font's subsets can't be listed as single font files, so `type.fonts` is empty, but the components load the real face through `components/fonts.css`.
- **Not included:** success colors, a date picker, free-text autocomplete. (Searchable choice from a fixed list is SelectPanel; a modal search over commands or site results is CommandPalette.) A dropdown of actions or links is Menu; a panel of controls is Popover; a panel from the screen edge is Drawer; nothing to show is Empty. App navigation is NavMenu, vertical or horizontal. Tables are plain Table parts and DataTable; sorting, filtering and selection logic come from the app or a headless table library.
