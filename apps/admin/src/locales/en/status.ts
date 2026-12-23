import type { Catalog } from '../catalog';
import type { status as source } from '../zh-CN/status';

export const status: Catalog<typeof source> = {
  oauthConsent: {
    description: 'The screen a third-party app shows when it asks for access to an account.',
    appTitle: 'Requesting app',
    thirdParty: 'Third-party app',
    request: '“{{app}}” wants to access your Koi account',
    requestBody:
      'Once granted, it can read the data listed below. Basic permissions always apply; extra permissions are yours to grant. You can revoke access at any time in account settings.',
    developer: 'Developer',
    website: 'Website',
    basicTitle: 'Basic permissions',
    basicDescription: 'Required for the app to work. They always apply once granted.',
    extraTitle: 'Extra permissions',
    extraDescription: 'Optional. They are granted only when you tick them.',
    cancel: 'Cancel',
    approve: 'Authorize',
  },
  scopes: {
    profile: { label: 'Name and avatar', description: 'Shows your account name and avatar.' },
    email: { label: 'Email address', description: 'Sends order notifications and helps you recover your account.' },
    orders: { label: 'Read orders', description: 'See each order’s status, amount and delivery details.' },
    customers: {
      label: 'Read customer details',
      description: 'See customers’ names, contact details and order history.',
    },
    webhooks: { label: 'Receive event notifications', description: 'Get order-change notifications on your server.' },
  },
  oauthSuccess: {
    message: '“{{app}}” can now access your account.',
    grantedTitle: 'Granted permissions',
    done: 'Back to home',
  },
};
