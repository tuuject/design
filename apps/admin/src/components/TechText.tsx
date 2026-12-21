import { css, cx } from '@tuuject/koi-react/styled-system/css';
import type { ReactNode } from 'react';

const tech = css({ unicodeBidi: 'isolate' });

/**
 * A technical string (an order number, a timestamp like `2026-11-19 06:34`, a URL, an API key, an email) as one
 * left-to-right run. On a right-to-left page the bidi algorithm would otherwise reorder its parts: the date and the
 * time swap around the space, `SO-24127` turns into `24127-SO`. Isolated by markup, never by invisible control
 * characters, so selecting and copying it gives exactly the stored string. Free text of unknown direction (a
 * customer's message, a name) takes `dir="auto"` instead.
 */
export function TechText({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={cx(tech, className)}>
      {children}
    </bdi>
  );
}
