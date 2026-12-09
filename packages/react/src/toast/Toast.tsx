import { Toast as BaseToast } from '@base-ui/react/toast';
import {
  TOAST_DURATION,
  TOAST_LIMIT,
  type ToastApi,
  type ToastOwnProps,
  type ToastProviderOwnProps,
  type ToastTone,
} from '@tuuject/koi-core';
import { cx } from '@tuuject/koi-react/styled-system/css';
import { type ToastSlot, toast as toastRecipe } from '@tuuject/koi-react/styled-system/recipes';
import { type HTMLAttributes, type ReactNode, createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { useDirectionAttr } from '../direction.js';
import { CloseIcon, ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../icons.js';
import { useStrings } from '../strings.js';
import type { SlotClassNames } from '../types.js';
import { filled } from '../slot.js';

export type { ToastOptions, ToastTone } from '@tuuject/koi-core';

export interface ToastProps extends ToastOwnProps, Omit<HTMLAttributes<HTMLDivElement>, keyof ToastOwnProps> {
  // The viewport belongs to ToastProvider.
  classNames?: SlotClassNames<Exclude<ToastSlot, 'viewport'>>;
}

export interface ToastProviderProps extends ToastProviderOwnProps {}

type ToastData = { action?: ReactNode };

const toneIcon = { info: InfoIcon, success: SuccessIcon, warning: WarningIcon, error: ErrorIcon };

/**
 * A toast on its own, outside ToastProvider (the provider renders the same thing). Error is role="alert", the
 * other tones role="status".
 */
export function Toast({
  tone = 'info',
  title,
  description,
  action,
  onClose,
  closeLabel,
  className,
  classNames,
  ...rest
}: ToastProps) {
  const s = toastRecipe({ tone, closable: !!onClose });
  const t = useStrings();
  const Icon = toneIcon[tone] ?? InfoIcon;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} {...rest} className={cx(s.root, className)}>
      <span className={cx(s.icon, classNames?.icon)}>
        <Icon />
      </span>
      <div className={cx(s.content, classNames?.content)}>
        {filled(title) ? <p className={cx(s.title, classNames?.title)}>{title}</p> : null}
        {filled(description) ? <p className={cx(s.description, classNames?.description)}>{description}</p> : null}
      </div>
      {filled(action) ? <div className={cx(s.action, classNames?.action)}>{action}</div> : null}
      {onClose ? (
        <button
          type="button"
          className={cx(s.close, classNames?.close)}
          aria-label={closeLabel ?? t.close}
          title={closeLabel ?? t.close}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
}

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Wrap the app once; then call `useToast().toast({...})` anywhere inside. Base UI's toast manager does the timing
 * (paused while the stack is hovered or focused, or the window is in the background), swipe-to-dismiss, F6 to
 * reach the toasts from the keyboard, and the screen reader announcements.
 */
export function ToastProvider({ children, position = 'bottom', label, closeLabel }: ToastProviderProps) {
  const s = toastRecipe({ position });
  const t = useStrings();
  // The stack lives in a portal on <body>; the viewport carries the direction for every toast in it.
  const dir = useDirectionAttr();
  return (
    <BaseToast.Provider limit={TOAST_LIMIT} timeout={TOAST_DURATION}>
      <ToastApiProvider>{children}</ToastApiProvider>
      <BaseToast.Portal>
        <BaseToast.Viewport dir={dir} aria-label={label ?? t.notifications} className={s.viewport}>
          <ToastList position={position} closeLabel={closeLabel} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

// Talks to Base UI's store through the hook rather than a createToastManager() instance: the instance only hears
// calls once the provider has subscribed in its effect, which runs after the children's, so a toast() fired from a
// child's mount effect would be lost.
function ToastApiProvider({ children }: { children?: ReactNode }) {
  const { add, close } = BaseToast.useToastManager<ToastData>();
  const seq = useRef(0);
  const api = useMemo<ToastApi>(
    () => ({
      toast({ tone = 'info', title, description, action, duration }) {
        const id = ++seq.current;
        add({
          id: String(id),
          type: tone,
          title,
          description,
          timeout: duration,
          // Errors are announced right away (legacy: role="alert"); the rest wait their turn.
          priority: tone === 'error' ? 'high' : 'low',
          data: { action },
        });
        return id;
      },
      dismiss(id) {
        close(String(id));
      },
    }),
    [add, close],
  );
  return <ToastContext.Provider value={api}>{children}</ToastContext.Provider>;
}

function ToastList({ position, closeLabel }: { position: 'bottom' | 'top'; closeLabel?: string }) {
  const { toasts, close } = BaseToast.useToastManager<ToastData>();
  const t = useStrings();
  // At most 4 at once, and the oldest goes for good (legacy). Base UI only marks the extras `limited` and brings
  // them back when a newer one closes, so close them.
  useEffect(() => {
    for (const toast of toasts) {
      if (toast.limited && toast.transitionStatus !== 'ending') {
        close(toast.id);
      }
    }
  }, [toasts, close]);

  return toasts.map((toast) => {
    const tone = (toast.type ?? 'info') as ToastTone;
    const s = toastRecipe({ tone, closable: true, position });
    const Icon = toneIcon[tone] ?? InfoIcon;
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={[position === 'top' ? 'up' : 'down', 'left', 'right']}
        className={s.root}
      >
        <span className={s.icon}>
          <Icon />
        </span>
        <div className={s.content}>
          <BaseToast.Title className={s.title} render={<p />} />
          <BaseToast.Description className={s.description} />
        </div>
        {toast.data?.action ? <div className={s.action}>{toast.data.action}</div> : null}
        <BaseToast.Close className={s.close} aria-label={closeLabel ?? t.close} title={closeLabel ?? t.close}>
          <CloseIcon />
        </BaseToast.Close>
      </BaseToast.Root>
    );
  });
}

/** `toast(options)` shows one and returns its id; `dismiss(id)` closes it. Only inside ToastProvider. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error('useToast must be used inside <ToastProvider>');
  }
  return api;
}
