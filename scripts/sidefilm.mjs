// Optager korte filmklip af hjemmesiderne, mens de bevæger sig. Klippene kører i ring uden synligt spring.
// Brug: node scripts/sidefilm.mjs <id>=<url>@<sted>[>rul],…     sted: 0 (top) til 1 (bund). rul: hvor mange skærme der rulles under klippet (standard 0.6).
// Gemmes i public/assets/sider/film/<id>-<n>.mp4
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const out = path.join(import.meta.dirname, '../public/assets/sider/film'); fs.mkdirSync(out, { recursive: true });
const SECONDS = 5.6, FADE = 0.6;
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] });
for (const arg of process.argv.slice(2)) {
  const [, id, url, spots] = arg.match(/^([a-z-]+)=([^@]+)@(.+)$/);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'da-DK' });
  await context.addInitScript(() => { try { sessionStorage.setItem('journey-launch-v18', 'seen'); } catch {} });
  const page = await context.newPage(); await page.goto(url, { waitUntil: 'load' });
  if (await page.evaluate(() => document.documentElement.lang.slice(0, 2)) !== 'da') await page.getByText('DK', { exact: true }).first().click({ timeout: 1500 }).catch(() => {});
  await page.waitForTimeout(6000);
  const cdp = await context.newCDPSession(page); let shots = null, tmp = '';
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); if (shots) { const f = path.join(tmp, `${shots.length}.jpg`); fs.writeFileSync(f, Buffer.from(data, 'base64')); shots.push([f, metadata.timestamp]); } });
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight); let y = 0, n = 0;
  for (const spot of spots.split(',')) {
    const [at, roll = '0.6'] = spot.split('>'); const from = +at * height, to = Math.min(from + roll * 900, height);
    while (y < from) { y = Math.min(y + 400, from); await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(45); }
    await page.evaluate(() => document.querySelectorAll('a[href^="mailto:"]').forEach(a => { a.style.visibility = 'hidden'; }));
    await page.waitForTimeout(900); n++; tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')); shots = [];
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    await page.evaluate(([a, b, ms]) => new Promise(done => { const t0 = performance.now(); const go = now => { const t = Math.min((now - t0) / ms, 1), e = t * t * (3 - 2 * t); scrollTo({ top: a + (b - a) * e, behavior: 'instant' }); t < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); }), [from, to, SECONDS * 1000]);
    await cdp.send('Page.stopScreencast'); y = to; const list = shots; shots = null;
    fs.writeFileSync(path.join(tmp, 'liste.txt'), list.map(([f, t], i) => `file '${f}'\nduration ${((list[i + 1]?.[1] ?? t + 0.033) - t).toFixed(4)}`).join('\n'));
    const len = list.at(-1)[1] - list[0][1], cut = (len - FADE).toFixed(2);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'liste.txt'), '-filter_complex', `[0:v]fps=30,scale=1440:900,setsar=1,format=yuv420p,split[a][b];[a]trim=${FADE},setpts=PTS-STARTPTS[m];[b]trim=0:${FADE},setpts=PTS-STARTPTS[s];[m][s]xfade=transition=fade:duration=${FADE}:offset=${(cut - FADE).toFixed(2)}`, '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(out, `${id}-${n}.mp4`)]);
    // Første billede bliver til plakat, så der ikke er noget spring, når filmen går i gang.
    const film = path.join(out, `${id}-${n}`); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${film}.mp4`, '-frames:v', '1', path.join(tmp, 'plakat.png')]); execFileSync('cwebp', ['-quiet', '-q', '86', path.join(tmp, 'plakat.png'), '-o', `${film}.webp`]);
    console.log(id, n, `${(list.length / len).toFixed(0)} billeder/s`, `${(fs.statSync(path.join(out, `${id}-${n}.mp4`)).size / 1024).toFixed(0)} kB`); fs.rmSync(tmp, { recursive: true });
  }
  await context.close();
}
await browser.close();
