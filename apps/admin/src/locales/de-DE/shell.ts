import type { Catalog } from '../catalog';
import type { shell as source } from '../zh-CN/shell';

export const shell: Catalog<typeof source> = {
  appTitle: 'Koi Admin',
  pageTitle: '{{title}} - Koi Admin',
  brandSubtitle: 'Koi-Komponentendemo',
  home: 'Startseite',
  openNav: 'Navigation öffnen',
  expandSidebar: 'Seitenleiste ausklappen',
  collapseSidebar: 'Seitenleiste einklappen',
  toSidebarNav: 'Zur Seitenleistennavigation wechseln',
  toHorizontalNav: 'Zur horizontalen Navigation wechseln',
  toLightTheme: 'Zum hellen Erscheinungsbild wechseln',
  toDarkTheme: 'Zum dunklen Erscheinungsbild wechseln',
  switchLanguage: 'Sprache wechseln',
  userMenu: 'Benutzermenü',
  settings: 'Persönliche Einstellungen',
  logout: 'Abmelden',
  searchPages: 'Seiten durchsuchen',
  searchPagesWithShortcut: 'Seiten durchsuchen ({{shortcut}})',
};
