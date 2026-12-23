# Koi Admin Template

A production-shaped admin application built on **Koi React components** — the integration example and the starting point for real admin systems, in the spirit of vue-element-admin but on Koi's design language. Not a component of the library: an app under `apps/`.

## Stack

| Concern | Choice |
| --- | --- |
| Build | Vite (`vite` + `@vitejs/plugin-react`) |
| Routing | TanStack Router, file-based, via `@tanstack/router-plugin/vite` in `vite.config.ts` |
| State | Zustand (`stores/auth.ts` session, `stores/ui.ts` shell state) |
| Server data | TanStack Query (`useQuery` in the routes; `invalidateQueries` after writes) |
| Forms | `react-hook-form` — `register` for native inputs, `Controller` for Base UI controls (`Checkbox`, `Switch`, `RadioGroup`) |
| Styling | Panda CSS through the repo-wide root `panda.config.ts` (`postcss.config.cjs`, same as Storybook) |
| UI | `@tuuject/koi-react` + `@tuuject/koi-tokens` only — no other component library |

## Run

```sh
pnpm dev:admin        # codegen (tokens + panda) then vite on :3000, also logged to .temp/dev-admin.log
pnpm dev:admin:status # is this checkout's server running? (0 + URL and log path; 3 if another checkout's holds the port)
pnpm check            # static checks + typecheck (includes this app)
pnpm --filter admin build

pnpm shots:admin [scenario…]            # light + dark screenshots of scenarios/*.mjs into .temp/admin-shots/<KOI_SHOTS_LABEL>/
KOI_LANG=ar pnpm shots:admin pages      # every page in one language (zh-CN, en, de-DE, ar; default zh-CN)
pnpm shots:admin:compare before after   # the two labels side by side, into .temp/admin-shots/compare/
pnpm record:admin [scenario…]           # the same scenarios as videos, into .temp/admin-recordings/

pnpm dev:admin:electron                 # Electron window on the running dev server (start pnpm dev:admin first)
pnpm --filter admin electron:preview    # vite build, then Electron on the built app (served as app://admin/)
```

The Electron shell (`electron/main.ts`) hides the title bar and keeps only the window controls on the header's first row: the traffic lights on macOS, the caption buttons on Windows (their glyphs follow the page's theme through `electron/preload.cjs`). The page reads the controls' footprint from the Window Controls Overlay `env()` variables and marks drag regions with `data-app-region="drag"`. Linux keeps the system frame for now, and there is no packaging step yet.

Demo account: `admin` / `123456`. All data is mock (`src/mock/api.ts`), generated deterministically so screenshots are stable.

Nothing is sent to a server. On `settings`, the nickname and email go into the signed-in session and survive a reload; the other fields reset when you leave the page. `assistant-settings` keeps its saves in mock memory until a reload, and its 「模拟保存失败」 switch makes saves fail so you can walk the failure path. `integration-settings` is page state and resets when you leave the page. The OAuth pages keep the grant in mock memory too: `oauth-consent` starts with the basic scopes only, ticking extra permissions and approving records them, and `oauth-success` lists whatever was granted (a direct visit shows the basic scopes). These notes live here rather than on the pages: page copy only helps the user act (see the koi-design skill, Page text).

## What's inside

- **App shell** (`src/components/app-shell/`): two desktop navigation layouts — a collapsible sidebar, or a horizontal bar under the topbar — both persisted, with a sticky header, breadcrumb, user menu, language menu, light/dark toggle and a responsive drawer below 768px.
- **Languages** (`src/lib/i18n.ts`, `src/locales/`): i18next with typed keys in Simplified Chinese (the source and the default), English, German and Arabic. The choice is stored and applied without a reload; `<html lang dir>` follows it, Arabic lays the whole app out right to left through CSS logical properties, and Koi's own strings and direction come from `StringsProvider` / `DirectionProvider` (`components/LocalizedKoi.tsx`). Numbers, money and dates format in the active language (`lib/format.ts`); IDs, timestamps and URLs stay left to right inside `TechText`. `test/i18n.test.ts` checks that every language has the same keys, its own CLDR plural forms and the same placeholders, and that no Chinese copy is left in a component.
- **Routes** (`src/routes/`): `index` (redirects to `/dashboard`), `login`, `_authed` (guard + shell) → `dashboard`, `orders` (filters, paging, CRUD and CSV import/export; URL state via `validateSearch`), `support` (a customer-service conversation in `ChatBubble`s), `agent` (an AI assistant chat whose replies render as Markdown in `Prose`), `settings` (a short sectioned form), `assistant-settings` (a long sectioned form, below), `integration-settings` (MapEditor and SetEditor on a sectioned page), `404` (the `$.tsx` state, reachable from the menu too), `oauth-consent` (a third-party app's basic scopes plus the extra ones the user may grant), `oauth-success` (the confirmation that lists what was granted), `$.tsx` 404.
- **Page search** (`components/app-shell/PageSearch.tsx`): the topbar's search button or ⌘K / Ctrl+K opens Koi's `CommandPalette` over every page in the navigation. Each page can list `keywords` in `src/nav.ts`; [fuse.js](https://www.fusejs.io/) ranks the pages with the title weighted above the keywords (`src/lib/page-search.ts`). Titles and keywords come from the active language's catalog, and the index is rebuilt when the language changes.
- **Navigation config** (`src/nav.ts`): single source for both desktop layouts and the page search — `NAV_GROUPS` is a two-level tree whose first level *is* the category (overview / business / assistant / account / status), each group expanding into its pages in place (sidebar, drawer) or in a `Menu` flyout (horizontal bar, collapsed rail). It holds catalog keys, not labels. Page titles come from each route's `staticData.titleKey` (breadcrumb + `document.title`).
- **Theming**: `theme-init.js` inlined into `<head>` by `vite.config.ts` (`transformIndexHtml`) — no flash of the wrong theme. The toggle calls `koiSetTheme`, exactly like any Koi consumer.
- **Sectioned pages and forms** (`src/components/sectioned-page/`, `src/components/sectioned-form/`): a long page in named sections. **Which one**: a page whose values are one react-hook-form form saved as a unit uses `SectionedForm`; anything else (page state, several independent forms, inline edits) uses `SectionedPage` and owns its own bar. `SectionedForm` renders `SectionedPage`, so a file never imports both — `check-structure` enforces that, and that a `SectionedPage` file doesn't import react-hook-form. `SectionedPage` (`SectionedPage` + `PageSection` + `ActionBar`) is the form-free skeleton: a sticky section list with scrollspy (a dropdown in narrow containers), a floating action bar. `SectionedForm` adds the form layer: `FormField` registers each field as a jump target, the bar counts unsaved fields, lists them by name (never their values, so a changed API key stays hidden) and jumps to each one, and the save keeps edits on failure and rebases on the server's copy on success. Examples: `routes/_authed.assistant-settings.tsx` and `routes/_authed.settings.tsx` (forms), `routes/_authed.integration-settings.tsx` (page state).
- **From the library, adapted here**: the sidebar and horizontal nav (`NavMenu`, in `SidebarContent.tsx` / `TopNav.tsx`), breadcrumbs (`Breadcrumb`, in `Breadcrumbs.tsx`) and the user menu (`Menu`, in `UserMenu.tsx`) are `@tuuject/koi-react` components; the template only feeds them its routes. Tables too (`@tuuject/koi-react/data-table`, plus the `@tuuject/koi-react/table` parts where row selection is needed). Only the business icons (`src/components/icons.tsx`) are the template's own.

## Copying this template into another repo

This is a Vite app, not a component you add to an existing bundler setup. Tailwind, shadcn and Rsbuild are not part of it. Copy `src/`, `index.html`, `vite.config.ts` and the layer line from `src/index.css`, then make four changes:

1. **`panda.config.ts`** in the app root (not the repo root):
   ```ts
   import { defineConfig } from '@pandacss/dev';

   export default defineConfig({
     preflight: true,
     designSystem: '@tuuject/koi-react',
     include: ['./src/**/*.{ts,tsx}'],
   });
   ```
   Do not add `presets`, `staticCss` or recipes; `designSystem` already provides the preset and build info.
2. **`postcss.config.cjs`** points at that config with absolute paths:
   ```js
   const path = require('node:path');

   module.exports = {
     plugins: {
       '@pandacss/dev/postcss': { configPath: path.join(__dirname, 'panda.config.ts'), cwd: __dirname },
     },
   };
   ```
3. **`tsconfig.json`** stands on its own: no `extends: "../../tsconfig.base.json"`, no `paths` into `packages/react/styled-system`. Package imports resolve through `@tuuject/koi-react`'s exports.
4. **`package.json`** renames the package, replaces the workspace deps with published versions (`@tuuject/koi-react`, `@tuuject/koi-tokens`) and adds `@pandacss/dev` as a dev dependency. Then replace `src/mock/api.ts`, the demo account and the mock data with your own API.

The full checklist, local tarball workflow before the packages are on npm, theme / i18n caveats and the Tailwind / Rsbuild migration boundary are in [`agent-doc/consuming-koi.md`](../../agent-doc/consuming-koi.md).
