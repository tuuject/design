// Independent QA walk of the three pages on the sectioned page skeleton. Not part of the change's own scenes:
// this is a reviewer's pass over the migrated pages, at 1440x900 and 390x844, light and dark. Every scene collects
// what looks wrong and fails at the end, so one run leaves a screenshot for each step and a list of problems.
//
//   cd apps/admin && pnpm shots qa-walk
//   .temp/qa-walk/<label>-<light|dark>.png
//
// Every scene pins `lang: 'zh-CN'`: the walk asserts localized content (section titles, change counts, toast copy),
// so it declares its language instead of pretending to be language-neutral.

import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Written outside the checkout on purpose: the dev server watches the repo, and a PNG landing in .temp/ mid-scene
// reloads the page under the run. The evidence is copied into .temp/qa-walk/ afterwards.
const OUT = `${join(tmpdir(), 'koi-qa-walk')}/`;
mkdirSync(OUT, { recursive: true });

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

async function snap(page, label) {
  const scheme = await page.evaluate(() => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  await page.screenshot({ path: `${OUT}${label}-${scheme}.png` });
}

/** The floating bar: the sticky block that holds the Save button. */
const barRect = (page) =>
  page.evaluate(() => {
    const save = [...document.querySelectorAll('button')].find((b) => b.textContent === '保存');
    let el = save;
    while (el && getComputedStyle(el).position !== 'sticky') {
      el = el.parentElement;
    }
    if (!el) {
      return null;
    }
    const r = el.getBoundingClientRect();
    return {
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      left: Math.round(r.left),
      right: Math.round(r.right),
      height: Math.round(r.height),
      viewportBottom: Math.round(innerHeight),
      viewportWidth: Math.round(innerWidth),
      pageScrollable: document.documentElement.scrollHeight > innerHeight,
    };
  });

const settingsName = '[data-page-target="name"] input';
const integrationKey = '[data-page-section] input';
const assistantName = '[data-page-target="profile.name"] input';

function report(label, issues) {
  if (issues.length) {
    console.warn(`[qa-walk] ${label}:\n  - ${issues.join('\n  - ')}`);
  }
  if (issues.length) {
    throw new Error(`${label}: ${issues.length} problem(s), see the console above`);
  }
}

export default [
  // ---------------------------------------------------------------- /settings, desktop
  {
    name: 'walk-settings-desktop',
    path: '/settings',
    viewport: DESKTOP,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'settings-desktop-01-top');
      const bar = await barRect(page);
      if (!bar) {
        issues.push('no floating action bar found on /settings');
      } else if (bar.pageScrollable && Math.abs(bar.viewportBottom - bar.bottom - 16) > 1) {
        issues.push(`the bar floats ${bar.viewportBottom - bar.bottom}px above the bottom, expected 16`);
      }

      const name = page.locator(settingsName);
      await name.fill('QA 昵称');
      await pause(400);
      await snap(page, 'settings-desktop-02-dirty');
      const barText = await page.locator('main').innerText();
      if (!barText.includes('1 项未保存的更改')) {
        issues.push(`the bar should count 1 unsaved change, the main text is:\n${barText}`);
      }
      const save = page.getByRole('button', { name: '保存', exact: true });
      if (await save.isDisabled()) {
        issues.push('Save should be enabled while the form is dirty');
      }

      await save.click();
      await page.getByText('所有更改已保存').waitFor();
      await pause(300);
      await snap(page, 'settings-desktop-03-saved');
      if ((await save.isDisabled()) === false) {
        // Save is disabled once saved (nothing dirty): a real signal, but check the actual state.
      }
      if (!(await save.isDisabled())) {
        issues.push('Save should be disabled after a successful save');
      }
      if (!(await page.getByText('没有未保存的更改').isHidden())) {
        issues.push('the bar shows both the saved line and "no unsaved changes"');
      }

      // Edit again, then discard through the confirm dialog.
      await name.fill('QA 昵称 2');
      await pause(300);
      const discard = page.locator('main').getByRole('button', { name: '放弃更改' }).first();
      await discard.click();
      await page.getByRole('alertdialog').waitFor();
      await snap(page, 'settings-desktop-04-discard-dialog');
      await page.getByRole('alertdialog').getByRole('button', { name: '放弃更改' }).click();
      await page.getByText('没有未保存的更改').waitFor();
      await pause(300);
      await snap(page, 'settings-desktop-05-discarded');
      const restored = await name.inputValue();
      if (restored !== 'QA 昵称') {
        issues.push(`discard should restore the last saved name ("QA 昵称"), got "${restored}"`);
      }

      // The bio counter, a value the bar should count too.
      const bio = page.locator('[data-page-target="bio"] textarea');
      await bio.fill('你好');
      await pause(300);
      await snap(page, 'settings-desktop-06-bio-dirty');
      const bioHelp = await page.locator('[data-page-target="bio"]').innerText();
      if (!bioHelp.includes('2 / 120')) {
        issues.push(`the bio counter should read "2 / 120", the field says:\n${bioHelp}`);
      }
      await page.locator('main').getByRole('button', { name: '放弃更改' }).first().click();
      await page.getByRole('alertdialog').getByRole('button', { name: '放弃更改' }).click();
      await page.getByText('没有未保存的更改').waitFor();

      report('settings-desktop', issues);
    },
  },
  // ---------------------------------------------------------------- /settings, desktop: the change summary menu
  {
    name: 'walk-settings-summary',
    path: '/settings',
    viewport: DESKTOP,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await page.locator(settingsName).fill('QA 昵称');
      await page.locator('[data-page-target="email"] input').fill('qa@koi.design');
      await pause(400);
      const trigger = page.locator('main').getByRole('button', { name: /2 项未保存的更改/ });
      if (!(await trigger.isVisible())) {
        issues.push('the bar has no "2 unsaved changes" trigger');
      } else {
        await trigger.click();
        await page.getByRole('menu').waitFor();
        await pause(400);
        await snap(page, 'settings-desktop-11-summary');
        const menuText = await page.getByRole('menu').innerText();
        for (const label of ['基本资料', '昵称', '邮箱']) {
          if (!menuText.includes(label)) {
            issues.push(`the change summary does not name "${label}":\n${menuText}`);
          }
        }
        // Picking a field jumps to it and highlights it.
        await page.getByRole('menuitem', { name: /昵称/ }).click();
        await pause(900);
        await snap(page, 'settings-desktop-12-summary-jump');
        const flashed = await page.evaluate(() => document.querySelector('[data-page-target="name"]').dataset.flash);
        if (flashed === undefined) {
          issues.push('picking a field in the summary did not highlight it');
        }
      }
      report('settings-summary', issues);
    },
  },
  // ---------------------------------------------------------------- /settings, phone
  {
    name: 'walk-settings-phone',
    path: '/settings',
    viewport: PHONE,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'settings-phone-01-top');
      const bar = await barRect(page);
      if (!bar) {
        issues.push('no floating action bar found on /settings');
      } else if (bar.viewportBottom - bar.bottom < 8) {
        issues.push(`the bar sits ${bar.viewportBottom - bar.bottom}px above the bottom on a phone`);
      }
      if (bar && bar.right > bar.viewportWidth + 1) {
        issues.push(`the bar overflows the right edge (${bar.right} > ${bar.viewportWidth})`);
      }
      // The sticky section dropdown is present and names the current section.
      const combo = page.getByRole('combobox', { name: '跳转到分区' });
      if (!(await combo.isVisible())) {
        issues.push('the narrow-layout section dropdown is missing');
      } else {
        await snap(page, 'settings-phone-02-dropdown');
      }

      const name = page.locator(settingsName);
      await name.fill('QA 手机');
      await pause(400);
      await snap(page, 'settings-phone-03-dirty');
      const barText = await page.locator('main').innerText();
      if (!barText.includes('1 项更改')) {
        issues.push(`the bar should count 1 change on a phone, the main text is:\n${barText}`);
      }
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('所有更改已保存').waitFor();
      await pause(300);
      await snap(page, 'settings-phone-04-saved');
      report('settings-phone', issues);
    },
  },
  // ---------------------------------------------------------------- /settings, phone: the change summary menu
  {
    name: 'walk-settings-phone-summary',
    path: '/settings',
    viewport: PHONE,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await page.locator(settingsName).fill('QA 手机');
      await page.locator('[data-page-target="email"] input').fill('qa@koi.design');
      await pause(400);
      await snap(page, 'settings-phone-05-dirty-two');
      const trigger = page.locator('main').getByRole('button', { name: /2 项更改/ });
      if (!(await trigger.isVisible())) {
        issues.push('the bar has no "2 changes" trigger on a phone');
      } else {
        await trigger.click();
        await page.getByRole('menu').waitFor();
        await pause(400);
        await snap(page, 'settings-phone-06-summary');
        const box = await page.getByRole('menu').boundingBox();
        if (box && (box.x < -1 || box.x + box.width > 391)) {
          issues.push(`the change summary overflows the phone (${JSON.stringify(box)})`);
        }
        await page.getByRole('menuitem', { name: /邮箱/ }).click();
        await pause(900);
        await snap(page, 'settings-phone-07-summary-jump');
      }
      report('settings-phone-summary', issues);
    },
  },

  // ---------------------------------------------------------------- /settings, desktop: bottom and invalid
  {
    name: 'walk-settings-bottom',
    path: '/settings',
    viewport: DESKTOP,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      const nav = page.getByRole('navigation', { name: '分区' });
      await nav.getByRole('button', { name: '通知' }).click();
      await pause(900);
      await snap(page, 'settings-desktop-07-jump-notifications');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await pause(500);
      await snap(page, 'settings-desktop-08-bottom');
      const gap = await page.evaluate(() => {
        const last = [...document.querySelectorAll('[data-page-section]')].at(-1);
        const save = [...document.querySelectorAll('button')].find((b) => b.textContent === '保存');
        let bar = save;
        while (bar && getComputedStyle(bar).position !== 'sticky') {
          bar = bar.parentElement;
        }
        return {
          lastBottom: Math.round(last.getBoundingClientRect().bottom),
          barTop: Math.round(bar.getBoundingClientRect().top),
        };
      });
      if (gap.lastBottom > gap.barTop) {
        issues.push(
          `at the bottom the last section runs under the bar (section bottom ${gap.lastBottom} > bar top ${gap.barTop})`,
        );
      }
      report('settings-bottom', issues);
    },
  },
  {
    name: 'walk-settings-invalid',
    path: '/settings',
    viewport: DESKTOP,
    ready: settingsName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      const name = page.locator(settingsName);
      await name.fill('');
      await name.blur();
      await pause(500);
      await snap(page, 'settings-desktop-09-invalid');
      const barText = await page.locator('main').innerText();
      if (!barText.includes('1 项需修正')) {
        issues.push(`the bar should count 1 field to fix, the main text is:\n${barText}`);
      }
      const invalid = page.locator('main').getByRole('button', { name: '1 项需修正' });
      if (!(await invalid.isVisible())) {
        issues.push('the bar has no button to jump to the field to fix');
      } else {
        await invalid.click();
        await pause(900);
        await snap(page, 'settings-desktop-10-invalid-jump');
        const flashed = await page.evaluate(() => document.querySelector('[data-page-target="name"]').dataset.flash);
        if (flashed === undefined) {
          issues.push('jumping to the invalid field did not highlight it');
        }
      }
      report('settings-invalid', issues);
    },
  },

  // ---------------------------------------------------------------- /integration-settings, desktop
  {
    name: 'walk-integration-desktop',
    path: '/integration-settings',
    viewport: DESKTOP,
    ready: integrationKey,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'integration-desktop-01-top');
      const key = page.locator(integrationKey).first();

      await key.fill('X-QA');
      await pause(400);
      await snap(page, 'integration-desktop-02-dirty');
      const reset = page.getByRole('button', { name: '重置' });
      if (await reset.isDisabled()) {
        issues.push('Reset should be enabled while the page is dirty');
      }
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('接入设置已保存').waitFor();
      // Reset goes back to the values as they were saved, not to the demo defaults.
      const savedKey = await key.inputValue();
      await pause(300);
      await snap(page, 'integration-desktop-03-saved');

      // Edit again, then Reset: the saved key comes back.
      await key.fill('X-QB');
      await pause(300);
      await reset.click();
      await page.waitForFunction((v) => document.querySelector('[data-page-section] input').value === v, savedKey);
      await pause(300);
      await snap(page, 'integration-desktop-04-reset');

      // Clear a key and save: a toast, and nothing saved.
      await key.fill('');
      await pause(300);
      await snap(page, 'integration-desktop-05-empty');
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('还有条目需要修改').first().waitFor();
      await pause(500);
      await snap(page, 'integration-desktop-06-invalid-toast');
      const mainText = await page.locator('main').innerText();
      if (mainText.includes('接入设置已保存')) {
        issues.push('saving with an empty key reported success');
      }
      // The empty row is marked, not silently fixed.
      const invalid = page.locator('[data-page-section] [aria-invalid="true"]');
      if ((await invalid.count()) === 0) {
        issues.push('the empty header key is not marked invalid');
      }

      // Duplicate key: also refused.
      await key.fill('X-Client-Id');
      await pause(300);
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('还有条目需要修改').first().waitFor();
      await pause(500);
      await snap(page, 'integration-desktop-07-duplicate-toast');
      const mainText2 = await page.locator('main').innerText();
      if (mainText2.includes('接入设置已保存')) {
        issues.push('saving a duplicate key reported success');
      }
      // Fix it and save for real, so the last frame is a clean page.
      await key.fill('X-QA');
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('接入设置已保存').waitFor();
      await pause(300);
      await snap(page, 'integration-desktop-08-fixed-saved');

      report('integration-desktop', issues);
    },
  },
  // ---------------------------------------------------------------- /integration-settings, phone
  {
    name: 'walk-integration-phone',
    path: '/integration-settings',
    viewport: PHONE,
    ready: integrationKey,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'integration-phone-01-top');
      const combo = page.getByRole('combobox', { name: '跳转到分区' });
      if (!(await combo.isVisible())) {
        issues.push('the narrow-layout section dropdown is missing');
      }
      const key = page.locator(integrationKey).first();
      await key.fill('X-QA');
      await pause(400);
      await snap(page, 'integration-phone-02-dirty');
      const bar = await barRect(page);
      if (bar && bar.right > bar.viewportWidth + 1) {
        issues.push(`the bar overflows the right edge (${bar.right} > ${bar.viewportWidth})`);
      }
      await page.getByRole('button', { name: '保存', exact: true }).click();
      await page.getByText('接入设置已保存').waitFor();
      await pause(300);
      await snap(page, 'integration-phone-03-saved');
      // The last origin row must clear the bar once the page is at its end.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await pause(500);
      await snap(page, 'integration-phone-04-bottom');
      const gap = await page.evaluate(() => {
        const last = [...document.querySelectorAll('[data-page-section]')].at(-1);
        const save = [...document.querySelectorAll('button')].find((b) => b.textContent === '保存');
        let bar = save;
        while (bar && getComputedStyle(bar).position !== 'sticky') {
          bar = bar.parentElement;
        }
        return {
          lastBottom: Math.round(last.getBoundingClientRect().bottom),
          barTop: Math.round(bar.getBoundingClientRect().top),
        };
      });
      if (gap.lastBottom > gap.barTop) {
        issues.push(
          `at the bottom the last section runs under the bar (section bottom ${gap.lastBottom} > bar top ${gap.barTop})`,
        );
      }
      report('integration-phone', issues);
    },
  },

  // ---------------------------------------------------------------- /assistant-settings, desktop
  {
    name: 'walk-assistant-desktop',
    path: '/assistant-settings',
    viewport: DESKTOP,
    ready: assistantName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'assistant-desktop-01-top');
      const nav = page.getByRole('navigation', { name: '分区' });
      if (!(await nav.isVisible())) {
        issues.push('the section list is missing on a wide page');
      }
      // The scrollspy: scroll down and confirm the nav marks the section on screen.
      await page.mouse.move(900, 450);
      for (let i = 0; i < 4; i++) {
        await page.mouse.wheel(0, 500);
        await pause(500);
      }
      await snap(page, 'assistant-desktop-02-scrolled');
      const spy = await page.evaluate(() => {
        const sections = [...document.querySelectorAll('[data-page-section]')];
        const line = Number.parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
        const atEnd = document.documentElement.scrollTop + innerHeight >= document.documentElement.scrollHeight - 1;
        const title = (s) => s.querySelector('[data-section-heading]').textContent;
        const expected = atEnd
          ? title(sections.at(-1))
          : title(sections.find((s) => s.getBoundingClientRect().bottom > line) ?? sections.at(-1));
        const current = document.querySelector('nav[aria-label="分区"] [aria-current="location"]');
        return { expected, current: current?.firstElementChild?.textContent ?? null };
      });
      if (spy.expected !== spy.current) {
        issues.push(`the scrollspy marks "${spy.current}" but the section on screen is "${spy.expected}"`);
      }
      // Jump from the list.
      const before = await page.evaluate(() => scrollY);
      await nav.getByRole('button', { name: '常规设置' }).click();
      await pause(900);
      await snap(page, 'assistant-desktop-03-jumped');
      const after = await page.evaluate(() => scrollY);
      if (Math.abs(after - before) < 50) {
        issues.push(`clicking a section in the list did not scroll (scrollY ${before} -> ${after})`);
      }
      const current = await page.evaluate(
        () =>
          document.querySelector('nav[aria-label="分区"] [aria-current="location"]')?.firstElementChild?.textContent ??
          null,
      );
      if (current !== '常规设置') {
        issues.push(`after the jump the list marks "${current}", expected "常规设置"`);
      }
      // A dirty field still counts and the bar floats.
      await page.locator(assistantName).fill('Koi QA');
      await pause(400);
      await snap(page, 'assistant-desktop-04-dirty');
      const bar = await barRect(page);
      if (!bar) {
        issues.push('no floating action bar found on /assistant-settings');
      }
      report('assistant-desktop', issues);
    },
  },
  // ---------------------------------------------------------------- /assistant-settings, phone
  {
    name: 'walk-assistant-phone',
    path: '/assistant-settings',
    viewport: PHONE,
    ready: assistantName,
    only: 'shot',
    lang: 'zh-CN',
    steps: async ({ page, pause }) => {
      const issues = [];
      await snap(page, 'assistant-phone-01-top');
      await page.mouse.move(195, 422);
      for (let i = 0; i < 3; i++) {
        await page.mouse.wheel(0, 500);
        await pause(400);
      }
      await snap(page, 'assistant-phone-02-scrolled');
      const combo = page.getByRole('combobox', { name: '跳转到分区' });
      if (!(await combo.isVisible())) {
        issues.push('the narrow-layout section dropdown is missing');
      } else {
        await combo.click();
        await page.getByRole('listbox').waitFor();
        await snap(page, 'assistant-phone-03-dropdown-open');
        await page.getByRole('option', { name: '权限' }).click();
        await pause(900);
        await snap(page, 'assistant-phone-04-jumped');
        const shown = await combo.innerText();
        if (!shown.includes('权限')) {
          issues.push(`after the jump the dropdown should name "权限", it says "${shown}"`);
        }
      }
      report('assistant-phone', issues);
    },
  },
];
