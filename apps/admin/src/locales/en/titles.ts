import type { Catalog } from '../catalog';
import type { titles as source } from '../zh-CN/titles';

export const titles: Catalog<typeof source> = {
  login: 'Sign in',
  dashboard: 'Dashboard',
  orders: 'Orders',
  support: 'Support chat',
  agent: 'AI assistant',
  assistantSettings: 'Assistant settings',
  integrationSettings: 'Integration settings',
  settings: 'Profile settings',
  notFound: 'Page not found',
  oauthConsent: 'OAuth consent',
  oauthSuccess: 'OAuth authorized',
};
