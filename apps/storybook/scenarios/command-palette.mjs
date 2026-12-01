// CommandPalette flows for `pnpm record command-palette`: keyboard, pointer, filtering, focus and the site-search
// variant. Each step asserts what docs/spec/components/CommandPalette.md promises, so a regression fails the run.
import { fileURLToPath } from 'node:url';

const out = process.env.KOI_RECORD_OUT || fileURLToPath(new URL('../../../.temp/recordings', import.meta.url));
const theme = process.env.KOI_THEME === 'dark' ? 'dark' : 'light';
const all = ['仪表盘', '文章', '评论', '用户', '站点设置', '写文章', '切换深色模式', '退出登录'];

// A still of a state worth looking at next to the video, named apart from the scenarios' last frames.
// Waits out the rows' 150ms color transition first.
async function shot(page, name) {
  await new Promise((r) => setTimeout(r, 250));
  await page.screenshot({ path: `${out}/command-palette-${name}_${theme}.png` });
}

async function poll(read, ok, message) {
  let last;
  for (let i = 0; i < 20; i++) {
    last = await read();
    if (ok(last)) {
      return last;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${message}; got ${JSON.stringify(last)}`);
}

// Row labels: a row's last child holds the label, then the description.
const rows = (page) =>
  page.evaluate(() => {
    const label = (r) => r.lastElementChild.firstElementChild.textContent;
    const input = document.querySelector('[role="dialog"] [role="combobox"]');
    const hl = [...document.querySelectorAll('[role="option"][data-highlighted]')];
    return {
      all: [...document.querySelectorAll('[role="option"]')].map(label),
      highlighted: hl.map(label),
      activedescendant: !hl[0] || input?.getAttribute('aria-activedescendant') === hl[0].id,
      groups: [...document.querySelectorAll('[role="dialog"] [role="group"]')].length,
      empty: document.querySelector('[role="dialog"] .koi-command-palette__empty')?.textContent ?? null,
      query: input?.value ?? null,
    };
  });

const expectRows = (page, labels) =>
  poll(
    () => rows(page),
    (r) => r.all.join('|') === labels.join('|'),
    `rows should be ${labels.join(', ')}`,
  );

const expectHighlight = (page, label) =>
  poll(
    () => rows(page),
    (r) => r.highlighted.length === 1 && r.highlighted[0] === label && r.activedescendant,
    `only ${label} should be highlighted (and be the input's aria-activedescendant)`,
  );

const expectEmpty = (page, text) =>
  poll(
    () => rows(page),
    (r) => r.empty === text,
    `empty text should be "${text}"`,
  );

// While a search runs with nothing listed, the empty text waits: the slot holds only a blank line.
const expectWaiting = (page) =>
  poll(
    () => rows(page),
    (r) => !r.all.length && r.empty?.trim() === '',
    'the empty text should wait for the search',
  );

const activeElement = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return { role: a?.getAttribute('role'), text: a?.textContent, inDialog: !!a?.closest('[role="dialog"]') };
  });

async function expectOpen(page) {
  await page.getByRole('dialog').waitFor({ timeout: 2000 });
  await poll(
    () => activeElement(page),
    (a) => a.role === 'combobox',
    'focus should start in the search box',
  );
}

async function expectClosed(page, trigger) {
  await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 2000 });
  await poll(
    () => activeElement(page),
    (a) => a.text === trigger,
    `focus should return to ${trigger}`,
  );
}

// The stories pass Storybook's fn() as onSelect, which reports each call on the preview's channel.
const watchSelect = (page) =>
  page.evaluate(() => {
    window.koiSelected = [];
    window.__STORYBOOK_ADDONS_CHANNEL__.on('storybook/actions/action-event', (e) => {
      window.koiSelected.push(e.data.args[0]?.value);
    });
  });

const expectSelected = (page, values) =>
  poll(
    () => page.evaluate(() => window.koiSelected),
    (s) => s.join('|') === values.join('|'),
    `onSelect should have run for [${values.join(', ')}]`,
  );

// Layout height, so the open transition's scale doesn't count.
const popupHeight = (page) => page.getByRole('dialog').evaluate((p) => p.offsetHeight);
// The row whose label is exactly `label` (a description may contain the same words).
const row = (page, label) => page.getByRole('option').filter({ has: page.getByText(label, { exact: true }) });
const spinner = (page) => page.getByRole('dialog').getByRole('status', { name: '加载中' });

export default [
  {
    // The main flow: open from the button, type to filter, arrow through the rows, Enter runs one and closes.
    name: 'main-flow',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      await expectRows(page, all);
      await expectHighlight(page, '仪表盘');
      await pause();
      await page.keyboard.type('文', { delay: 150 });
      await expectRows(page, ['文章', '写文章']);
      await expectHighlight(page, '文章');
      await pause();
      await page.keyboard.press('ArrowDown');
      await expectHighlight(page, '写文章');
      await pause(400);
      await page.keyboard.press('ArrowUp');
      await expectHighlight(page, '文章');
      await pause(400);
      await page.keyboard.press('ArrowDown');
      await expectHighlight(page, '写文章');
      await shot(page, 'main-flow-highlight');
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page, '打开命令面板');
      await expectSelected(page, ['new-post']);
    },
  },
  {
    // Esc closes without choosing, focus goes back to the button, and the query is empty again on reopening.
    name: 'escape',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      const trigger = page.getByRole('button', { name: '打开命令面板' });
      await trigger.click();
      await expectOpen(page);
      await page.keyboard.type('dash', { delay: 120 });
      await expectRows(page, ['仪表盘']);
      await pause();
      await page.keyboard.press('Escape');
      await expectClosed(page, '打开命令面板');
      await pause();
      await trigger.click();
      await expectOpen(page);
      await poll(
        () => rows(page),
        (r) => r.query === '',
        'the query should start empty on reopening',
      );
      await expectRows(page, all);
      await pause();
      await page.keyboard.press('Escape');
      await expectClosed(page, '打开命令面板');
      await expectSelected(page, []);
    },
  },
  {
    // A click on the backdrop closes (even over the button, which mustn't reopen it); one inside the panel doesn't.
    name: 'backdrop',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      const trigger = page.getByRole('button', { name: '打开命令面板' });
      // Measured while closed: the modal hides the rest of the page from the accessibility tree.
      const box = await trigger.boundingBox();
      await trigger.click();
      await expectOpen(page);
      await page.keyboard.type('评论', { delay: 150 });
      await pause();
      await page.getByText('页面', { exact: true }).click();
      await pause(400);
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await page.mouse.click(900, 700);
      await expectClosed(page, '打开命令面板');
      await pause();
      await trigger.click();
      await expectOpen(page);
      await poll(
        () => rows(page),
        (r) => r.query === '',
        'the query should start empty on reopening',
      );
      await pause();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expectClosed(page, '打开命令面板');
      await pause(500);
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 200 });
      await expectSelected(page, []);
    },
  },
  {
    // The pointer highlights the row under it; the keys carry on from there; rows moving under a still pointer don't.
    name: 'hover',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      await pause(400);
      const users = row(page, '用户');
      await users.hover();
      await expectHighlight(page, '用户');
      await shot(page, 'hover-row');
      await pause();
      // Straight out of the panel's side, so the pointer crosses no other row on the way.
      const box = await users.boundingBox();
      await page.mouse.move(960, box.y + box.height / 2, { steps: 8 });
      await expectHighlight(page, '用户');
      await page.keyboard.press('ArrowDown');
      await expectHighlight(page, '站点设置');
      await pause();
      await users.hover();
      await expectHighlight(page, '用户');
      await pause(400);
      // The pointer stays put while the list shrinks under it: the highlight goes to the first row, not under it.
      await page.keyboard.type('s', { delay: 150 });
      await expectRows(page, ['仪表盘', '文章', '评论', '用户', '站点设置', '写文章']);
      await expectHighlight(page, '仪表盘');
      await pause();
      await row(page, '评论').click();
      await expectClosed(page, '打开命令面板');
      await expectSelected(page, ['comments']);
    },
  },
  {
    // A disabled row can't be chosen by Enter or a click. The arrow keys may land on it (Base UI keeps it reachable so
    // a screen reader reads why it's off); highlighted, it draws the focus ring instead of the action fill.
    name: 'disabled',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      await page.keyboard.type('退出', { delay: 150 });
      await expectRows(page, ['退出登录']);
      await pause();
      await page.keyboard.press('Enter');
      await pause();
      await row(page, '退出登录').click({ force: true });
      await pause();
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await expectSelected(page, []);
      await page.getByRole('combobox').fill('');
      await page.mouse.move(950, 750);
      await expectHighlight(page, '仪表盘');
      await pause();
      // From the first row, ↑ wraps to the last row, 退出登录: highlighted with the ring, and Enter does nothing.
      await page.keyboard.press('ArrowUp');
      await pause();
      await shot(page, 'disabled-arrow-up');
      await expectHighlight(page, '退出登录');
      const ring = await row(page, '退出登录').evaluate((r) => getComputedStyle(r).outlineStyle);
      if (ring !== 'solid') {
        throw new Error(`a highlighted disabled row should show the focus ring; outline-style is ${ring}`);
      }
      await page.keyboard.press('Enter');
      await pause();
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await expectSelected(page, []);
      await page.keyboard.press('ArrowUp');
      await expectHighlight(page, '切换深色模式');
    },
  },
  {
    // A click on the panel outside the rows (the search icon, a group label, a gap, the empty text) keeps focus in
    // the search box, so typing carries on.
    name: 'clicks-inside',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      const input = page.getByRole('combobox');
      const lost = [];
      const clickAndType = async (name, box, x, y) => {
        await page.mouse.click(box.x + x, box.y + y);
        await pause(400);
        const a = await activeElement(page);
        if (a.role !== 'combobox') {
          lost.push(`${name} (focus went to ${a.role ?? 'an element with no role'})`);
          await shot(page, `clicks-inside-${name}`);
        }
        await page.keyboard.type('dash', { delay: 100 });
        await pause(400);
        await input.fill('');
      };
      const icon = await page.locator('.koi-command-palette__searchIcon').boundingBox();
      await clickAndType('search-icon', icon, icon.width / 2, icon.height / 2);
      const label = await page.getByText('页面', { exact: true }).boundingBox();
      await clickAndType('group-label', label, label.width / 2, label.height / 2);
      const first = await page.getByRole('option').first().boundingBox();
      await clickAndType('row-gap', first, first.width / 2, first.height + 4);
      await page.keyboard.type('qqq', { delay: 100 });
      await expectEmpty(page, '无匹配项');
      const empty = await page.locator('.koi-command-palette__empty').boundingBox();
      await page.mouse.click(empty.x + empty.width / 2, empty.y + empty.height / 2);
      await pause(400);
      if ((await activeElement(page)).role !== 'combobox') {
        lost.push('empty-text');
      }
      await page.keyboard.press('Backspace');
      await pause(400);
      if (lost.length) {
        throw new Error(`a click on these left the search box, so typing went nowhere: ${lost.join(', ')}`);
      }
    },
  },
  {
    // Label and hidden-keyword matches, ignoring case and accents; empty groups drop out; odd input stays tidy.
    name: 'filtering',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      const input = page.getByRole('combobox');
      await page.keyboard.type('dark', { delay: 120 });
      await expectRows(page, ['切换深色模式']);
      await poll(
        () => rows(page),
        (r) => r.groups === 1,
        'the emptied 页面 group should be dropped',
      );
      await pause();
      await input.fill('');
      await page.keyboard.type('主题', { delay: 150 });
      await expectRows(page, ['切换深色模式']);
      await pause();
      await input.fill('');
      await page.keyboard.type('DASH', { delay: 120 });
      await expectRows(page, ['仪表盘']);
      await pause(400);
      await input.fill('DÁSH');
      await expectRows(page, ['仪表盘']);
      await pause(400);
      await input.fill('p');
      await expectRows(page, ['文章', '写文章']);
      await poll(
        () => rows(page),
        (r) => r.groups === 2,
        'both groups should stay',
      );
      await pause(400);
      await input.fill('   ');
      await expectRows(page, all);
      await pause(400);
      await input.fill('');
      await page.keyboard.type('不存在', { delay: 150 });
      await expectRows(page, []);
      await expectEmpty(page, '无匹配项');
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await pause();
      await input.fill(`${'很长的搜索词'.repeat(20)}${'x'.repeat(200)}`);
      await page.keyboard.press('End');
      await expectEmpty(page, '无匹配项');
      const fits = await page.getByRole('dialog').evaluate((p) => p.scrollWidth <= p.clientWidth);
      if (!fits) {
        throw new Error('a long query should scroll inside the search box, not widen the panel');
      }
      await shot(page, 'long-query');
      await pause();
      await input.fill('');
      await expectRows(page, all);
    },
  },
  {
    // Chinese input: typed characters filter, and Enter that commits an IME composition doesn't choose a row.
    name: 'ime',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      await page.keyboard.type('设置', { delay: 200 });
      await expectRows(page, ['站点设置']);
      await pause();
      await page.getByRole('combobox').fill('');
      // A pinyin IME: compose "zhu ti", then Enter (key code 229, as Chromium reports keys the IME takes) commits 主题.
      const cdp = await page.context().newCDPSession(page);
      for (const text of ['z', 'zh', 'zhu', 'zhu t', 'zhu ti']) {
        await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
        await pause(150);
      }
      await expectRows(page, all);
      const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 229 };
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...enter });
      await cdp.send('Input.insertText', { text: '主题' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
      await expectRows(page, ['切换深色模式']);
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await expectSelected(page, []);
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page, '打开命令面板');
      await expectSelected(page, ['theme']);
    },
  },
  {
    // Opening and closing fast: never two palettes, nothing left behind, and the next open works normally.
    name: 'rapid-toggle',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.evaluate(() => {
        window.koiMaxDialogs = 0;
        new MutationObserver(() => {
          const n = document.querySelectorAll('[role="dialog"]').length;
          window.koiMaxDialogs = Math.max(window.koiMaxDialogs, n);
        }).observe(document.body, { childList: true, subtree: true });
      });
      const trigger = page.getByRole('button', { name: '打开命令面板' });
      const box = await trigger.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      for (let i = 0; i < 6; i++) {
        await page.mouse.click(x, y);
        await page.keyboard.press('Escape');
      }
      for (let i = 0; i < 4; i++) {
        await page.mouse.click(x, y);
        await page.mouse.click(900, 700);
      }
      await pause(800);
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 1000 });
      const left = await page.evaluate(() => ({
        backdrops: document.querySelectorAll('.koi-dialog__backdrop').length,
        max: window.koiMaxDialogs,
        overflow: getComputedStyle(document.documentElement).overflow,
      }));
      if (left.backdrops || left.max > 1 || left.overflow === 'hidden') {
        throw new Error(`after fast toggling: ${JSON.stringify(left)}`);
      }
      await trigger.click();
      await expectOpen(page);
      await expectRows(page, all);
      await expectHighlight(page, '仪表盘');
      await pause();
      await page.keyboard.type('dash', { delay: 120 });
      await page.keyboard.press('Enter');
      await expectClosed(page, '打开命令面板');
      await expectSelected(page, ['dashboard']);
    },
  },
  {
    // The keyboard alone: Enter on the button opens without choosing anything, and Tab can't leave the palette.
    name: 'keyboard-trap',
    story: 'components-commandpalette--default',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.keyboard.press('Tab');
      await poll(
        () => activeElement(page),
        (a) => a.text === '打开命令面板',
        'Tab should reach the button',
      );
      await pause();
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectSelected(page, []);
      await pause();
      for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key);
        await poll(
          () => activeElement(page),
          (a) => a.inDialog,
          `${key} should keep focus in the palette`,
        );
        await pause(300);
      }
      await poll(
        () => activeElement(page),
        (a) => a.role === 'combobox',
        'focus should still be in the search box',
      );
      await page.keyboard.press('Escape');
      await expectClosed(page, '打开命令面板');
      await pause();
      await page.keyboard.press('Space');
      await expectOpen(page);
      await poll(
        () => rows(page),
        (r) => r.query === '',
        'Space on the button should not type into the search box',
      );
      await pause();
      await page.keyboard.press('Escape');
      await expectClosed(page, '打开命令面板');
    },
  },
  {
    // A phone: the panel fills the width less 16px gutters, near the top; filter, arrow and tap work there too.
    name: 'phone',
    story: 'components-commandpalette--phone',
    viewport: { width: 390, height: 844 },
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await expectOpen(page);
      const box = await page.getByRole('dialog').boundingBox();
      if (Math.round(box.x) !== 16 || Math.round(box.width) !== 358 || Math.round(box.y) !== 48) {
        throw new Error(`panel should be 16px from each side and 48px from the top; got ${JSON.stringify(box)}`);
      }
      await shot(page, 'phone-open');
      await pause();
      await page.keyboard.type('设置', { delay: 200 });
      await expectRows(page, ['站点设置']);
      await pause();
      await page.getByRole('combobox').fill('');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expectHighlight(page, '评论');
      await pause();
      await row(page, '切换深色模式').click();
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 2000 });
      await expectSelected(page, ['theme']);
      await pause();
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      await expectRows(page, all);
    },
  },
  {
    // Not enough height for every row: only the list scrolls, and the highlighted row (with its group label, for a
    // group's first row) is scrolled into view.
    name: 'short-viewport',
    story: 'components-commandpalette--default',
    viewport: { width: 1000, height: 420 },
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '打开命令面板' }).click();
      await expectOpen(page);
      const inView = () =>
        page.evaluate(() => {
          const r = document.querySelector('[role="option"][data-highlighted]').getBoundingClientRect();
          const l = document.querySelector('[role="listbox"]').getBoundingClientRect();
          return r.top >= l.top && r.bottom <= l.bottom;
        });
      await pause();
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('ArrowDown');
        await pause(250);
      }
      await expectHighlight(page, '切换深色模式');
      await poll(inView, (v) => v, '切换深色模式 should be scrolled into view');
      await shot(page, 'short-viewport-scrolled');
      await pause();
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('ArrowUp');
        await pause(250);
      }
      await expectHighlight(page, '仪表盘');
      await poll(inView, (v) => v, '仪表盘 should be scrolled back into view');
      // Back on a group's first row, its label comes into view too: the list is all the way at the top.
      await poll(
        () => page.evaluate(() => document.querySelector('[role="listbox"]').scrollTop),
        (top) => top === 0,
        'the list should scroll back to the top, showing the 页面 label',
      );
    },
  },
  {
    // Site search: the prompt, a spinner while searching, results, then Enter follows the highlighted link and closes.
    name: 'site-search',
    story: 'components-commandpalette--site-search',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      const trigger = page.getByRole('button', { name: '搜索文章' });
      await trigger.click();
      await expectOpen(page);
      await expectEmpty(page, '输入关键词，搜索全部文章');
      const idle = await popupHeight(page);
      await pause();
      await page.keyboard.type('Koi', { delay: 120 });
      await spinner(page).waitFor({ timeout: 300 });
      await expectWaiting(page);
      if ((await popupHeight(page)) !== idle) {
        throw new Error('the panel should keep its height while the search runs');
      }
      await shot(page, 'site-search-loading');
      await spinner(page).waitFor({ state: 'detached', timeout: 2000 });
      await expectRows(page, ['你好，Koi', 'Markdown Style Guide']);
      await expectHighlight(page, '你好，Koi');
      await pause();
      await page.keyboard.press('ArrowDown');
      await expectHighlight(page, 'Markdown Style Guide');
      await shot(page, 'site-search-results');
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page, '搜索文章');
      await poll(
        () => page.evaluate(() => location.hash),
        (h) => h === '#post-markdown-style-guide',
        'Enter should follow the link',
      );
      await expectSelected(page, ['markdown-style-guide']);
      await pause();
      await trigger.click();
      await expectOpen(page);
      await poll(
        () => rows(page),
        (r) => r.query === '',
        'the query should be cleared on close',
      );
      await expectEmpty(page, '输入关键词，搜索全部文章');
      await pause();
    },
  },
  {
    // Site search with no results: "not found" only once the search ends, the prompt again on clearing, then a click
    // opens a result.
    name: 'site-search-not-found',
    story: 'components-commandpalette--site-search',
    steps: async ({ page, pause }) => {
      await watchSelect(page);
      await page.getByRole('button', { name: '搜索文章' }).click();
      await expectOpen(page);
      await page.keyboard.type('zzz', { delay: 120 });
      await spinner(page).waitFor({ timeout: 300 });
      await expectWaiting(page);
      await spinner(page).waitFor({ state: 'detached', timeout: 2000 });
      await expectEmpty(page, '没有找到相关的文章');
      await shot(page, 'site-search-not-found-text');
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor({ timeout: 500 });
      await pause();
      await page.getByRole('combobox').fill('');
      await expectEmpty(page, '输入关键词，搜索全部文章');
      await pause();
      await page.keyboard.type('字体', { delay: 150 });
      await expectRows(page, ['寒蝉全圆体的子集化']);
      await pause();
      await row(page, '寒蝉全圆体的子集化').click();
      await expectClosed(page, '搜索文章');
      await poll(
        () => page.evaluate(() => location.hash),
        (h) => h === '#post-chill-round-font',
        'a click should follow the link',
      );
      await expectSelected(page, ['chill-round-font']);
    },
  },
  {
    // Fast typing: a slower, older search never replaces the newer one's results, and "not found" never flashes.
    name: 'site-search-race',
    story: 'components-commandpalette--site-search',
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '搜索文章' }).click();
      await expectOpen(page);
      const input = page.getByRole('combobox');
      await page.keyboard.type('字体', { delay: 100 });
      await pause(200);
      await input.fill('');
      await page.keyboard.type('Koi', { delay: 60 });
      const seen = [];
      for (let i = 0; i < 12; i++) {
        const r = await rows(page);
        seen.push(`${r.empty}|${r.all.join(',')}`);
        await pause(100);
      }
      if (seen.some((s) => s.includes('寒蝉') || s.startsWith('没有找到'))) {
        throw new Error(`an older search leaked into the newer one: ${JSON.stringify(seen)}`);
      }
      await expectRows(page, ['你好，Koi', 'Markdown Style Guide']);
      await pause();
      // A new search starts while the old results are still listed: they stay until the new results arrive.
      await page.keyboard.type('x');
      await spinner(page).waitFor({ timeout: 300 });
      await shot(page, 'site-search-stale-while-loading');
      await spinner(page).waitFor({ state: 'detached', timeout: 2000 });
      await expectEmpty(page, '没有找到相关的文章');
      await pause();
    },
  },
  {
    // Site search on a phone: long excerpts wrap inside the rows, and Enter still follows the highlighted link.
    name: 'phone-site-search',
    story: 'components-commandpalette--site-search',
    viewport: { width: 390, height: 844 },
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '搜索文章' }).click();
      await expectOpen(page);
      await page.keyboard.type('Koi', { delay: 120 });
      await expectRows(page, ['你好，Koi', 'Markdown Style Guide']);
      const fits = await page.getByRole('dialog').evaluate((p) => p.scrollWidth <= p.clientWidth);
      if (!fits) {
        throw new Error('results should wrap inside the panel');
      }
      await shot(page, 'phone-site-search-results');
      await pause();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 2000 });
      await poll(
        () => page.evaluate(() => location.hash),
        (h) => h === '#post-hello-koi',
        'Enter should follow the link',
      );
    },
  },
];
