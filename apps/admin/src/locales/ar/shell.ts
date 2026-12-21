import type { Catalog } from '../catalog';
import type { shell as source } from '../zh-CN/shell';

export const shell: Catalog<typeof source> = {
  appTitle: 'Koi Admin',
  pageTitle: '{{title}} - Koi Admin',
  brandSubtitle: 'عرض توضيحي لمكونات Koi',
  home: 'الرئيسية',
  openNav: 'فتح التنقل',
  expandSidebar: 'توسيع الشريط الجانبي',
  collapseSidebar: 'طي الشريط الجانبي',
  toSidebarNav: 'التبديل إلى التنقل الجانبي',
  toHorizontalNav: 'التبديل إلى التنقل الأفقي',
  toLightTheme: 'التبديل إلى الوضع الفاتح',
  toDarkTheme: 'التبديل إلى الوضع الداكن',
  switchLanguage: 'تغيير اللغة',
  userMenu: 'قائمة المستخدم',
  settings: 'الإعدادات الشخصية',
  logout: 'تسجيل الخروج',
  searchPages: 'البحث في الصفحات',
  searchPagesWithShortcut: 'البحث في الصفحات ({{shortcut}})',
};
