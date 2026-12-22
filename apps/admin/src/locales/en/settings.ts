import type { Catalog } from '../catalog';
import type { settings as source } from '../zh-CN/settings';

export const settings: Catalog<typeof source> = {
  profile: {
    title: 'Profile',
    name: 'Display name',
    nameRequired: 'Enter a display name.',
    email: 'Email',
    emailInvalid: 'That email address doesn’t look quite right. Please check it.',
    bio: 'Bio',
    role: 'Role',
  },
  roles: {
    admin: { label: 'Administrator', description: 'Full access' },
    ops: { label: 'Operations', description: 'Orders and content' },
    viewer: { label: 'Read-only', description: 'View only' },
  },
  notifications: {
    title: 'Notifications',
    email: 'Email notifications',
    emailDescription: 'Send an email when an order’s status changes',
    system: 'Receive system notifications',
  },
};
