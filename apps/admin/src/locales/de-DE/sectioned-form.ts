import type { Catalog } from '../catalog';
import type { sectionedForm as source } from '../zh-CN/sectioned-form';

export const sectionedForm: Catalog<typeof source> = {
  actionBar: {
    save: 'Speichern',
    noChanges: 'Keine ungespeicherten Änderungen',
    invalid_one: '{{count, number}} Feld korrigieren',
    invalid_other: '{{count, number}} Felder korrigieren',
    saveFailed: 'Speichern fehlgeschlagen: {{error}}. Ihre Änderungen bleiben erhalten.',
    unknownError: 'Unbekannter Fehler',
    saved: 'Alle Änderungen gespeichert',
    discard: 'Änderungen verwerfen',
  },
  discardDialog: {
    title: 'Ungespeicherte Änderungen verwerfen?',
    description_one:
      '{{count, number}} Änderung wird auf den zuletzt gespeicherten Stand zurückgesetzt. Das lässt sich nicht rückgängig machen.',
    description_other:
      '{{count, number}} Änderungen werden auf den zuletzt gespeicherten Stand zurückgesetzt. Das lässt sich nicht rückgängig machen.',
    cancel: 'Abbrechen',
    confirm: 'Änderungen verwerfen',
  },
  changeSummary: {
    trigger_one: '{{count, number}} ungespeicherte Änderung',
    trigger_other: '{{count, number}} ungespeicherte Änderungen',
    triggerShort_one: '{{count, number}} Änderung',
    triggerShort_other: '{{count, number}} Änderungen',
    title_one: 'Ungespeicherte Änderungen ({{count, number}})',
    title_other: 'Ungespeicherte Änderungen ({{count, number}})',
    other: 'Sonstige',
    needsFix: 'Korrektur erforderlich',
    hidden: 'Ausgeblendet',
    changed: 'Geändert',
  },
  sectionNav: {
    label: 'Formularabschnitte',
    jumpTo: 'Zu Abschnitt springen',
    hasErrors: ', enthält Felder, die korrigiert werden müssen',
    hasChanges: ', enthält ungespeicherte Änderungen',
  },
};
