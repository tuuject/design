import type { Catalog } from '../catalog';
import type { settings as source } from '../zh-CN/settings';

export const settings: Catalog<typeof source> = {
  saved: 'Einstellungen gespeichert',
  profile: {
    title: 'Profilangaben',
    name: 'Anzeigename',
    nameRequired: 'Der Anzeigename darf nicht leer sein.',
    email: 'E-Mail-Adresse',
    emailInvalid: 'Diese E-Mail-Adresse sieht nicht ganz richtig aus. Bitte überprüfen Sie sie.',
    bio: 'Über mich',
    role: 'Rolle',
  },
  roles: {
    admin: { label: 'Administrator', description: 'Uneingeschränkter Zugriff' },
    ops: { label: 'Shopbetrieb', description: 'Bestellungen und Inhalte' },
    viewer: { label: 'Lesezugriff', description: 'Darf Inhalte nur ansehen' },
  },
  notifications: {
    email: 'E-Mail-Benachrichtigungen',
    emailDescription: 'Bei Änderungen des Bestellstatus eine E-Mail senden',
    system: 'Systembenachrichtigungen erhalten',
  },
  actions: {
    save: 'Änderungen speichern',
    reset: 'Zurücksetzen',
  },
};
