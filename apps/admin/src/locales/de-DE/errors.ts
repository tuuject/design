import type { Catalog } from '../catalog';
import type { errors as source } from '../zh-CN/errors';

export const errors: Catalog<typeof source> = {
  customerRequired: 'Der Kundenname darf nicht leer sein.',
  productRequired: 'Der Produktname darf nicht leer sein.',
  amountInvalid: 'Der Betrag muss eine Zahl größer als 0 sein.',
  statusInvalid: 'Der Bestellstatus ist ungültig.',
  orderNotFound: 'Die Bestellung existiert nicht mehr. Sie wurde möglicherweise gelöscht.',
  badCredentials: 'Benutzername oder Passwort ist falsch. Bitte versuchen Sie es erneut.',
  serverUnavailable: 'Der Server ist vorübergehend nicht erreichbar',
};
