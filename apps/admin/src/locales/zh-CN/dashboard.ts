/** The dashboard: stat cards and the recent orders card. Its heading is `titles.dashboard`, its badges `orders.status`. */
export const dashboard = {
  description: 'Koi 商城的经营概览',
  stats: {
    todayOrders: { label: '今日订单', hint: '自然日' },
    pendingOrders: { label: '待付款订单', hint: '等待用户付款' },
    monthRevenue: { label: '本月营收', hint: '不含已取消' },
    members: { label: '注册用户', hint: '全部用户' },
  },
  recent: {
    title: '最近订单',
    viewAll: '查看全部',
    columns: {
      id: '订单号',
      customer: '客户',
      product: '商品',
      amount: '金额',
      status: '状态',
      createdAt: '创建时间',
    },
    // Loading placeholders: only their width shows, so a typical name and product for the language.
    skeleton: {
      customer: '林晚照',
      product: '锦鲤抱枕',
    },
  },
};
