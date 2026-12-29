// Laver tilbuddets prisskilt og saks i public/assets/pris: top, bund, over og under (WebP med gennemsigtig baggrund, 1600 px).
// Alle fire har samme udsnit, så de passer sammen, når de ligger oven på hinanden. Brug: node scripts/prisskilt-3d.mjs
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
import { build } from 'esbuild';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const here = import.meta.dirname, assets = path.join(here, '../public/assets'), out = path.join(assets, 'pris'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pris-')); fs.mkdirSync(out, { recursive: true });
const { outputFiles } = await build({ entryPoints: [path.join(here, 'prisskilt-3d.ts')], bundle: true, write: false, format: 'esm', target: 'es2022' });
const files = { '/': ['text/html', '<style>@font-face{font-family:Tal;src:url(/tal.ttf);font-weight:700}</style><canvas></canvas><script type="module" src="/film.js"></script>'], '/film.js': ['text/javascript', outputFiles[0].text], '/tal.ttf': ['font/ttf', fs.readFileSync(path.join(assets, 'fonts/barlow-condensed-700.ttf'))] };
const server = http.createServer((q, s) => { const f = files[q.url]; if (!f) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f[0]); s.end(f[1]); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }), page = await browser.newPage(); page.on('pageerror', e => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.film, null, { timeout: 30000 });
for (const [name, file] of [['top', 'skilt-top'], ['bottom', 'skilt-bund'], ['over', 'saks-over'], ['under', 'saks-under']]) {
  const png = path.join(tmp, `${file}.png`); fs.writeFileSync(png, Buffer.from((await page.evaluate(n => window.film(n), name)).split(',')[1], 'base64'));
  execFileSync('cwebp', ['-quiet', '-q', '86', '-alpha_q', '90', png, '-o', path.join(out, `${file}.webp`)]); console.log(file, (fs.statSync(path.join(out, `${file}.webp`)).size / 1024).toFixed(0), 'kB');
}
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true });
