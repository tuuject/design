// Flows of the six date and time pickers for `pnpm record date-time-pickers`: pointer, keyboard, typing a time, what
// commits and what discards, limits, and the phone layout. Each step asserts what docs/spec/components/DatePicker.md
// and its five siblings promise, so a regression fails the run.
import { fileURLToPath } from 'node:url';

const out = process.env.KOI_RECORD_OUT || fileURLToPath(new URL('../../../.temp/recordings', import.meta.url));
const theme = process.env.KOI_THEME === 'dark' ? 'dark' : 'light';

// A still of a state worth looking at next to the video, once its transitions are over.
async function shot(page, name) {
  await new Promise((r) => setTimeout(r, 350));
  await page.screenshot({ path: `${out}/date-time-pickers-${name}_${theme}.png` });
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

/** Every flow happens on Tuesday 2026-10-20 at 09:41, and records what the story's `onChange` receives. */
async function begin(page) {
  page.setDefaultTimeout(3000);
  await page.clock.setFixedTime(new Date(2026, 9, 20, 9, 41));
  await page.evaluate(() => {
    window.koiChanges = [];
    window.__STORYBOOK_ADDONS_CHANNEL__.on('storybook/actions/action-event', (e) => {
      if (e.data.name === 'onChange') {
        window.koiChanges.push(e.data.args[0]);
      }
    });
  });
}

const expectChanges = (page, values) =>
  poll(
    () => page.evaluate(() => window.koiChanges),
    (got) => JSON.stringify(got) === JSON.stringify(values),
    `onChange should have received ${JSON.stringify(values)}`,
  );

const trigger = (page) => page.locator('#storybook-root').getByRole('combobox').first();
const panel = (page) => page.getByRole('dialog');
const button = (page, name) => panel(page).getByRole('button', { name, exact: true });
/** A day's button, by its accessible name: "2026年10月7日星期三". */
const day = (page, date) => panel(page).getByRole('button', { name: new RegExp(`^${date}星期`) });
const column = (page, name, nth = 0) => panel(page).getByRole('listbox', { name, exact: true }).nth(nth);
const chosen = (page, name, nth = 0) => column(page, name, nth).locator('[aria-selected=true]');

const expectText = (page, text) =>
  poll(
    () => trigger(page).textContent(),
    (got) => got === text,
    `the trigger should read ${text}`,
  );

const expectTime = (page, hour, minute, nth = 0) =>
  poll(
    async () => [await chosen(page, '时', nth).allTextContents(), await chosen(page, '分', nth).allTextContents()],
    ([h, m]) => h.join() === hour && m.join() === minute,
    `the time columns should be at ${hour}:${minute}`,
  );

/** The chosen hour or minute is inside its column, not scrolled out of it. */
const expectInView = (page, name, nth = 0) =>
  poll(
    async () => {
      const [list, option] = await Promise.all([
        column(page, name, nth).boundingBox(),
        chosen(page, name, nth).boundingBox(),
      ]);
      return { top: option.y - list.y, bottom: list.y + list.height - option.y - option.height };
    },
    ({ top, bottom }) => top >= 0 && bottom >= 0,
    `the chosen option of ${name} should be in view`,
  );

const focused = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a?.getAttribute('aria-label') ?? a?.textContent;
  });

const expectFocus = (page, match, message) =>
  poll(
    () => focused(page),
    (got) => (match instanceof RegExp ? match.test(got) : got === match),
    message,
  );

async function expectOpen(page) {
  await panel(page).waitFor({ timeout: 2000 });
}

/** The panel is gone and the focus is back on the trigger. */
async function expectClosed(page) {
  await panel(page).waitFor({ state: 'detached', timeout: 2000 });
  await poll(
    () => trigger(page).evaluate((el) => el === document.activeElement),
    Boolean,
    'focus should return to the trigger',
  );
}

/** The picked days as `start:7 middle:8 end:9`, blank cells left out. */
const range = (page) =>
  panel(page)
    .locator('td[data-koi-range]')
    .evaluateAll((cells) => cells.map((c) => `${c.dataset.koiRange}:${c.textContent}`).join(' '));

const expectRange = (page, text) =>
  poll(
    () => range(page),
    (got) => got === text,
    `the picked days should be ${text}`,
  );

export default [
  {
    // Opens on this month, a click picks the day and closes.
    name: 'date-click',
    story: 'components-datepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectText(page, '选择日期');
      await trigger(page).click();
      await expectOpen(page);
      await expectFocus(page, /^2026年10月20日/, 'focus should start on today');
      await pause();
      await button(page, '下个月').click();
      await pause(400);
      await button(page, '上个月').click();
      await pause(400);
      await day(page, '2026年10月15日').click();
      await expectClosed(page);
      await expectText(page, '2026年10月15日');
      await expectChanges(page, ['2026-10-15']);
      // The day already chosen is a choice too: it closes, and stays.
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月15日').click();
      await expectClosed(page);
      await expectText(page, '2026年10月15日');
    },
  },
  {
    // The same without a pointer; Esc leaves the value alone.
    name: 'date-keyboard',
    story: 'components-datepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await expectOpen(page);
      await expectFocus(page, /^2026年10月20日/, 'focus should start on today');
      await pause();
      await page.keyboard.press('ArrowRight');
      await expectFocus(page, /^2026年10月21日/, '→ should move a day');
      await page.keyboard.press('ArrowDown');
      await expectFocus(page, /^2026年10月28日/, '↓ should move a week');
      await page.keyboard.press('ArrowDown');
      await expectFocus(page, /^2026年11月4日/, '↓ should go on into the next month');
      await page.keyboard.press('PageDown');
      await expectFocus(page, /^2026年12月4日/, 'PageDown should move a month');
      await pause();
      await page.keyboard.press('Escape');
      await expectClosed(page);
      await expectChanges(page, []);
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectFocus(page, /^2026年10月20日/, 'reopening should start over');
      await page.keyboard.press('Home');
      await expectFocus(page, /^2026年10月19日/, 'Home should go to Monday');
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectChanges(page, ['2026-10-19']);
    },
  },
  {
    // The year and month lists, and a value cleared.
    name: 'date-jump-and-clear',
    story: 'components-datepicker--open',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      await panel(page).getByRole('combobox', { name: '年' }).selectOption('2000');
      await pause(400);
      await panel(page).getByRole('combobox', { name: '月' }).selectOption({ label: '2月' });
      await day(page, '2000年2月29日').waitFor();
      await pause();
      await day(page, '2000年2月29日').click();
      await expectClosed(page);
      await expectText(page, '2000年2月29日');
      await trigger(page).click();
      await day(page, '2000年2月29日').waitFor();
      await pause(400);
      await button(page, '清除').click();
      await expectClosed(page);
      await expectText(page, '选择日期');
      await expectChanges(page, ['2000-02-29', null]);
    },
  },
  {
    // Days out of bounds and days taken out don't answer.
    name: 'date-limits',
    story: 'components-datepicker--limits',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      for (const date of ['2026年10月5日', '2026年10月17日']) {
        await day(page, date).click({ force: true });
        await pause(300);
        await expectOpen(page);
      }
      await expectChanges(page, []);
      await day(page, '2026年10月6日').click();
      await expectClosed(page);
      await expectChanges(page, ['2026-10-06']);
    },
  },
  {
    // The range follows the pointer after the first click; the second can come before it.
    name: 'date-range',
    story: 'components-daterangepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月14日').click();
      await expectRange(page, 'only:14');
      await day(page, '2026年10月17日').hover();
      await expectRange(page, 'start:14 middle:15 middle:16 end:17');
      await pause(400);
      await day(page, '2026年10月12日').hover();
      await expectRange(page, 'start:12 middle:13 end:14');
      await shot(page, 'date-range-preview');
      await expectChanges(page, []);
      await day(page, '2026年10月12日').click();
      await expectClosed(page);
      await expectText(page, '2026年10月12日 – 10月14日');
      await expectChanges(page, [{ start: '2026-10-12', end: '2026-10-14' }]);
      // Half a range is dropped.
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年11月3日').click();
      await pause(400);
      await page.keyboard.press('Escape');
      await expectClosed(page);
      await expectText(page, '2026年10月12日 – 10月14日');
    },
  },
  {
    // A range by keyboard, across two months.
    name: 'date-range-keyboard',
    story: 'components-daterangepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectFocus(page, /^2026年10月20日/, 'focus should start on today');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expectRange(page, 'only:27');
      await page.keyboard.press('ArrowDown');
      await expectFocus(page, /^2026年11月3日/, '↓ should go on into the second month');
      await expectRange(page, 'start:27 middle:28 middle:29 middle:30 middle:31 middle:1 middle:2 end:3');
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectChanges(page, [{ start: '2026-10-27', end: '2026-11-03' }]);
    },
  },
  {
    // Four digits and Enter.
    name: 'time-typing',
    story: 'components-timepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectFocus(page, '时', 'focus should start on the hours');
      await page.keyboard.type('18', { delay: 200 });
      await expectFocus(page, '分', 'a finished hour should move on to the minutes');
      await page.keyboard.type('05', { delay: 200 });
      await expectTime(page, '18', '05');
      await pause();
      await expectChanges(page, []);
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectText(page, '18:05');
      await expectChanges(page, ['18:05']);
      // The focus moves on while the minutes are still gliding to 00; they have to arrive.
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await page.keyboard.type('1100', { delay: 80 });
      await expectTime(page, '11', '00');
      await pause();
      await expectInView(page, '时');
      await expectInView(page, '分');
    },
  },
  {
    // A time past `max` changes nothing, and Enter right after it doesn't confirm; holding Enter opens only once.
    name: 'time-refused',
    story: 'components-timepicker--limits',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      await column(page, '时').focus();
      await page.keyboard.type('2015', { delay: 120 });
      await page.keyboard.press('Enter');
      await pause(400);
      await expectOpen(page);
      await expectTime(page, '09', '30');
      // An arrow key is a choice of its own, so Enter counts again.
      await page.keyboard.type('20', { delay: 120 });
      await page.keyboard.press('ArrowDown');
      await expectTime(page, '10', '30');
      // 12:20 isn't on the step: the hour counts, the minute stays.
      await page.keyboard.type('1220', { delay: 120 });
      await expectTime(page, '12', '30');
      await new Promise((r) => setTimeout(r, 1000));
      await page.keyboard.type('45', { delay: 120 });
      await expectTime(page, '12', '45');
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectChanges(page, ['12:45']);
      for (let i = 0; i < 6; i++) {
        await page.keyboard.down('Enter');
      }
      await page.keyboard.up('Enter');
      await expectOpen(page);
      await expectChanges(page, ['12:45']);
    },
  },
  {
    // Arrows, the pointer, "此刻", and a click outside.
    name: 'time-pointer',
    story: 'components-timepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await trigger(page).click();
      await expectOpen(page);
      await column(page, '时').getByRole('option', { name: '11' }).click();
      await expectTime(page, '11', '00');
      await page.keyboard.press('ArrowDown');
      await expectTime(page, '12', '00');
      await pause(400);
      await column(page, '分').getByRole('option', { name: '04' }).click();
      await expectTime(page, '12', '04');
      await pause(400);
      await page.mouse.click(900, 700);
      await panel(page).waitFor({ state: 'detached' });
      await expectChanges(page, []);
      await trigger(page).click();
      await expectOpen(page);
      await pause(400);
      await button(page, '此刻').click();
      await expectClosed(page);
      await expectChanges(page, ['09:41']);
    },
  },
  {
    // Overnight, the end may come before the start on the clock.
    name: 'time-range-overnight',
    story: 'components-timerangepicker--overnight',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      await panel(page).getByText('次日').waitFor();
      await column(page, '时', 1).focus();
      await page.keyboard.type('2330', { delay: 200 });
      await expectTime(page, '23', '30', 1);
      await poll(
        () => panel(page).getByText('次日').count(),
        (n) => n === 0,
        '23:30 is the same day as 22:00',
      );
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectText(page, '22:00 – 23:30');
      await expectChanges(page, [{ start: '22:00', end: '23:30' }]);
    },
  },
  {
    // Within a day, a start past the end takes the end with it.
    name: 'time-range',
    story: 'components-timerangepicker--open',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      await column(page, '时', 0).focus();
      await page.keyboard.type('2015', { delay: 200 });
      await expectTime(page, '20', '15', 0);
      await expectTime(page, '20', '15', 1);
      await pause();
      await button(page, '确定').click();
      await expectClosed(page);
      await expectChanges(page, [{ start: '20:15', end: '20:15' }]);
    },
  },
  {
    // A day, then a time, then "确定"; a click outside keeps the old value.
    name: 'date-time',
    story: 'components-datetimepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月23日').click();
      await expectTime(page, '00', '00');
      await pause(400);
      await column(page, '时').focus();
      await page.keyboard.type('1430', { delay: 200 });
      await expectTime(page, '14', '30');
      await shot(page, 'date-time-chosen');
      await expectChanges(page, []);
      await button(page, '确定').click();
      await expectClosed(page);
      await expectText(page, '2026年10月23日 14:30');
      await expectChanges(page, ['2026-10-23T14:30']);
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月1日').click();
      await pause(400);
      await page.mouse.click(900, 700);
      await panel(page).waitFor({ state: 'detached' });
      await expectText(page, '2026年10月23日 14:30');
    },
  },
  {
    // Whole days first, then the times; on one day the end stays after the start.
    name: 'date-time-range',
    story: 'components-datetimerangepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月22日').click();
      await poll(() => button(page, '确定').isDisabled(), Boolean, 'half a range should not be confirmable');
      await day(page, '2026年10月22日').click();
      await expectTime(page, '00', '00', 0);
      await expectTime(page, '23', '59', 1);
      await pause(400);
      await column(page, '时', 0).focus();
      await page.keyboard.type('0900', { delay: 200 });
      await column(page, '时', 1).focus();
      await page.keyboard.type('1800', { delay: 200 });
      await expectTime(page, '18', '00', 1);
      await shot(page, 'date-time-range-one-day');
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectText(page, '2026年10月22日 09:00 – 18:00');
      await expectChanges(page, [{ start: '2026-10-22T09:00', end: '2026-10-22T18:00' }]);
    },
  },
  {
    // A Field's label opens the picker, and a failed validation lands on it.
    name: 'in-a-field',
    story: 'components-datepicker--in-field',
    steps: async ({ page, pause }) => {
      await begin(page);
      await page.getByRole('combobox', { name: '出生日期' }).first().waitFor();
      await page.getByText('出生日期', { exact: true }).first().click();
      await expectOpen(page);
      await pause(400);
      await page.keyboard.press('Escape');
      await expectClosed(page);
      const required = page.locator('input[required]');
      await required.evaluate((el) => el.reportValidity());
      await poll(
        () => page.evaluate(() => document.activeElement?.getAttribute('aria-required')),
        (got) => got === 'true',
        'a missing required date should focus its trigger',
      );
      await pause();
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await day(page, '2026年10月9日').click();
      await poll(() => required.evaluate((el) => el.checkValidity()), Boolean, 'a picked date should satisfy required');
    },
  },
  {
    // Both times typed, without a pointer: Tab goes from the start's minutes to the end's hours.
    name: 'time-range-keyboard',
    story: 'components-timerangepicker--playground',
    steps: async ({ page, pause }) => {
      await begin(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectFocus(page, '时', 'focus should start on the hours');
      await page.keyboard.type('0930', { delay: 200 });
      await expectTime(page, '09', '30', 0);
      await poll(() => button(page, '确定').isDisabled(), Boolean, 'a start alone should not be confirmable');
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await pause(400);
      await page.keyboard.press('Tab');
      await page.keyboard.type('1845', { delay: 200 });
      await expectTime(page, '18', '45', 1);
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectText(page, '09:30 – 18:45');
      await expectChanges(page, [{ start: '09:30', end: '18:45' }]);
    },
  },
  {
    // On the first and last day the bounds reach into the hours and minutes, and take a time outside them along.
    name: 'date-time-limits',
    story: 'components-datetimepicker--limits',
    steps: async ({ page, pause }) => {
      await begin(page);
      await expectOpen(page);
      await column(page, '时').focus();
      await page.keyboard.press('Home');
      await expectTime(page, '09', '30');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Home');
      await expectTime(page, '09', '15');
      await pause(400);
      await day(page, '2026年10月19日').click();
      await column(page, '时').focus();
      await page.keyboard.press('End');
      await expectTime(page, '23', '15');
      await pause(400);
      await day(page, '2026年10月20日').click();
      await expectTime(page, '18', '00');
      await column(page, '分').focus();
      await page.keyboard.press('End');
      await expectTime(page, '18', '00');
      await pause();
      await page.keyboard.press('Enter');
      await expectClosed(page);
      await expectChanges(page, ['2026-10-20T18:00']);
    },
  },
  {
    // Tab walks the panel and leaves it for the next field, which drops the choice; Shift+Tab comes back.
    name: 'tab-out',
    story: 'components-datetimepicker--in-field',
    steps: async ({ page, pause }) => {
      const onNextField = () => page.evaluate(() => document.activeElement?.getAttribute('aria-required') === 'true');
      await begin(page);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await expectOpen(page);
      await expectFocus(page, /^2026年10月20日/, 'focus should start on today');
      await page.keyboard.press('Enter');
      for (const stop of ['时', '分', '此刻', '确定']) {
        await page.keyboard.press('Tab');
        await expectFocus(page, stop, `Tab should reach ${stop}`);
        await pause(300);
      }
      await page.keyboard.press('Tab');
      await panel(page).waitFor({ state: 'detached' });
      await poll(onNextField, Boolean, 'Tab should leave for the next field');
      await pause(400);
      await page.keyboard.press('Shift+Tab');
      await expectClosed(page);
      await expectText(page, '选择日期和时间');
      await expectChanges(page, []);
    },
  },
  {
    // A read-only picker takes focus and a disabled one doesn't; neither opens.
    name: 'read-only-and-disabled',
    story: 'components-daterangepicker--states',
    steps: async ({ page, pause }) => {
      await begin(page);
      const triggers = page.locator('#storybook-root').getByRole('combobox');
      const isFocused = (n) => triggers.nth(n).evaluate((el) => el === document.activeElement);
      const expectShut = async (message) => {
        await pause(300);
        await poll(
          () => panel(page).count(),
          (n) => n === 0,
          message,
        );
      };
      const readOnly = 3;
      await triggers.nth(readOnly).click();
      await expectShut('a click should not open a read-only picker');
      await poll(() => isFocused(readOnly), Boolean, 'a read-only picker should take focus');
      for (const key of ['Enter', 'Space', 'ArrowDown']) {
        await page.keyboard.press(key);
        await expectShut(`${key} should not open a read-only picker`);
      }
      for (const n of [4, 5]) {
        await triggers.nth(n).click({ force: true });
        await expectShut('a click should not open a disabled picker');
      }
      await triggers.nth(readOnly).focus();
      await page.keyboard.press('Tab');
      for (const n of [4, 5]) {
        await poll(
          () => isFocused(n),
          (yes) => !yes,
          'Tab should skip a disabled picker',
        );
      }
      await expectChanges(page, []);
    },
  },
  {
    // On a phone: one month, the times under it, everything inside the viewport.
    name: 'phone',
    story: 'components-datetimerangepicker--playground',
    viewport: { width: 390, height: 844 },
    steps: async ({ page, pause }) => {
      await begin(page);
      await trigger(page).click();
      await expectOpen(page);
      await day(page, '2026年10月21日').click();
      await day(page, '2026年10月24日').click();
      await expectRange(page, 'start:21 middle:22 middle:23 end:24');
      await pause(400);
      await column(page, '时', 0).getByRole('option', { name: '02' }).click();
      await expectTime(page, '02', '00', 0);
      const box = await panel(page).boundingBox();
      if (box.x < 0 || box.y < 0 || box.x + box.width > 390 || box.y + box.height > 844) {
        throw new Error(`the panel should fit a phone; got ${JSON.stringify(box)}`);
      }
      await pause(400);
      await button(page, '确定').click();
      await expectClosed(page);
      await expectChanges(page, [{ start: '2026-10-21T02:00', end: '2026-10-24T23:59' }]);
    },
  },
];
