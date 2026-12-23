import type { ComponentType } from 'react';
import { BriefcaseIcon, LayoutIcon, RobotIcon, StatusIcon, UserIcon } from './components/icons';
import type { TranslationCatalog } from './locales/resources';

/**
 * The single navigation config: it drives the sidebar, the horizontal bar, the page search (⌘K / Ctrl+K) and
 * (through each route's own staticData.titleKey) the breadcrumb. Route paths are kept as literal strings so TanStack
 * Router's typed navigation stays fully checked.
 *
 * The shape follows docs/spec/components/NavMenu.md with the categories themselves as the first level: every
 * top-level item is a `NavGroup` (overview, business, assistant, account) that expands into its pages, so the
 * grouping is part of the menu rather than a static label above it. The spec allows three levels; this template
 * stops at two.
 *
 * Names are catalog keys, not text: `nav.groups.<group>`, `nav.pages.<page>` and `nav.keywords.<page>` hold each
 * language's words, so the menus and the search follow a language switch (`use-nav-menu.tsx`, `PageSearch.tsx`).
 */
export type NavTo =
  | '/dashboard'
  | '/orders'
  | '/support'
  | '/agent'
  | '/assistant-settings'
  | '/integration-settings'
  | '/settings'
  | '/404'
  | '/oauth-consent'
  | '/oauth-success';

/**
 * A page's key in `nav.pages` and `nav.keywords`. Keywords are more words the page search finds the page by
 * (synonyms, what's on the page, an English name), never shown; a title hit ranks above a keyword hit
 * (lib/page-search.ts).
 */
export type NavPageKey = keyof TranslationCatalog['nav']['pages'];

export type NavGroupKey = keyof TranslationCatalog['nav']['groups'];

export interface NavLeaf {
  page: NavPageKey;
  to: NavTo;
  children?: never;
}

export interface NavGroup {
  group: NavGroupKey;
  /** A 16px icon in `currentColor`. Children drop it and indent instead, per the spec. */
  icon: ComponentType<{ size?: number }>;
  children: NavLeaf[];
  /** A group only opens and closes its children; every page is one of those children. */
  to?: never;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    group: 'overview',
    icon: LayoutIcon,
    children: [{ page: 'dashboard', to: '/dashboard' }],
  },
  {
    group: 'business',
    icon: BriefcaseIcon,
    children: [
      { page: 'orders', to: '/orders' },
      { page: 'support', to: '/support' },
    ],
  },
  {
    group: 'assistant',
    icon: RobotIcon,
    children: [
      { page: 'agent', to: '/agent' },
      { page: 'assistantSettings', to: '/assistant-settings' },
      { page: 'integrationSettings', to: '/integration-settings' },
    ],
  },
  {
    group: 'status',
    icon: StatusIcon,
    children: [
      { page: 'notFound', to: '/404' },
      { page: 'oauthConsent', to: '/oauth-consent' },
      { page: 'oauthSuccess', to: '/oauth-success' },
    ],
  },
  {
    group: 'account',
    icon: UserIcon,
    children: [{ page: 'settings', to: '/settings' }],
  },
];
