// Tager forsidens stilbillede direkte fra 3D-scenens første øjeblik, så skiftet fra billede til 3D ikke kan ses.
// Kør igen, når hjernen, logoet om den eller lyset ændres. Brug: node scripts/stillhjerne.mjs http://localhost:5199/
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const SHARE = 1.16; // billedets side i forhold til pladsen. Samme tal står ved .hero-still i film.css
const out = path.join(import.meta.dirname, '../public/assets/hjerne'), raw = path.join(os.tmpdir(), 'forside.png');
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] });
const page = await browser.newPage({ viewport: { width: 1728, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.addInitScript(() => sessionStorage.setItem('journey-launch-v18', 'seen'));
await page.goto(process.argv[2] ?? 'http://localhost:5199/'); await page.waitForSelector('main[data-film=ready]', { timeout: 30000 });
await page.addStyleTag({ content: '*,*::before,*::after{visibility:hidden!important;background:none!important}.film-stage canvas{visibility:visible!important}' });
await page.waitForTimeout(800);
const box = await page.locator('[data-film=hero]').boundingBox(), side = Math.min(box.width, box.height) * SHARE;
await page.screenshot({ path: raw, omitBackground: true, clip: { x: box.x + box.width / 2 - side / 2, y: box.y + box.height / 2 - side / 2, width: side, height: side } });
await browser.close();
for (const [name, size] of [['forside', 1800], ['forside-lille', 1000]]) { execFileSync('cwebp', ['-quiet', '-q', '88', '-resize', String(size), String(size), raw, '-o', path.join(out, `${name}.webp`)]); console.log(name, (fs.statSync(path.join(out, `${name}.webp`)).size / 1024).toFixed(0), 'kB'); }
fs.rmSync(raw);
