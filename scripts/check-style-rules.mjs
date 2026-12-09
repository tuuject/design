// Fails when component styles or copy break one of Koi's design invariants that a regex can see. Each rule used to be
// prose in AGENTS.md / docs/spec/README.md; the allow-comment of a rule exempts one line and should say why.
// Usage: node scripts/check-style-rules.mjs [dir…]   (default: packages/react/src apps/admin/src)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, normalize } from 'node:path';

const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['packages/react/src', 'apps/admin/src'];
const GLOBAL_CSS = normalize('packages/react/src/global-css.ts');

// Which recipes may lift something off the page, by shadow token. A button is never one of them (its press ripple is
// a transition on a raw spread, not a shadow token); `raised` is the current tab and the Switch thumb only; `float`
// is for what floats over the page.
const SHADOW_OWNERS = {
  raised: ['tabs.ts', 'switch.ts'],
  float: [
    'dialog.ts',
    'drawer.ts',
    'toast.ts',
    'command-palette.ts',
    'floating-panel.ts',
    'select.ts',
    'collection-editor.ts',
  ],
};
// `{guard ? <Tag …>{node}</Tag>` or `{guard && <Tag …>{node}</Tag>}` on one line: a wrapper that only holds `node`.
const SLOT_GUARD = /\{\s*([^{}]+?)\s*(?:\?|&&)\s*\(?\s*<([\w.]+)\b[^>]*>\s*\{\s*([A-Za-z_$][\w$.]*)\s*\}\s*<\/\2>/g;
const SIZE_PROPS = 'width|height|minWidth|maxWidth|minHeight|maxHeight|w|h|minW|maxW|minH|maxH|inlineSize|blockSize';

const RULES = [
  {
    allow: 'koi-allow-font',
    re: /\bfontFamily:\s*(?!['"](?:sans|inherit)['"])\S/,
    hint: "fontFamily is always 'sans' (data-font on <html> decides what that is), or 'inherit'",
  },
  {
    allow: 'koi-allow-font',
    re: /font-smoothing:\s*(?:antialiased|grayscale)|FontSmoothing:\s*['"](?:antialiased|grayscale)/i,
    hint: 'keep font smoothing `auto`: antialiased thins ChillRoundF on macOS',
  },
  {
    allow: 'koi-allow-color-scheme',
    re: /\bcolorScheme\s*:|color-scheme\s*:/,
    skip: (f) => normalize(f) === GLOBAL_CSS,
    hint: 'color-scheme follows data-theme in global-css.ts; components never set it',
  },
  {
    allow: 'koi-allow-scale',
    re: /\b(?:primary|accent|secondary|warning|error)[.-](?:50|[1-9]00|950)\b/,
    hint: "use a role token (bg: 'surface', color: 'text-muted'); a palette step doesn't follow the theme",
  },
  {
    allow: 'koi-allow-size',
    re: new RegExp(`\\b(?:${SIZE_PROPS}):\\s*['"]full['"]`),
    hint: "'full' is not a size token here and emits invalid CSS; write '100%'",
  },
  {
    allow: 'koi-allow-motion',
    re: /(?<![\w.])(?:[1-9]\d*|0?\.\d+)m?s\b(?!-)|cubic-bezier\(/,
    skip: (f) => normalize(f) === GLOBAL_CSS,
    hint: 'durations and easings come from tokens: token(durations.fast) / {easings.spring}',
  },
  {
    allow: 'koi-allow-theme',
    re: /\b_(?:dark|light|osDark|osLight)\b\s*:|\[data-theme=/,
    skip: (f) => normalize(f) === GLOBAL_CSS,
    hint: 'roles already switch with the theme; if a color is wrong in one theme, the role is wrong',
  },
  {
    allow: 'koi-allow-letter-spacing',
    re: /\bletterSpacing\s*:/,
    hint: 'Koi sets no letter-spacing: CJK and ChillRoundF are spaced by the font',
  },
  {
    allow: 'koi-allow-copy',
    re: /=\s*strings\.\w/,
    only: (f) => normalize(f).startsWith(normalize('packages/react/src')),
    hint: 'a default read from `strings` at module load skips StringsProvider; use `prop ?? t.key` with const t = useStrings()',
  },
  {
    allow: 'koi-allow-toast-manager',
    re: /\bcreateToastManager\s*\(/,
    hint: 'use Toast.useToastManager() inside the provider; an instance drops toasts sent before it subscribes',
  },
  {
    allow: 'koi-allow-copy',
    // Han, kana or Hangul inside code (not a comment): copy belongs in @tuuject/koi-core strings.ts.
    re: /[぀-ヿ㐀-鿿가-힯]/,
    only: (f) => normalize(f).startsWith(normalize('packages/react/src')),
    hint: 'component copy comes from @tuuject/koi-core strings (useStrings()), never a literal',
  },
];

const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) && !p.endsWith('.gen.ts') && files.push(p);
  }
};
dirs.filter(existsSync).forEach(walk);

let bad = 0;
const report = (f, i, code, hint) => {
  bad++;
  console.log(`${f}:${i + 1}  ${code.trim()}\n    →  ${hint}`);
};
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) {
      return;
    }
    const code = line.replace(/\s\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
    for (const rule of RULES) {
      if (rule.skip?.(f) || (rule.only && !rule.only(f)) || new RegExp(`${rule.allow}:\\s*\\S`).test(line)) {
        continue;
      }
      if (rule.re.test(code)) {
        report(f, i, code, rule.hint);
      }
    }
    for (const m of code.matchAll(/\bboxShadow:\s*['"]([\w-]+)['"]/g)) {
      const owners = SHADOW_OWNERS[m[1]];
      if (owners && !owners.includes(basename(f)) && !/koi-allow-shadow:\s*\S/.test(line)) {
        report(f, i, code, `shadow '${m[1]}' is only for ${owners.join(', ')}; buttons and cards stay flat`);
      }
    }
    // A wrapper that only holds an optional node (`{title ? <p className={s.title}>{title}</p> : null}`): a truthy
    // guard drops a real `0`, a `!= null` guard renders an empty, spaced slot for `''` or `action={can && <Button />}`.
    if (normalize(f).startsWith(normalize('packages/react/src')) && !/koi-allow-slot:\s*\S/.test(line)) {
      for (const m of code.matchAll(SLOT_GUARD)) {
        const [, guard, , node] = m;
        if (
          new RegExp(`(?<![\\w$.])${node.replaceAll('.', '\\.')}(?![\\w$])`).test(guard) &&
          guard !== `filled(${node})`
        ) {
          report(f, i, code, `guard an optional node's wrapper with filled(${node}) from '../slot.js'`);
        }
      }
    }
  });
}

// Copy in strings.ts is UI text: simplified Chinese, no emoji.
const strings = 'packages/core/src/strings.ts';
readFileSync(strings, 'utf8')
  .split('\n')
  .forEach((line, i) => {
    if (/\p{Extended_Pictographic}/u.test(line)) {
      report(strings, i, line, 'no emoji in component copy');
    }
  });

console.log(
  bad
    ? `\n${bad} design-rule violation(s). Exempt a line only with its allow comment and a reason.`
    : `Design rules hold in ${files.length} files.`,
);
process.exit(bad ? 1 : 0);
