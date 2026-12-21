import type { Catalog } from '../catalog';
import type { login as source } from '../zh-CN/login';

export const login: Catalog<typeof source> = {
  subtitle: 'Admin template for the Koi component library',
  username: 'Username',
  password: 'Password',
  submit: 'Sign in',
  failed: 'Sign-in failed. Please try again later.',
  demoAccount: 'Demo account: {{username}}',
  demoPassword: 'Password: {{password}}',
};
