// The topbar for `pnpm shots:admin page-search`: the before / after pair for the page search trigger.

const PHONE = { width: 390, height: 844 };

export default [
  { name: 'topbar-sidebar', path: '/dashboard', only: 'shot' },
  { name: 'topbar-horizontal', path: '/dashboard', ui: { navLayout: 'horizontal' }, only: 'shot' },
  { name: 'topbar-phone', path: '/dashboard', viewport: PHONE, only: 'shot' },
];
