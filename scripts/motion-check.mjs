// Ruller hver side ned og op igen, som en besøgende gør, og fejler ved konsolfejl, blokeret kode, film der ikke spiller, og sider der hopper ved indlæsning.
// Gemmer en billedstribe pr. side, som agenten SKAL se, før Patrick får linket. Kører også uden grafikmotor (WebGL), som Googles målemaskine.
// Brug: node scripts/motion-check.mjs <url> --pages /,/om [--out qa/<pakke>/motion] [--stop "<css-vælger>"]
// --stop: 24 billeder i træk (cirka 3 sekunder) ved ét element, til at bedømme en enkelt animation.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i > -1 && args[i + 1] ? args[i + 1] : d; };
const base = (args.find(a => /^https?:/.test(a)) ?? 'http://127.0.0.1:8766').replace(/\/$/, '');
const pages = opt('--pages', '/').split(','), stop = opt('--stop', null), out = path.resolve(opt('--out', 'qa/motion'));
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
fs.mkdirSync(out, { recursive: true });

const runs = [
  { navn: 'computer', engine: 'chromium', w: 1440, h: 900 },
  { navn: 'mobil', engine: 'webkit', w: 390, h: 844 },
  { navn: 'uden-webgl', engine: 'chromium', w: 1350, h: 940, args: ['--disable-3d-apis'], slow: true },
  { navn: 'uden-webgl-mobil', engine: 'chromium', w: 412, h: 823, args: ['--disable-3d-apis'], slow: true },
];
let bad = 0;
async function check(browser, run, route) {
  const context = await browser.newContext({ viewport: { width: run.w, height: run.h } }); await context.addInitScript(() => { try { sessionStorage.setItem('journey-launch-v18', 'seen'); } catch {} });
  const page = await context.newPage(), problems = [], shots = [], played = {};
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
  const shoot = async () => { const f = path.join(tmp, `${String(shots.length).padStart(3, '0')}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 70 }); shots.push(f); };
  try {
    await page.addInitScript(() => {
      window.__m = { cls: 0, csp: [] };
      document.addEventListener('securitypolicyviolation', e => __m.csp.push(`${e.effectiveDirective} ${e.blockedURI}`));
      try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) __m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); } catch {}
    });
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => m.type() === 'error' && problems.push(m.text().slice(0, 200)));
    page.on('response', r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    // Sene skrifter og scripts afslører hop, som en hurtig lokal server skjuler.
    if (run.slow) await page.route(/\.(woff2|js)(\?|$)/, async r => { await new Promise(s => setTimeout(s, 700)); await r.continue().catch(() => {}); });
    await page.goto(base + route, { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    const cls = await page.evaluate(() => __m.cls);
    if (cls > 0.05) problems.push(`siden hopper ved indlæsning (${cls.toFixed(3)})`);
    if (!run.slow) {
      if (stop) {
        if (!await page.locator(stop).count()) { problems.push(`fandt ikke ${stop}`); return; }
        await page.locator(stop).first().evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        for (let i = 0; i < 24; i++) { await shoot(); await page.waitForTimeout(80); }
      } else {
        for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 11, 7, 3, 0]) {
          await page.evaluate(k => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k / 15, behavior: 'instant' }), k);
          await page.waitForTimeout(600); await shoot();
          for (const [i, t] of await page.evaluate(() => [...document.querySelectorAll('video')].map((v, i) => [i, v.currentTime]))) played[i] = Math.max(played[i] ?? 0, t);
        }
        Object.entries(played).forEach(([i, t]) => { if (t < 0.2) problems.push(`film ${+i + 1} spillede ikke`); });
      }
    }
    problems.push(...await page.evaluate(() => __m.csp));
  } catch (e) { problems.push(String(e.message).split('\n')[0]); } finally {
    await context.close();
    if (shots.length) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=${run.w > 600 ? 480 : 240}:-2,tile=${run.w > 600 ? 4 : 8}x${Math.ceil(shots.length / (run.w > 600 ? 4 : 8))}`, '-frames:v', '1', path.join(out, `${run.navn}${route.replace(/[^a-z0-9]+/gi, '_')}${stop ? 'stop' : ''}.jpg`)]);
    fs.rmSync(tmp, { recursive: true, force: true });
    bad += problems.length;
    console.log(problems.length ? 'FEJL' : 'ok  ', run.navn, route, [...new Set(problems)].join(' | '));
  }
}
await Promise.all(runs.map(async run => {
  const browser = await pw[run.engine].launch({ args: run.args ?? [] });
  for (const route of pages) await check(browser, run, route);
  await browser.close();
}));
console.log(bad ? `FEJL: ${bad} problem(er)` : `OK. Se billedstriberne i ${out}, før linket sendes.`);
process.exit(bad ? 1 : 0);
