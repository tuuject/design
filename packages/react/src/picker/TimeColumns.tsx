import {
  type BoundsProps,
  currentTime,
  dateFormats,
  hourOptions,
  minuteOptions,
  nearestTime,
  timeAtHour,
  type TimeOption,
} from '@tuuject/koi-core';
import { timeColumns } from '@tuuject/koi-react/styled-system/recipes';
import { type KeyboardEvent, type ReactNode, type Ref, useCallback, useId, useRef } from 'react';
import { useStrings } from '../strings.js';
import { filled } from '../slot.js';

/** Digits typed within this long of each other belong together. */
const TYPING_MS = 1000;

/** Scrolls an option to the middle of its list. */
function center(option: HTMLElement | null, behavior: ScrollBehavior) {
  const list = option?.parentElement;
  if (option && list) {
    list.scrollTo({ top: option.offsetTop - (list.clientHeight - option.offsetHeight) / 2, behavior });
  }
}

interface ColumnArgs {
  label: string;
  options: TimeOption[];
  value: string | undefined;
  /** Scrolled to while nothing is chosen. */
  rest: string;
  format: (value: string) => string;
  onPick: (value: string) => void;
  /** The first digit of a number. */
  onTyping: () => void;
  /** The number typed is picked, and can't take another digit. */
  onTyped?: () => void;
  /** The number typed isn't a choice: back to where `onTyping` was. */
  onRefused: () => void;
  onEnter?: () => void;
  listRef?: Ref<HTMLDivElement>;
  className: string;
  optionClass: string;
}

/** One listbox. Focus stays on it and the choice follows the arrow keys, as in a native list. */
function Column({
  label,
  options,
  value,
  rest,
  format,
  onPick,
  onTyping,
  onTyped,
  onRefused,
  onEnter,
  listRef,
  className,
  optionClass,
}: ColumnArgs) {
  const id = useId();
  const typed = useRef({ text: '', at: 0, refused: false });
  const centered = useRef<HTMLDivElement>(null);
  // On the chosen option, so it runs when the choice moves to another one: straight there at first, then gliding.
  const chosen = useCallback((el: HTMLDivElement | null) => {
    if (el) {
      const first = centered.current === null;
      centered.current = el;
      center(el, first ? 'instant' : 'auto');
    }
  }, []);

  const enabled = options.filter((o) => !o.disabled);
  const at = enabled.findIndex((o) => o.value === value);
  const pick = (index: number) => {
    const option = enabled[Math.min(enabled.length - 1, Math.max(0, index))];
    if (option && option.value !== value) {
      onPick(option.value);
    }
  };

  const type = (digit: string, now: number) => {
    const last = typed.current;
    const on = now - last.at < TYPING_MS;
    if (on && last.refused) {
      // The rest of a time that isn't allowed: the "30" of "1830" isn't an hour.
      last.at = now;
      return;
    }
    const text = on ? last.text + digit : digit;
    if (text.length === 1) {
      onTyping();
    }
    const index = enabled.findIndex((o) => o.value === text.padStart(2, '0'));
    const done = text.length === 2 || Number(`${text}0`) > Number(options.at(-1)?.value);
    typed.current = { text: done ? '' : text, at: now, refused: done && index < 0 };
    if (index >= 0) {
      pick(index);
    }
    if (done) {
      (index >= 0 ? onTyped : onRefused)?.();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const moves: Record<string, () => void> = {
      ArrowDown: () => pick(at + 1),
      ArrowUp: () => pick(at < 0 ? enabled.length - 1 : at - 1),
      Home: () => pick(0),
      End: () => pick(enabled.length - 1),
      Enter: () => {
        // Not right after a refused number: the time on show isn't the one the reader just typed.
        if (!typed.current.refused || e.timeStamp - typed.current.at >= TYPING_MS) {
          onEnter?.();
        }
      },
    };
    if (moves[e.key]) {
      e.preventDefault();
      moves[e.key]();
      // Any of these ends the number being typed.
      typed.current = { text: '', at: 0, refused: false };
    } else if (/^\d$/.test(e.key)) {
      type(e.key, e.timeStamp);
    }
  };

  const target = value ?? rest;
  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      aria-activedescendant={value === undefined ? undefined : `${id}${value}`}
      tabIndex={0}
      className={className}
      onKeyDown={onKeyDown}
      onFocus={(e) => {
        // Taking the focus stops a glide halfway. Only by keyboard: under a pointer the row being clicked has to stay.
        if (e.currentTarget.matches(':focus-visible')) {
          center(centered.current, 'instant');
        }
      }}
    >
      {options.map((o) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the listbox has the focus and handles the keys.
        // biome-ignore lint/a11y/useFocusableInteractive: focus stays on the listbox, which points here with aria-activedescendant.
        <div
          key={o.value}
          ref={o.value === target ? chosen : undefined}
          id={`${id}${o.value}`}
          role="option"
          aria-selected={o.value === value}
          aria-disabled={o.disabled || undefined}
          className={optionClass}
          onClick={o.disabled ? undefined : () => onPick(o.value)}
        >
          {format(o.value)}
        </div>
      ))}
    </div>
  );
}

export interface TimeColumnsArgs<V extends string | null> {
  value: V;
  /** A time, or the value from before a number that turned out not to be a choice. */
  onPick: (time: string | V) => void;
  /** Enter in a column: the panel's main action. */
  onEnter?: () => void;
  bounds: BoundsProps;
  step?: number;
  /** Names the pair in a range: "开始". */
  heading?: string;
  /** Beside the heading: the end's day. */
  note?: ReactNode;
  /** Under or beside a calendar. */
  beside?: boolean;
}

/** Hours and minutes in two columns. Digits work too: "0930" fills both. */
export function TimeColumns<V extends string | null>({
  value,
  onPick,
  onEnter,
  bounds,
  step,
  heading,
  note,
  beside,
}: TimeColumnsArgs<V>) {
  const t = useStrings();
  const s = timeColumns({ beside });
  const headingId = useId();
  const minutes = useRef<HTMLDivElement>(null);
  const before = useRef(value);
  const format = dateFormats(t.locale).twoDigits;
  const [hour, minute] = value?.split(':') ?? [];
  const [restHour, restMinute] = currentTime(new Date(), step).split(':');
  const send = (time: string | undefined) => {
    if (time !== undefined) {
      onPick(time);
    }
  };
  const column = {
    format,
    onEnter,
    onTyping: () => {
      before.current = value;
    },
    onRefused: () => onPick(before.current),
    className: s.column,
    optionClass: s.option,
  };
  return (
    // biome-ignore lint/a11y/useSemanticElements: a <fieldset> would need its <legend> as the heading, which can't be a flex item.
    <div role="group" aria-labelledby={heading ? headingId : undefined} className={s.root}>
      {heading ? (
        <div id={headingId} className={s.heading}>
          <span>{heading}</span>
          {filled(note) ? <span className={s.headingNote}>{note}</span> : null}
        </div>
      ) : null}
      <div className={s.columns}>
        <Column
          {...column}
          label={t.hour}
          options={hourOptions(bounds)}
          value={hour}
          rest={restHour}
          onPick={(h) => send(timeAtHour(h, minute, bounds, step))}
          onTyped={() => minutes.current?.focus()}
        />
        <Column
          {...column}
          label={t.minute}
          listRef={minutes}
          options={minuteOptions(hour, bounds, step, minute)}
          value={minute}
          rest={restMinute}
          onPick={(m) => send(hour === undefined ? nearestTime(`00:${m}`, bounds, step) : `${hour}:${m}`)}
        />
      </div>
    </div>
  );
}
