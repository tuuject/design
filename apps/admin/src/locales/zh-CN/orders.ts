/**
 * The orders page: the list, its filters and toolbar, the order dialogs, the toasts, and CSV import and export.
 * Tags are `Trans` components: `<tech>` wraps an order ID or a timestamp in a `TechText`, `<customer>` isolates a
 * customer name, `<reset>` is a button, `<page/>` the page number input and `<text>` the words beside it. Keep each
 * around the same words in every language.
 */
export const orders = {
  /** Each status's name; its badge tone is `ORDER_STATUS` in mock/api.ts. */
  status: {
    pending: '待付款',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消',
  },
  /** An order's fields: the table columns, the detail, form and filter labels, and the CSV header. */
  fields: {
    id: '订单号',
    customer: '客户',
    product: '商品',
    amount: '金额',
    status: '状态',
    createdAt: '创建时间',
  },
  /** Sample values for the form's placeholders and the loading skeleton's widths. */
  sample: {
    customer: '林晚照',
    product: '锦鲤抱枕',
  },
  actions: {
    create: '新增',
    edit: '修改',
    delete: '删除',
    detail: '详情',
    import: '导入',
    export: '导出',
    refresh: '刷新列表',
    search: '搜索',
    reset: '重置',
    cancel: '取消',
    save: '保存',
    close: '关闭',
  },
  list: {
    caption: '订单列表',
    actions: '操作',
    selectAll: '全选本页订单',
    selectOrder: '选择订单 {{id}}',
    selected_other: '已选 {{count, number}} 条',
    empty: '没有找到匹配的订单，换个条件或<reset>重置筛选</reset>试试。',
  },
  pager: {
    total_other: '共 {{count, number}} 条',
    loading: '加载中……',
    pageSizeLabel: '每页条数',
    pageSize_other: '{{count, number}}条/页',
    jump: '<text>前往</text><page/><text>页</text>',
    jumpLabel: '跳转到页码',
  },
  filters: {
    title: '筛选条件',
    applied_other: '已筛选 {{count, number}} 项',
    idPlaceholder: '请输入订单号',
    customerPlaceholder: '请输入客户名称',
    allStatuses: '全部状态',
    from: '开始日期',
    to: '结束日期',
  },
  detail: {
    title: '订单 <tech>{{id}}</tech>',
  },
  form: {
    createTitle: '新增订单',
    editTitle: '编辑订单 <tech>{{id}}</tech>',
    createdAt: '创建于 <tech>{{time}}</tech>',
    createHint: '保存后会自动分配订单号。',
    example: '例如：{{example}}',
    customerRequired: '请输入客户名称',
    productRequired: '请输入商品名称',
    amountRequired: '请输入金额',
    amountPositive: '金额必须大于 0',
  },
  deleteDialog: {
    title_other: '删除 {{count, number}} 个订单',
    confirmOne: '确定删除订单 <tech>{{id}}</tech>（<customer>{{customer}}</customer>）吗？此操作不可撤销。',
    confirm_other: '确定删除选中的 {{count, number}} 个订单吗？此操作不可撤销。',
  },
  toast: {
    created: '订单已创建',
    updated: '订单已更新',
    saveFailed: '保存失败',
    deleted_other: '已删除 {{count, number}} 个订单',
    deleteFailed: '删除失败',
    tryLater: '请稍后再试。',
  },
  import: {
    tooLarge: '文件太大',
    tooLargeHint: '请选择 {{size}} 以内的 CSV 文件。',
    failed: '导入失败',
    noRows: '文件里没有可导入的订单。',
    checkFormat: '请检查文件格式。',
    done: '导入完成',
    /** `summary` joins `added` and `updated`. */
    summary: '{{added}}，{{updated}}。',
    added_other: '新增 {{count, number}} 条',
    updated_other: '更新 {{count, number}} 条',
    skipped_other: '跳过 {{count, number}} 行：{{error}}',
  },
  export: {
    empty: '没有可导出的订单',
    done_other: '已导出 {{count, number}} 条订单',
    failed: '导出失败',
  },
  csv: {
    /**
     * More header names a hand-made file may use, besides `fields`. Import accepts every language's header names and
     * aliases, whatever the app's language.
     */
    headerAliases: {
      customer: ['客户名称'],
      product: ['商品名称'],
    },
    empty: '文件是空的。',
    /** `columns` is a list of `fields` names. */
    missingColumns: '缺少必需的列：{{columns}}。',
    /** `issues` is a list of `issues` below. */
    row: '第 {{line, number}} 行：{{issues}}。',
    issues: {
      customerEmpty: '客户为空',
      productEmpty: '商品为空',
      amountInvalid: '金额无效',
      statusUnknown: '状态无法识别',
      createdAtInvalid: '创建时间无效',
    },
  },
};
