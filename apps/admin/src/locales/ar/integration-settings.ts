import type { Catalog } from '../catalog';
import type { integrationSettings as source } from '../zh-CN/integration-settings';

export const integrationSettings: Catalog<typeof source> = {
  description: 'ترويسات طلبات HTTP المرسلة إلى واجهة برمجة المساعد، والمصادر المسموح لها باستدعائها',
  headers: {
    title: 'ترويسات HTTP',
    description: 'تُرسل مع كل طلب',
    namePlaceholder: 'المفتاح',
    valuePlaceholder: 'القيمة',
    nameLabel: 'اسم الترويسة',
    valueLabel: 'قيمة الترويسة',
    nameRequired: 'لا يمكن ترك الاسم فارغًا',
  },
  origins: {
    title: 'المصادر المسموح بها',
    description: 'لا يمكن استدعاء الواجهة إلا من المصادر المدرجة في هذه القائمة',
    label: 'مصدر مسموح به',
    required: 'لا يمكن ترك المصدر فارغًا',
  },
  invalid: {
    title: 'بعض الإدخالات تحتاج إلى تعديل',
    description: 'تم تمييز الإدخالات المكررة أو الفارغة باللون الأحمر، عدّلها ثم احفظ مرة أخرى.',
  },
  saved: 'تم حفظ إعدادات التكامل',
  save: 'حفظ',
  reset: 'إعادة تعيين',
};
