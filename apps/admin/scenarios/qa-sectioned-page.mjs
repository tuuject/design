// QA scenes for the pages moved onto the sectioned page skeleton: their save flows and the floating bar's states.
// Record-only and run on the current build: `pnpm record qa-sectioned-page` (from apps/admin).

const SETTINGS_NAME = '[data-page-target="name"]';

export default [
  {
    // Edit the nickname, save, and watch the bar go from counting the change to reporting it saved.
    name: 'settings-save',
    path: '/settings',
    viewport: { width: 1440, height: 1300 },
    only: 'record',
    steps: async ({ page }) => {
      await page.locator(SETTINGS_NAME).locator('input').fill('QA 昵称');
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('所有更改已保存').waitFor();
    },
  },
  {
    // Edit a request header, reset, edit again and save: the bar's Reset and Save both react to the edit, and
    // neither is offered while the page is clean.
    name: 'integration-settings-save-reset',
    path: '/integration-settings',
    only: 'record',
    steps: async ({ page }) => {
      const key = page.locator('[data-page-section] input').first();
      await key.fill('X-QA');
      await page.getByRole('button', { name: '重置' }).click();
      // The row is back to its original key.
      await page.waitForFunction(() => document.querySelector('[data-page-section] input').value === 'Accept');
      await key.fill('X-QB');
      await page.getByRole('button', { name: '保存' }).click();
      await page.getByText('接入设置已保存').waitFor();
    },
  },
];
