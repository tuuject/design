import type { AlertOwnProps } from '@tuuject/koi-core';
import { cx } from '@tuuject/koi-react/styled-system/css';
import { type AlertSlot, alert } from '@tuuject/koi-react/styled-system/recipes';
import type { HTMLAttributes } from 'react';
import { CloseIcon, ErrorIcon, InfoIcon, WarningIcon } from '../icons.js';
import { useStrings } from '../strings.js';
import type { SlotClassNames } from '../types.js';
import { filled } from '../slot.js';

export type { AlertTone } from '@tuuject/koi-core';

export interface AlertProps extends AlertOwnProps, Omit<HTMLAttributes<HTMLDivElement>, keyof AlertOwnProps> {
  classNames?: SlotClassNames<AlertSlot>;
}

const toneIcon = { info: InfoIcon, warning: WarningIcon, error: ErrorIcon };

/**
 * An inline message that belongs to the page or a section. Warning and error are role="alert", info is role="status".
 * For brief confirmations that disappear on their own, use Toast.
 */
export function Alert({
  tone = 'info',
  title,
  icon,
  action,
  onClose,
  className,
  classNames,
  children,
  ...rest
}: AlertProps) {
  const s = alert({ tone, closable: !!onClose });
  const t = useStrings();
  const Icon = toneIcon[tone] ?? InfoIcon;
  const shownIcon = icon !== undefined ? icon : <Icon />;
  return (
    <div role={tone === 'info' ? 'status' : 'alert'} {...rest} className={cx(s.root, className)}>
      {filled(shownIcon) ? <span className={cx(s.icon, classNames?.icon)}>{shownIcon}</span> : null}
      <div className={cx(s.content, classNames?.content)}>
        {filled(title) ? <p className={cx(s.title, classNames?.title)}>{title}</p> : null}
        {filled(children) ? <div className={cx(s.body, classNames?.body)}>{children}</div> : null}
        {filled(action) ? <div className={cx(s.action, classNames?.action)}>{action}</div> : null}
      </div>
      {onClose ? (
        <button
          type="button"
          className={cx(s.close, classNames?.close)}
          aria-label={t.close}
          title={t.close}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
}
