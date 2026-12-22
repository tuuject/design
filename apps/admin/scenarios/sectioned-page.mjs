// The sectioned page template (`components/sectioned-page`) and the pages built on it: the long form page and the
// two that were moved onto the template. The dirty, invalid and save scenes drive the floating action bar, which is
// what the template owns; pair the stills with KOI_SHOTS_LABEL=before / after and compare them.
//
// `ready` waits for the form, not just the page header: the assistant settings load before the form mounts.
// The target wrapper is `data-page-target`; the build this change starts from called it `data-form-field`, so both
// are accepted and one scene file runs against before and after.

/** The form's target wrapper: `data-page-target` now, `data-form-field` on the build this change starts from. */
const target = (name) => `[data-page-target="${name}"],[data-form-field="${name}"]`;

const NAME = target('profile.name');

export default [
  { name: 'assistant-settings', path: '/assistant-settings', ready: NAME, fullPage: true, only: 'shot' },
  {
    // Two edits in one section: the bar counts them and the section's nav entry carries its changed mark.
    name: 'assistant-settings-dirty',
    path: '/assistant-settings',
    ready: NAME,
    fullPage: true,
    only: 'shot',
    steps: async ({ page }) => {
      await page.locator(NAME).locator('input').fill('新的助手名字');
      await page.locator(target('profile.enabled')).locator('[role="checkbox"]').click();
    },
  },
  {
    // Clearing a required field: the bar counts the field to fix and the nav entry carries its invalid mark.
    name: 'assistant-settings-invalid',
    path: '/assistant-settings',
    ready: NAME,
    fullPage: true,
    only: 'shot',
    steps: async ({ page }) => {
      const input = page.locator(NAME).locator('input');
      await input.fill('');
      await input.blur();
    },
  },
  {
    // Saving: the bar's Save button submits the form (it sits outside it, on the skeleton), and the bar reports the
    // outcome. This is the one place the form-attribute wiring is exercised.
    name: 'assistant-settings-save',
    path: '/assistant-settings',
    ready: NAME,
    fullPage: true,
    only: 'shot',
    steps: async ({ page }) => {
      await page.locator(NAME).locator('input').fill('保存后的名字');
      // The bar's own hooks, not its translated text: the scene runs in any UI language.
      await page.locator('[data-bar-action="save"]').click();
      await page.locator('[data-save-state="saved"]').waitFor();
    },
  },
  { name: 'integration-settings', path: '/integration-settings', fullPage: true, only: 'shot' },
  {
    // Taller than the default so the whole page fits: the bar then settles below the last section instead of
    // floating over it, and the notifications section is fully visible.
    name: 'settings',
    path: '/settings',
    viewport: { width: 1440, height: 1300 },
    fullPage: true,
    only: 'shot',
  },
];
