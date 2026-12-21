// The Admin template's translations. tsc already rejects a missing or misspelled key (`Catalog` in
// src/locales/catalog.ts); this covers what types can't see: placeholders, plural forms per language, copy left
// untranslated, and UI text still written straight into a component instead of the catalog.
// Usage: pnpm test (node --test; Node strips the types, which is why the catalog files have no runtime imports).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { strings as koiStrings } from '../../../packages/core/src/strings.ts';

const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const LOCALES = join(SRC, 'locales');
const SOURCE = 'zh-CN';
const TRANSLATIONS = ['en', 'de-DE', 'ar'];
const PLURAL = /^(.*)_(zero|one|two|few|many|other)$/;
const PLACEHOLDER = /\{\{\s*([\w.]+)\s*(?:,[^}]*)?\}\}/g;
const CJK = /[㐀-鿿＀-￯　-〿]/;

type Tree = { [key: string]: unknown };

/** One language's catalog, assembled the way resources.ts does: each area file's single export under its name. */
async function load(language: string): Promise<Tree> {
  const tree: Tree = {};
  for (const file of readdirSync(join(LOCALES, language)).filter((f) => f.endsWith('.ts'))) {
    const module = (await import(pathToFileURL(join(LOCALES, language, file)).href)) as Tree;
    const names = Object.keys(module);
    assert.equal(names.length, 1, `${language}/${file} must export exactly one area`);
    tree[names[0]] = module[names[0]];
  }
  return tree;
}

/** `a.b.c` → leaf. Arrays (page search keywords) are one leaf: each language lists its own words, as many as it needs. */
function leaves(value: unknown, prefix = '', out = new Map<string, string | string[]>()) {
  if (typeof value === 'string' || Array.isArray(value)) {
    out.set(prefix, value as string | string[]);
    return out;
  }
  assert.ok(typeof value === 'object' && value !== null, `${prefix}: unexpected ${typeof value}`);
  for (const [key, child] of Object.entries(value)) {
    leaves(child, prefix ? `${prefix}.${key}` : key, out);
  }
  return out;
}

const placeholders = (text: string) => new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]));
// `<Trans components={{ tech: <TechText /> }}>` tags: a translation that drops one loses what it wraps (an order id
// stops being isolated from the text around it), so every form uses the same tags. How often may differ: word order
// can split a sentence around an inline control into more or fewer runs.
const tags = (text: string) => sorted(new Set([...text.matchAll(/<\/?([A-Za-z][\w-]*)\/?>/g)].map((m) => m[1])));
const sorted = (set: Set<string>) => [...set].sort().join(', ');

const source = leaves(await load(SOURCE));
const translations = new Map<string, Map<string, string | string[]>>();
for (const language of TRANSLATIONS) {
  translations.set(language, leaves(await load(language)));
}

test('the source keys every count as `<base>_other`, so the other languages can add their plural forms', () => {
  const problems = [...source]
    .filter(([key, text]) => typeof text === 'string' && placeholders(text).has('count') && !key.endsWith('_other'))
    .map(([key]) => key);
  assert.deepEqual(problems, []);
});

test('the koi area covers every string Koi writes', () => {
  const koi = [...source.keys()].filter((key) => key.startsWith('koi.')).map((key) => key.slice(4));
  assert.deepEqual(koi.sort(), Object.keys(koiStrings).sort());
});

for (const language of TRANSLATIONS) {
  const target = translations.get(language) ?? new Map();
  const categories = new Intl.PluralRules(language).resolvedOptions().pluralCategories as string[];

  test(`${language} has exactly the source keys, plus its own plural forms`, () => {
    const missing = [...source.keys()].filter((key) => !target.has(key));
    const extra = [...target.keys()].filter((key) => {
      if (source.has(key)) {
        return false;
      }
      const plural = key.match(PLURAL);
      return !(plural && source.has(`${plural[1]}_other`) && categories.includes(plural[2]));
    });
    assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  });

  test(`${language} gives every count all of its CLDR plural categories (${categories.join(', ')})`, () => {
    const problems: string[] = [];
    for (const key of source.keys()) {
      const base = key.match(PLURAL)?.[1];
      if (!key.endsWith('_other') || base === undefined) {
        continue;
      }
      for (const category of categories) {
        if (!target.has(`${base}_${category}`)) {
          problems.push(`${base}_${category}`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });

  test(`${language} keeps every placeholder and <Trans> tag`, () => {
    const problems: string[] = [];
    for (const [key, text] of target) {
      if (typeof text !== 'string') {
        continue;
      }
      const plural = key.match(PLURAL);
      const sourceText = source.get(key) ?? (plural ? source.get(`${plural[1]}_other`) : undefined);
      if (typeof sourceText !== 'string') {
        continue;
      }
      const want = placeholders(sourceText);
      const have = placeholders(text);
      // A plural form may leave the number out where the word says it ("one order", Arabic's dual); nothing else may.
      const isForm = plural !== null && plural[2] !== 'other';
      const ok = isForm
        ? [...have].every((name) => want.has(name)) && [...want].every((name) => name === 'count' || have.has(name))
        : sorted(have) === sorted(want);
      if (!ok) {
        problems.push(`${key}: has {${sorted(have)}}, source has {${sorted(want)}}`);
      }
      if (tags(text) !== tags(sourceText)) {
        problems.push(`${key}: has tags [${tags(text)}], source has [${tags(sourceText)}]`);
      }
    }
    assert.deepEqual(problems, []);
  });

  test(`${language} leaves no copy untranslated or empty`, () => {
    const problems: string[] = [];
    for (const [key, value] of target) {
      for (const text of Array.isArray(value) ? value : [value]) {
        if (text.trim() === '') {
          problems.push(`${key}: empty`);
        } else if (CJK.test(text)) {
          problems.push(`${key}: ${text}`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });
}

/**
 * UI text lives in the catalog. Comments may be Chinese, and so may the mock API's data (names, products, the demo
 * assistant's settings): that's content a server would send, shown as it is in every language.
 */
test('no Chinese UI text is left in a component', () => {
  const problems: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!['locales', 'mock'].includes(entry.name)) {
          walk(path);
        }
      } else if (/\.tsx?$/.test(entry.name) && entry.name !== 'routeTree.gen.ts') {
        let inBlock = false;
        for (const [index, raw] of readFileSync(path, 'utf8').split('\n').entries()) {
          // `i18n-ignore: <why>` keeps a line that is Chinese on purpose (中文 as the language's own name).
          let line = raw.includes('i18n-ignore') ? '' : raw;
          if (inBlock) {
            const end = line.indexOf('*/');
            if (end === -1) {
              continue;
            }
            line = line.slice(end + 2);
            inBlock = false;
          }
          // A comment opens at the line's start or after whitespace or `{`; `accept="image/*"` does neither.
          line = line.replace(/(^|[\s{])\/\*.*?\*\//g, '$1');
          const open = line.search(/(^|[\s{])\/\*/);
          if (open !== -1) {
            line = line.slice(0, open);
            inBlock = true;
          }
          // A line comment starts the line or follows whitespace; `https://` does neither. JSX comments too.
          line = line.replace(/(^|\s)\/\/.*$/, '$1').replace(/\{\/\*.*?\*\/\}/g, '');
          if (CJK.test(line)) {
            problems.push(`${path.slice(SRC.length)}:${index + 1}: ${raw.trim()}`);
          }
        }
      }
    }
  };
  walk(SRC);
  assert.equal(problems.length, 0, `Move this text into src/locales:\n${problems.join('\n')}`);
});
