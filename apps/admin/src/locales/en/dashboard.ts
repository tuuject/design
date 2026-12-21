import type { Catalog } from '../catalog';
import type { dashboard as source } from '../zh-CN/dashboard';

export const dashboard: Catalog<typeof source> = {
  description: 'Business overview of the Koi Store',
  stats: {
    todayOrders: { label: 'Orders today', hint: 'Since midnight' },
    pendingOrders: { label: 'Awaiting payment', hint: 'Waiting for the customer to pay' },
    monthRevenue: { label: 'Revenue this month', hint: 'Excluding cancelled orders' },
    members: { label: 'Registered users', hint: 'All time' },
  },
  recent: {
    title: 'Recent orders',
    viewAll: 'View all',
    columns: {
      id: 'Order ID',
      customer: 'Customer',
      product: 'Product',
      amount: 'Amount',
      status: 'Status',
      createdAt: 'Created',
    },
    skeleton: {
      customer: 'Emily Carter',
      product: 'Koi throw pillow',
    },
  },
};
