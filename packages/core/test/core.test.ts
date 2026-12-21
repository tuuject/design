// The pure helpers both platforms share. These pin the behaviour the port record used to describe in prose.
// Usage: pnpm test (node --test; Node strips the types, so the helpers must stay free of runtime imports).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/avatar.ts';
import { hasDuplicate } from '../src/collection-editor.ts';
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
    const text = typeof value === 'function' ? String(value(1, 2)) : value;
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
