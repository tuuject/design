/** The integration settings page (`/integration-settings`). Header names, values and origins are data. */
export const integrationSettings = {
  description: '调用助手接口时使用的请求头和允许的来源',
  headers: {
    title: '请求头',
    description: '随每次请求发送',
    namePlaceholder: 'Key',
    valuePlaceholder: 'Value',
    nameLabel: '请求头名称',
    valueLabel: '请求头的值',
    nameRequired: '名称不能为空',
  },
  origins: {
    title: '允许来源',
    description: '只有名单里的来源可以调用接口',
    label: '允许的来源',
    required: '来源不能为空',
  },
  invalid: {
    title: '还有条目需要修改',
    description: '重复或为空的条目已经标红，改好后再保存。',
  },
  saved: '接入设置已保存',
  save: '保存',
  reset: '重置',
};
