import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { CommandEntry, CommandGroup, CommandItem, CommandPaletteOwnProps } from '@tuuject/koi-core';
import { cx } from '@tuuject/koi-react/styled-system/css';
import { type CommandPaletteSlot, commandPalette, dialog } from '@tuuject/koi-react/styled-system/recipes';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import type { MouseEvent } from 'react';
import { useDirectionAttr } from '../direction.js';
import { SearchIcon } from '../icons.js';
import { Spinner } from '../spinner/Spinner.js';
import { useStrings } from '../strings.js';
import type { SlotClassNames } from '../types.js';

export type { CommandEntry, CommandGroup, CommandItem } from '@tuuject/koi-core';

type Slot = Exclude<CommandPaletteSlot, 'popup'> | 'backdrop';

export interface CommandPaletteProps<I extends CommandEntry = CommandEntry> extends CommandPaletteOwnProps<I> {
  className?: string;
  // `className` already lands on the popup; `backdrop` is Dialog's scrim.
  classNames?: SlotClassNames<Slot>;
}

const isGroup = (e: CommandEntry): e is CommandGroup => Array.isArray((e as CommandGroup).items);

// The search box is the palette's only focus stop: the rows are reached through it. A press anywhere else in the
// panel (the icon, a group label, the gaps, the empty text) would move focus to the popup or the listbox, where
// typing does nothing and the search row loses its fill. Rows still get their click; only the focus move is stopped.
const keepFocusInSearch = (event: MouseEvent<HTMLDivElement>) => {
  if (!(event.target as Element).closest('input')) {
    event.preventDefault();
  }
};

/**
 * A modal search box over a list of commands or results. Base UI's Dialog handles the portal, focus trap, Esc,
 * outside click, scroll lock and focus return; an inline Base UI Autocomplete inside it filters the rows and moves
 * the highlight with the arrow keys while focus stays in the search box.
 */
export function CommandPalette<I extends CommandEntry = CommandEntry>({
  open,
  onOpenChange,
  label,
  className,
  classNames,
  ...rest
}: CommandPaletteProps<I>) {
  const s = commandPalette();
  // Dialog's scrim, so a palette and a dialog darken the page the same way.
  const d = dialog();
  const t = useStrings();
  // Portalled to <body>: the viewport carries the direction, the popup inherits it.
  const dir = useDirectionAttr();

  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={cx(d.backdrop, classNames?.backdrop)} />
        <BaseDialog.Viewport dir={dir} className={cx(s.viewport, classNames?.viewport)}>
          <BaseDialog.Popup
            aria-label={label ?? t.commandPalette}
            className={cx(s.popup, className)}
            onMouseDown={keepFocusInSearch}
          >
            {/* Mounted with the popup, so an uncontrolled query starts over each time the palette opens. */}
            <Palette {...rest} onOpenChange={onOpenChange} classNames={classNames} />
            {/* For screen readers, which may have no Esc. Out of the tab order: sighted keyboard users have Esc, and
                a visually hidden stop would hold focus where nobody can see it. */}
            <BaseDialog.Close tabIndex={-1} className={cx(s.close, classNames?.close)}>
              {t.close}
            </BaseDialog.Close>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

type PaletteProps<I extends CommandEntry> = Omit<CommandPaletteProps<I>, 'open' | 'label' | 'className'>;

function Palette<I extends CommandEntry>({
  items,
  onSelect,
  onOpenChange,
  query,
  defaultQuery,
  onQueryChange,
  filter = true,
  loading,
  placeholder,
  emptyText,
  classNames,
}: PaletteProps<I>) {
  const s = commandPalette();
  const t = useStrings();
  const shownPlaceholder = placeholder ?? t.commandSearch;
  // Base UI's collator match (ignores case and accents), on the label and the hidden keywords.
  const { contains } = Autocomplete.useFilter({ sensitivity: 'base' });
  const match = (item: CommandItem, q: string) =>
    contains(item.label, q) || (item.keywords ?? []).some((k) => contains(k, q));
  const choose = (item: CommandItem) => {
    onSelect?.(item as Parameters<NonNullable<typeof onSelect>>[0]);
    onOpenChange(false);
  };

  return (
    <Autocomplete.Root
      open
      inline
      // Typed as flat; Base UI reads groups at runtime and hands the filter the rows inside them.
      items={items as readonly CommandEntry[] as readonly CommandItem[]}
      filter={filter ? match : null}
      value={query}
      defaultValue={defaultQuery}
      onValueChange={(next) => onQueryChange?.(next)}
      // The first row is always highlighted, so Enter right after typing runs the best match.
      autoHighlight="always"
      keepHighlight
    >
      <div className={cx(s.search, classNames?.search)}>
        <span className={cx(s.searchIcon, classNames?.searchIcon)}>
          {loading ? <Spinner /> : <SearchIcon size={sizes['icon-lg']} />}
        </span>
        <Autocomplete.Input
          placeholder={shownPlaceholder}
          aria-label={shownPlaceholder}
          className={cx(s.input, classNames?.input)}
        />
      </div>
      {/* While a search runs, an empty list means "not yet", not "nothing found": the text waits, and a blank line
          holds its place so the panel keeps its height between the prompt and the results. */}
      <Autocomplete.Empty className={cx(s.empty, classNames?.empty)}>
        {loading ? <span aria-hidden="true">{' '}</span> : (emptyText ?? t.noMatches)}
      </Autocomplete.Empty>
      <Autocomplete.List aria-busy={loading || undefined} className={cx(s.list, classNames?.list)}>
        <Rows choose={choose} classNames={classNames} />
      </Autocomplete.List>
    </Autocomplete.Root>
  );
}

function Rows({ choose, classNames }: { choose: (item: CommandItem) => void; classNames?: SlotClassNames<Slot> }) {
  const s = commandPalette();
  const entries = Autocomplete.useFilteredItems<CommandEntry>();

  const row = (item: CommandItem) => (
    <Autocomplete.Item
      key={item.value}
      value={item}
      disabled={item.disabled}
      // Enter on the highlighted row clicks it too, so a link row follows its href from the keyboard as well.
      // biome-ignore lint/a11y/useAnchorContent: Base UI renders the item's children into this element
      render={item.href && !item.disabled ? <a href={item.href} /> : undefined}
      onClick={() => {
        if (!item.disabled) {
          choose(item);
        }
      }}
      className={cx(s.item, classNames?.item)}
    >
      {item.icon != null && (
        <span aria-hidden="true" className={cx(s.itemIcon, classNames?.itemIcon)}>
          {item.icon}
        </span>
      )}
      <span className={cx(s.itemText, classNames?.itemText)}>
        <span>{item.label}</span>
        {item.description != null && (
          <span className={cx(s.itemDescription, classNames?.itemDescription)}>{item.description}</span>
        )}
      </span>
    </Autocomplete.Item>
  );

  return (
    <>
      {entries.map((e) =>
        isGroup(e) ? (
          <Autocomplete.Group key={e.label} className={cx(s.group, classNames?.group)}>
            <Autocomplete.GroupLabel className={cx(s.groupLabel, classNames?.groupLabel)}>
              {e.label}
            </Autocomplete.GroupLabel>
            {e.items.map(row)}
          </Autocomplete.Group>
        ) : (
          row(e)
        ),
      )}
    </>
  );
}
