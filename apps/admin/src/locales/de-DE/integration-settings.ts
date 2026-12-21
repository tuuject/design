import type { Catalog } from '../catalog';
import type { integrationSettings as source } from '../zh-CN/integration-settings';

export const integrationSettings: Catalog<typeof source> = {
  description: 'Die Anfrage-Header für Aufrufe der Assistenten-API und die Ursprünge, die sie aufrufen dürfen',
  headers: {
    title: 'Anfrage-Header',
    description: 'Werden mit jeder Anfrage gesendet',
    namePlaceholder: 'Schlüssel',
    valuePlaceholder: 'Wert',
    nameLabel: 'Name des Headers',
    valueLabel: 'Wert des Headers',
    nameRequired: 'Der Name darf nicht leer sein',
  },
  origins: {
    title: 'Zugelassene Ursprünge',
    description: 'Nur Ursprünge auf dieser Liste dürfen die API aufrufen',
    label: 'Zugelassener Ursprung',
    required: 'Der Ursprung darf nicht leer sein',
  },
  invalid: {
    title: 'Einige Einträge müssen noch korrigiert werden',
    description:
      'Doppelte oder leere Einträge sind rot markiert. Korrigieren Sie diese Einträge und speichern Sie anschließend erneut.',
  },
  saved: 'Integrationseinstellungen gespeichert',
  save: 'Speichern',
  reset: 'Zurücksetzen',
};
