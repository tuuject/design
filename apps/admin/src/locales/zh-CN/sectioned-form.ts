/** The sectioned form (`components/sectioned-form`): its action bar, change summary, section navigation and marks. */
export const sectionedForm = {
  actionBar: {
    save: '保存',
    noChanges: '没有未保存的更改',
    invalid_other: '{{count, number}} 项需修正',
    saveFailed: '保存失败：{{error}}，修改已保留',
    unknownError: '未知错误',
    saved: '所有更改已保存',
    discard: '放弃更改',
  },
  discardDialog: {
    title: '放弃未保存的更改？',
    description_other: '{{count, number}} 项更改会恢复成上次保存的内容，此操作不可撤销。',
    cancel: '取消',
    confirm: '放弃更改',
  },
  changeSummary: {
    trigger_other: '{{count, number}} 项未保存的更改',
    triggerShort_other: '{{count, number}} 项更改',
    title_other: '未保存的更改（{{count, number}}）',
    other: '其他',
    needsFix: '需修正',
    hidden: '已隐藏',
    changed: '已修改',
  },
  sectionNav: {
    label: '表单分区',
    jumpTo: '跳转到分区',
    hasErrors: '，有需要修正的内容',
    hasChanges: '，有未保存的更改',
  },
};
