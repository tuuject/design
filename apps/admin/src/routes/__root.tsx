import { createRootRoute, Outlet, useMatches } from '@tanstack/react-router';
import { ToastProvider } from '@tuuject/koi-react/toast';
import { useTranslation } from 'react-i18next';
import type { TranslationCatalog } from '../locales/resources';

/** A page title, as a key of the `titles` catalog area. */
export type TitleKey = keyof TranslationCatalog['titles'];

// Every route carries an optional page title; the shell reads it for the breadcrumb and document title.
declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    titleKey?: TitleKey;
  }
}

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  const { t } = useTranslation();
  const matches = useMatches();
  const titleKey = [...matches].reverse().find((match) => match.staticData.titleKey)?.staticData.titleKey;

  // One ToastProvider around everything: login, the shell and dialogs all toast.
  // React hoists <title> into <head>; the HTML template has none, so this is the only one.
  return (
    <ToastProvider>
      <title>{titleKey ? t('shell.pageTitle', { title: t(`titles.${titleKey}`) }) : t('shell.appTitle')}</title>
      <Outlet />
    </ToastProvider>
  );
}
