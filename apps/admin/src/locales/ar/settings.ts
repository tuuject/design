import type { Catalog } from '../catalog';
import type { settings as source } from '../zh-CN/settings';

export const settings: Catalog<typeof source> = {
  saved: 'تم حفظ الإعدادات',
  profile: {
    title: 'المعلومات الأساسية',
    name: 'اسم العرض',
    nameRequired: 'لا يمكن ترك اسم العرض فارغًا.',
    email: 'البريد الإلكتروني',
    emailInvalid: 'يبدو أن صيغة البريد الإلكتروني غير صحيحة، يُرجى التحقق منها.',
    bio: 'نبذة شخصية',
    role: 'الدور',
  },
  roles: {
    admin: { label: 'مسؤول', description: 'جميع الصلاحيات' },
    ops: { label: 'العمليات', description: 'الطلبات والمحتوى' },
    viewer: { label: 'قراءة فقط', description: 'العرض فقط' },
  },
  notifications: {
    email: 'إشعارات البريد الإلكتروني',
    emailDescription: 'إرسال بريد إلكتروني عند تغيّر حالة الطلب',
    system: 'تلقي إشعارات النظام',
  },
  actions: {
    save: 'حفظ التغييرات',
    reset: 'إعادة تعيين',
  },
};
