import type { Catalog } from '../catalog';
import type { notFound as source } from '../zh-CN/not-found';

export const notFound: Catalog<typeof source> = {
  message: 'Diese Seite wurde nicht gefunden. Möglicherweise wurde sie verschoben oder gelöscht.',
  backHome: 'Zurück zur Startseite',
};
