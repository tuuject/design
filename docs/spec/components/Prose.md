# Prose

Koi's long-form type for rendered rich text: markdown output, CMS HTML, docs. It's the blog's article body (Tailwind Typography's `prose` with `prose-slate` and the Koi overrides in `MarkdownBody.astro`), so a post looks the same in an app as on the blog.

**When to use:** a block of HTML you didn't write element by element, such as `react-markdown` output, an article, release notes or an assistant reply. Don't use it for UI built from components; style that with the role tokens and type styles.

- `size="md"` is for articles and docs; `sm` is for rich text that sits among UI text, like a comment or a description in a dense panel.
- Native div props pass through, so `dangerouslySetInnerHTML` works.
- Prose has no max width: put it in a reading column (`content-max` at most; around 65 characters per line reads best).

**Sizing: everything inside is em.** Heading sizes, margins, list indents, code and table padding are all em of the element they land on, worked out from the blog's px values at 16px. `size` only sets the root's font size, so the whole block scales from it, and a consumer's own `font-size` on the root scales it the same way. Line heights are unitless for the same reason. Only the rules (hairlines, the blockquote and table-head rules, the `kbd` drop) keep a fixed width at every size.

**Content rules:**
- Links look exactly like Link.
- Technical strings: `code` and `kbd` are isolated with `unicode-bidi: plaintext` (their first strong character sets the direction, so an identifier is LTR and Arabic code stays RTL), so a key, model id, URL or path inside translated copy keeps its own order instead of being reordered by the surrounding RTL text. `pre` is `direction: ltr` and left-aligned even in an RTL article: source text reads left to right.
- Code blocks are dark in both themes and scroll sideways. Syntax highlighting is the app's; a highlighter's own background replaces the fill.
- `ol[type]` picks letters or roman numerals.

**Embedding components:** wrap a Koi component (or any markup Prose shouldn't touch) in an element with the class `koi-not-prose`. Everything inside it is left alone.

**Differences from the blog:**
- List markers are `text-muted`. The blog's slate-300 bullets are 1.5:1, below the 3:1 Koi needs for icons.
- Body text is `prose-text`, the gray step that matches the blog's slate. Headings, bold and code use `text`.
- Dark code blocks are lifted a step: Tailwind's half-transparent black disappears against Koi's dark `page-bg`.
- Link colors come from the Link tokens, one step darker than the blog in light mode for contrast.
- `h5` and `h6` are styled; Tailwind Typography leaves them as plain text.

**Not included:** syntax highlighting, heading anchors, footnote styling, a `lg` size.

Values: `packages/react/src/recipes/prose.ts`; props: `packages/core/src/prose.ts`.
