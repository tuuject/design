// Opening a modal keeps the page where it was, for `pnpm shots:admin modal-scroll` and `pnpm record:admin
// modal-scroll`. Base UI locks the page's scroll while a modal is open by hiding the viewport's overflow; when the
// lock landed on a <body> that no longer passed its overflow to the viewport, the page jumped to the top and stayed
// there. The shot scenes show what's behind the dialog; the record scenes assert the position.

const SHORT = { width: 1280, height: 600 };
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

const scrollY = (page) => page.evaluate(() => window.scrollY);
// Where the page content sits on screen. With classic (inset) scrollbars the lock scrolls <body> instead of the
// window, so window.scrollY reads 0 while the page looks unmoved; what the reader sees is what must not change.
const contentTop = (page) =>
  page.evaluate(() => Math.round(document.querySelector('main').getBoundingClientRect().top));

/** Scrolls the page down by `by` with the wheel and returns where it landed. */
async function scrollDown(page, by) {
  await page.mouse.move(page.viewportSize().width / 2, page.viewportSize().height / 2);
  await page.mouse.wheel(0, by);
  return poll(
    () => scrollY(page),
    (y) => y >= by / 2,
    'the page should scroll down',
  );
}

const expectAt = (page, top, message) =>
  poll(
    () => contentTop(page),
    (now) => Math.abs(now - top) <= 1,
    `${message} (expected the content's top at ${top}px)`,
  );

async function openDeleteConfirm(page) {
  await page.locator('tbody').getByRole('button', { name: '删除' }).first().click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).first().waitFor();
}

async function openDrawer(page) {
  await page.getByRole('button', { name: '打开导航' }).click();
  await page.getByRole('dialog').first().waitFor();
}

const modalGone = (page) =>
  poll(
    () => page.evaluate(() => document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length),
    (n) => n === 0,
    'the modal should close',
  );

// --- QA scenes below: every kind of modal the template has, the page around them, and abuse. ---

const TALL = { width: 1280, height: 1100 };

// Popups that may hold the lock: dialogs, alert dialogs, the drawer, menus, select listboxes. Not toasts, which
// Base UI also gives role="dialog".
const overlaysGone = (page) =>
  poll(
    () =>
      page.evaluate(
        () =>
          [
            ...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'),
          ].filter((el) => !el.closest('[class*="toast"]')).length,
      ),
    (n) => n === 0,
    'the popup should close',
  );

// Released: <html> has its own overflow back and <body> was never left clipped.
const unlocked = (page) =>
  poll(
    () =>
      page.evaluate(() =>
        [document.documentElement, document.body].map((el) => getComputedStyle(el).overflowY).join(' '),
      ),
    (s) => s === 'auto visible',
    'the scroll lock should be released',
  );

// The sticky chrome's bottom edge (the block that holds the topbar, and the nav row in the horizontal layout).
const chromeBottom = (page) =>
  page.evaluate(() => {
    let el = document.querySelector('header');
    while (el && getComputedStyle(el).position !== 'sticky') {
      el = el.parentElement;
    }
    return Math.round((el ?? document.querySelector('header')).getBoundingClientRect().bottom);
  });

/** The first table row fully on screen below the sticky chrome, so clicking it doesn't scroll the page. */
async function visibleRow(page, skip = 0) {
  const below = await chromeBottom(page);
  const index = await page.evaluate(
    ({ below, skip }) =>
      [...document.querySelectorAll('tbody tr')].findIndex((tr, i) => {
        const r = tr.getBoundingClientRect();
        return i >= skip && r.top > below + 4 && r.bottom < innerHeight - 4;
      }),
    { below, skip },
  );
  if (index < 0) {
    throw new Error('no table row is fully on screen');
  }
  return page.locator('tbody tr').nth(index);
}

/** The wheel over (x, y) and the scroll keys leave the page where it is. */
async function scrollBlocked(page, pause, top, { x, y, keys = [] }) {
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, 400);
  await pause(400);
  await expectAt(page, top, `the wheel at ${x},${y} should not scroll the page under the popup`);
  for (const key of keys) {
    await page.keyboard.press(key);
    await pause(250);
    await expectAt(page, top, `${key} should not scroll the page under the popup`);
  }
}

/** Opens a popup and closes it again; the page content stays put on screen at each step. */
async function keepsPlace(page, pause, what, { open, during, close }) {
  const top = await contentTop(page);
  await open();
  await expectAt(page, top, `opening ${what} should not move the page`);
  await pause();
  await during?.(top);
  await close();
  await overlaysGone(page);
  await unlocked(page);
  await expectAt(page, top, `closing ${what} should leave the page where it was`);
  await pause(300);
  return top;
}

/** The wheel scrolls the page again (up by default). */
async function wheelScrolls(page, by = -200) {
  const y = await scrollY(page);
  await page.mouse.move(page.viewportSize().width / 2, page.viewportSize().height / 2);
  await page.mouse.wheel(0, by);
  await poll(
    () => scrollY(page),
    (now) => (by < 0 ? now < y - 20 : now > y + 20),
    `the page should scroll again (from ${y})`,
  );
}

const toolbarButton = (page, name) => page.locator('main').getByRole('button', { name }).filter({ hasText: name });
const anyDialog = (page) => page.getByRole('alertdialog').or(page.getByRole('dialog')).first();

// The long form: which section the nav marks current, and which one the scrollspy rule says it should be (the
// first whose bottom is still below the sticky line; the last once the page is scrolled to its end).
const spy = (page) =>
  page.evaluate(() => {
    const sections = [...document.querySelectorAll('[data-page-section]')];
    const line = Number.parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
    const html = document.documentElement;
    const atEnd = html.scrollTop + html.clientHeight >= html.scrollHeight - 1;
    const title = (s) => s.querySelector('[data-section-heading]').textContent;
    const expected = atEnd
      ? title(sections.at(-1))
      : title(sections.find((s) => s.getBoundingClientRect().bottom > line) ?? sections.at(-1));
    // `main nav` is the page's section list; the shell's own navigation lives outside <main>.
    const current = document.querySelector('main nav [aria-current="location"]');
    return { expected, current: current?.firstElementChild?.textContent ?? null };
  });

const sectionTop = (page, title) =>
  page.evaluate((title) => {
    const s = [...document.querySelectorAll('[data-page-section]')].find(
      (el) => el.querySelector('[data-section-heading]').textContent === title,
    );
    return {
      top: Math.round(s.getBoundingClientRect().top),
      margin: Math.round(Number.parseFloat(getComputedStyle(s).scrollMarginTop)),
    };
  }, title);

const landsOn = (page, title) =>
  poll(
    () => sectionTop(page, title),
    ({ top, margin }) => Math.abs(top - margin) <= 2,
    `the page should scroll ${title} up to the sticky line`,
  );

const headerTop = (page) =>
  page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().top));

export default [
  {
    // The orders list scrolled halfway, then a row's delete confirm: the rows stay behind the scrim.
    name: 'delete-confirm-scrolled',
    path: '/orders',
    viewport: SHORT,
    only: 'shot',
    steps: async ({ page }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 400);
      await openDeleteConfirm(page);
    },
  },
  {
    name: 'drawer-scrolled',
    path: '/dashboard',
    viewport: PHONE,
    only: 'shot',
    steps: async ({ page }) => {
      await scrollDown(page, 500);
      await openDrawer(page);
    },
  },
  {
    // Open, try to scroll the page under the dialog, close: the page stays put throughout.
    name: 'delete-confirm-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      const y = await scrollDown(page, 400);
      const top = await contentTop(page);
      await pause();
      await openDeleteConfirm(page);
      await expectAt(page, top, 'opening the dialog should not move the page');
      await pause();
      // The lock still holds: the wheel over the scrim doesn't scroll the page.
      await page.mouse.move(80, 500);
      await page.mouse.wheel(0, 300);
      await pause();
      await expectAt(page, top, 'the page should not scroll under an open dialog');
      await page.keyboard.press('Escape');
      await modalGone(page);
      await expectAt(page, top, 'closing the dialog should leave the page where it was');
      await pause();
      // And the page scrolls again once the dialog is gone.
      await page.mouse.move(640, 300);
      await page.mouse.wheel(0, -200);
      await poll(
        () => scrollY(page),
        (now) => now < y - 50,
        'the page should scroll again after the dialog closes',
      );
    },
  },
  {
    // The phone drawer is a modal too.
    name: 'drawer-keeps-scroll',
    path: '/dashboard',
    viewport: PHONE,
    only: 'record',
    steps: async ({ page, pause }) => {
      await scrollDown(page, 500);
      const top = await contentTop(page);
      await pause();
      await openDrawer(page);
      await expectAt(page, top, 'opening the drawer should not move the page');
      await pause();
      await page.keyboard.press('Escape');
      await modalGone(page);
      await expectAt(page, top, 'closing the drawer should leave the page where it was');
    },
  },

  // --- QA ---
  {
    // The create dialog from the toolbar, then the edit dialog for one checked row.
    name: 'qa-order-form-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 200);
      await pause();
      await keepsPlace(page, pause, 'the create dialog', {
        open: async () => {
          await toolbarButton(page, '新增').click();
          await page.getByRole('dialog', { name: '新增订单' }).waitFor();
        },
        close: () => page.keyboard.press('Escape'),
      });
      await (await visibleRow(page)).getByRole('checkbox').click();
      await keepsPlace(page, pause, 'the edit dialog', {
        open: async () => {
          await toolbarButton(page, '修改').click();
          await page.getByRole('dialog', { name: /编辑订单/ }).waitFor();
        },
        close: () => page.getByRole('dialog').getByRole('button', { name: '取消' }).click(),
      });
      await wheelScrolls(page);
    },
  },
  {
    // A row's detail dialog: the wheel (over the scrim and over the dialog) and the scroll keys do nothing to the
    // page while it's open; after it closes, the keys scroll the page again.
    name: 'qa-order-detail-blocks-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 200);
      await pause();
      await keepsPlace(page, pause, 'the detail dialog', {
        open: async () => {
          await (await visibleRow(page)).getByRole('button', { name: '详情' }).click();
          await page.getByRole('dialog', { name: /^订单 / }).waitFor();
        },
        during: async (top) => {
          await scrollBlocked(page, pause, top, { x: 80, y: 500 });
          const box = await page.getByRole('dialog').boundingBox();
          // Focus on the popup itself (not its close button), so Space is a scroll key rather than a click.
          await page.getByRole('dialog').locator('dl').click();
          await scrollBlocked(page, pause, top, {
            x: box.x + box.width / 2,
            y: box.y + box.height / 2,
            keys: ['PageDown', 'Space', 'End', 'ArrowDown'],
          });
        },
        close: () => page.getByRole('dialog').getByRole('button', { name: '关闭' }).first().click(),
      });
      // Focus is back on the row's eye button: PageDown and Home scroll the page, they don't press it.
      const y = await scrollY(page);
      await page.keyboard.press('PageDown');
      await poll(
        () => scrollY(page),
        (now) => now > y + 20,
        'PageDown should scroll the page after the dialog',
      );
      await pause(400);
      await page.keyboard.press('Home');
      await poll(
        () => scrollY(page),
        (now) => now === 0,
        'Home should scroll the page to the top',
      );
      await pause(400);
      // Space with nothing focused.
      await page.locator('main h1').click();
      await page.keyboard.press('Space');
      await poll(
        () => scrollY(page),
        (now) => now > 20,
        'Space should scroll the page after the dialog',
      );
    },
  },
  {
    // Two rows checked, 删除 in the toolbar: cancel, then confirm for real.
    name: 'qa-batch-delete-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 200);
      const first = await visibleRow(page);
      await first.getByRole('checkbox').click();
      const index = await first.evaluate((tr) => [...tr.parentElement.children].indexOf(tr));
      await (await visibleRow(page, index + 1)).getByRole('checkbox').click();
      await pause();
      await keepsPlace(page, pause, 'the batch delete confirm', {
        open: async () => {
          await toolbarButton(page, '删除').click();
          await anyDialog(page).waitFor();
          const title = await anyDialog(page).getByRole('heading').textContent();
          if (title !== '删除 2 个订单') {
            throw new Error(`expected the confirm for 2 orders, got "${title}"`);
          }
        },
        during: (top) => scrollBlocked(page, pause, top, { x: 80, y: 500 }),
        close: () => anyDialog(page).getByRole('button', { name: '取消' }).click(),
      });
      const top = await contentTop(page);
      await toolbarButton(page, '删除').click();
      await anyDialog(page).waitFor();
      await pause();
      await anyDialog(page).getByRole('button', { name: '删除' }).click();
      await overlaysGone(page);
      await unlocked(page);
      await page.getByText('已删除 2 个订单').waitFor();
      await expectAt(page, top, 'deleting should leave the list where it was');
      await pause();
      await wheelScrolls(page);
    },
  },
  {
    // Base UI's Menu is modal by default: the user menu locks the page too.
    name: 'qa-user-menu-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 300);
      await pause();
      const openMenu = async () => {
        await page.getByRole('button', { name: '用户菜单' }).click();
        await page.getByRole('menu').waitFor();
      };
      await keepsPlace(page, pause, 'the user menu (Esc)', {
        open: openMenu,
        during: (top) => scrollBlocked(page, pause, top, { x: 640, y: 400, keys: ['PageDown', 'End'] }),
        close: () => page.keyboard.press('Escape'),
      });
      await keepsPlace(page, pause, 'the user menu (click outside)', {
        open: openMenu,
        close: () => page.mouse.click(700, 330),
      });
      await wheelScrolls(page);
    },
  },
  {
    // The status filter is a native <select>: no Base UI lock, but it must not move the page either. (Headless
    // Chromium doesn't draw the native popup; the click and Esc still go through.)
    name: 'qa-status-select-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 100);
      const top = await contentTop(page);
      await pause();
      const status = page.getByLabel('状态');
      await status.click();
      await pause();
      await page.keyboard.press('Escape');
      await expectAt(page, top, 'opening and closing the status select should not move the page');
      await status.selectOption({ index: 2 });
      await pause();
      await expectAt(page, top, 'picking a status should not move the page');
      await wheelScrolls(page, 150);
    },
  },
  {
    // Plain scrolling on the long form: the header stays pinned, the scrollspy follows, a click in the section
    // list scrolls there smoothly.
    name: 'qa-sectioned-form-scrollspy',
    path: '/assistant-settings',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('[data-page-section]').first().waitFor();
      await pause();
      const header = await headerTop(page);
      await page.mouse.move(900, 450);
      for (let i = 0; i < 5; i++) {
        await page.mouse.wheel(0, 450);
        await pause(500);
        if ((await headerTop(page)) !== header) {
          throw new Error(`the header should stay pinned at ${header}px, got ${await headerTop(page)}px`);
        }
        await poll(
          () => spy(page),
          ({ expected, current }) => expected === current,
          `the section list should mark the section on screen (scrollY ${await scrollY(page)})`,
        );
      }
      for (const title of ['模型配置', '常规设置', '高级设置']) {
        const nav = page.locator('main nav');
        const from = await scrollY(page);
        await nav.getByRole('button', { name: title }).click();
        // Smooth: several frames between the start and the end, not one jump.
        const seen = new Set();
        for (let i = 0; i < 12; i++) {
          seen.add(await scrollY(page));
          await new Promise((r) => setTimeout(r, 30));
        }
        await landsOn(page, title).catch(async (e) => {
          // The last section may be too short to reach the line: then the page ends at the bottom.
          if (
            title !== '高级设置' ||
            (await page.evaluate(() => scrollY + innerHeight < document.documentElement.scrollHeight - 1))
          ) {
            throw e;
          }
        });
        if (seen.size < 3 && from !== (await scrollY(page))) {
          throw new Error(`the jump to ${title} should be smooth; saw only ${[...seen].join(', ')}`);
        }
        await poll(
          () => spy(page),
          ({ current }) => current === title,
          `${title} should be marked current`,
        );
        await pause();
      }
    },
  },
  {
    // The sticky action bar while the form is dirty, and its discard confirm (an alert dialog) mid-form.
    name: 'qa-sectioned-form-action-bar',
    path: '/assistant-settings',
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('[data-page-section]').first().waitFor();
      await page.getByLabel('助手名称').fill('Koi 小助手 QA');
      await pause(400);
      const bar = () =>
        page.evaluate(() => {
          let el = [...document.querySelectorAll('button')].find((b) => b.textContent === '放弃更改');
          while (el && getComputedStyle(el).position !== 'sticky') {
            el = el.parentElement;
          }
          return el ? { gap: Math.round(innerHeight - el.getBoundingClientRect().bottom) } : null;
        });
      await scrollDown(page, 900);
      await pause(300);
      const pinned = await bar();
      if (!pinned || pinned.gap < 12 || pinned.gap > 20) {
        throw new Error(`the action bar should float 16px above the bottom mid-form, got ${JSON.stringify(pinned)}`);
      }
      const discard = () => page.locator('main').getByRole('button', { name: '放弃更改' }).first().click();
      await keepsPlace(page, pause, 'the discard confirm', {
        open: async () => {
          await discard();
          await anyDialog(page).waitFor();
        },
        during: (top) => scrollBlocked(page, pause, top, { x: 200, y: 300 }),
        close: () => anyDialog(page).getByRole('button', { name: '取消' }).click(),
      });
      const top = await contentTop(page);
      await discard();
      await anyDialog(page).waitFor();
      await pause();
      await anyDialog(page).getByRole('button', { name: '放弃更改' }).click();
      await overlaysGone(page);
      await unlocked(page);
      await expectAt(page, top, 'discarding should leave the page where it was');
      await page.getByText('没有未保存的更改').waitFor();
      await pause();
      await wheelScrolls(page, 2000);
    },
  },
  {
    name: 'qa-horizontal-nav-keeps-scroll',
    path: '/orders',
    viewport: SHORT,
    ui: { navLayout: 'horizontal' },
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      const header = await headerTop(page);
      await scrollDown(page, 200);
      if ((await headerTop(page)) !== header) {
        throw new Error('the two-row header should stay pinned');
      }
      await pause();
      await keepsPlace(page, pause, 'the detail dialog', {
        open: async () => {
          await (await visibleRow(page)).getByRole('button', { name: '详情' }).click();
          await page.getByRole('dialog').waitFor();
        },
        during: (top) => scrollBlocked(page, pause, top, { x: 80, y: 500, keys: ['PageDown'] }),
        close: () => page.keyboard.press('Escape'),
      });
      await keepsPlace(page, pause, 'the user menu', {
        open: async () => {
          await page.getByRole('button', { name: '用户菜单' }).click();
          await page.getByRole('menu').waitFor();
        },
        close: () => page.keyboard.press('Escape'),
      });
      await wheelScrolls(page);
    },
  },
  {
    // Phone: the wheel over the backdrop and over the drawer leaves the page alone; a backdrop tap closes it in
    // place; a link in it navigates and leaves a page that scrolls.
    name: 'qa-phone-drawer',
    path: '/assistant-settings',
    viewport: PHONE,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('[data-page-section]').first().waitFor();
      await scrollDown(page, 900);
      await pause();
      await keepsPlace(page, pause, 'the drawer', {
        open: () => openDrawer(page),
        during: async (top) => {
          await scrollBlocked(page, pause, top, { x: 360, y: 500 });
          await scrollBlocked(page, pause, top, { x: 120, y: 600 });
        },
        close: () => page.mouse.click(370, 420),
      });
      await wheelScrolls(page);
      await openDrawer(page);
      const drawer = page.getByRole('dialog');
      if (!(await drawer.getByRole('link', { name: '仪表盘' }).isVisible())) {
        await drawer.getByRole('button', { name: '概览' }).click();
      }
      await drawer.getByRole('link', { name: '仪表盘' }).click();
      await page.waitForURL(/\/dashboard/);
      await overlaysGone(page);
      await unlocked(page);
      await poll(
        () => scrollY(page),
        (y) => y === 0,
        'the new page should start at the top, as on desktop',
      );
      await pause();
      await wheelScrolls(page, 400);
    },
  },
  {
    // Phone: the long form's section dropdown is a Base UI Select (modal). Picking a section scrolls the page while
    // the popup closes and the lock comes off.
    name: 'qa-phone-section-menu',
    path: '/assistant-settings',
    viewport: PHONE,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('[data-page-section]').first().waitFor();
      await scrollDown(page, 700);
      await pause();
      const top = await contentTop(page);
      await page.getByRole('combobox', { name: '跳转到分区' }).click();
      await page.getByRole('listbox').waitFor();
      await expectAt(page, top, 'opening the section dropdown should not move the page');
      await pause();
      await page.getByRole('option', { name: '权限' }).click();
      await landsOn(page, '权限');
      await unlocked(page);
      await pause();
      await page.getByRole('combobox', { name: '跳转到分区' }).click();
      await page.getByRole('listbox').waitFor();
      await pause(400);
      await page.getByRole('option', { name: '常规设置' }).click();
      await landsOn(page, '常规设置');
      await unlocked(page);
    },
  },
  {
    // A page that fits the window: modals open without moving or resizing anything.
    name: 'qa-short-page-no-shift',
    path: '/orders',
    viewport: TALL,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(9).waitFor();
      const rect = () =>
        page.evaluate(() => {
          const r = document.querySelector('main').getBoundingClientRect();
          return [r.top, r.left, r.width, r.height].map(Math.round).join(',');
        });
      const fits = await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight);
      if (!fits) {
        throw new Error('the scene needs a page that fits the window');
      }
      const before = await rect();
      const same = async (what) => {
        const now = await rect();
        if (now !== before) {
          throw new Error(`${what}: main moved from ${before} to ${now}`);
        }
      };
      await pause();
      await page.locator('tbody tr').nth(2).getByRole('button', { name: '详情' }).click();
      await page.getByRole('dialog').waitFor();
      await pause();
      await same('with the detail dialog open');
      await page.keyboard.press('Escape');
      await overlaysGone(page);
      await same('after the detail dialog');
      await page.getByRole('button', { name: '用户菜单' }).click();
      await page.getByRole('menu').waitFor();
      await pause();
      await same('with the user menu open');
      await page.keyboard.press('Escape');
      await overlaysGone(page);
      await unlocked(page);
      await same('after the user menu');
    },
  },
  {
    // Rapid open / close, and one modal straight after another (the lock is released and taken on timers).
    name: 'qa-rapid-open-close',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 200);
      const top = await contentTop(page);
      const row = await visibleRow(page);
      // Raw mouse clicks at fixed spots, as a hasty user would: a locator click would wait out the closing
      // backdrop and then scroll the button into view itself, which moves the page.
      const center = async (locator) => {
        const b = await locator.boundingBox();
        return [b.x + b.width / 2, b.y + b.height / 2];
      };
      const eye = await center(row.getByRole('button', { name: '详情' }));
      const trash = await center(row.getByRole('button', { name: '删除' }));
      await pause();
      for (let i = 0; i < 6; i++) {
        await page.mouse.click(...eye);
        await page.keyboard.press('Escape');
      }
      await overlaysGone(page);
      await unlocked(page);
      await expectAt(page, top, 'rapid open / close should leave the page where it was');
      await pause();
      // Close one dialog and open the next while the first is still fading out.
      await page.mouse.click(...eye);
      await page.getByRole('dialog').waitFor();
      await pause(400);
      await page.keyboard.press('Escape');
      // The fading backdrop swallows clicks until it's gone: click again until the confirm opens.
      for (let i = 0; i < 10 && !(await anyDialog(page).isVisible()); i++) {
        await page.mouse.click(...trash);
        await pause(60);
      }
      await anyDialog(page).waitFor();
      await expectAt(page, top, 'a second modal straight after the first should not move the page');
      await pause();
      await page.keyboard.press('Escape');
      await overlaysGone(page);
      await unlocked(page);
      await expectAt(page, top, 'after both modals the page should be where it was');
      await wheelScrolls(page);
    },
  },
  {
    name: 'qa-resize-while-open',
    path: '/orders',
    viewport: SHORT,
    only: 'record',
    steps: async ({ page, pause }) => {
      await page.locator('tbody tr').nth(5).waitFor();
      await scrollDown(page, 200);
      await (await visibleRow(page)).getByRole('button', { name: '详情' }).click();
      await page.getByRole('dialog').waitFor();
      await pause();
      for (const size of [
        { width: 1000, height: 600 },
        { width: 700, height: 500 },
        { width: 1280, height: 600 },
      ]) {
        await page.setViewportSize(size);
        await pause();
        // On screen, not scrollY: the inset-scrollbar lock scrolls <body> and leaves scrollY at 0.
        if ((await contentTop(page)) >= 0) {
          throw new Error(`resizing to ${size.width}x${size.height} under the dialog sent the page to the top`);
        }
      }
      // Scroll anchoring moves the page across the narrow layout and back, with or without a dialog (the same
      // resizes with no dialog end at the same spot), so from here on the place to keep is the current one.
      const resized = await contentTop(page);
      await page.keyboard.press('Escape');
      await overlaysGone(page);
      await unlocked(page);
      await expectAt(page, resized, 'closing after the resizes should leave the page where it was');
      await wheelScrolls(page);
    },
  },
];
