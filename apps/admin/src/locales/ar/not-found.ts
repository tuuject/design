import type { Catalog } from '../catalog';
import type { notFound as source } from '../zh-CN/not-found';

export const notFound: Catalog<typeof source> = {
  message: 'هذه الصفحة غير موجودة هنا، ربما نُقلت أو حُذفت.',
  backHome: 'العودة إلى الرئيسية',
};
