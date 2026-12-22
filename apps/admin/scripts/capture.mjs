// Screenshots and recordings of the Admin template, scene by scene: how a reviewer sees what a change did to a page
// (stills, before and after) and to a flow (videos). Scenario files are kept in the repo, so the next change captures
// the same scenes the same way.
//
// A scenario file is scenarios/<name>.mjs and default-exports an array of
//   { name, path, viewport?, ui?, only?, signedOut?, fullPage?, ready?, steps?: async ({ page, pause }) => {} }
// - path: where the scene starts ('/dashboard'). Every scene is signed in as the demo account, unless signedOut.
// - viewport: default 1440x900. fullPage: the still covers the whole scrolled page, not just the viewport.
// - ready: the selector that says the page has rendered; default 'main h1' (the login page has no <main>).
// - ui: the persisted shell state (`koi-admin-ui`), e.g. { navLayout: 'horizontal', sidebarCollapsed: true }.
// - lang: the UI language for this scene (KOI_LANG by default). A scene that finds or asserts translated text pins
//   its own language, so a KOI_LANG run of the whole set doesn't break it.
// - only: 'shot' or 'record' when a scene is only worth one of them; both by default.
// - steps: drives the page with Playwright before the still is taken / while the video runs. Throwing fails the run,
//   so a scene can assert what it expects.
//
// Usage: pnpm shots:admin [file…]               light + dark PNGs of every scene, into .temp/admin-shots/current/
//        KOI_SHOTS_LABEL=before pnpm shots:admin  …into .temp/admin-shots/before/ (after/, or any label)
//        pnpm shots:admin:compare [before after]  before | after side by side, into .temp/admin-shots/compare/
//        pnpm record:admin [file…]               one webm per scene (and a PNG of its last frame), into
//                                                .temp/admin-recordings/; KOI_THEME=dark for dark
//        KOI_BASE_URL=http://localhost:3000 …    against a server that's already running (yours, or a baseline
//                                                worktree's); otherwise a dev server is started on port 3199
//        KOI_CAPTURE_OUT=<dir> …                 another output folder
//        KOI_LANG=en|de-DE|ar …                  every scene in that UI language (stored preference and browser
//                                                locale); default zh-CN. Pair it with its own KOI_SHOTS_LABEL
// The dev server needs the generated styled-system: run `pnpm codegen` (or `pnpm check`) first in a fresh checkout.
// Exits 1 on a failed step or a console error.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const repo = fileURLToPath(new URL('../../..', import.meta.url));
const [mode = 'shots', ...args] = process.argv.slice(2);

// The demo account and a fixed clock: the mock data is generated relative to "now", so a moving clock would change
// every dashboard number between the before and after shots.
const USER = { name: 'Koi 管理员', email: 'admin@koi.design', role: 'admin' };
const NOW = new Date('2026-11-20T10:00:00+08:00');
const DEFAULT_VIEWPORT = { width: 1440, height: 900 };
const LANG = process.env.KOI_LANG || 'zh-CN';

if (mode === 'compare') {
  await compare(args[0] ?? 'before', args[1] ?? 'after');
  process.exit(0);
}
if (mode !== 'shots' && mode !== 'record') {
  console.error(`Unknown mode "${mode}": use shots, record or compare.`);
  process.exit(1);
}

const only = args.map((s) => s.toLowerCase());
const files = readdirSync(`${root}scenarios`)
  .filter((f) => f.endsWith('.mjs'))
  .filter((f) => !only.length || only.includes(f.replace(/\.mjs$/, '').toLowerCase()));
if (!files.length) {
  console.error(`No scenario files${only.length ? ` named ${only.join(', ')}` : ''} in apps/admin/scenarios/.`);
  process.exit(1);
}

const out =
  process.env.KOI_CAPTURE_OUT ||
  (mode === 'shots'
    ? `${repo}.temp/admin-shots/${process.env.KOI_SHOTS_LABEL || 'current'}`
    : `${repo}.temp/admin-recordings`);
mkdirSync(out, { recursive: true });
// A full shots run starts clean, so renamed or deleted scenes don't leave stale PNGs behind to be compared.
if (mode === 'shots' && !only.length) {
  for (const f of readdirSync(out)) {
    if (f.endsWith('.png')) {
      rmSync(`${out}/${f}`);
    }
  }
}

let server;
let base = process.env.KOI_BASE_URL?.replace(/\/$/, '');
if (!base) {
  if (!existsSync(`${repo}packages/react/styled-system`)) {
    console.error('packages/react/styled-system is missing: run `pnpm codegen` first.');
    process.exit(1);
  }
  base = 'http://localhost:3199';
  // Node + Vite's own bin rather than the .bin shim: on Windows the shim is a .cmd that needs a shell, and a shell
  // keeps the child's pipes open after kill(). Its own port, so it never collides with a `pnpm dev:admin` on 3000.
  server = spawn(process.execPath, [`${root}node_modules/vite/bin/vite.js`, '--port', '3199', '--strictPort'], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let log = '';
  server.stderr.on('data', (d) => {
    log += d;
  });
  server.on('exit', (code) => code && console.error(`Vite exited:\n${log}`));
}

async function waitForServer() {
  for (let i = 0; i < 240; i++) {
    if (server && server.exitCode !== null) {
      throw new Error('Vite exited before it was ready.');
    }
    try {
      if ((await fetch(`${base}/`)).ok) {
        return;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`No server at ${base} after 2 minutes.`);
}

const pause = (ms = 600) => new Promise((r) => setTimeout(r, ms));
const themes = mode === 'shots' ? ['light', 'dark'] : [process.env.KOI_THEME === 'dark' ? 'dark' : 'light'];
// slowMo spaces out every Playwright action, so a viewer can follow the keys and clicks in the video.
const browser = await chromium.launch(mode === 'record' ? { slowMo: 80 } : {});
const failures = [];
const written = [];
try {
  await waitForServer();
  for (const file of files) {
    const prefix = file.replace(/\.mjs$/, '');
    const { default: scenarios } = await import(pathToFileURL(`${root}scenarios/${file}`).href);
    for (const sc of scenarios) {
      if (sc.only && sc.only !== (mode === 'shots' ? 'shot' : 'record')) {
        continue;
      }
      for (const theme of themes) {
        const target = `${out}/${prefix}-${sc.name}_${theme}`;
        const viewport = sc.viewport ?? DEFAULT_VIEWPORT;
        const lang = sc.lang ?? LANG;
        const context = await browser.newContext({
          viewport,
          colorScheme: theme,
          locale: lang,
          timezoneId: 'Asia/Shanghai',
          ...(mode === 'record' ? { recordVideo: { dir: out, size: viewport } } : {}),
        });
        // Seed the session once per context: later navigations in the same scene keep whatever the steps changed.
        await context.addInitScript(
          ({ user, ui, lang }) => {
            if (sessionStorage.getItem('koi-capture-seeded')) {
              return;
            }
            sessionStorage.setItem('koi-capture-seeded', '1');
            if (user) {
              localStorage.setItem('koi-admin-auth', JSON.stringify({ state: { user }, version: 1 }));
            }
            localStorage.setItem(
              'koi-admin-ui',
              JSON.stringify({ state: { navLayout: 'sidebar', sidebarCollapsed: false, ...ui }, version: 0 }),
            );
            localStorage.setItem('koi-admin-language', lang);
          },
          { user: sc.signedOut ? null : USER, ui: sc.ui ?? {}, lang },
        );
        const page = await context.newPage();
        await page.clock.setFixedTime(NOW);
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
        try {
          await page.goto(`${base}${sc.path}`, { waitUntil: 'networkidle' });
          await page.waitForSelector(sc.ready ?? 'main h1');
          await page.evaluate(() => document.fonts.ready);
          await pause(mode === 'record' ? 400 : 200);
          await sc.steps?.({ page, pause });
          await pause(mode === 'record' ? 800 : 300);
          await page.screenshot({
            path: `${target}.png`,
            animations: 'disabled',
            caret: 'hide',
            fullPage: sc.fullPage === true,
          });
          written.push(`${target}.png`);
        } catch (e) {
          failures.push(`${prefix}/${sc.name} (${theme}): ${e.message.split('\n')[0]}`);
        }
        failures.push(...errors.map((e) => `${prefix}/${sc.name} (${theme}) console: ${e}`));
        const video = page.video();
        // The video file is complete only once its context has closed.
        await context.close();
        if (video) {
          renameSync(await video.path(), `${target}.webm`);
          written.push(`${target}.webm`);
        }
      }
    }
  }
} finally {
  await browser.close();
  server?.kill();
}
console.log(written.length ? `Wrote:\n${written.join('\n')}` : 'Nothing written.');
console.log(failures.length ? `Failures:\n${failures.join('\n')}` : 'No failures, no console errors.');
process.exit(failures.length ? 1 : 0);

/**
 * Every PNG present under both labels, side by side under their labels. Laid out by Chromium rather than ImageMagick:
 * no font to find on the machine, and the same on every platform.
 */
async function compare(before, after) {
  const dir = `${repo}.temp/admin-shots`;
  const list = (label) =>
    existsSync(`${dir}/${label}`) ? readdirSync(`${dir}/${label}`).filter((f) => f.endsWith('.png')) : [];
  const a = list(before);
  const b = list(after);
  const target = `${dir}/compare`;
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const pairs = b.filter((f) => a.includes(f));
  const text = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const src = (label, f) => `data:image/png;base64,${readFileSync(`${dir}/${label}/${f}`).toString('base64')}`;
  const half = (label, f) =>
    `<figure style="margin:0"><figcaption style="margin-bottom:8px">${text(label)}</figcaption>` +
    `<img src="${src(label, f)}" style="display:block;outline:1px solid #0003"></figure>`;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    for (const f of pairs) {
      await page.setContent(
        '<!doctype html><body style="margin:0;padding:16px;display:inline-block;background:#e5e7eb;color:#111;' +
          'font:600 18px system-ui,sans-serif">' +
          `<div style="margin-bottom:12px">${text(f.replace(/\.png$/, ''))}</div>` +
          `<div style="display:flex;gap:16px;align-items:flex-start">${half(before, f)}${half(after, f)}</div></body>`,
      );
      await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
      const size = await page.evaluate(() => ({
        width: document.body.offsetWidth,
        height: document.body.offsetHeight,
      }));
      await page.setViewportSize(size);
      await page.screenshot({ path: `${target}/${f}`, fullPage: true });
    }
  } finally {
    await browser.close();
  }
  console.log(pairs.length ? `Compared:\n${pairs.map((f) => `${target}/${f}`).join('\n')}` : 'No pairs to compare.');
  const added = b.filter((f) => !a.includes(f));
  const removed = a.filter((f) => !b.includes(f));
  if (added.length) {
    console.log(`Only in ${after}:\n${added.map((f) => `${dir}/${after}/${f}`).join('\n')}`);
  }
  if (removed.length) {
    console.log(`Only in ${before}:\n${removed.map((f) => `${dir}/${before}/${f}`).join('\n')}`);
  }
}
