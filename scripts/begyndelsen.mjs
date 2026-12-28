// Laver filmen til «Begyndelsen» i menuen af hjernens rigtige relief. Første billede er den vågne hjerne, så plakaten også virker uden bevægelse.
// Brug: node scripts/begyndelsen.mjs <gnist|stoev|indefra> [mappe] [navn]
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
import { build } from 'esbuild';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const here = import.meta.dirname, pub = path.join(here, '../public'), [mode = 'gnist', out = path.join(pub, 'assets/sider/film'), name = 'begyndelsen-1'] = process.argv.slice(2), FPS = 30;
const { outputFiles } = await build({ entryPoints: [path.join(here, 'begyndelsen.ts')], bundle: true, write: false, format: 'esm' });
const server = http.createServer((q, s) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/') { s.setHeader('content-type', 'text/html'); return s.end('<canvas></canvas><script type="module" src="/film.js"></script>'); } if (p === '/film.js') { s.setHeader('content-type', 'text/javascript'); return s.end(outputFiles[0].text); } const f = path.join(pub, path.normalize(p)); if (!f.startsWith(pub) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }), page = await browser.newPage(); page.on('console', m => m.type() === 'error' && console.error(m.text())); page.on('pageerror', e => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/?mode=${mode}`); await page.waitForFunction(() => window.film || document.title.startsWith('fejl'), null, { timeout: 60000 });
const T = await page.evaluate(() => window.film.T), n = Math.round(T * FPS), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'begyndelsen-')); fs.mkdirSync(out, { recursive: true });
for (let i = 0; i < n; i++) fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.jpg`), Buffer.from((await page.evaluate(([i, n]) => window.film.frame(i, n), [i, n])).split(',')[1], 'base64'));
await browser.close(); server.close(); const film = path.join(out, name);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${film}.mp4`]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${film}.mp4`, '-frames:v', '1', path.join(tmp, 'plakat.png')]); execFileSync('cwebp', ['-quiet', '-q', '86', path.join(tmp, 'plakat.png'), '-o', `${film}.webp`]);
console.log(mode, n, 'billeder', (fs.statSync(`${film}.mp4`).size / 1024).toFixed(0), 'kB'); fs.rmSync(tmp, { recursive: true });
