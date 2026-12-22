import type { Catalog } from '../catalog';
import type { sectionedPage as source } from '../zh-CN/sectioned-page';

export const sectionedPage: Catalog<typeof source> = {
  sectionNav: {
    label: 'Abschnitte',
    jumpTo: 'Zu Abschnitt springen',
  },
};
