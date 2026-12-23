import { useSyncExternalStore } from 'react';

// One MediaQueryList per query: a fresh matchMedia per render would resubscribe every time.
const lists = new Map<string, MediaQueryList>();
function list(query: string) {
  let mql = lists.get(query);
  if (!mql) {
    mql = window.matchMedia(query);
    lists.set(query, mql);
  }
  return mql;
}

const WIDE = '(min-width: 768px)'; // koi-web-only: the `md` breakpoint (panda.base.ts), for what CSS can't switch
const subscribe = (onChange: () => void) => {
  const mql = list(WIDE);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};

/** Whether the viewport is at least `md`, for a component that renders something else there. False on the server. */
export const useWideViewport = () =>
  useSyncExternalStore(
    subscribe,
    () => list(WIDE).matches,
    () => false,
  );
