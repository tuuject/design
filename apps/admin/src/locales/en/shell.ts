import type { Catalog } from '../catalog';
import type { shell as source } from '../zh-CN/shell';

export const shell: Catalog<typeof source> = {
  appTitle: 'Koi Admin',
  pageTitle: '{{title}} - Koi Admin',
  brandSubtitle: 'Koi component demo',
  home: 'Home',
  openNav: 'Open navigation',
  expandSidebar: 'Expand sidebar',
  collapseSidebar: 'Collapse sidebar',
  toSidebarNav: 'Switch to sidebar navigation',
  toHorizontalNav: 'Switch to horizontal navigation',
  toLightTheme: 'Switch to light mode',
  toDarkTheme: 'Switch to dark mode',
  switchLanguage: 'Change language',
  userMenu: 'User menu',
  settings: 'Profile settings',
  logout: 'Sign out',
  searchPages: 'Search pages',
  searchPagesWithShortcut: 'Search pages ({{shortcut}})',
};
