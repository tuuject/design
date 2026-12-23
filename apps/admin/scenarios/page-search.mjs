// Page search (the CommandPalette in the topbar) for `pnpm shots:admin page-search` and `pnpm record:admin
// page-search`. The topbar scenes are the before / after pair for the trigger; the palette scenes assert the search:
// title hits outrank keyword hits, Enter goes to the page, Esc returns focus.

const PHONE = { width: 390, height: 844 };

async function poll(read, ok, message) {
  let last;
  for (let i = 0; i < 30; i++) {
    last = await read();
    if (ok(last)) {
      return last;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${message}; got ${JSON.stringify(last)}`);
}

// What the open palette shows: row titles in order (a row's last child holds the title, then the description), the
// highlighted row, group labels, the empty text and the query.
const palette = (page) =>
  page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-label="搜索页面"]');
    if (!dialog) {
      return null;
    }
    const title = (row) => row.lastElementChild.firstElementChild.textContent;
    return {
      rows: [...dialog.querySelectorAll('[role="option"]')].map(title),
      highlighted: [...dialog.querySelectorAll('[role="option"][data-highlighted]')].map(title),
      groups: [...dialog.querySelectorAll('[role="group"]')].map((g) => g.firstElementChild.textContent),
      empty: dialog.querySelector('.koi-command-palette__empty')?.textContent ?? null,
      query: dialog.querySelector('[role="combobox"]')?.value ?? null,
      focused: document.activeElement === dialog.querySelector('[role="combobox"]'),
    };
  });

const expectRows = (page, rows) =>
  poll(
    () => palette(page),
    (p) => p?.rows.join('|') === rows.join('|') && p.highlighted[0] === rows[0],
    `rows should be ${rows.join(', ')} with the first highlighted`,
  );

async function openByButton(page) {
  await page.getByRole('button', { name: '搜索页面' }).click();
  await poll(
    () => palette(page),
    (p) => p?.focused,
    'the palette should open with focus in its search box',
  );
}

const ALL = [
  '仪表盘',
  '订单管理',
  '客服会话',
  '对话示例',
  '助手配置',
  '接入设置',
  '404',
  'OAuth 确认页面',
  'OAuth 确认成功',
  '个人设置',
];

// --- Helpers for the record-only flows below. ---

const SHORTCUT = 'ControlOrMeta+k';

async function openByShortcut(page) {
  await page.keyboard.press(SHORTCUT);
  await poll(
    () => palette(page),
    (p) => p?.focused,
    'the shortcut should open the palette with focus in its search box',
  );
}

// The palette is gone (its exit animation included).
const expectClosed = (page, message = 'the palette should close') =>
  poll(
    () => palette(page),
    (p) => p === null,
    message,
  );

// Holds for a while: for "this should NOT open the palette".
async function expectStaysClosed(page, message) {
  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, 100));
    if (await palette(page)) {
      throw new Error(message);
    }
  }
}

// Both groups and every row, the first highlighted, nothing typed: what each opening should start from.
async function expectFreshBrowse(page) {
  await expectRows(page, ALL);
  await poll(
    () => palette(page),
    (p) => p.query === '' && p.groups.join('|') === '概览|业务|智能助手|状态提示|账户',
    'a fresh opening should have an empty query and the grouped list',
  );
}

// Landed on `path` by client-side routing: URL, <title>, the page heading, and the window that was there before.
async function expectPage(page, path, title) {
  await poll(
    () =>
      page.evaluate(() => ({
        path: location.pathname,
        title: document.title,
        h1: document.querySelector('main h1')?.textContent ?? null,
        same: window.__qaNoReload === true,
      })),
    (s) => s.path === path && s.title === `${title} - Koi Admin` && s.h1 === title && s.same,
    `should be on ${path} (${title}) without a full reload`,
  );
}

const markNoReload = (page) =>
  page.evaluate(() => {
    window.__qaNoReload = true;
  });

const activeLabel = (page) =>
  page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName);

const expectFocusOn = (page, label) =>
  poll(
    () => activeLabel(page),
    (l) => l === label,
    `focus should return to ${label}`,
  );

const typeSlowly = (page, text) => page.keyboard.type(text, { delay: 180 });

export default [
  { name: 'topbar-sidebar', path: '/dashboard', only: 'shot' },
  { name: 'topbar-horizontal', path: '/dashboard', ui: { navLayout: 'horizontal' }, only: 'shot' },
  { name: 'topbar-phone', path: '/dashboard', viewport: PHONE, only: 'shot' },
  {
    // Nothing typed: every page under its navigation group.
    name: 'palette-browse',
    path: '/dashboard',
    only: 'shot',
    steps: async ({ page }) => {
      await openByButton(page);
      await expectRows(page, ALL);
      await poll(
        () => palette(page),
        (p) => p.groups.join('|') === '概览|业务|智能助手|状态提示|账户',
        'groups should be the navigation groups',
      );
    },
  },
  {
    // 设置 is in two titles and one page's keywords: the titles come first.
    name: 'palette-title-over-keyword',
    path: '/dashboard',
    only: 'shot',
    steps: async ({ page }) => {
      await openByButton(page);
      await page.keyboard.type('设置');
      await expectRows(page, ['接入设置', '个人设置', '助手配置']);
    },
  },
  {
    // A keyword only (and typed in full width, as an IME may): 订单管理 has CSV import and export.
    name: 'palette-keyword',
    path: '/dashboard',
    only: 'shot',
    steps: async ({ page }) => {
      await openByButton(page);
      await page.keyboard.type('ｃｓｖ');
      await expectRows(page, ['订单管理']);
    },
  },
  {
    name: 'palette-no-match',
    path: '/dashboard',
    only: 'shot',
    steps: async ({ page }) => {
      await openByButton(page);
      await page.keyboard.type('zzz');
      await poll(
        () => palette(page),
        (p) => p.rows.length === 0 && p.empty === '无匹配项',
        'no rows and the empty text',
      );
    },
  },
  {
    name: 'palette-phone',
    path: '/dashboard',
    viewport: PHONE,
    only: 'shot',
    steps: async ({ page }) => {
      await openByButton(page);
      await page.keyboard.type('助手');
      await expectRows(page, ['助手配置', '对话示例']);
    },
  },

  // --- Record-only QA flows: each one a user journey, asserting every step. ---
  {
    // ⌘K / Ctrl+K, a keyword, Enter: the orders page, by client-side routing, with its title.
    name: 'flow-shortcut-keyword',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByShortcut(page);
      await expectFreshBrowse(page);
      await pause(1000);
      await typeSlowly(page, 'csv');
      await expectRows(page, ['订单管理']);
      await pause(1000);
      await page.keyboard.press('Enter');
      await expectClosed(page, 'Enter should close the palette');
      await expectPage(page, '/orders', '订单管理');
    },
  },
  {
    // The topbar button, then the arrow keys down to the third result.
    name: 'flow-button-arrows',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByButton(page);
      await pause(1000);
      await typeSlowly(page, '设置');
      await expectRows(page, ['接入设置', '个人设置', '助手配置']);
      await pause(1000);
      await page.keyboard.press('ArrowDown');
      await pause(400);
      await page.keyboard.press('ArrowDown');
      await poll(
        () => palette(page),
        (p) => p.highlighted.join() === '助手配置',
        'two ArrowDowns should highlight the third row',
      );
      await pause(1000);
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectPage(page, '/assistant-settings', '助手配置');
    },
  },
  {
    // Title hits over keyword hits, each row's group as its second line, and a mouse click on a row.
    name: 'flow-ranking-click',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByButton(page);
      await typeSlowly(page, '助手');
      await expectRows(page, ['助手配置', '对话示例']);
      const descriptions = await page.evaluate(() =>
        [...document.querySelectorAll('[role="dialog"][aria-label="搜索页面"] [role="option"]')].map(
          (row) => row.lastElementChild.lastElementChild.textContent,
        ),
      );
      if (descriptions.join('|') !== '智能助手|智能助手') {
        throw new Error(`each row should show its group; got ${descriptions.join(', ')}`);
      }
      await pause(900);
      await page.keyboard.press('ControlOrMeta+a');
      await page.keyboard.press('Backspace');
      await expectRows(page, ALL);
      await typeSlowly(page, '设置');
      await expectRows(page, ['接入设置', '个人设置', '助手配置']);
      await pause(1000);
      await page.getByRole('option', { name: /个人设置/ }).hover();
      await pause(400);
      await page.getByRole('option', { name: /个人设置/ }).click();
      await expectClosed(page);
      await expectPage(page, '/settings', '个人设置');
    },
  },
  {
    // Esc and a backdrop click both close; focus goes back to the button; the next opening starts empty.
    name: 'flow-dismiss',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await openByButton(page);
      await typeSlowly(page, '订单');
      await expectRows(page, ['订单管理']);
      await pause(1000);
      await page.keyboard.press('Escape');
      await expectClosed(page, 'Esc should close the palette');
      await expectFocusOn(page, '搜索页面');
      await pause(1000);
      await openByButton(page);
      await expectFreshBrowse(page);
      await pause(1000);
      await page.mouse.click(120, 860);
      await expectClosed(page, 'a backdrop click should close the palette');
      await expectFocusOn(page, '搜索页面');
      if (new URL(page.url()).pathname !== '/dashboard') {
        throw new Error(`dismissing should not navigate; at ${page.url()}`);
      }
    },
  },
  {
    // The shortcut toggles the palette shut, held down it opens only once, and a reopening starts from scratch.
    name: 'flow-toggle-reopen',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await openByShortcut(page);
      await typeSlowly(page, '设置');
      await page.keyboard.press('ArrowDown');
      await poll(
        () => palette(page),
        (p) => p.highlighted.join() === '个人设置',
        'ArrowDown should move',
      );
      await pause(1000);
      await page.keyboard.press(SHORTCUT);
      await expectClosed(page, 'the shortcut should close an open palette');
      await pause(1000);
      await openByShortcut(page);
      await expectFreshBrowse(page);
      await pause(1000);
      await page.keyboard.press(SHORTCUT);
      await expectClosed(page);
      await pause(1000);
      // Auto-repeat: three keydowns of a held K, one opening.
      await page.keyboard.down('ControlOrMeta');
      await page.keyboard.down('k');
      await page.keyboard.down('k');
      await page.keyboard.down('k');
      await page.keyboard.up('k');
      await page.keyboard.up('ControlOrMeta');
      await poll(
        () => palette(page),
        (p) => p?.focused,
        'a held shortcut should open the palette once',
      );
      await pause(800);
      if (!(await palette(page))) {
        throw new Error('auto-repeat should not toggle the palette shut again');
      }
    },
  },
  {
    // Nothing matches: the empty text, Enter does nothing, and deleting the query brings the grouped list back.
    name: 'flow-no-match',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await openByShortcut(page);
      await typeSlowly(page, 'zzz');
      await poll(
        () => palette(page),
        (p) => p.rows.length === 0 && p.empty === '无匹配项',
        'no rows and the empty text',
      );
      await pause(1000);
      await page.keyboard.press('Enter');
      await pause(400);
      if (!(await palette(page)) || new URL(page.url()).pathname !== '/dashboard') {
        throw new Error('Enter with no match should neither close nor navigate');
      }
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press('Backspace');
        await pause(250);
      }
      await expectFreshBrowse(page);
      await pause(1000);
      // Spaces only count as nothing typed.
      await page.keyboard.type('   ');
      await poll(
        () => palette(page),
        (p) => p.groups.length === 5,
        'blank input should keep the grouped list',
      );
    },
  },
  {
    // Over the orders page's delete confirmation the shortcut does nothing; once it's dismissed, it works again.
    name: 'flow-orders-delete-dialog',
    path: '/orders',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody').getByRole('button', { name: '删除' }).first().click();
      await page.getByRole('alertdialog').waitFor();
      await pause(1000);
      await page.keyboard.press(SHORTCUT);
      await expectStaysClosed(page, 'the shortcut should not open the palette over the delete dialog');
      if (!(await page.getByRole('alertdialog').isVisible())) {
        throw new Error('the delete dialog should still be open');
      }
      await pause(1000);
      await page.keyboard.press('Escape');
      await page.getByRole('alertdialog').waitFor({ state: 'detached' });
      await pause(1000);
      await openByShortcut(page);
      await expectFreshBrowse(page);
    },
  },
  {
    // Phone: tap the button and a row; with the navigation drawer open the shortcut does nothing.
    name: 'flow-phone',
    path: '/dashboard',
    viewport: PHONE,
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByButton(page);
      await expectFreshBrowse(page);
      await pause(1000);
      await page.getByRole('option', { name: /客服会话/ }).click();
      await expectClosed(page);
      await expectPage(page, '/support', '客服会话');
      await pause(1000);
      await page.getByRole('button', { name: '打开导航' }).click();
      await page.getByRole('dialog').waitFor();
      await pause(1000);
      await page.keyboard.press(SHORTCUT);
      await expectStaysClosed(page, 'the shortcut should not open the palette over the navigation drawer');
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
      await pause(1000);
      await openByButton(page);
      await typeSlowly(page, '助手');
      await expectRows(page, ['助手配置', '对话示例']);
      await pause(1000);
      await page.getByRole('option', { name: /对话示例/ }).click();
      await expectClosed(page);
      // The route's own title is AI 助手, not the navigation's 对话示例 (see edge-visible-page-name).
      await expectPage(page, '/agent', 'AI 助手');
    },
  },
  {
    // The horizontal navigation layout: the same button, the same shortcut.
    name: 'flow-horizontal',
    path: '/dashboard',
    ui: { navLayout: 'horizontal' },
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByButton(page);
      await expectFreshBrowse(page);
      await typeSlowly(page, 'profile');
      await expectRows(page, ['个人设置']);
      await pause(1000);
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectPage(page, '/settings', '个人设置');
      await pause(1000);
      await openByShortcut(page);
      await typeSlowly(page, 'cors');
      await expectRows(page, ['接入设置']);
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectPage(page, '/integration-settings', '接入设置');
    },
  },
  {
    // The page you're on: no new history entry. Then back and forward after a palette navigation.
    name: 'edge-current-page-history',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      const before = await page.evaluate(() => history.length);
      await openByShortcut(page);
      await typeSlowly(page, '仪表盘');
      await expectRows(page, ['仪表盘']);
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectPage(page, '/dashboard', '仪表盘');
      if ((await page.evaluate(() => history.length)) !== before) {
        throw new Error('choosing the current page should not add a history entry');
      }
      await pause(1000);
      await openByShortcut(page);
      await typeSlowly(page, '客服');
      await page.keyboard.press('Enter');
      await expectPage(page, '/support', '客服会话');
      await pause(1000);
      await page.goBack();
      await expectPage(page, '/dashboard', '仪表盘');
      await expectClosed(page, 'back should not bring the palette back');
      await pause(1000);
      await page.goForward();
      await expectPage(page, '/support', '客服会话');
    },
  },
  {
    // A very long query: no match, no overflow past the viewport, and clearing it restores the list.
    name: 'edge-long-query',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await openByShortcut(page);
      await typeSlowly(page, '订单管理');
      await page.keyboard.insertText('订单管理'.repeat(30) + 'abcdefghijklmnopqrstuvwxyz'.repeat(4));
      await poll(
        () => palette(page),
        (p) => p.rows.length === 0 && p.empty === '无匹配项' && p.query.length > 200,
        'a long query should show the empty text',
      );
      const fits = await page.evaluate(() => {
        const r = document.querySelector('[role="dialog"][aria-label="搜索页面"]').getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth;
      });
      if (!fits) {
        throw new Error('the palette should stay inside the viewport');
      }
      await pause(900);
      await page.keyboard.press('ControlOrMeta+a');
      await page.keyboard.press('Backspace');
      await expectFreshBrowse(page);
    },
  },
  {
    // From a form field: the shortcut opens the palette without typing a k, and Esc puts focus back in the field.
    name: 'edge-from-text-field',
    path: '/settings',
    only: 'record',
    steps: async ({ page, pause }) => {
      const field = page.getByRole('main').getByRole('textbox').first();
      await field.click();
      await page.keyboard.press('End');
      const value = await field.inputValue();
      await pause(1000);
      await openByShortcut(page);
      await pause(1000);
      await page.keyboard.press('Escape');
      await expectClosed(page);
      await poll(
        () => field.evaluate((el) => document.activeElement === el),
        (ok) => ok,
        'focus should return to the text field',
      );
      if ((await field.inputValue()) !== value) {
        throw new Error('the shortcut should not type into the field');
      }
    },
  },
  {
    // An IME composing (pinyin "she"): the list waits for the committed text, and Enter only commits.
    name: 'edge-ime-composition',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      const cdp = await page.context().newCDPSession(page);
      await openByShortcut(page);
      for (const text of ['s', 'sh', 'she']) {
        await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
        await pause(200);
      }
      // The box shows the pinyin, but the query (and so the list) only changes once the text is committed.
      await expectRows(page, ALL);
      await pause(1000);
      // Enter while composing arrives as keyCode 229 with isComposing set.
      await cdp.send('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 229,
      });
      await cdp.send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 229,
      });
      await pause(400);
      if (!(await palette(page)) || new URL(page.url()).pathname !== '/dashboard') {
        throw new Error('Enter during composition should not choose a row');
      }
      await cdp.send('Input.insertText', { text: '设置' });
      await expectRows(page, ['接入设置', '个人设置', '助手配置']);
    },
  },
  {
    // Not on a Mac: Ctrl+K is the shortcut and the button says so; ⌘ does nothing. (navigator.platform faked.)
    name: 'edge-ctrl-k-elsewhere',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'Win32' }));
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('main h1');
      const button = page.getByRole('button', { name: '搜索页面' });
      const title = await button.getAttribute('title');
      const keys = await button.getAttribute('aria-keyshortcuts');
      if (title !== '搜索页面（Ctrl+K）' || keys !== 'Control+K') {
        throw new Error(`the button should advertise Ctrl+K; got ${title} / ${keys}`);
      }
      await page.keyboard.press('Meta+k');
      await expectStaysClosed(page, '⌘K should do nothing off Apple platforms');
      await pause(1000);
      await page.keyboard.press('Control+k');
      await poll(
        () => palette(page),
        (p) => p?.focused,
        'Ctrl+K should open the palette',
      );
      await pause(1000);
      await page.keyboard.press('Control+k');
      await expectClosed(page, 'Ctrl+K should close it again');
    },
  },
  {
    // The AI demo page calls itself AI 助手 (its heading, the tab title, the breadcrumb) but the navigation and the
    // search call it 对话示例: searching the name on the page still finds it (a keyword).
    name: 'edge-visible-page-name',
    path: '/agent',
    only: 'record',
    steps: async ({ page, pause }) => {
      await pause(1000);
      await openByShortcut(page);
      await typeSlowly(page, 'AI 助手');
      await pause(800);
      const p = await palette(page);
      if (p.rows[0] !== '对话示例') {
        throw new Error(`searching the page's own title should find it; got ${p.rows.join(', ') || p.empty}`);
      }
    },
  },
  {
    // Esc and then the shortcut again right away, while the palette is still fading out: it opens again (the
    // fading popup still holds the focus, which must not count as another popup).
    name: 'edge-reopen-while-closing',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await openByShortcut(page);
      await typeSlowly(page, '订单');
      await pause(1000);
      await page.keyboard.press('Escape');
      await pause(100);
      await page.keyboard.press(SHORTCUT);
      await pause(800);
      if (!(await palette(page))) {
        throw new Error('the shortcut pressed during the closing fade should reopen the palette');
      }
      // A full reopening: focus in the box, the query cleared, the grouped list.
      await poll(
        () => palette(page),
        (p) => p?.focused,
        'the reopened palette should have the focus',
      );
      await expectFreshBrowse(page);
    },
  },
  {
    // The user menu is open and the shortcut is pressed: the palette stays shut rather than open under the menu.
    name: 'edge-user-menu-open',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.getByRole('button', { name: '用户菜单' }).click();
      await page.getByRole('menu').waitFor();
      await pause(1000);
      await page.keyboard.press(SHORTCUT);
      await pause(800);
      const state = await page.evaluate(() => ({
        menu: !!document.querySelector('[role="menu"]'),
        palette: !!document.querySelector('[role="dialog"][aria-label="搜索页面"]'),
      }));
      if (state.menu && state.palette) {
        throw new Error('the user menu should not stay open over the palette');
      }
      // Once the menu is gone the shortcut works again.
      await page.keyboard.press('Escape');
      await page.getByRole('menu').waitFor({ state: 'detached' });
      await expectFocusOn(page, '用户菜单');
      await pause(1000);
      await openByShortcut(page);
      await expectFreshBrowse(page);
    },
  },
  {
    // Back and forward while the palette is open: the page changes and the palette closes, like the mobile drawer.
    // Afterwards the shortcut still opens it (the stored open state didn't go stale).
    name: 'edge-history-closes-palette',
    path: '/dashboard',
    only: 'record',
    steps: async ({ page, pause }) => {
      await markNoReload(page);
      await openByShortcut(page);
      await typeSlowly(page, '订单');
      await page.keyboard.press('Enter');
      await expectPage(page, '/orders', '订单管理');
      await pause(1000);
      await openByShortcut(page);
      await typeSlowly(page, '客服');
      await pause(1000);
      await page.goBack();
      await expectPage(page, '/dashboard', '仪表盘');
      await expectClosed(page, 'going back should close the palette');
      await pause(1000);
      await openByShortcut(page);
      await expectFreshBrowse(page);
      await pause(1000);
      await page.goForward();
      await expectPage(page, '/orders', '订单管理');
      await expectClosed(page, 'going forward should close the palette');
      await pause(1000);
      await openByShortcut(page);
      await expectFreshBrowse(page);
    },
  },
];
