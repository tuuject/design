import type { Catalog } from '../catalog';
import type { nav as source } from '../zh-CN/nav';

export const nav: Catalog<typeof source> = {
  groups: {
    overview: 'Overview',
    business: 'Business',
    assistant: 'AI assistant',
    account: 'Account',
  },
  pages: {
    dashboard: 'Dashboard',
    orders: 'Orders',
    support: 'Support chat',
    agent: 'Chat demo',
    assistantSettings: 'Assistant settings',
    integrationSettings: 'Integration',
    settings: 'Profile settings',
  },
  keywords: {
    dashboard: ['home', 'overview', 'stats', 'revenue', 'summary'],
    orders: ['sales', 'transactions', 'import', 'export', 'CSV'],
    support: ['customers', 'messages', 'chat', 'help desk', 'service'],
    agent: ['AI assistant', 'chat', 'Markdown', 'agent', 'bot'],
    assistantSettings: ['model', 'permissions', 'scheduled messages', 'review', 'settings', 'bot'],
    integrationSettings: ['API', 'endpoint', 'headers', 'allowed origins', 'CORS', 'webhook'],
    settings: ['profile', 'nickname', 'email', 'role', 'notifications', 'account'],
  },
};
