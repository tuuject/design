import type { Catalog } from '../catalog';
import type { errors as source } from '../zh-CN/errors';

export const errors: Catalog<typeof source> = {
  customerRequired: 'Enter a customer name.',
  productRequired: 'Enter a product name.',
  amountInvalid: 'The amount must be a number greater than 0.',
  statusInvalid: 'That order status is not valid.',
  orderNotFound: 'This order no longer exists. It may have been deleted.',
  badCredentials: 'Wrong username or password. Please try again.',
  serverUnavailable: 'The server is temporarily unavailable',
};
