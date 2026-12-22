import { css } from '@tuuject/koi-react/styled-system/css';
import type { ReactNode } from 'react';
import { SAFE_BOTTOM } from '../app-shell/shared';
import { STICKY_Z_INDEX } from './context';

/**
 * The floating bar at the bottom of a SectionedPage: a sticky glass strip that floats over the content while it
 * scrolls, and at the end of the page settles into its own space below the last section, so nothing stays hidden
 * under it. A page puts its status on the start and its buttons on the end.
 */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div
      className={css({
        position: 'sticky',
        bottom: `calc(token(spacing.4) + ${SAFE_BOTTOM})`,
        zIndex: STICKY_Z_INDEX,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '2',
        marginBlockStart: '6',
        // 16px around md buttons (radius 8) under a 24px corner: concentric.
        padding: '4',
        borderRadius: 'panel',
        // Floating chrome, like a Toast: no border, the shadow lifts it.
        bg: 'surface-glass-tint',
        backdropFilter: 'blur(var(--blurs-float))',
        boxShadow: 'float', // koi-allow-shadow: a sticky bar that floats over the page, like a Toast
      })}
    >
      {children}
    </div>
  );
}
