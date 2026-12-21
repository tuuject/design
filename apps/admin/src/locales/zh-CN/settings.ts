/** The profile settings page. Its heading is `titles.settings`; the user's name, email and role are shown as stored. */
export const settings = {
  saved: '设置已保存',
  profile: {
    title: '基本资料',
    name: '昵称',
    nameRequired: '昵称不能为空',
    email: '邮箱',
    emailInvalid: '邮箱格式不太对，请检查一下。',
    bio: '个人简介',
    role: '角色',
  },
  roles: {
    admin: { label: '管理员', description: '全部权限' },
    ops: { label: '运营', description: '订单与内容' },
    viewer: { label: '只读', description: '仅查看' },
  },
  notifications: {
    email: '邮件通知',
    emailDescription: '订单状态变化时发送邮件',
    system: '接收系统通知',
  },
  actions: {
    save: '保存更改',
    reset: '重置',
  },
};
