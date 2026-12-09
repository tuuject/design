import type { ReactNode } from 'react';

/**
 * Whether an optional node gets its slot. React renders nothing for null, booleans and '', so the slot (with its gap
 * and margins) doesn't either: `action={canCreate && <Button />}` adds no space. A 0 is real content and keeps it.
 * `scripts/check-style-rules.mjs` requires this guard on a wrapper that only holds the node.
 */
export const filled = (node: ReactNode): boolean => node != null && typeof node !== 'boolean' && node !== '';
