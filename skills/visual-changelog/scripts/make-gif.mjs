// Records the release bento (`?release-bento`) frame by frame and turns it into a GIF for Slack.
//
//   node make-gif.mjs [--port 5173] [--out .context/whats-new.gif] [--seconds 12] [--fps 12]
//        [--width 1200] [--theme dark] [--theme-key theme]
//
// Needs the dev server running, `npm install` done in this skill's stageshow/ folder (Playwright
// drives the installed Chrome) and ffmpeg on PATH. The page installs the kit's virtual clock when
// it sees `&record=<fps>`, so each frame is stepped exactly and the scenes loop cleanly.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const browserScript = [
  join(here, '../stageshow/scripts/browser.mjs'),
  join(here, '../../stageshow/scripts/browser.mjs'),
  resolve('.claude/skills/stageshow/scripts/browser.mjs'),
  resolve('.agents/skills/stageshow/scripts/browser.mjs'),
  join(homedir(), '.claude/skills/stageshow/scripts/browser.mjs'),
  join(homedir(), '.agents/skills/stageshow/scripts/browser.mjs'),
].find((path) => existsSync(path));
if (!browserScript) {
  console.error('stageshow is missing: reinstall with npx skills add joydeeproni/skills --skill visual-changelog');
  process.exit(2);
}
const { launch } = await import(pathToFileURL(browserScript).href);

const { values } = parseArgs({
  options: {
    port: { type: 'string', default: process.env.CONDUCTOR_PORT ?? '5173' },
    out: { type: 'string', default: '.context/whats-new.gif' },
    seconds: { type: 'string', default: '12' },
    fps: { type: 'string', default: '12' },
    width: { type: 'string', default: '1200' },
    theme: { type: 'string', default: 'dark' },
    'theme-key': { type: 'string', default: 'theme' },
  },
});

const MAX_BYTES = 12 * 1024 * 1024;
const fps = Number(values.fps);
const frames = Math.round(Number(values.seconds) * fps);
const url = `http://localhost:${values.port}/?release-bento&record=${fps}`;
const out = resolve(values.out);
const work = mkdtempSync(join(tmpdir(), 'whats-new-gif-'));

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(([key, theme]) => localStorage.setItem(key, theme), [values['theme-key'], values.theme]);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__stageshow?.clock);
  // Let the scenes mount and measure before the first frame.
  await page.evaluate(() => window.__stageshow.clock.step(6));
  await page.waitForSelector('.ss-stage');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: 1440, height: Math.ceil(height / 2) * 2 });
  await page.evaluate(() => window.__stageshow.clock.step(2));

  for (let i = 0; i < frames; i += 1) {
    await page.screenshot({ path: join(work, `f${String(i).padStart(4, '0')}.png`) });
    await page.evaluate(() => window.__stageshow.clock.step(1));
    if (i % fps === 0) process.stdout.write(`\rframe ${i}/${frames}`);
  }
  process.stdout.write('\n');
} finally {
  await browser.close();
}

const attempts = [Number(values.width), 1000, 800, 640];
let size = 0;
for (const width of attempts) {
  const filters = `scale=${width}:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`;
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-framerate', String(fps), '-i', join(work, 'f%04d.png'),
    '-filter_complex', filters, '-loop', '0', out,
  ]);
  size = statSync(out).size;
  if (size <= MAX_BYTES) {
    console.log(`${out}  ${(size / 1024 / 1024).toFixed(1)} MB, ${width}px wide, ${fps} fps, ${values.seconds}s`);
    break;
  }
}
rmSync(work, { recursive: true, force: true });
if (size > MAX_BYTES) {
  console.error(`The GIF is still ${(size / 1024 / 1024).toFixed(1)} MB; try --seconds 8 or --fps 10.`);
  process.exit(1);
}
