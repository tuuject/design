import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { TooltipOwnProps } from '@tuuject/koi-core';
import { tooltip } from '@tuuject/koi-react/styled-system/recipes';
import { components } from '@tuuject/koi-tokens/dimensions';
import { type ReactElement, Children, cloneElement, useId, useState } from 'react';
import { useDirectionAttr } from '../direction.js';

export type { TooltipSide } from '@tuuject/koi-core';

export interface TooltipProps extends TooltipOwnProps<Event> {}

type ChildProps = {
  id?: string;
  label?: unknown;
  title?: string;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
};

/**
 * Inverted bubble naming or explaining its child, on hover and keyboard focus. Base UI handles the delays, focus,
 * Esc, the portal and positioning (8px from the trigger, flipping near the viewport edge).
 * The popup stays hoverable (Base UI's default), which WCAG 1.4.13 asks for. A disabled <button> trigger needs no
 * wrapper: Chromium still sends it hover events, so its tooltip opens on hover (it just can't take focus).
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  open,
  defaultOpen,
  onOpenChange,
  // Base UI waits 600ms by default; legacy opened on hover.
  delay = 0,
  closeDelay = 0,
  disabled,
}: TooltipProps) {
  const s = tooltip();
  const autoId = useId();
  const dir = useDirectionAttr();
  const popupId = `${autoId}tooltip`;
  const child = Children.only(children) as ReactElement<ChildProps>;
  const triggerId = child.props.id ?? `${autoId}trigger`;

  // Base UI doesn't describe the trigger by the popup; the spec wants aria-describedby while it's shown.
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const shown = open ?? uncontrolledOpen;
  // Skip it when the tooltip only repeats the trigger's name (IconButton label="关闭" + content="关闭"), or it's read twice.
  const repeatsName =
    typeof content === 'string' && (child.props['aria-label'] === content || child.props.label === content);
  const describedBy =
    [child.props['aria-describedby'], shown && !repeatsName ? popupId : undefined].filter(Boolean).join(' ') ||
    undefined;
  // title: undefined drops the native tooltip (IconButton sets one from its label), so the two don't stack.
  const trigger = cloneElement(child, { 'aria-describedby': describedBy, title: undefined });

  return (
    <BaseTooltip.Root
      open={open}
      defaultOpen={defaultOpen}
      triggerId={open === undefined ? undefined : triggerId}
      defaultTriggerId={defaultOpen ? triggerId : undefined}
      disabled={disabled}
      onOpenChange={(next, details) => {
        setUncontrolledOpen(next);
        onOpenChange?.(next, details);
      }}
    >
      <BaseTooltip.Trigger id={triggerId} delay={delay} closeDelay={closeDelay} render={trigger} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner dir={dir} side={side} sideOffset={components.tooltip.offset} className={s.positioner}>
          <BaseTooltip.Popup id={popupId} role="tooltip" className={s.popup}>
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
