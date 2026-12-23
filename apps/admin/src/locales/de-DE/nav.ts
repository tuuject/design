import type { Catalog } from '../catalog';
import type { nav as source } from '../zh-CN/nav';

export const nav: Catalog<typeof source> = {
  groups: {
    overview: 'Übersicht',
    business: 'Geschäftsbetrieb',
    assistant: 'KI-Assistent',
    account: 'Benutzerkonto',
    status: 'Statusseiten',
  },
  pages: {
    dashboard: 'Dashboard',
    orders: 'Bestellungsverwaltung',
    support: 'Kundenservice-Chats',
    agent: 'Chat-Beispiel',
    assistantSettings: 'Assistentenkonfiguration',
    integrationSettings: 'Integrationseinstellungen',
    settings: 'Persönliche Einstellungen',
    notFound: '404',
    oauthConsent: 'OAuth-Zustimmung',
    oauthSuccess: 'OAuth-Erfolg',
  },
  keywords: {
    dashboard: ['Startseite', 'Übersicht', 'Statistik', 'Umsatz', 'dashboard', 'home'],
    orders: ['Bestellungen', 'Verkäufe', 'Transaktionen', 'Import', 'Export', 'CSV', 'orders'],
    support: ['Kunden', 'Nachrichten', 'Chat', 'Kundendienst', 'support'],
    agent: ['KI-Assistent', 'Chat', 'Markdown', 'Agent', 'chat'],
    assistantSettings: ['Modell', 'Berechtigungen', 'geplante Nachrichten', 'Prüfung', 'Einstellungen', 'assistant'],
    integrationSettings: ['Schnittstelle', 'API', 'Anfrageheader', 'zulässige Ursprünge', 'CORS', 'integration'],
    settings: ['Profil', 'Spitzname', 'E-Mail', 'Rolle', 'Benachrichtigungen', 'Konto', 'settings'],
    notFound: ['404', 'nicht gefunden', 'fehlt', 'Fehlerseite'],
    oauthConsent: ['autorisieren', 'Berechtigungen', 'App von Drittanbietern', 'Zustimmung', 'Scope', 'genehmigen'],
    oauthSuccess: ['autorisiert', 'erteilt', 'fertig', 'Erfolg', 'Bestätigung'],
  },
};
