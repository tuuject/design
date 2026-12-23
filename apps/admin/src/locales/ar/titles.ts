import type { Catalog } from '../catalog';
import type { titles as source } from '../zh-CN/titles';

export const titles: Catalog<typeof source> = {
  login: 'تسجيل الدخول',
  dashboard: 'لوحة المعلومات',
  orders: 'إدارة الطلبات',
  support: 'محادثات خدمة العملاء',
  agent: 'المساعد الذكي',
  assistantSettings: 'إعدادات المساعد',
  integrationSettings: 'إعدادات التكامل',
  settings: 'الإعدادات الشخصية',
  notFound: 'الصفحة غير موجودة',
  oauthConsent: 'الموافقة على OAuth',
  oauthSuccess: 'تم التفويض عبر OAuth',
};
