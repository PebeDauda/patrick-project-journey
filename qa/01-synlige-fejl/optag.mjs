// Tager de samme udsnit før og efter. Brug: node qa/01-synlige-fejl/optag.mjs foer|efter [url]
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const [navn, url = 'http://localhost:5173/'] = process.argv.slice(2);
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const out = path.join(import.meta.dirname, navn);
fs.mkdirSync(out, { recursive: true });
export const scener = [
  ['footer-moerk', 1440, 900, 'dark', 'footer', 'end'],
  ['footer-moerk-mobil', 390, 844, 'dark', 'footer', 'end'],
  ['destination-moerk', 1440, 900, 'dark', '#vision', 'start'],
  ['etiketter-moerk', 1440, 900, 'dark', '.constellation', 'center'],
  ['konstellation-desktop', 1440, 900, 'light', '.constellation', 'center'],
  ['konstellation-tablet', 768, 1024, 'light', '.constellation', 'center'],
  ['konstellation-mobil', 390, 844, 'light', '.constellation', 'center'],
  ['noegletal-320', 320, 700, 'light', '.signal-strip', 'center'],
  ['pil-mobil', 390, 844, 'light', '.hero-bottom', 'end'],
  ['proces-mobil', 390, 844, 'light', '.process-flow', 'start', { touch: true }],
  ['proces-desktop', 1440, 900, 'light', '#process', 'start'],
  ['uden-webgl', 1440, 900, 'light', '.constellation', 'center', { nogl: true }],
  ['projektkort-mobil', 390, 844, 'light', '.project-list', 'start'],
  ['projektkort-desktop', 1440, 900, 'light', '.project-list', 'start'],
];
const gl = await pw.chromium.launch(), nogl = await pw.chromium.launch({ args: ['--disable-3d-apis'] });
const jobs = [...scener];
await Promise.all([0, 1, 2, 3].map(async () => {
  while (jobs.length) {
    const [id, width, height, theme, sel, block, o = {}] = jobs.shift();
    const c = await (o.nogl ? nogl : gl).newContext({ viewport: { width, height }, deviceScaleFactor: width < 800 ? 2 : 1, hasTouch: !!o.touch, isMobile: !!o.touch });
    const p = await c.newPage();
    await p.addInitScript(t => localStorage.setItem('pos-theme', t), theme);
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: b }), [sel, block]);
    await p.waitForTimeout(2200);
    await p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 78 });
    await c.close();
  }
}));
await gl.close(); await nogl.close();
console.log(navn, fs.readdirSync(out).length, 'billeder');
