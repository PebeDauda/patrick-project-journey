// Laver public/assets/neurodevergents-3d.webp af det flade logo. Brug: node scripts/logo3d.mjs
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
import { build } from 'esbuild';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const here = import.meta.dirname, assets = path.join(here, '../public/assets');
const { outputFiles } = await build({ entryPoints: [path.join(here, 'logo3d.ts')], bundle: true, write: false, format: 'esm', target: 'es2022' });
const files = { '/': ['text/html', '<canvas></canvas><script type="module" src="/film.js"></script>'], '/film.js': ['text/javascript', outputFiles[0].text], '/assets/neurodevergents.png': ['image/png', fs.readFileSync(path.join(assets, 'neurodevergents.png'))] };
const server = http.createServer((q, s) => { const f = files[q.url]; if (!f) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f[0]); s.end(f[1]); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }), page = await browser.newPage(); page.on('pageerror', e => console.error(e.message)); page.on('console', m => m.type() === 'error' && console.error(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => typeof window.film === 'string', null, { timeout: 30000 });
const png = path.join(os.tmpdir(), 'logo3d.png'), out = path.join(assets, 'neurodevergents-3d.webp'); fs.writeFileSync(png, Buffer.from((await page.evaluate(() => window.film)).split(',')[1], 'base64'));
await browser.close(); server.close(); execFileSync('cwebp', ['-quiet', '-q', '88', '-alpha_q', '95', png, '-o', out]); fs.rmSync(png);
console.log(out, (fs.statSync(out).size / 1024).toFixed(0), 'kB');
