import type { ComponentType } from 'react';
import { BriefcaseIcon, LayoutIcon, RobotIcon, UserIcon } from './components/icons';

/**
 * The single navigation config: it drives the sidebar, the horizontal bar, the page search (⌘K / Ctrl+K) and
 * (through each route's own staticData.title) the breadcrumb. Route paths are kept as literal strings so TanStack
 * Router's typed navigation stays fully checked.
 *
 * The shape follows docs/spec/components/NavMenu.md with the categories themselves as the first level: every
 * top-level item is a `NavGroup` (概览, 业务, 智能助手, 账户) that expands into its pages, so the grouping is part
 * of the menu rather than a static label above it. The spec allows three levels; this template stops at two.
 */
export type NavTo =
  | '/dashboard'
  | '/orders'
  | '/support'
  | '/agent'
  | '/assistant-settings'
  | '/integration-settings'
  | '/settings';

export interface NavLeaf {
  title: string;
  to: NavTo;
  /**
   * More words the page search (⌘K / Ctrl+K) finds this page by: synonyms, what's on the page, an English name.
   * Never shown. A title hit ranks above a keyword hit (lib/page-search.ts). Written in the UI's
   * language, like the title: with i18n, both come from the locale's catalog.
   */
  keywords?: readonly string[];
  children?: never;
}

export interface NavGroup {
  title: string;
  /** A 16px icon in `currentColor`. Children drop it and indent instead, per the spec. */
  icon: ComponentType<{ size?: number }>;
  children: NavLeaf[];
  /** A group only opens and closes its children; every page is one of those children. */
  to?: never;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: '概览',
    icon: LayoutIcon,
    children: [{ title: '仪表盘', to: '/dashboard', keywords: ['首页', '概览', '统计', '营收', 'dashboard', 'home'] }],
  },
  {
    title: '业务',
    icon: BriefcaseIcon,
    children: [
      {
        title: '订单管理',
        to: '/orders',
        keywords: ['交易', '销售', '导入', '导出', 'CSV', 'orders'],
      },
      { title: '客服会话', to: '/support', keywords: ['客户', '消息', '聊天', 'support', 'chat'] },
    ],
  },
  {
    title: '智能助手',
    icon: RobotIcon,
    children: [
      {
        title: '对话示例',
        to: '/agent',
        // The page itself is headed AI 助手 (its staticData title, the tab and the breadcrumb).
        keywords: ['AI 助手', '聊天', 'Markdown', 'agent', 'chat'],
      },
      {
        title: '助手配置',
        to: '/assistant-settings',
        keywords: ['模型', '权限', '定时消息', '审核', '设置', 'assistant', 'settings'],
      },
      {
        title: '接入设置',
        to: '/integration-settings',
        keywords: ['接口', 'API', '请求头', '允许来源', '跨域', 'CORS', 'integration'],
      },
    ],
  },
  {
    title: '账户',
    icon: UserIcon,
    children: [
      {
        title: '个人设置',
        to: '/settings',
        keywords: ['个人资料', '昵称', '邮箱', '角色', '通知', 'profile', 'account', 'settings'],
      },
    ],
  },
];
