// Every page of the template, for `pnpm shots:admin pages`: the before / after set for a change that touches all of
// them (copy, i18n, shell). Run it once per language with KOI_LANG and its own KOI_SHOTS_LABEL to compare a
// translation against the Chinese source, page by page. Steps find controls by structure, never by their text, so
// the same scenes run in every language.

const PHONE = { width: 390, height: 844 };
// Taller than the default: the consent page's sections fit, so its floating bar settles below the last one instead of
// sticking to the viewport's bottom edge (where a full-page shot would show it over the last section).
const TALL = { width: 1440, height: 1240 };

/** The first button outside a form: the toolbar's primary action where a page has one (新增 on orders). */
const firstMainButton = (page) => page.locator('main button:not(form button):visible').first();

/** Opens the topbar's language menu: the header menu whose items are languages, each marked with its own `lang`. */
async function openLanguageMenu(page) {
  const triggers = page.locator('header button[aria-haspopup="menu"]:visible');
  for (let i = 0; i < (await triggers.count()); i++) {
    await triggers.nth(i).click();
    const menu = page.getByRole('menu');
    await menu.waitFor();
    if ((await menu.locator('[lang]').count()) > 1) {
      return menu;
    }
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
  }
  throw new Error('No language menu in the header');
}

export default [
  { name: 'login', path: '/login', signedOut: true, ready: 'h1', only: 'shot' },
  { name: 'login-phone', path: '/login', signedOut: true, ready: 'h1', viewport: PHONE, only: 'shot' },
  { name: 'dashboard', path: '/dashboard', fullPage: true, only: 'shot' },
  { name: 'dashboard-phone', path: '/dashboard', viewport: PHONE, fullPage: true, only: 'shot' },
  { name: 'orders', path: '/orders', fullPage: true, only: 'shot' },
  { name: 'orders-phone', path: '/orders', viewport: PHONE, fullPage: true, only: 'shot' },
  {
    name: 'orders-create',
    path: '/orders',
    only: 'shot',
    steps: async ({ page }) => {
      await firstMainButton(page).click();
      await page.getByRole('dialog').waitFor();
    },
  },
  { name: 'support', path: '/support', only: 'shot' },
  { name: 'agent', path: '/agent', only: 'shot' },
  { name: 'assistant-settings', path: '/assistant-settings', fullPage: true, only: 'shot' },
  { name: 'assistant-settings-phone', path: '/assistant-settings', viewport: PHONE, fullPage: true, only: 'shot' },
  { name: 'integration-settings', path: '/integration-settings', fullPage: true, only: 'shot' },
  { name: 'settings', path: '/settings', fullPage: true, only: 'shot' },
  { name: 'status-404', path: '/404', ready: 'button', only: 'shot' },
  { name: 'oauth-consent', path: '/oauth-consent', viewport: TALL, fullPage: true, only: 'shot' },
  {
    // The extra permissions, ticked: the shot shows the choice the page exists to offer.
    name: 'oauth-consent-extra',
    path: '/oauth-consent',
    viewport: TALL,
    only: 'shot',
    steps: async ({ page }) => {
      await page.getByRole('checkbox').first().click();
    },
  },
  { name: 'oauth-success', path: '/oauth-success', only: 'shot' },
  {
    // The whole consent flow: tick an extra permission, approve, and land on the confirmation with it granted.
    // Pins zh-CN because it finds the buttons by their translated names.
    name: 'oauth-flow',
    path: '/oauth-consent',
    lang: 'zh-CN',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.getByRole('checkbox').first().click();
      await pause(600);
      await page.getByRole('button', { name: '同意授权' }).click();
      await page.waitForURL('**/oauth-success');
      await page.waitForSelector('main h1');
    },
  },
  { name: 'not-found', path: '/no-such-page', ready: 'button', only: 'shot' },
  { name: 'horizontal-nav', path: '/dashboard', ui: { navLayout: 'horizontal' }, only: 'shot' },
  { name: 'collapsed-rail', path: '/dashboard', ui: { sidebarCollapsed: true }, only: 'shot' },
  {
    name: 'user-menu',
    path: '/dashboard',
    only: 'shot',
    steps: async ({ page }) => {
      await page.locator('header button[aria-haspopup]').last().click();
      await page.getByRole('menu').waitFor();
    },
  },
  {
    // Switches to the language of the other direction from the menu and checks it happens in place: <html lang dir>
    // follow, the page isn't reloaded, and the shot shows the shell after the switch.
    name: 'language-switch',
    path: '/orders',
    only: 'shot',
    steps: async ({ page }) => {
      const wasRtl = await page.evaluate(() => {
        window.__koiNoReload = true;
        return document.documentElement.dir === 'rtl';
      });
      const target = wasRtl ? 'zh-CN' : 'ar';
      const menu = await openLanguageMenu(page);
      await menu.locator(`[lang="${target}"]`).click();
      await page.waitForFunction((lang) => document.documentElement.lang === lang, target);
      const after = await page.evaluate(() => ({ dir: document.documentElement.dir, kept: window.__koiNoReload }));
      if (after.dir !== (wasRtl ? 'ltr' : 'rtl') || !after.kept) {
        throw new Error(`Language switch to ${target}: dir=${after.dir}, page kept=${after.kept}`);
      }
    },
  },
  {
    name: 'drawer-phone',
    path: '/dashboard',
    viewport: PHONE,
    only: 'shot',
    steps: async ({ page }) => {
      await page.locator('header button:visible').first().click();
      await page.getByRole('dialog').waitFor();
    },
  },
];
