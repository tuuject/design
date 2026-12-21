import type { Catalog } from '../catalog';
import type { errors as source } from '../zh-CN/errors';

export const errors: Catalog<typeof source> = {
  customerRequired: 'لا يمكن ترك اسم العميل فارغًا.',
  productRequired: 'لا يمكن ترك اسم المنتج فارغًا.',
  amountInvalid: 'يجب أن يكون المبلغ رقمًا أكبر من 0.',
  statusInvalid: 'حالة الطلب غير صالحة.',
  orderNotFound: 'الطلب غير موجود، ربما حُذف.',
  badCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة، حاول مرة أخرى.',
  serverUnavailable: 'الخادم غير متاح مؤقتًا',
};
