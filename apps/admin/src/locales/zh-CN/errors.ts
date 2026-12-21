/** What the mock API's error codes (`ApiError` in `mock/api.ts`) read as, the way an app translates a real API's codes. */
export const errors = {
  customerRequired: '客户名称不能为空。',
  productRequired: '商品名称不能为空。',
  amountInvalid: '金额必须是大于 0 的数字。',
  statusInvalid: '订单状态不合法。',
  orderNotFound: '订单不存在，可能已被删除。',
  badCredentials: '用户名或密码不对，请再试试看。',
  serverUnavailable: '服务器暂时不可用',
};
