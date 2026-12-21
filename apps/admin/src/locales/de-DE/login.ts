import type { Catalog } from '../catalog';
import type { login as source } from '../zh-CN/login';

export const login: Catalog<typeof source> = {
  subtitle: 'Verwaltungsvorlage der Koi-Komponentenbibliothek',
  username: 'Benutzername',
  password: 'Passwort',
  submit: 'Anmelden',
  failed: 'Die Anmeldung ist fehlgeschlagen. Bitte versuchen Sie es später erneut.',
  demoAccount: 'Demokonto: {{username}}',
  demoPassword: 'Passwort: {{password}}',
};
