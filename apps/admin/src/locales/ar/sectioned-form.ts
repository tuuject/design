import type { Catalog } from '../catalog';
import type { sectionedForm as source } from '../zh-CN/sectioned-form';

export const sectionedForm: Catalog<typeof source> = {
  actionBar: {
    save: 'حفظ',
    noChanges: 'لا توجد تغييرات غير محفوظة',
    invalid_zero: 'لا توجد حقول تحتاج إلى تصحيح',
    invalid_one: 'حقل واحد يحتاج إلى تصحيح',
    invalid_two: 'حقلان يحتاجان إلى تصحيح',
    invalid_few: '{{count, number}} حقول تحتاج إلى تصحيح',
    invalid_many: '{{count, number}} حقلًا تحتاج إلى تصحيح',
    invalid_other: '{{count, number}} حقل تحتاج إلى تصحيح',
    saveFailed: 'تعذّر الحفظ: {{error}}. لم تُفقد تعديلاتك.',
    unknownError: 'خطأ غير معروف',
    saved: 'تم حفظ كل التغييرات',
    discard: 'تجاهل التغييرات',
  },
  discardDialog: {
    title: 'هل تريد تجاهل التغييرات غير المحفوظة؟',
    description_zero: 'لا توجد تغييرات للتراجع عنها.',
    description_one: 'سيتم التراجع عن تغيير واحد والعودة إلى آخر محتوى محفوظ، ولا يمكن استعادته بعد ذلك.',
    description_two: 'سيتم التراجع عن تغييرين والعودة إلى آخر محتوى محفوظ، ولا يمكن استعادتهما بعد ذلك.',
    description_few:
      'سيتم التراجع عن {{count, number}} تغييرات والعودة إلى آخر محتوى محفوظ، ولا يمكن استعادتها بعد ذلك.',
    description_many:
      'سيتم التراجع عن {{count, number}} تغييرًا والعودة إلى آخر محتوى محفوظ، ولا يمكن استعادتها بعد ذلك.',
    description_other:
      'سيتم التراجع عن {{count, number}} تغيير والعودة إلى آخر محتوى محفوظ، ولا يمكن استعادتها بعد ذلك.',
    cancel: 'إلغاء',
    confirm: 'تجاهل التغييرات',
  },
  changeSummary: {
    trigger_zero: 'لا توجد تغييرات غير محفوظة',
    trigger_one: 'تغيير واحد غير محفوظ',
    trigger_two: 'تغييران غير محفوظين',
    trigger_few: '{{count, number}} تغييرات غير محفوظة',
    trigger_many: '{{count, number}} تغييرًا غير محفوظ',
    trigger_other: '{{count, number}} تغيير غير محفوظ',
    triggerShort_zero: 'لا تغييرات',
    triggerShort_one: 'تغيير واحد',
    triggerShort_two: 'تغييران',
    triggerShort_few: '{{count, number}} تغييرات',
    triggerShort_many: '{{count, number}} تغييرًا',
    triggerShort_other: '{{count, number}} تغيير',
    title_zero: 'التغييرات غير المحفوظة ({{count, number}})',
    title_one: 'التغييرات غير المحفوظة ({{count, number}})',
    title_two: 'التغييرات غير المحفوظة ({{count, number}})',
    title_few: 'التغييرات غير المحفوظة ({{count, number}})',
    title_many: 'التغييرات غير المحفوظة ({{count, number}})',
    title_other: 'التغييرات غير المحفوظة ({{count, number}})',
    other: 'أخرى',
    needsFix: 'يحتاج إلى تصحيح',
    hidden: 'مخفي',
    changed: 'معدَّل',
  },
  sectionNav: {
    label: 'أقسام النموذج',
    jumpTo: 'الانتقال إلى قسم',
    hasErrors: '، فيه حقول تحتاج إلى تصحيح',
    hasChanges: '، فيه تغييرات غير محفوظة',
  },
};
