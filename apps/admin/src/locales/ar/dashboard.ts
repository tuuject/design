import type { Catalog } from '../catalog';
import type { dashboard as source } from '../zh-CN/dashboard';

export const dashboard: Catalog<typeof source> = {
  description: 'نظرة عامة على أداء متجر Koi',
  stats: {
    todayOrders: { label: 'طلبات اليوم', hint: 'منذ منتصف الليل' },
    pendingOrders: { label: 'طلبات بانتظار الدفع', hint: 'لم يدفعها العملاء بعد' },
    monthRevenue: { label: 'إيرادات هذا الشهر', hint: 'باستثناء الطلبات الملغاة' },
    members: { label: 'المستخدمون المسجّلون', hint: 'إجمالي المستخدمين' },
  },
  recent: {
    title: 'أحدث الطلبات',
    viewAll: 'عرض الكل',
    columns: {
      id: 'رقم الطلب',
      customer: 'العميل',
      product: 'المنتج',
      amount: 'المبلغ',
      status: 'الحالة',
      createdAt: 'تاريخ الإنشاء',
    },
    skeleton: {
      customer: 'ليلى الحسيني',
      product: 'وسادة على شكل سمكة كوي',
    },
  },
};
