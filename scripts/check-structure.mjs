// Fails when the workspace's wiring drifts: package layering, the component directory contract, recipe
// registration, and the frozen legacy reference. Each rule here used to be a paragraph in AGENTS.md or agent-doc/.
// Usage: node scripts/check-structure.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, normalize } from 'node:path';
import presetBase from '@pandacss/preset-base';

let bad = 0;
const report = (where, msg) => {
  bad++;
  console.log(`${where}  →  ${msg}`);
};
const read = (p) => readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));
const exists = (p) => {
  try {
    statSync(p);
    return true;
  } catch {
    return false;
  }
};
const walk = (d, test, out = []) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (f === 'node_modules' || f === 'styled-system' || f === 'dist') {
      continue;
    }
    statSync(p).isDirectory() ? walk(p, test, out) : test(p) && out.push(p);
  }
  return out;
};
const pascal = (kebab) => kebab.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
const SOURCE = /\.(?:[cm]?[jt]sx?)$/;
const importsOf = (src) =>
  [...src.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)'([^']+)'/gm)].map((m) => m[1]);

// 1. Layering: dependencies only point down (react / native -> core, tokens), react and native never meet, and the DOM
//    package never pulls in the native renderer.
const LAYERS = {
  tokens: { deps: [], banned: [/^@tuuject\//] },
  core: { deps: [], banned: [/^@tuuject\//] },
  react: {
    deps: ['@tuuject/koi-core', '@tuuject/koi-tokens'],
    banned: [/^@tuuject\/koi-native/, /tamagui/, /^react-native/],
  },
  native: { deps: ['@tuuject/koi-core', '@tuuject/koi-tokens'], banned: [/^@tuuject\/koi-react/, /^@base-ui\//] },
};
for (const [dir, rule] of Object.entries(LAYERS)) {
  const pkg = json(`packages/${dir}/package.json`);
  const declared = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.devDependencies });
  for (const name of declared.filter((n) => n.startsWith('@tuuject/'))) {
    if (!rule.deps.includes(name)) {
      report(`packages/${dir}/package.json`, `depends on ${name}; only ${rule.deps.join(', ') || 'nothing'} allowed`);
    }
  }
  for (const f of walk(`packages/${dir}/src`, (p) => SOURCE.test(p))) {
    for (const spec of importsOf(read(f))) {
      if (rule.banned.some((re) => re.test(spec))) {
        report(f, `imports '${spec}'; packages/${dir} may not depend on it`);
      }
    }
  }
}
// The DOM apps render with @tuuject/koi-react only.
for (const app of ['apps/storybook/src', 'apps/admin/src']) {
  for (const f of walk(app, (p) => SOURCE.test(p))) {
    for (const spec of importsOf(read(f))) {
      if (/tamagui|^@tuuject\/koi-native/.test(spec)) {
        report(f, `imports '${spec}'; DOM apps use @tuuject/koi-react, not Tamagui`);
      }
    }
  }
}

// 2. Nothing imports the legacy reference, generated code is imported by package name (Panda's importMap only sees
//    that form), and the reference stays byte-for-byte frozen.
for (const root of ['packages', 'apps']) {
  for (const f of walk(root, (p) => SOURCE.test(p) || p.endsWith('.mdx'))) {
    for (const spec of importsOf(read(f))) {
      if (/(^|\/)reference\/legacy-web/.test(spec)) {
        report(f, `imports '${spec}'; reference/legacy-web is read-only reference, never a dependency`);
      }
      if (/^\.{1,2}\/.*styled-system/.test(spec)) {
        report(f, `imports '${spec}'; import generated code as @tuuject/koi-react/styled-system/…`);
      }
    }
  }
}
// Hashed from git's blob ids, which are line-ending-normalized, so a Windows checkout hashes the same.
const LEGACY_HASH = '8e0a9f63ffdfdaff313944853069463d5112cfa2a16567849581f9b16ebe4621';
const legacyIndex = execFileSync('git', ['ls-files', '-s', 'reference/legacy-web'], { encoding: 'utf8' });
const legacyHash = createHash('sha256').update(legacyIndex).digest('hex');
const legacyDirty = execFileSync('git', ['status', '--porcelain', 'reference/legacy-web'], { encoding: 'utf8' }).trim();
if (legacyHash !== LEGACY_HASH || legacyDirty) {
  report(
    'reference/legacy-web',
    'content changed; it is frozen: revert the edit (git checkout -- reference/legacy-web)',
  );
}

// 3. The component directory contract. A directory under packages/react/src with <Pascal>.tsx is a public component
//    unless that file starts with `// koi-internal: <why>`. A public one is kebab-case and has a subpath export, a root
//    export, a story, a spec, and a line in the Storybook introduction.
const reactPkg = json('packages/react/package.json');
const rootIndex = read('packages/react/src/index.ts');
const intro = read('apps/storybook/src/Introduction.mdx');
for (const dir of readdirSync('packages/react/src')) {
  const path = `packages/react/src/${dir}`;
  if (dir === 'recipes' || !statSync(path).isDirectory()) {
    continue;
  }
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(dir)) {
    report(path, 'component directories are kebab-case');
    continue;
  }
  const name = pascal(dir);
  const file = `${path}/${name}.tsx`;
  if (!exists(file)) {
    report(path, `expected ${name}.tsx (PascalCase of the directory)`);
    continue;
  }
  if (/^\/\/ koi-internal:\s*\S/.test(read(file))) {
    continue;
  }
  const target = `./src/${dir}/${name}.tsx`;
  if (reactPkg.exports[`./${dir}`] !== target) {
    report('packages/react/package.json', `exports["./${dir}"] should be "${target}"`);
  }
  if (!rootIndex.includes(`'./${dir}/${name}.js'`)) {
    report('packages/react/src/index.ts', `re-export the public API of ./${dir}/${name}.js`);
  }
  if (!exists(`apps/storybook/src/components/${name}.stories.tsx`)) {
    report(file, `add apps/storybook/src/components/${name}.stories.tsx`);
  }
  if (!exists(`docs/spec/components/${name}.md`)) {
    report(file, `add docs/spec/components/${name}.md`);
  }
  if (!new RegExp(`\\b${name}\\b`).test(intro)) {
    report('apps/storybook/src/Introduction.mdx', `list ${name} in the component list`);
  }
}
// publishConfig.exports is derived from exports by scripts/sync-publish-exports.mjs; an export added by hand to one
// side only ships a broken subpath.
const published = reactPkg.publishConfig?.exports ?? {};
for (const key of Object.keys(reactPkg.exports)) {
  if (!(key in published)) {
    report(
      'packages/react/package.json',
      `publishConfig.exports lacks "${key}"; run node scripts/sync-publish-exports.mjs packages/react`,
    );
  }
}

// 4. Recipes: one kebab-case file each, registered in recipes/index.ts under the map matching how it's defined (an
//    atomic recipe in slotRecipes silently becomes an empty slot recipe), under a key that is neither a preset-base
//    pattern name (Panda only warns) nor a JS reserved word (Panda emits `export const switch`).
const HELPERS = new Set(['index.ts', 'headless.ts', 'dimensions.ts']);
const RESERVED = new Set(
  'break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public await'.split(
    ' ',
  ),
);
const patterns = new Set(Object.keys(presetBase.patterns).map((p) => p.toLowerCase()));
const registry = read('packages/react/src/recipes/index.ts');
const mapKeys = (name) => {
  const m = registry.match(new RegExp(`export const ${name} = \\{([^}]*)\\}`));
  return new Set(
    (m?.[1] ?? '')
      .split(',')
      .map((s) => s.trim().split(':')[0].trim())
      .filter(Boolean),
  );
};
const atomic = mapKeys('recipes');
const slot = mapKeys('slotRecipes');
for (const f of readdirSync('packages/react/src/recipes')) {
  if (HELPERS.has(f)) {
    continue;
  }
  const where = `packages/react/src/recipes/${f}`;
  if (!/^[a-z]+(?:-[a-z]+)*\.ts$/.test(f)) {
    report(where, 'recipe files are kebab-case .ts');
  }
  for (const m of read(where).matchAll(/export const (\w+) = (defineRecipe|defineSlotRecipe)\(/g)) {
    const [, key, kind] = m;
    const want = kind === 'defineRecipe' ? atomic : slot;
    const other = kind === 'defineRecipe' ? slot : atomic;
    if (other.has(key)) {
      report(
        where,
        `${key} is a ${kind}; register it in ${kind === 'defineRecipe' ? 'recipes' : 'slotRecipes'}, not the other map`,
      );
    } else if (!want.has(key)) {
      report(
        'packages/react/src/recipes/index.ts',
        `register ${key} in ${kind === 'defineRecipe' ? 'recipes' : 'slotRecipes'}`,
      );
    }
    if (patterns.has(key.toLowerCase())) {
      report(
        where,
        `recipe key "${key}" collides with the preset-base pattern of that name; rename the key, keep the className`,
      );
    }
    if (RESERVED.has(key)) {
      report(where, `recipe key "${key}" is a JS reserved word; Panda would emit \`export const ${key}\``);
    }
  }
}

// 5. The sectioned page skeleton and the sectioned form layer. SectionedForm renders SectionedPage, so a file that
//    uses one doesn't reach for the other; and a page whose values live in react-hook-form belongs on the form layer,
//    not on the form-free skeleton with a hand-rolled save. SectionedForm.tsx is the one file that legitimately has
//    both (it renders the skeleton), so it is the only exemption. Paths are normalized: `walk` joins with the
//    platform separator, which is a backslash on Windows.
const SECTIONED_FORM = normalize('apps/admin/src/components/sectioned-form/SectionedForm.tsx');
for (const f of walk('apps/admin/src', (p) => SOURCE.test(p))) {
  if (normalize(f) === SECTIONED_FORM) {
    continue;
  }
  const specs = importsOf(read(f));
  const page = specs.some((s) => s.includes('sectioned-page/SectionedPage'));
  const form = specs.some((s) => s.includes('sectioned-form/SectionedForm'));
  if (page && form) {
    report(f, 'imports both SectionedPage and SectionedForm; SectionedForm already renders the page skeleton');
  }
  if (page && specs.includes('react-hook-form')) {
    report(f, 'imports SectionedPage and react-hook-form; a react-hook-form page uses SectionedForm, not the skeleton');
  }
}

console.log(bad ? `\n${bad} structure problem(s).` : 'Workspace structure is consistent.');
process.exit(bad ? 1 : 0);
