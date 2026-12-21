import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LocalizedKoi } from './components/LocalizedKoi';
// Before the first render: picks the language and sets <html lang dir>.
import './lib/i18n';
import { routeTree } from './routeTree.gen';
import { useUiStore } from './stores/ui';
// ChillRoundF subsets; only fetched when <html data-font="chill"> (theme-init handles the attribute).
import '@tuuject/koi-tokens/fonts.css';
import './index.css';

const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

// Any page change closes the mobile drawer and the page search, including back / forward, which no click handler
// sees: both list pages relative to where the user was.
router.subscribe('onResolved', ({ pathChanged }) => {
  if (pathChanged) {
    const ui = useUiStore.getState();
    ui.setMobileNavOpen(false);
    ui.setPageSearchOpen(false);
  }
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById('root');
if (!root) {
  throw new Error('Missing #root element');
}
createRoot(root).render(
  <StrictMode>
    <LocalizedKoi>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </LocalizedKoi>
  </StrictMode>,
);
