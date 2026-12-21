import type { Catalog } from '../catalog';
import type { dashboard as source } from '../zh-CN/dashboard';

export const dashboard: Catalog<typeof source> = {
  description: 'Geschäftsüberblick für den Koi-Shop',
  stats: {
    todayOrders: { label: 'Bestellungen heute', hint: 'Seit Mitternacht' },
    pendingOrders: { label: 'Unbezahlte Bestellungen', hint: 'Warten auf Zahlungseingang' },
    monthRevenue: { label: 'Umsatz im laufenden Monat', hint: 'Ohne stornierte Bestellungen' },
    members: { label: 'Registrierte Benutzer', hint: 'Alle Benutzerkonten' },
  },
  recent: {
    title: 'Neueste Bestellungen',
    viewAll: 'Alle anzeigen',
    columns: {
      id: 'Bestellnummer',
      customer: 'Kunde',
      product: 'Produkt',
      amount: 'Betrag',
      status: 'Status',
      createdAt: 'Erstellt am',
    },
    skeleton: {
      customer: 'Lena Hoffmann',
      product: 'Koi-Dekokissen',
    },
  },
};
