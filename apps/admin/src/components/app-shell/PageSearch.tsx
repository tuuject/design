import { useNavigate } from '@tanstack/react-router';
import { IconButton } from '@tuuject/koi-react/button';
import { type CommandEntry, type CommandGroup, CommandPalette } from '@tuuject/koi-react/command-palette';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { modShortcutAria, modShortcutLabel, useModShortcut } from '../../hooks/use-mod-shortcut';
import { createPageSearch, type SearchablePage } from '../../lib/page-search';
import { NAV_GROUPS, type NavTo } from '../../nav';
import { useUiStore } from '../../stores/ui';
import { SearchIcon } from '../icons';

/**
 * Every page in the navigation with the text the search shows and matches (its title and keywords, its group's
 * title, from the active language's catalog), the search over them and the browse list. Rebuilt only when the
 * language changes: react-i18next gives `t` a new identity then, so a switch rebuilds the index and nothing else does.
 */
function usePageIndex() {
  const { t } = useTranslation();
  return useMemo(() => {
    const pages: SearchablePage<NavTo>[] = NAV_GROUPS.flatMap((group) =>
      group.children.map((page) => ({
        to: page.to,
        title: t(`nav.pages.${page.page}`),
        keywords: t(`nav.keywords.${page.page}`, { returnObjects: true }),
        group: t(`nav.groups.${group.group}`),
      })),
    );
    return { pages, search: createPageSearch(pages), browse: browse(pages) };
  }, [t]);
}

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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const index = usePageIndex();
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
    ? index.search(query).map((page) => ({ value: page.to, label: page.title, description: page.group }))
    : index.browse;
  const shortcut = modShortcutLabel('k');

  return (
    <>
      <IconButton
        icon={<SearchIcon />}
        label={t('shell.searchPages')}
        size="sm"
        title={t('shell.searchPagesWithShortcut', { shortcut })}
        aria-keyshortcuts={modShortcutAria('k')}
        aria-haspopup="dialog"
        onClick={show}
      />
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        className={PALETTE_CLASS}
        label={t('shell.searchPages')}
        items={items}
        // The ranking is Fuse's (lib/page-search.ts), not the palette's substring filter.
        filter={false}
        query={query}
        onQueryChange={setQuery}
        // Rows get no href: onSelect has no event to cancel, so an href row would also follow its real link after
        // this navigate and reload the whole page.
        onSelect={(item) => {
          const page = index.pages.find((p) => p.to === item.value);
          if (page) {
            navigate({ to: page.to });
          }
        }}
      />
    </>
  );
}
