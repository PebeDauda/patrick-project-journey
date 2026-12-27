// Introens overgang billede for billede plus delingsbilledet. Brug: node qa/02-film/intro.mjs [--deling]
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const out = path.join(import.meta.dirname, 'motion'), b = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }); // rigtig GPU, så tempoet svarer til en almindelig computer
await Promise.all([['computer', 1440, 900], ['mobil', 390, 844]].map(async ([navn, width, height]) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'intro-'));
  const c = await b.newContext({ viewport: { width, height }, recordVideo: { dir: tmp, size: { width, height } } }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const t0 = Date.now(); await p.goto('http://localhost:5173/?intro=1', { waitUntil: 'load' });
  await p.waitForSelector('.brain-boot.leaving', { timeout: 15000 }); const at = (Date.now() - t0) / 1000;
  await p.waitForSelector('.brain-boot', { state: 'detached' }); await p.waitForTimeout(1500);
  const v = await p.video().path(); await c.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.max(at - 0.7, 0)), '-i', v, '-vf', `fps=10,scale=${width > 600 ? 480 : 240}:-2,tile=${width > 600 ? '4x4' : '8x2'}`, '-frames:v', '1', path.join(out, `intro-${navn}.jpg`)]);
  fs.rmSync(tmp, { recursive: true }); console.log(navn, `overgang ved ${at.toFixed(1)} s`, errs.length ? errs.join(' | ') : 'ok');
}));
if (process.argv.includes('--deling')) {
  const p = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage(); await p.goto('http://localhost:5173/', { waitUntil: 'load' });
  await p.addStyleTag({ content: '.nav,.hero-meta,.hero-bottom,.signal-strip{visibility:hidden!important}.hero{min-height:0!important}' }); await p.waitForTimeout(3000);
  await p.screenshot({ path: 'public/assets/deling.jpg', type: 'jpeg', quality: 86 });
}
await b.close();
