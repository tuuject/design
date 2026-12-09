import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { DialogOwnProps } from '@tuuject/koi-core';
import { cx } from '@tuuject/koi-react/styled-system/css';
import { type DialogSlot, dialog } from '@tuuject/koi-react/styled-system/recipes';
import { sizes } from '@tuuject/koi-tokens/dimensions';
import { type MouseEvent, useRef } from 'react';
import { IconButton } from '../button/Button.js';
import { useDirectionAttr } from '../direction.js';
import { CloseIcon } from '../icons.js';
import { ShapeProvider } from '../shape.js';
import { useStrings } from '../strings.js';
import type { SlotClassNames } from '../types.js';
import { filled } from '../slot.js';

export interface DialogProps extends DialogOwnProps {
  className?: string;
  // `className` already lands on the popup.
  classNames?: SlotClassNames<Exclude<DialogSlot, 'popup'>>;
}

/**
 * Modal dialog. Base UI handles the portal, focus trap, Esc, outside click, scroll lock and focus return.
 * AlertDialog differs from Dialog only in its Root (role, forced modal, no pointer dismissal); every other
 * part is the same component, so both variants share the parts and the recipe below. Hence one Dialog with a
 * `role` prop rather than a separate AlertDialog export: legacy and the spec already had `role`, and both look alike.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size,
  role = 'dialog',
  dismissible = true,
  hideClose,
  className,
  classNames,
}: DialogProps) {
  const s = dialog({ size });
  const t = useStrings();
  const footerRef = useRef<HTMLDivElement>(null);
  // Portalled to <body>: the viewport carries the direction (it lays the dialog out too), the popup inherits it.
  const dir = useDirectionAttr();
  const alert = role === 'alertdialog';
  // WAI-ARIA alertdialog: focus the least destructive action. The footer's first button is cancel by convention;
  // without an enabled one, fall back to Base UI's default (first tabbable element).
  const initialFocus = alert
    ? () => footerRef.current?.querySelector<HTMLElement>('button:not(:disabled), a[href]') ?? true
    : undefined;
  const handleOpenChange = (next: boolean) => onOpenChange(next);
  // When a click outside doesn't close the dialog, a mousedown on the empty area around the popup would still
  // blur the focused control and drop focus on <body> (Base UI only pulls it back on the next Tab). Keep it put.
  const keepFocus =
    alert || !dismissible
      ? (event: MouseEvent<HTMLDivElement>) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
          }
        }
      : undefined;

  const portal = (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={cx(s.backdrop, classNames?.backdrop)} />
      <BaseDialog.Viewport dir={dir} className={cx(s.viewport, classNames?.viewport)} onMouseDown={keepFocus}>
        <BaseDialog.Popup className={cx(s.popup, className)} initialFocus={initialFocus}>
          {filled(title) && <BaseDialog.Title className={cx(s.title, classNames?.title)}>{title}</BaseDialog.Title>}
          {description != null && (
            <BaseDialog.Description className={cx(s.description, classNames?.description)}>
              {description}
            </BaseDialog.Description>
          )}
          {filled(children) && <div className={cx(s.body, classNames?.body)}>{children}</div>}
          {footer != null && (
            <ShapeProvider shape="rounded">
              <div ref={footerRef} className={cx(s.footer, classNames?.footer)}>
                {footer}
              </div>
            </ShapeProvider>
          )}
          {!hideClose && (
            <BaseDialog.Close
              className={cx(s.close, classNames?.close)}
              render={
                <IconButton label={t.close} icon={<CloseIcon size={sizes['icon-lg']} />} size="sm" shape="rounded" />
              }
            />
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );

  return alert ? (
    <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
      {portal}
    </AlertDialog.Root>
  ) : (
    <BaseDialog.Root open={open} onOpenChange={handleOpenChange} disablePointerDismissal={!dismissible}>
      {portal}
    </BaseDialog.Root>
  );
}
