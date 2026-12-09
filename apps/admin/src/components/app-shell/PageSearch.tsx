import { IconButton } from '@tuuject/koi-react/button';
import { type CommandEntry, type CommandGroup, CommandPalette } from '@tuuject/koi-react/command-palette';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { modShortcutAria, modShortcutLabel, useModShortcut } from '../../hooks/use-mod-shortcut';
import { createPageSearch, type SearchablePage } from '../../lib/page-search';
import { NAV_GROUPS, type NavTo } from '../../nav';
import { useUiStore } from '../../stores/ui';
import { SearchIcon } from '../icons';

/**
 * Every page in the navigation with the text the search shows and matches, and the search over them. This is where
 * i18n plugs in. The template ships Chinese only, so the text is NAV_GROUPS' own and both are built once, here. With
 * a translator, build the list inside PageSearch from the locale's catalog (each page's title and keywords, its
 * group's title), memoized on the translator, and the search with `useMemo(() => createPageSearch(pages), [pages])`:
 * a language switch then rebuilds the index, and nothing else changes.
 */
const PAGES: SearchablePage<NavTo>[] = NAV_GROUPS.flatMap((group) =>
  group.children.map((page) => ({
    to: page.to,
    title: page.title,
    keywords: page.keywords ?? [],
    group: group.title,
  })),
);
const searchPages = createPageSearch(PAGES);

/** Nothing typed yet: every page, under its navigation group, in navigation order. */
function browse(pages: readonly SearchablePage[]): CommandGroup[] {
  const groups: CommandGroup[] = [];
  for (const page of pages) {
    const row = { value: page.to, label: page.title };
    const last = groups.at(-1);
    if (last?.label === page.group) {
      last.items.push(row);
    } else {
      groups.push({ label: page.group, items: [row] });
    }
  }
  return groups;
}
const ALL_PAGES = browse(PAGES);

// Marks the palette's own popup. While it fades out it still holds the focus, and that is no reason to ignore the
// shortcut (another popup holding the focus is: see below).
const PALETTE_CLASS = 'admin-page-search';
// Popups that hold the focus while open. The palette doesn't open over them: over a dialog or the drawer two focus
// traps would fight, and a menu or a select's list would stay open on top of the palette's backdrop.
const FOCUS_HOLDERS = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

/**
 * Page search: a topbar button and ⌘K / Ctrl+K open a CommandPalette over every page in the navigation. Typing ranks
 * the pages by title, then keywords (lib/page-search.ts); Enter or a click goes to the page.
 */
export function PageSearch() {
  const navigate = useNavigate();
  // In the store so that a page change (index.tsx), back / forward included, closes it.
  const open = useUiStore((st) => st.pageSearchOpen);
  const setOpen = useUiStore((st) => st.setPageSearchOpen);
  const [query, setQuery] = useState('');

  // Each opening starts from an empty query. Reset here rather than on close, so the rows don't change while the
  // palette fades out.
  const show = () => {
    setQuery('');
    setOpen(true);
  };
  useModShortcut('k', () => {
    if (open) {
      setOpen(false);
      return;
    }
    const holder = document.activeElement?.closest(FOCUS_HOLDERS);
    if (holder && !holder.closest(`.${PALETTE_CLASS}`)) {
      return;
    }
    show();
  });

  // A ranked flat list while searching: the group under each title says where the page lives.
  const items: CommandEntry[] = query.trim()
    ? searchPages(query).map((page) => ({ value: page.to, label: page.title, description: page.group }))
    : ALL_PAGES;
  const shortcut = modShortcutLabel('k');

  return (
    <>
      <IconButton
        icon={<SearchIcon />}
        label="搜索页面"
        size="sm"
        title={`搜索页面（${shortcut}）`}
        aria-keyshortcuts={modShortcutAria('k')}
        aria-haspopup="dialog"
        onClick={show}
      />
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        className={PALETTE_CLASS}
        label="搜索页面"
        items={items}
        // The ranking is Fuse's (lib/page-search.ts), not the palette's substring filter.
        filter={false}
        query={query}
        onQueryChange={setQuery}
        // Rows get no href: onSelect has no event to cancel, so an href row would also follow its real link after
        // this navigate and reload the whole page.
        onSelect={(item) => {
          const page = PAGES.find((p) => p.to === item.value);
          if (page) {
            navigate({ to: page.to });
          }
        }}
      />
    </>
  );
}
