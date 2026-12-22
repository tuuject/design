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
      // The bar's own hooks, not its translated text: the scene runs in any UI language.
      await page.locator('[data-bar-action="save"]').click();
      await page.locator('[data-save-state="saved"]').waitFor();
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
      await page.locator('[data-bar-action="reset"]').click();
      // The row is back to its original key.
      await page.waitForFunction(() => document.querySelector('[data-page-section] input').value === 'Accept');
      await key.fill('X-QB');
      await page.locator('[data-bar-action="save"]').click();
      await page.locator('[data-save-state="saved"]').waitFor();
    },
  },
  {
    // Edit while the save is in flight: the edit stays unsaved, and Reset goes back to what was actually saved.
    name: 'integration-settings-edit-during-save',
    path: '/integration-settings',
    only: 'record',
    steps: async ({ page }) => {
      const key = page.locator('[data-page-section] input').first();
      const save = page.locator('[data-bar-action="save"]');
      await key.fill('X-QA');
      await save.click();
      // The mock save takes 600ms; wait until it has started, then edit inside that window.
      await page.waitForFunction(
        () => document.querySelector('[data-bar-action="save"]')?.getAttribute('aria-busy') === 'true',
      );
      await key.fill('X-QB');
      await page.waitForFunction(() => !document.querySelector('[data-bar-action="save"]')?.hasAttribute('aria-busy'));
      // The edit made during the request is still unsaved, so the bar still counts it. (The status span is empty
      // while dirty, so wait on the attribute rather than on visibility.)
      await page.waitForFunction(
        () => document.querySelector('[data-save-state]')?.getAttribute('data-save-state') === 'dirty',
      );
      // Reset returns to the value that was actually saved, not to the edit.
      await page.locator('[data-bar-action="reset"]').click();
      await page.waitForFunction(() => document.querySelector('[data-page-section] input').value === 'X-QA');
    },
  },
];
