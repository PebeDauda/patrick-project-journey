// Laver ringen til logobåndet: public/assets/baand/neuro-ring.webp (drejer) og neuro-ring-stille.webp (mindre bevægelse).
// Brug: node scripts/neuro-ring.mjs
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
import { build } from 'esbuild';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const here = import.meta.dirname, out = path.join(here, '../public/assets/baand'), N = 110, MS = 50, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ring-'));
const { outputFiles } = await build({ entryPoints: [path.join(here, 'neuro-ring.ts')], bundle: true, write: false, format: 'esm', target: 'es2022' });
const files = { '/': ['text/html', '<canvas></canvas><script type="module" src="/film.js"></script>'], '/film.js': ['text/javascript', outputFiles[0].text], '/logo.png': ['image/png', fs.readFileSync(path.join(here, '../public/assets/projects/neuro-wordmark.png'))] };
const server = http.createServer((q, s) => { const f = files[q.url]; if (!f) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f[0]); s.end(f[1]); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }), page = await browser.newPage(); page.on('pageerror', e => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.film, null, { timeout: 30000 });
const list = [];
for (let i = 0; i < N; i++) { const f = path.join(tmp, `${String(i).padStart(3, '0')}.png`); fs.writeFileSync(f, Buffer.from((await page.evaluate(u => window.film(u), i / N)).split(',')[1], 'base64')); execFileSync('sips', ['-Z', '340', f], { stdio: 'ignore' }); list.push(f); }
await browser.close(); server.close();
execFileSync('img2webp', ['-loop', '0', '-lossy', '-q', '52', '-m', '4', '-d', String(MS), ...list, '-o', path.join(out, 'neuro-ring.webp')], { stdio: 'ignore' });
execFileSync('cwebp', ['-quiet', '-q', '88', list[0], '-o', path.join(out, 'neuro-ring-stille.webp')]);
if (process.env.PROEVE) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=0x2b162e:s=1360x502', '-i', list[0], '-i', list[14], '-i', list[28], '-i', list[42], '-i', list[55], '-i', list[69], '-i', list[83], '-i', list[97], '-filter_complex', [1,2,3,4,5,6,7,8].map(i => `[${i === 1 ? '0' : `v${i - 1}`}][${i}]overlay=${((i - 1) % 4) * 340}:${i > 4 ? 251 : 0}[v${i}]`).join(';'), '-map', '[v8]', '-frames:v', '1', process.env.PROEVE]);
fs.rmSync(tmp, { recursive: true }); console.log('ring', (fs.statSync(path.join(out, 'neuro-ring.webp')).size / 1024).toFixed(0), 'kB');
