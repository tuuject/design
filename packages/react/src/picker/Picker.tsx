// koi-internal: the trigger and panel the six date and time pickers share.
import { Field as BaseField } from '@base-ui/react/field';
import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ChangeDetails, PickerOwnProps } from '@tuuject/koi-core';
import { css, cx } from '@tuuject/koi-react/styled-system/css';
import { floatingPanel, picker } from '@tuuject/koi-react/styled-system/recipes';
import { components } from '@tuuject/koi-tokens/dimensions';
import { type ComponentPropsWithRef, type KeyboardEvent, type ReactNode, useContext, useRef, useState } from 'react';
import { Button } from '../button/Button.js';
import { useDirectionAttr } from '../direction.js';
import { KoiFieldContext } from '../field/context.js';
import { useStrings } from '../strings.js';

/** What a picker takes from its trigger, a <button>. */
export type TriggerAttributes = Omit<
  ComponentPropsWithRef<'button'>,
  keyof PickerOwnProps | 'value' | 'defaultValue' | 'onChange' | 'children' | 'type' | 'name'
> & { required?: boolean };

/** A value the picker holds itself until the app passes `value`. */
export function usePickerValue<V>(
  value: V | null | undefined,
  initial: V | null | undefined,
  onChange?: (v: V | null) => void,
) {
  const [own, setOwn] = useState<V | null>(initial ?? null);
  const set = (next: V | null) => {
    setOwn(next);
    onChange?.(next);
  };
  return [value === undefined ? own : value, set] as const;
}

/** Enter held down picks or opens once, not again and again as the focus goes back and forth. */
const ignoreRepeat = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && e.repeat) {
    e.preventDefault();
    e.stopPropagation();
  }
};

interface PickerArgs extends Omit<PickerOwnProps<Event>, 'clearable'>, TriggerAttributes {
  /** The value as text, or null for the placeholder. */
  text: string | null;
  /** The panel's name, and the trigger's placeholder unless the app has its own. */
  prompt: string;
  icon: ReactNode;
  /** The value as the form submits it: a name (when it has one) and a string for each part. */
  parts: { name?: string; value: string }[];
  /** The panel. Mounted when it opens, so what it holds starts from the value every time. */
  children: (close: () => void) => ReactNode;
}

/**
 * A button that looks like Select and opens a panel. To assistive technology it's a combobox with a dialog, so it has a
 * name (the Field's label) and a value (its text); a plain button would lose one of the two.
 * Known, as with SelectPanel: clicking a Field's label opens the panel.
 */
export function Picker({
  text,
  prompt,
  icon,
  parts,
  children,
  placeholder,
  size = 'md',
  invalid,
  disabled,
  readOnly,
  required: requiredProp,
  open,
  defaultOpen,
  onOpenChange,
  id,
  className,
  ...rest
}: PickerArgs) {
  const f = useContext(KoiFieldContext);
  const required = requiredProp ?? f?.required;
  const s = picker({ size });
  const p = floatingPanel({ content: 'picker' });
  const dir = useDirectionAttr();
  const actions = useRef<BasePopover.Root.Actions>(null);
  const popup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLSpanElement>(null);

  const changeOpen = (next: boolean, details: ChangeDetails<Event>) => {
    if (next && readOnly) {
      details.cancel();
      return;
    }
    onOpenChange?.(next, details);
  };

  return (
    <BasePopover.Root open={open} defaultOpen={defaultOpen} onOpenChange={changeOpen} actionsRef={actions}>
      {/* Field.Control wires the Field's label, help, error and disabled state to whatever it renders. */}
      <BaseField.Control
        {...(rest as BaseField.Control.Props)}
        id={id ?? f?.id}
        value={parts.map((part) => part.value).join('/')}
        disabled={disabled}
        aria-invalid={invalid && !disabled ? true : rest['aria-invalid']}
        aria-required={required || undefined}
        aria-readonly={readOnly || undefined}
        data-placeholder={text === null ? '' : undefined}
        render={
          <BasePopover.Trigger
            role="combobox"
            className={cx(s.trigger, className)}
            // Every other Koi field with a panel opens on ↓; a popover's trigger only on Enter and Space.
            onKeyDown={(e) => {
              ignoreRepeat(e);
              if (e.key === 'ArrowDown' && e.currentTarget.getAttribute('aria-expanded') !== 'true') {
                e.preventDefault();
                e.currentTarget.click();
              }
            }}
          >
            {/* One line, so the full text stays reachable as a title. */}
            <span ref={trigger} className={s.value} title={text !== null && rest.title == null ? text : undefined}>
              {text ?? placeholder ?? prompt}
            </span>
            <span className={s.icon}>{icon}</span>
          </BasePopover.Trigger>
        }
      />
      {required || parts.some((part) => part.name)
        ? parts.map((part, i) => (
            // Real inputs, not type="hidden", which the browser leaves out of `required`. Focus (from a failed
            // validation) goes on to the trigger.
            <input
              // biome-ignore lint/suspicious/noArrayIndexKey: a value has one part or two, always in the same order.
              key={i}
              className={css({ srOnly: true })}
              tabIndex={-1}
              aria-hidden="true"
              name={part.name}
              value={part.value}
              required={required}
              disabled={disabled}
              onChange={() => {}}
              onFocus={() => trigger.current?.closest('button')?.focus()}
            />
          ))
        : null}
      <BasePopover.Portal>
        <BasePopover.Positioner
          dir={dir}
          side="bottom"
          align="start"
          sideOffset={components.popup.offset}
          className={p.positioner}
        >
          <BasePopover.Popup
            ref={popup}
            aria-label={prompt}
            className={p.popup}
            onKeyDownCapture={ignoreRepeat}
            // The chosen day (or today), or the first time column: what the reader came for, not the first button.
            initialFocus={() =>
              popup.current?.querySelector<HTMLElement>('[role=gridcell] > [tabindex="0"], [role=listbox]') ?? true
            }
          >
            {children(() => actions.current?.close())}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

interface PickerPanelArgs {
  children: ReactNode;
  /** Shows "清除". */
  onClear?: () => void;
  /** Shows "此刻"; `null` when the clock's time can't be picked. */
  onNow?: (() => void) | null;
  /** Shows "确定"; `null` until the choice is complete. A panel without it picks on the click. */
  onSubmit?: (() => void) | null;
}

/** The panel's body, and a footer when it has an action. */
export function PickerPanel({ children, onClear, onNow, onSubmit }: PickerPanelArgs) {
  const t = useStrings();
  const p = floatingPanel({ content: 'picker' });
  const s = picker();
  return (
    <>
      <div className={p.body}>{children}</div>
      {onClear || onNow !== undefined || onSubmit !== undefined ? (
        <div className={p.footer}>
          {onNow !== undefined ? (
            <Button variant="ghost" disabled={!onNow} onClick={onNow ?? undefined}>
              {t.now}
            </Button>
          ) : null}
          {onClear ? (
            <Button variant="ghost" color="secondary" onClick={onClear}>
              {t.clear}
            </Button>
          ) : null}
          {onSubmit !== undefined ? (
            <Button className={s.submit} disabled={!onSubmit} onClick={onSubmit ?? undefined}>
              {t.confirm}
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
