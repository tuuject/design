/**
 * The status pages the navigation's 「状态提示」 group holds: the OAuth consent screen and its confirmation. The
 * third-party app's own name, developer and home page, and the scope ids, are server data (`mock/api.ts`) shown as
 * they are; every word a person reads about the request is here, so the pages follow the language.
 */
export const status = {
  oauthConsent: {
    description: '第三方应用请求访问账户时，用户看到的确认页。',
    appTitle: '请求的应用',
    thirdParty: '第三方应用',
    request: '「{{app}}」希望访问你的 Koi 账户',
    requestBody:
      '授权后，它可以读取下面列出的数据。基本权限始终生效，额外权限由你决定是否授予；你可以随时在账户设置里撤回授权。',
    developer: '开发者',
    website: '网站',
    basicTitle: '基本权限',
    basicDescription: '应用运行所必需的权限，授权后始终生效。',
    extraTitle: '额外权限',
    extraDescription: '可选权限，只有你勾选后才会授予。',
    cancel: '取消',
    approve: '同意授权',
  },
  scopes: {
    profile: { label: '昵称与头像', description: '显示你的账户名称和头像。' },
    email: { label: '邮箱地址', description: '接收订单通知，并用于找回账户。' },
    orders: { label: '读取订单', description: '查看订单的状态、金额与收货信息。' },
    customers: { label: '读取客户资料', description: '查看客户的姓名、联系方式与历史订单。' },
    webhooks: { label: '接收事件通知', description: '在你的服务器上接收订单变更的通知。' },
  },
  oauthSuccess: {
    message: '「{{app}}」现在可以访问你的账户。',
    grantedTitle: '已授予的权限',
    done: '返回首页',
  },
};
