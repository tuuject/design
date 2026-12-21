/**
 * Navigation groups, page names and the words the page search (⌘K / Ctrl+K) also finds each page by. Keywords are
 * written for the language, not translated word for word: synonyms a user of that language would type, plus the
 * English names.
 */
export const nav = {
  groups: {
    overview: '概览',
    business: '业务',
    assistant: '智能助手',
    account: '账户',
  },
  pages: {
    dashboard: '仪表盘',
    orders: '订单管理',
    support: '客服会话',
    agent: '对话示例',
    assistantSettings: '助手配置',
    integrationSettings: '接入设置',
    settings: '个人设置',
  },
  keywords: {
    dashboard: ['首页', '概览', '统计', '营收', 'dashboard', 'home'],
    orders: ['交易', '销售', '导入', '导出', 'CSV', 'orders'],
    support: ['客户', '消息', '聊天', 'support', 'chat'],
    // The page itself is headed AI 助手 (its route title, the tab and the breadcrumb).
    agent: ['AI 助手', '聊天', 'Markdown', 'agent', 'chat'],
    assistantSettings: ['模型', '权限', '定时消息', '审核', '设置', 'assistant', 'settings'],
    integrationSettings: ['接口', 'API', '请求头', '允许来源', '跨域', 'CORS', 'integration'],
    settings: ['个人资料', '昵称', '邮箱', '角色', '通知', 'profile', 'account', 'settings'],
  },
};
