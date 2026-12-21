import type { Catalog } from '../catalog';
import type { login as source } from '../zh-CN/login';

export const login: Catalog<typeof source> = {
  subtitle: 'قالب لوحة الإدارة لمكتبة مكونات Koi',
  username: 'اسم المستخدم',
  password: 'كلمة المرور',
  submit: 'تسجيل الدخول',
  failed: 'تعذّر تسجيل الدخول، حاول مرة أخرى لاحقًا.',
  demoAccount: 'الحساب التجريبي: {{username}}',
  demoPassword: 'كلمة المرور: {{password}}',
};
