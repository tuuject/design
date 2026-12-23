import type { Catalog } from '../catalog';
import type { nav as source } from '../zh-CN/nav';

export const nav: Catalog<typeof source> = {
  groups: {
    overview: 'نظرة عامة',
    business: 'الأعمال',
    assistant: 'المساعد الذكي',
    account: 'الحساب',
    status: 'صفحات الحالة',
  },
  pages: {
    dashboard: 'لوحة المعلومات',
    orders: 'إدارة الطلبات',
    support: 'محادثات خدمة العملاء',
    agent: 'مثال محادثة',
    assistantSettings: 'إعدادات المساعد',
    integrationSettings: 'إعدادات التكامل',
    settings: 'الإعدادات الشخصية',
    notFound: '404',
    oauthConsent: 'الموافقة على OAuth',
    oauthSuccess: 'نجاح OAuth',
  },
  keywords: {
    dashboard: ['الرئيسية', 'نظرة عامة', 'إحصاءات', 'الإيرادات', 'dashboard', 'home'],
    orders: ['الطلبات', 'المبيعات', 'المعاملات', 'استيراد', 'تصدير', 'CSV', 'orders'],
    support: ['العملاء', 'الرسائل', 'دردشة', 'الدعم', 'support', 'chat'],
    agent: ['مساعد ذكي', 'دردشة', 'Markdown', 'agent', 'chat'],
    assistantSettings: ['النموذج', 'الصلاحيات', 'الرسائل المجدولة', 'المراجعة', 'الإعدادات', 'assistant', 'settings'],
    integrationSettings: ['واجهة برمجية', 'API', 'ترويسات HTTP', 'المصادر المسموح بها', 'CORS', 'integration'],
    settings: ['الملف الشخصي', 'الاسم المستعار', 'البريد الإلكتروني', 'الدور', 'الإشعارات', 'profile', 'account'],
    notFound: ['404', 'غير موجودة', 'مفقودة', 'صفحة خطأ'],
    oauthConsent: ['تفويض', 'أذونات', 'تطبيق من طرف ثالث', 'موافقة', 'نطاق', 'منح'],
    oauthSuccess: ['تم التفويض', 'ممنوحة', 'تم', 'نجاح', 'تأكيد'],
  },
};
