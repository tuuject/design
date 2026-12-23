import type { Catalog } from '../catalog';
import type { status as source } from '../zh-CN/status';

export const status: Catalog<typeof source> = {
  oauthConsent: {
    description: 'Die Seite, die eine App von Drittanbietern zeigt, wenn sie Zugriff auf ein Konto anfragt.',
    appTitle: 'Anfragende App',
    thirdParty: 'App von Drittanbietern',
    request: '„{{app}}“ möchte dein Koi-Konto zugreifen',
    requestBody:
      'Nach der Genehmigung kann die App die unten aufgeführten Daten lesen. Grundlegende Berechtigungen gelten immer, zusätzliche Berechtigungen decided du. Den Zugriff kannst du jederzeit in den Kontoeinstellungen widerrufen.',
    developer: 'Anbieter',
    website: 'Website',
    basicTitle: 'Grundlegende Berechtigungen',
    basicDescription: 'Erforderlich für den Betrieb der App. Sie gelten nach der Genehmigung immer.',
    extraTitle: 'Zusätzliche Berechtigungen',
    extraDescription: 'Optional. Sie werden nur erteilt, wenn du sie ankreuzt.',
    cancel: 'Abbrechen',
    approve: 'Genehmigen',
  },
  scopes: {
    profile: { label: 'Name und Avatar', description: 'Zeigt den Namen und das Avatar deines Kontos.' },
    email: {
      label: 'E-Mail-Adresse',
      description: 'Sendet Bestellbenachrichtigungen und hilft dir, dein Konto wiederzufinden.',
    },
    orders: { label: 'Bestellungen lesen', description: 'Zeigt Status, Betrag und Lieferdaten jeder Bestellung.' },
    customers: {
      label: 'Kundendaten lesen',
      description: 'Zeigt Namen, Kontaktdaten und Bestellverlauf deiner Kunden.',
    },
    webhooks: {
      label: 'Ereignisbenachrichtigungen empfangen',
      description: 'Sendet Benachrichtigungen über Bestelländerungen an deinen Server.',
    },
  },
  oauthSuccess: {
    message: '„{{app}}“ kann jetzt auf dein Konto zugreifen.',
    grantedTitle: 'Erteilte Berechtigungen',
    done: 'Zurück zur Startseite',
  },
};
