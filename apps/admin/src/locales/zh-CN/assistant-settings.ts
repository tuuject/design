/**
 * The assistant settings page (`/assistant-settings`), one group per form section. The settings themselves (the
 * assistant's name, greeting, prompt) are data and shown as stored; model names and time zone offsets are passed in.
 */
export const assistantSettings = {
  simulateFailure: '模拟保存失败',
  profile: {
    title: '常规设置',
    intro: '客户在会话里看到的助手信息。',
    name: {
      label: '助手名称',
      help_other: '显示在会话窗口顶部，最多 {{count, number}} 个字',
      required: '助手名称不能为空',
      tooLong_other: '助手名称最多 {{count, number}} 个字',
    },
    description: { label: '简介' },
    language: { label: '默认语言', zhCN: '简体中文', en: '英语', ja: '日语' },
    greeting: { label: '欢迎语', help: '客户打开会话时自动发送' },
    enabled: { label: '启用助手', description: '关闭后，客户在会话里看不到助手入口' },
  },
  schedule: {
    title: '消息定时',
    intro: '按固定时间给订阅的客户推送消息。',
    enabled: { label: '启用定时消息' },
    frequency: { label: '发送频率', daily: '每天', weekly: '每周一', monthly: '每月 1 日' },
    time: { label: '发送时间', required: '请选择发送时间' },
    timezone: {
      label: '时区',
      shanghai: '北京时间（{{offset}}）',
      tokyo: '东京时间（{{offset}}）',
      london: '伦敦时间（{{offset}}）',
      losAngeles: '洛杉矶时间（{{offset}}）',
    },
    skipHolidays: { label: '法定节假日不发送' },
  },
  model: {
    title: '模型配置',
    intro: '生成回复所用的模型和参数。',
    name: {
      label: '模型',
      quality: '{{model}}（效果优先）',
      speed: '{{model}}（速度优先）',
      cost: '{{model}}（成本优先）',
    },
    temperature: {
      label: '温度',
      help: '{{min, number}} 到 {{max, number}}，越高回复越发散',
      range: '温度要在 {{min, number}} 到 {{max, number}} 之间',
    },
    maxTokens: {
      label: '最大回复长度',
      help: '单位是 token，{{min, number}} 到 {{max, number}}',
      range: '最大回复长度要在 {{min, number}} 到 {{max, number}} 之间',
    },
    systemPrompt: { label: '系统提示词' },
    apiKey: { label: 'API 密钥', required: '请填写 API 密钥' },
  },
  access: {
    title: '权限',
    intro: '谁能使用助手，以及助手能读取哪些数据。',
    visibility: {
      label: '可见范围',
      all: { label: '所有成员', description: '登录后台的成员都能使用' },
      team: { label: '客服组', description: '只有客服组成员能使用' },
      admins: { label: '仅管理员', description: '适合试运行阶段' },
    },
    readOrders: { label: '允许读取订单' },
    readCustomers: { label: '允许读取客户资料', description: '包括手机号和收货地址' },
    externalLinks: { label: '允许发送外部链接' },
    reviewReplies: { label: '回复先经人工审核', description: '助手的回复先进入待审核列表，通过后才发给客户' },
  },
  advanced: {
    title: '高级设置',
    intro: '接口回调与日志，没有特殊需要可以保持默认。',
    webhookUrl: {
      label: '回调地址',
      help: '会话结束时把摘要推送到这个地址',
      invalid: '回调地址要以 https:// 开头',
    },
    timeoutSeconds: {
      label: '请求超时',
      help: '单位是秒，{{min, number}} 到 {{max, number}}',
      range: '请求超时要在 {{min, number}} 到 {{max, number}} 秒之间',
    },
    retries: { label: '失败重试', none: '不重试', times_other: '重试 {{count, number}} 次' },
    logging: { label: '记录会话日志' },
    logRetentionDays: { label: '日志保留时长', days_other: '{{count, number}} 天' },
  },
};
