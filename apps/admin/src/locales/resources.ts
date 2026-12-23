import { agent as agentAr } from './ar/agent';
import { assistantSettings as assistantSettingsAr } from './ar/assistant-settings';
import { dashboard as dashboardAr } from './ar/dashboard';
import { errors as errorsAr } from './ar/errors';
import { integrationSettings as integrationSettingsAr } from './ar/integration-settings';
import { koi as koiAr } from './ar/koi';
import { login as loginAr } from './ar/login';
import { nav as navAr } from './ar/nav';
import { notFound as notFoundAr } from './ar/not-found';
import { orders as ordersAr } from './ar/orders';
import { sectionedForm as sectionedFormAr } from './ar/sectioned-form';
import { sectionedPage as sectionedPageAr } from './ar/sectioned-page';
import { settings as settingsAr } from './ar/settings';
import { shell as shellAr } from './ar/shell';
import { status as statusAr } from './ar/status';
import { support as supportAr } from './ar/support';
import { titles as titlesAr } from './ar/titles';
import type { Catalog } from './catalog';
import { agent as agentDe } from './de-DE/agent';
import { assistantSettings as assistantSettingsDe } from './de-DE/assistant-settings';
import { dashboard as dashboardDe } from './de-DE/dashboard';
import { errors as errorsDe } from './de-DE/errors';
import { integrationSettings as integrationSettingsDe } from './de-DE/integration-settings';
import { koi as koiDe } from './de-DE/koi';
import { login as loginDe } from './de-DE/login';
import { nav as navDe } from './de-DE/nav';
import { notFound as notFoundDe } from './de-DE/not-found';
import { orders as ordersDe } from './de-DE/orders';
import { sectionedForm as sectionedFormDe } from './de-DE/sectioned-form';
import { sectionedPage as sectionedPageDe } from './de-DE/sectioned-page';
import { settings as settingsDe } from './de-DE/settings';
import { shell as shellDe } from './de-DE/shell';
import { status as statusDe } from './de-DE/status';
import { support as supportDe } from './de-DE/support';
import { titles as titlesDe } from './de-DE/titles';
import { agent as agentEn } from './en/agent';
import { assistantSettings as assistantSettingsEn } from './en/assistant-settings';
import { dashboard as dashboardEn } from './en/dashboard';
import { errors as errorsEn } from './en/errors';
import { integrationSettings as integrationSettingsEn } from './en/integration-settings';
import { koi as koiEn } from './en/koi';
import { login as loginEn } from './en/login';
import { nav as navEn } from './en/nav';
import { notFound as notFoundEn } from './en/not-found';
import { orders as ordersEn } from './en/orders';
import { sectionedForm as sectionedFormEn } from './en/sectioned-form';
import { sectionedPage as sectionedPageEn } from './en/sectioned-page';
import { settings as settingsEn } from './en/settings';
import { shell as shellEn } from './en/shell';
import { status as statusEn } from './en/status';
import { support as supportEn } from './en/support';
import { titles as titlesEn } from './en/titles';
import { agent as agentZh } from './zh-CN/agent';
import { assistantSettings as assistantSettingsZh } from './zh-CN/assistant-settings';
import { dashboard as dashboardZh } from './zh-CN/dashboard';
import { errors as errorsZh } from './zh-CN/errors';
import { integrationSettings as integrationSettingsZh } from './zh-CN/integration-settings';
import { koi as koiZh } from './zh-CN/koi';
import { login as loginZh } from './zh-CN/login';
import { nav as navZh } from './zh-CN/nav';
import { notFound as notFoundZh } from './zh-CN/not-found';
import { orders as ordersZh } from './zh-CN/orders';
import { sectionedForm as sectionedFormZh } from './zh-CN/sectioned-form';
import { sectionedPage as sectionedPageZh } from './zh-CN/sectioned-page';
import { settings as settingsZh } from './zh-CN/settings';
import { shell as shellZh } from './zh-CN/shell';
import { status as statusZh } from './zh-CN/status';
import { support as supportZh } from './zh-CN/support';
import { titles as titlesZh } from './zh-CN/titles';

/**
 * Simplified Chinese is the source catalog; every other language mirrors its keys (`Catalog`, see `./catalog.ts`).
 * Areas are nested, not spread: keys are addressed as `t('area.group.name')`. A new area is one file per language
 * plus a line in each object below.
 */
const zhCN = {
  koi: koiZh,
  shell: shellZh,
  nav: navZh,
  titles: titlesZh,
  errors: errorsZh,
  notFound: notFoundZh,
  login: loginZh,
  orders: ordersZh,
  dashboard: dashboardZh,
  support: supportZh,
  agent: agentZh,
  settings: settingsZh,
  assistantSettings: assistantSettingsZh,
  integrationSettings: integrationSettingsZh,
  sectionedForm: sectionedFormZh,
  sectionedPage: sectionedPageZh,
  status: statusZh,
};

const en: Catalog<typeof zhCN> = {
  koi: koiEn,
  shell: shellEn,
  nav: navEn,
  titles: titlesEn,
  errors: errorsEn,
  notFound: notFoundEn,
  login: loginEn,
  orders: ordersEn,
  dashboard: dashboardEn,
  support: supportEn,
  agent: agentEn,
  settings: settingsEn,
  assistantSettings: assistantSettingsEn,
  integrationSettings: integrationSettingsEn,
  sectionedForm: sectionedFormEn,
  sectionedPage: sectionedPageEn,
  status: statusEn,
};

const deDE: Catalog<typeof zhCN> = {
  koi: koiDe,
  shell: shellDe,
  nav: navDe,
  titles: titlesDe,
  errors: errorsDe,
  notFound: notFoundDe,
  login: loginDe,
  orders: ordersDe,
  dashboard: dashboardDe,
  support: supportDe,
  agent: agentDe,
  settings: settingsDe,
  assistantSettings: assistantSettingsDe,
  integrationSettings: integrationSettingsDe,
  sectionedForm: sectionedFormDe,
  sectionedPage: sectionedPageDe,
  status: statusDe,
};

const ar: Catalog<typeof zhCN> = {
  koi: koiAr,
  shell: shellAr,
  nav: navAr,
  titles: titlesAr,
  errors: errorsAr,
  notFound: notFoundAr,
  login: loginAr,
  orders: ordersAr,
  dashboard: dashboardAr,
  support: supportAr,
  agent: agentAr,
  settings: settingsAr,
  assistantSettings: assistantSettingsAr,
  integrationSettings: integrationSettingsAr,
  sectionedForm: sectionedFormAr,
  sectionedPage: sectionedPageAr,
  status: statusAr,
};

export const resources = {
  'zh-CN': { translation: zhCN },
  en: { translation: en },
  'de-DE': { translation: deDE },
  ar: { translation: ar },
};

export type TranslationCatalog = typeof zhCN;
