import type { Catalog } from '../catalog';
import type { notFound as source } from '../zh-CN/not-found';

export const notFound: Catalog<typeof source> = {
  message: 'This page isn’t here. It may have been moved or deleted.',
  backHome: 'Back to home',
};
