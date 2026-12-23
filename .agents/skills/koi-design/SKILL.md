---
name: koi-design
description: Koi's design judgment for UI built on or inside the Koi design system (@tuuject/koi-react, @tuuject/koi-native, the Admin template, the blog, Bilisound, new components here, consumer apps): picking components, composing pages, what text stays on the page, color roles, pre-delivery review. Use when designing, styling or reviewing any UI that uses Koi, or when the user mentions Koi design, Koi 风格 or Koi tokens.
---

# Koi Design

> Soft, rounded, roomy. Sky means action, amber means link. Depth comes from translucency, not shadows. Roundness and springy motion are the identity; a palette swap never touches them.

## Sources

This skill holds composition judgment only. The rules, in precedence order:

1. Explicit instructions in the conversation.
2. `docs/spec/components/<Name>.md` for the component in question.
3. `docs/spec/README.md`, the brand book (color, type, shape, depth, motion, icons, copy).
4. The `usage` line of each token in `packages/tokens/src/tokens.json` (in a consumer: `node_modules/@tuuject/koi-tokens/src/tokens.json`).
5. This skill.

If this skill disagrees with a source above it, the source wins; fix the skill in the same change. `pnpm check` enforces the mechanical rules (role tokens, literal sizes and timings, logical properties, shadow owners, fonts, core `strings`, emoji, middle dots): run it, don't recite them.

A consumer project (installs `@tuuject/koi-*` from npm): `agent-doc/consuming-koi.md`.

## Judgment

- **Use a component before styling a `div`.** A hand-styled lookalike drifts the moment the component changes.
- **Subtract before styling.** A section that repeats information found elsewhere is deleted, not restyled, and its wrappers go with it.
- **No costume.** No glow, loud gradients, SaaS-landing look, tinted zones, colored bars or rules as ornament, decorative English or `uppercase`.
- When the user overrides a rule, that is new evidence: offer to update the spec (a system rule) or this skill (composition taste).
- **Every visible line helps the user work this screen**: the content, units, empty states, missing-data hints ("未配置").
- **A heading gets no description by default.** A line under a title that restates the title, or what the controls below it already show ("可选权限，勾选后才授予" above a list of checkboxes), is deleted.
- **Explain once, elsewhere.** How it works, how to use it and its limits are written once on a help page, not repeated per page or in a `description`. A section that needs explaining gets an icon, not a sentence: a `circle-info` IconButton beside its title (PageHeader's `info` at the top) linking there.
- **Secondary information never costs the main layout.** If adding it wraps text where it shouldn't, stretches the layout (a taller row, a wider column, siblings out of line) or makes the page or a table scroll sideways at full width, go lighter (a unit instead of a phrase, a Tooltip on an icon) or put it behind a toggle ("显示明细").
- **The user's words, not the implementation's.** No config keys, enum values, file names, codenames or protocol acronyms as labels (`base_url` → "接口地址", TTFB → "首次响应"). Product names stay as they are; a raw identifier appears only where the user must copy or match it, in mono.
- A product in another locale replaces Koi's built-in copy with `StringsProvider` (`packages/react/src/strings.tsx`) and passes its own labels; never half-translate.

## References

| Read | When |
| --- | --- |
| `references/foundations.md` | Picking a color role, type, size, spacing or depth; style pitfalls checks don't catch |
| `references/components.md` | Choosing between components; buttons and forms |
| `references/layouts.md` | Composing a page, dashboard, list, workspace, status page, chart or content page; breakpoints |

## Review

Before presenting a design or diff:

1. Could a Koi component replace something hand-styled? Does a section repeat what's elsewhere?
2. Roles picked by what the thing is? Any color that only works in one theme, or only under the `koi` palette?
3. Secondary text at 12px beside 14px content? Page-level controls below `md`, or an icon-only one at `sm`?
4. A card in a card, around a bordered component, or around parts of one workspace?
5. Main action last? Section Alerts under the title, single-field problems on the Field?
6. Table cells cut off on real data? Spare width pooled into one gap?
7. Any line explaining instead of helping the user act? Any description restating its heading? Any label in the implementation's words?
8. Is every gap in a column the same? A heading 4px from its text? A Divider inside a `gap` stack?

## Verification

**Look at the rendered result after every visual change**, at desktop full width and phone width, in both themes, and in each language the product ships. Rendered widths can't be worked out from code, and Chinese and English set at very different widths.

- Inside koi-ui: `pnpm check` and `pnpm lint`; components with `pnpm shots <Name>` (also `KOI_PALETTE=rose`, `KOI_DIR=rtl`) and `pnpm rtl-check`; Admin pages with `pnpm shots:admin` / `pnpm record:admin` and a scenario in `apps/admin/scenarios/`.
- In a consumer: the app's own typecheck, build, e2e and dev server.
