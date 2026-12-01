// Records interaction scenarios against Storybook as videos: how a reviewer sees a change to behavior (keyboard,
// focus, filtering, motion) that a still screenshot can't show.
// A scenario file is scenarios/<name>.mjs and default-exports an array of
//   { name, story, viewport?: { width, height }, steps: async ({ page, pause }) => {} }
// where `story` is a Storybook story id (`components-commandpalette--default`) and `steps` drives the page with
// Playwright. Scenario files are kept in the repo, so the next change records the same flows.
// Usage: pnpm record                          (every scenario file; starts its own Storybook on port 6199)
//        pnpm record command-palette          (only scenarios/command-palette.mjs)
//        KOI_THEME=dark pnpm record ...       (default light)
//        KOI_BASE_URL=http://localhost:6006 pnpm record ...
//                                             (against a Storybook already running: yours, or a baseline worktree's)
//        KOI_RECORD_OUT=<dir> pnpm record ... (default <repo>/.temp/recordings)
// Writes <out>/<file>-<scenario>_<theme>.webm, plus a .png of the last frame. Exits 1 on a failed step or a
// console error.
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const repo = fileURLToPath(new URL('../../..', import.meta.url));
const out = process.env.KOI_RECORD_OUT || `${repo}.temp/recordings`;
const theme = process.env.KOI_THEME === 'dark' ? 'dark' : 'light';
const only = process.argv.slice(2).map((s) => s.toLowerCase());
const files = readdirSync(`${root}scenarios`)
  .filter((f) => f.endsWith('.mjs'))
  .filter((f) => !only.length || only.includes(f.replace(/\.mjs$/, '').toLowerCase()));
if (!files.length) {
  console.error(`No scenario files${only.length ? ` named ${only.join(', ')}` : ''} in apps/storybook/scenarios/.`);
  process.exit(1);
}
mkdirSync(out, { recursive: true });

let server;
let base = process.env.KOI_BASE_URL?.replace(/\/$/, '');
if (!base) {
  // The same start as scripts/shots.mjs: Node + the CLI dispatcher, so kill() ends it on every platform.
  base = 'http://localhost:6199';
  server = spawn(
    process.execPath,
    [`${root}node_modules/storybook/dist/bin/dispatcher.js`, 'dev', '-p', '6199', '--ci', '--quiet'],
    {
      cwd: root,
      stdio: ['ignore', 'ignore', 'pipe'],
    },
  );
  let log = '';
  server.stderr.on('data', (d) => {
    log += d;
  });
  server.on('exit', (code) => code && console.error(`Storybook exited:\n${log}`));
}

async function waitForServer() {
  for (let i = 0; i < 240; i++) {
    if (server && server.exitCode !== null) {
      throw new Error('Storybook exited before it was ready.');
    }
    try {
      if ((await fetch(`${base}/index.json`)).ok) {
        return;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`No Storybook at ${base} after 2 minutes.`);
}

const pause = (ms = 600) => new Promise((r) => setTimeout(r, ms));
// slowMo spaces out every Playwright action, so a viewer can follow the keys and clicks in the video.
const browser = await chromium.launch({ slowMo: 80 });
const failures = [];
const written = [];
try {
  await waitForServer();
  for (const file of files) {
    const prefix = file.replace(/\.mjs$/, '');
    const { default: scenarios } = await import(pathToFileURL(`${root}scenarios/${file}`).href);
    for (const sc of scenarios) {
      const viewport = sc.viewport ?? { width: 1000, height: 800 };
      const context = await browser.newContext({
        viewport,
        colorScheme: theme,
        recordVideo: { dir: out, size: viewport },
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      const target = `${out}/${prefix}-${sc.name}_${theme}`;
      try {
        await page.goto(`${base}/iframe.html?id=${sc.story}&viewMode=story&globals=theme:${theme}`);
        await page.waitForSelector('#storybook-root > *', { state: 'attached' });
        await page.evaluate(() => document.fonts.ready);
        await pause(400);
        await sc.steps({ page, pause });
        await pause(800);
        await page.screenshot({ path: `${target}.png` });
      } catch (e) {
        failures.push(`${prefix}/${sc.name}: ${e.message.split('\n')[0]}`);
      }
      failures.push(...errors.map((e) => `${prefix}/${sc.name} console: ${e}`));
      const video = page.video();
      // The video file is complete only once its context has closed.
      await context.close();
      if (video) {
        renameSync(await video.path(), `${target}.webm`);
        written.push(`${target}.webm`);
      }
    }
  }
} finally {
  await browser.close();
  server?.kill();
}
console.log(written.length ? `Recorded:\n${written.join('\n')}` : 'Nothing recorded.');
console.log(failures.length ? `Failures:\n${failures.join('\n')}` : 'No failures, no console errors.');
process.exit(failures.length ? 1 : 0);
