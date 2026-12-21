import type { Catalog } from '../catalog';
import type { assistantSettings as source } from '../zh-CN/assistant-settings';

export const assistantSettings: Catalog<typeof source> = {
  simulateFailure: 'Speicherfehler simulieren',
  profile: {
    title: 'Allgemeine Einstellungen',
    intro: 'Die Angaben zum Assistenten, die Kunden im Chat sehen.',
    name: {
      label: 'Name des Assistenten',
      help_one: 'Wird oben im Chatfenster angezeigt, höchstens {{count, number}} Zeichen',
      help_other: 'Wird oben im Chatfenster angezeigt, höchstens {{count, number}} Zeichen',
      required: 'Der Name des Assistenten darf nicht leer sein',
      tooLong_one: 'Der Name des Assistenten darf höchstens {{count, number}} Zeichen lang sein',
      tooLong_other: 'Der Name des Assistenten darf höchstens {{count, number}} Zeichen lang sein',
    },
    description: { label: 'Beschreibung' },
    language: { label: 'Standardsprache', zhCN: 'Chinesisch (vereinfacht)', en: 'Englisch', ja: 'Japanisch' },
    greeting: { label: 'Begrüßungsnachricht', help: 'Wird automatisch gesendet, sobald ein Kunde den Chat öffnet' },
    enabled: {
      label: 'Assistenten aktivieren',
      description: 'Ist der Assistent deaktiviert, sehen Kunden ihn im Chat nicht',
    },
  },
  schedule: {
    title: 'Geplante Nachrichten',
    intro: 'Sendet abonnierten Kunden zu festen Zeiten Nachrichten.',
    enabled: { label: 'Geplante Nachrichten aktivieren' },
    frequency: { label: 'Sendehäufigkeit', daily: 'Täglich', weekly: 'Jeden Montag', monthly: 'Am 1. jedes Monats' },
    time: { label: 'Sendezeit', required: 'Bitte wählen Sie eine Sendezeit' },
    timezone: {
      label: 'Zeitzone',
      shanghai: 'Pekinger Zeit ({{offset}})',
      tokyo: 'Tokioter Zeit ({{offset}})',
      london: 'Londoner Zeit ({{offset}})',
      losAngeles: 'Zeit in Los Angeles ({{offset}})',
    },
    skipHolidays: { label: 'An gesetzlichen Feiertagen nicht senden' },
  },
  model: {
    title: 'Modellkonfiguration',
    intro: 'Das Modell und die Parameter, mit denen Antworten erzeugt werden.',
    name: {
      label: 'Modell',
      quality: '{{model}} (beste Qualität)',
      speed: '{{model}} (höchste Geschwindigkeit)',
      cost: '{{model}} (niedrigste Kosten)',
    },
    temperature: {
      label: 'Temperatur',
      help: '{{min, number}} bis {{max, number}}; je höher, desto abwechslungsreicher die Antworten',
      range: 'Die Temperatur muss zwischen {{min, number}} und {{max, number}} liegen',
    },
    maxTokens: {
      label: 'Maximale Antwortlänge',
      help: 'In Tokens, {{min, number}} bis {{max, number}}',
      range: 'Die maximale Antwortlänge muss zwischen {{min, number}} und {{max, number}} Tokens liegen',
    },
    systemPrompt: { label: 'Systemprompt' },
    apiKey: { label: 'API-Schlüssel', required: 'Bitte geben Sie den API-Schlüssel ein' },
  },
  access: {
    title: 'Berechtigungen',
    intro: 'Wer den Assistenten nutzen darf und welche Daten der Assistent lesen darf.',
    visibility: {
      label: 'Verfügbar für',
      all: { label: 'Alle Mitglieder', description: 'Alle Mitglieder, die sich im Adminbereich anmelden können' },
      team: { label: 'Kundenservice-Team', description: 'Nur Mitglieder des Kundenservice-Teams' },
      admins: { label: 'Nur Administratoren', description: 'Geeignet für die Testphase' },
    },
    readOrders: { label: 'Lesezugriff auf Bestellungen erlauben' },
    readCustomers: {
      label: 'Lesezugriff auf Kundendaten erlauben',
      description: 'Einschließlich Telefonnummern und Lieferadressen',
    },
    externalLinks: { label: 'Versand externer Links erlauben' },
    reviewReplies: {
      label: 'Antworten vor dem Versand manuell prüfen',
      description:
        'Antworten des Assistenten landen zuerst in der Prüfwarteschlange und gehen erst nach der Freigabe an den Kunden',
    },
  },
  advanced: {
    title: 'Erweiterte Einstellungen',
    intro: 'Callbacks und Protokollierung. Ohne besonderen Bedarf können Sie die Standardwerte beibehalten.',
    webhookUrl: {
      label: 'Callback-URL',
      help: 'Erhält am Ende eines Gesprächs eine Zusammenfassung',
      invalid: 'Die Callback-URL muss mit https:// beginnen',
    },
    timeoutSeconds: {
      label: 'Zeitlimit für Anfragen',
      help: 'In Sekunden, {{min, number}} bis {{max, number}}',
      range: 'Das Zeitlimit für Anfragen muss zwischen {{min, number}} und {{max, number}} Sekunden liegen',
    },
    retries: {
      label: 'Wiederholungsversuche bei Fehlern',
      none: 'Nicht wiederholen',
      times_one: 'Einmal wiederholen',
      times_other: '{{count, number}}-mal wiederholen',
    },
    logging: { label: 'Gesprächsprotokolle speichern' },
    logRetentionDays: {
      label: 'Aufbewahrungsdauer der Gesprächsprotokolle',
      days_one: '{{count, number}} Tag',
      days_other: '{{count, number}} Tage',
    },
  },
};
