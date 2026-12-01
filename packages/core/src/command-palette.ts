import type { ReactNode } from 'react';

/** One row of a CommandPalette: a command, a page, or a search result. */
export interface CommandItem {
  /** Unique among the palette's items. */
  value: string;
  /** The row's title. The built-in filter matches it. */
  label: string;
  /** A second line under the label: what the command does, or a search result's excerpt. */
  description?: ReactNode;
  /** Drawn in a square box at the row's start. */
  icon?: ReactNode;
  /** More words the built-in filter matches (synonyms, an English name). Never shown. */
  keywords?: readonly string[];
  /** Makes the row a link: choosing it goes here, after `onSelect`. */
  href?: string;
  disabled?: boolean;
}

/** A titled group of rows. */
export interface CommandGroup<T extends CommandItem = CommandItem> {
  label: string;
  items: T[];
}

export type CommandEntry = CommandItem | CommandGroup;
/** The row type inside `items`: the item itself, or the items of a group. */
export type CommandItemOf<I> = I extends CommandGroup<infer T> ? T : I;

/** A modal search box over a list of commands or results; the arrow keys move, Enter chooses. */
export interface CommandPaletteOwnProps<I extends CommandEntry = CommandEntry> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rows (`{value, label, description?, icon?, keywords?, href?, disabled?}`), or groups of them (`{label, items}`). */
  items: readonly I[];
  /** A row was chosen (a click, a tap, or Enter on the highlighted row). The palette closes right after. */
  onSelect?: (item: CommandItemOf<I>) => void;
  /** The search text. Use when controlled; it starts empty each time the palette opens otherwise. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /**
   * true (default): show the rows whose label or keywords contain the query, ignoring case and accents.
   * false: show `items` as given, for an app that searches on its own (a server search) and passes the results.
   */
  filter?: boolean;
  /** A search is running: a spinner takes the search icon's place and the empty text waits. */
  loading?: boolean;
  /** The search box's placeholder and accessible name. Default "输入关键词搜索". */
  placeholder?: string;
  /** The palette's accessible name. Default "命令面板". */
  label?: string;
  /** Shown when there are no rows to list. Default "无匹配项". */
  emptyText?: ReactNode;
}
