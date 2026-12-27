// Hero, konstellation, proces og Destination i begge temaer. Brug: node qa/02-film/midte.mjs
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const out = path.join(import.meta.dirname, 'midte'); fs.mkdirSync(out, { recursive: true }); const b = await pw.chromium.launch();
await Promise.all([[1440, 900], [390, 844]].flatMap(([w, h]) => ['light', 'dark'].map(async t => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800 }); const p = await c.newPage(); await p.addInitScript(t => localStorage.setItem('pos-theme', t), t);
  await p.goto('http://localhost:5173/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  let i = 0; for (const [s, k] of [['#top', 'start'], ['.constellation', 'center'], ['#process', 'start'], ['#vision', 'start']]) {
    await p.evaluate(([s, k]) => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: k }), [s, k]);
    if (s === '#process' && w > 800) await p.hover('.process-step >> nth=4'); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, `t${w}${t}${i++}.jpg`), type: 'jpeg', quality: 80 }); }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(out, `t${w}${t}%d.jpg`), '-vf', w > 800 ? 'scale=900:-1,tile=2x2:padding=6' : 'scale=390:-1,tile=4x1:padding=6', '-frames:v', '1', path.join(out, `${w}-${t}.jpg`)]);
}))); await b.close(); fs.readdirSync(out).filter(f => f[0] === 't').forEach(f => fs.unlinkSync(path.join(out, f)));
