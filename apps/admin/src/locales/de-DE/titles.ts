import type { Catalog } from '../catalog';
import type { titles as source } from '../zh-CN/titles';

export const titles: Catalog<typeof source> = {
  login: 'Anmeldung',
  dashboard: 'Dashboard',
  orders: 'Bestellungsverwaltung',
  support: 'Kundenservice-Chats',
  agent: 'KI-Assistent',
  assistantSettings: 'Assistentenkonfiguration',
  integrationSettings: 'Integrationseinstellungen',
  settings: 'Persönliche Einstellungen',
  notFound: 'Seite nicht gefunden',
  oauthConsent: 'OAuth-Zustimmung',
  oauthSuccess: 'OAuth genehmigt',
};
