// The pure helpers both platforms share. These pin the behaviour the port record used to describe in prose.
// Usage: pnpm test (node --test; Node strips the types, so the helpers must stay free of runtime imports).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/avatar.ts';
import { hasDuplicate } from '../src/collection-editor.ts';
import { dateFormats } from '../src/date-format.ts';
import {
  currentTime,
  hourOptions,
  intersectBounds,
  lastTime,
  minuteOptions,
  nearestTime,
  orderedRange,
  parseDateTimeValue,
  parseDateValue,
  parseTimeValue,
  splitDateTime,
  timeAtHour,
  timeBoundsOn,
  toDateTimeValue,
  toDateValue,
} from '../src/date-time.ts';
import { navPath } from '../src/nav-menu.ts';
import { pageList } from '../src/pagination.ts';
import { createStrings, strings } from '../src/strings.ts';

test('pageList keeps the ends, the current page and its siblings, and marks every gap', () => {
  assert.deepEqual(pageList(1, 1, 1), [1]);
  assert.deepEqual(pageList(1, 5, 1), [1, 2, '…b', 5]);
  assert.deepEqual(pageList(5, 10, 1), [1, '…a', 4, 5, 6, '…b', 10]);
  // A gap of a single page still collapses: legacy behaviour, kept on purpose.
  assert.deepEqual(pageList(4, 10, 1), [1, '…a', 3, 4, 5, '…b', 10]);
  assert.deepEqual(pageList(10, 10, 2), [1, '…a', 8, 9, 10]);
});

test('initials: one CJK or Arabic character, two Latin initials, a mixed name keeps only its lead', () => {
  assert.equal(initials('咕咕'), '咕');
  assert.equal(initials('ليلى الحسيني'), 'ل', 'Arabic letters join, so one initial (ل + ا would read لا)');
  assert.equal(initials('Ada Lovelace'), 'AL');
  assert.equal(initials('ada'), 'A');
  assert.equal(initials('Koi 管理员'), 'K');
  assert.equal(initials('  '), '?');
  assert.equal(initials(undefined), '?');
  assert.equal(initials('𝒜da Byron'), '𝒜B', 'code points, not UTF-16 units');
});

test('createStrings merges shallowly and ignores undefined', () => {
  const t = createStrings({ close: 'Close', optional: undefined });
  assert.equal(t.close, 'Close');
  assert.equal(t.optional, strings.optional);
  assert.equal(createStrings().close, strings.close);
});

test('component copy is Simplified Chinese without emoji', () => {
  for (const [key, value] of Object.entries(strings)) {
    const text = typeof value === 'function' ? String(value(1)) : value;
    assert.doesNotMatch(text, /\p{Extended_Pictographic}/u, `${key} has an emoji`);
  }
});

test('hasDuplicate compares every other entry', () => {
  assert.equal(hasDuplicate(['a', 'b', 'a'], 0), true);
  assert.equal(hasDuplicate(['a', 'b'], 0), false);
  assert.equal(
    hasDuplicate(['A', 'a'], 1, (x, y) => x.toLowerCase() === y.toLowerCase()),
    true,
  );
});

test('navPath walks down to the value, or returns nothing', () => {
  const items = [
    { value: 'home', label: 'Home' },
    { value: 'orders', label: 'Orders', children: [{ value: 'orders/list', label: 'List' }] },
  ];
  assert.deepEqual(navPath(items, 'orders/list'), ['orders', 'orders/list']);
  assert.deepEqual(navPath(items, 'home'), ['home']);
  assert.deepEqual(navPath(items, 'missing'), []);
  assert.deepEqual(navPath(items, undefined), []);
});

test('date values round-trip in local time and reject days that do not exist', () => {
  assert.equal(toDateValue(parseDateValue('2026-10-07') as Date), '2026-10-07');
  assert.equal(toDateValue(parseDateValue('0050-01-01') as Date), '0050-01-01', 'not 1950');
  assert.equal(toDateValue(parseDateValue('2024-02-29') as Date), '2024-02-29');
  for (const bad of ['2026-02-30', '2026-13-01', '2026-1-1', '', null, undefined, '2026-10-07T09:30']) {
    assert.equal(parseDateValue(bad), null, String(bad));
  }
  assert.equal(toDateTimeValue(parseDateTimeValue('2026-10-07T09:30') as Date), '2026-10-07T09:30');
});

test('a time is 24-hour HH:mm, and a zoned date-time is not a wall-clock value', () => {
  assert.deepEqual(parseTimeValue('09:30'), { hour: 9, minute: 30 });
  for (const bad of ['24:00', '9:30', '09:60', '09:30:15']) {
    assert.equal(parseTimeValue(bad), null, bad);
  }
  assert.deepEqual(splitDateTime('2026-10-07T09:30'), { date: '2026-10-07', time: '09:30' });
  assert.equal(splitDateTime('2026-10-07T09:30Z'), null);
  assert.equal(splitDateTime('2026-10-07'), null);
});

test('time options: hours with no minute left are disabled, and a value off the step stays listed', () => {
  const open = hourOptions({ min: '09:30', max: '18:00' })
    .filter((o) => !o.disabled)
    .map((o) => o.value);
  assert.equal(open[0], '09');
  assert.equal(open.at(-1), '18');
  assert.deepEqual(
    minuteOptions('09', { min: '09:30' }, 15).map((o) => [o.value, o.disabled]),
    [
      ['00', true],
      ['15', true],
      ['30', false],
      ['45', false],
    ],
  );
  assert.deepEqual(
    minuteOptions('09', {}, 30, '07').map((o) => o.value),
    ['00', '07', '30'],
  );
  assert.equal(minuteOptions('09', {}).length, 60);
});

test('picking an hour keeps the minute, or moves it to the nearest one allowed', () => {
  assert.equal(timeAtHour('10', '45', {}), '10:45');
  assert.equal(timeAtHour('10', undefined, {}), '10:00');
  assert.equal(timeAtHour('09', '10', { min: '09:30' }), '09:30');
  assert.equal(timeAtHour('18', '45', { max: '18:00' }), '18:00');
  assert.equal(timeAtHour('08', '45', { min: '09:30' }), undefined);
  assert.equal(nearestTime('08:00', { min: '09:20' }, 15), '09:30');
  assert.equal(nearestTime('23:45', { max: '18:10' }, 15), '18:00');
  assert.equal(nearestTime('12:00', { min: '09:00', max: '18:00' }), '12:00');
});

test('range helpers: order, the last choice of a day, bounds on one day', () => {
  assert.deepEqual(orderedRange('2026-10-14', '2026-10-07'), { start: '2026-10-07', end: '2026-10-14' });
  assert.equal(lastTime(), '23:59');
  assert.equal(lastTime(15), '23:45');
  assert.equal(currentTime(new Date(2026, 9, 7, 9, 44), 15), '09:30');
  const bounds = { min: '2026-10-07T09:30', max: '2026-10-14T18:00' };
  assert.deepEqual(timeBoundsOn('2026-10-07', bounds), { min: '09:30', max: undefined });
  assert.deepEqual(timeBoundsOn('2026-10-10', bounds), { min: undefined, max: undefined });
  assert.deepEqual(intersectBounds({ min: '09:00' }, { min: '10:00', max: '18:00' }), { min: '10:00', max: '18:00' });
});

test("dateFormats writes dates the language's way, on the 24-hour clock and the Gregorian calendar", () => {
  const d = new Date(2026, 9, 7, 9, 5);
  const zh = dateFormats('zh-CN');
  assert.equal(zh.date(d), '2026年10月7日');
  assert.equal(zh.dateTime(d), '2026年10月7日 09:05');
  assert.equal(zh.monthYear(d), '2026年10月');
  assert.equal(zh.day(d), '7', 'not 7日');
  assert.equal(zh.weekday(d), '三');
  assert.equal(zh.yearFirst, true);
  const en = dateFormats('en');
  assert.equal(en.date(d), 'Oct 7, 2026');
  assert.equal(en.time(d), '09:05', 'no AM/PM');
  assert.equal(en.weekday(d), 'Wed', 'T is both Tuesday and Thursday');
  assert.equal(en.yearFirst, false);
  assert.match(dateFormats('th-TH').year(d), /2026/, 'not the Buddhist 2569');
  assert.equal(dateFormats('ar-EG').twoDigits('09'), '٠٩');
  assert.equal(dateFormats('de-DE').weekStart, 1);
  assert.equal(dateFormats('en-US').weekStart, 0);
  assert.equal(dateFormats('en'), dateFormats('en'), 'built once');
});

test('a range writes once what its two ends share', () => {
  const start = new Date(2026, 9, 7, 9);
  const zh = dateFormats('zh-CN');
  assert.equal(zh.dateRange(start, new Date(2026, 9, 14)), '2026年10月7日 – 10月14日');
  assert.equal(zh.dateRange(start, new Date(2027, 0, 4)), '2026年10月7日 – 2027年1月4日');
  assert.equal(zh.dateTimeRange(start, new Date(2026, 9, 14, 18)), '2026年10月7日 09:00 – 10月14日 18:00');
  assert.equal(zh.dateTimeRange(start, new Date(2026, 9, 7, 18)), '2026年10月7日 09:00 – 18:00');
  assert.equal(
    dateFormats('en').dateRange(start, new Date(2026, 9, 14)),
    'Oct 7, 2026 – Oct 14, 2026',
    'a year at the end of a date stays: without it the end would read as part of the start',
  );
});
