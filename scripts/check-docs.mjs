// Fails when agent-facing text points at something that no longer exists, or when the root instructions grow past
// their budget. Docs rot silently; this makes the rot loud. Checks, in every committed doc:
// 1. relative Markdown links resolve to a file or directory;
// 2. backticked repo paths (`packages/…`, `apps/…`, `scripts/…`, `docs/…`, `agent-doc/…`, `.agents/…`) exist;
// 3. `pnpm <script>` names a root script (or a workspace one, for `pnpm --filter <pkg> <script>`).
// Paths with placeholders (<name>, *, $ARGUMENTS, …) are skipped.
// Usage: node scripts/check-docs.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

// Root instructions are loaded into every agent session, so every byte is paid on every task. Raise only with a
// reason that no check can carry instead.
const BUDGET = { 'AGENTS.md': 4500 };

const docs = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '*.md', '*.mdx'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((f) => f && !f.startsWith('reference/') && existsSync(f));

const rootScripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts;
const workspaceScripts = new Set(
  ['apps/storybook', 'apps/admin', 'packages/tokens', 'packages/core', 'packages/react', 'packages/native'].flatMap(
    (d) => Object.keys(JSON.parse(readFileSync(`${d}/package.json`, 'utf8')).scripts ?? {}),
  ),
);
const PLACEHOLDER = /[<>*$…{}]|\.\.\.|XX|\bN\b/;
const PATH = /`((?:packages|apps|scripts|docs|agent-doc|\.agents)\/[^`\s]+)`/g;
const LINK = /\]\(([^)\s]+)\)/g;
const PNPM = /`pnpm ([a-z][\w:-]*)/g;
const PNPM_BUILTIN = new Set([
  'install',
  'add',
  'remove',
  'exec',
  'dlx',
  'run',
  'why',
  'list',
  'update',
  'up',
  'publish',
  'pack',
  'store',
  'test',
  'version',
]);
// A doc inside a package may name its files relative to that package (`scripts/build.mjs` for packages/tokens), and
// generated output (`styled-system/`, `dist/`) only exists after a build.
const WORKSPACES = [
  '',
  'apps/storybook/',
  'apps/admin/',
  'packages/tokens/',
  'packages/core/',
  'packages/react/',
  'packages/native/',
];
const GENERATED = /(?:^|\/)(?:styled-system|dist|shots)(?:\/|$)/;
const pathExists = (p) =>
  GENERATED.test(p) || WORKSPACES.some((w) => existsSync(w + p) || existsSync((w + p).replace(/\.js$/, '.ts')));

let bad = 0;
const report = (f, i, msg) => {
  bad++;
  console.log(`${f}:${i + 1}  ${msg}`);
};
for (const f of docs) {
  let fence = false;
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (/^\s*```/.test(line)) {
        fence = !fence;
      }
      for (const [, target] of line.matchAll(LINK)) {
        if (/^(?:[a-z]+:|#|\/)/i.test(target) || PLACEHOLDER.test(target)) {
          continue;
        }
        const path = normalize(join(dirname(f), decodeURIComponent(target.split('#')[0])));
        if (!existsSync(path)) {
          report(f, i, `link (${target}) → no such file`);
        }
      }
      if (fence) {
        return;
      }
      for (const [, raw] of line.matchAll(PATH)) {
        const path = raw.replace(/[:#].*$/, '').replace(/[.,;)]+$/, '');
        if (!PLACEHOLDER.test(path) && !pathExists(path)) {
          report(f, i, `\`${raw}\` → no such path`);
        }
      }
      for (const [, script] of line.matchAll(PNPM)) {
        if (
          !(script in rootScripts) &&
          !workspaceScripts.has(script) &&
          !PNPM_BUILTIN.has(script) &&
          !/^--/.test(script)
        ) {
          report(f, i, `\`pnpm ${script}\` → no such script`);
        }
      }
    });
}
for (const [f, max] of Object.entries(BUDGET)) {
  const size = Buffer.byteLength(readFileSync(f, 'utf8'));
  if (size > max) {
    report(f, 0, `${size} bytes, over its ${max}-byte budget: move the new rule into a check, or cut something`);
  }
}
console.log(bad ? `\n${bad} doc problem(s).` : `Docs point at real things (${docs.length} files).`);
process.exit(bad ? 1 : 0);
