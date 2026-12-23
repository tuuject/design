import { DirectionProvider } from '@tuuject/koi-react';
import { StringsProvider } from '@tuuject/koi-react/strings';
import { type ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { currentLanguage, directionFor } from '../lib/i18n';

/**
 * Koi follows the active language: its own copy (close buttons, pagination, empty tables, drag announcements) through
 * StringsProvider, and its behaviour (floating panel placement, arrow keys in Tabs and Menu, the `dir` its portalled
 * panels carry) through DirectionProvider. CSS direction comes from `<html dir>`, which `lib/i18n.ts` sets from the
 * same language, so the two never disagree. Mounted once in `index.tsx`, above the router: the root route's
 * ToastProvider reads the strings where it sits.
 */
export function LocalizedKoi({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const strings = useMemo(
    () => ({
      close: t('koi.close'),
      loading: t('koi.loading'),
      processing: t('koi.processing'),
      avatar: t('koi.avatar'),
      optional: t('koi.optional'),
      opensInNewWindow: t('koi.opensInNewWindow'),
      prevPage: t('koi.prevPage'),
      nextPage: t('koi.nextPage'),
      pagination: t('koi.pagination'),
      page: (page: number) => t('koi.page', { page }),
      progress: t('koi.progress'),
      inProgress: t('koi.inProgress'),
      selectPlaceholder: t('koi.selectPlaceholder'),
      search: t('koi.search'),
      noMatches: t('koi.noMatches'),
      commandPalette: t('koi.commandPalette'),
      commandSearch: t('koi.commandSearch'),
      remove: t('koi.remove'),
      noData: t('koi.noData'),
      notifications: t('koi.notifications'),
      navMenu: t('koi.navMenu'),
      breadcrumb: t('koi.breadcrumb'),
      dropZone: t('koi.dropZone'),
      dropZoneTitle: t('koi.dropZoneTitle'),
      addEntry: t('koi.addEntry'),
      addValue: t('koi.addValue'),
      noEntries: t('koi.noEntries'),
      noValues: t('koi.noValues'),
      removeEntry: t('koi.removeEntry'),
      removeValue: t('koi.removeValue'),
      dragToReorder: t('koi.dragToReorder'),
      sortableItem: t('koi.sortableItem'),
      dragInstructions: t('koi.dragInstructions'),
      dragPickedUp: (position: number) => t('koi.dragPickedUp', { position }),
      dragMoved: (position: number) => t('koi.dragMoved', { position }),
      dragDropped: (position: number) => t('koi.dragDropped', { position }),
      dragCanceled: t('koi.dragCanceled'),
      duplicateKey: t('koi.duplicateKey'),
      duplicateValue: t('koi.duplicateValue'),
      locale: t('koi.locale'),
      datePlaceholder: t('koi.datePlaceholder'),
      timePlaceholder: t('koi.timePlaceholder'),
      dateTimePlaceholder: t('koi.dateTimePlaceholder'),
      dateRangePlaceholder: t('koi.dateRangePlaceholder'),
      timeRangePlaceholder: t('koi.timeRangePlaceholder'),
      dateTimeRangePlaceholder: t('koi.dateTimeRangePlaceholder'),
      prevMonth: t('koi.prevMonth'),
      nextMonth: t('koi.nextMonth'),
      year: t('koi.year'),
      month: t('koi.month'),
      hour: t('koi.hour'),
      minute: t('koi.minute'),
      rangeStart: t('koi.rangeStart'),
      rangeEnd: t('koi.rangeEnd'),
      nextDay: t('koi.nextDay'),
      now: t('koi.now'),
      clear: t('koi.clear'),
      confirm: t('koi.confirm'),
    }),
    // react-i18next gives `t` a new identity on a language change, so the table is rebuilt then and only then.
    [t],
  );
  return (
    <DirectionProvider direction={directionFor(currentLanguage(i18n.language))}>
      <StringsProvider strings={strings}>{children}</StringsProvider>
    </DirectionProvider>
  );
}
