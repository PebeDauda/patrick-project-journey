// Laver logobåndets 3D-figurer i public/assets/baand: <navn>-3d.webp (i bevægelse) og <navn>-stille.webp (mindre bevægelse).
// Kræver avifenc (Homebrew libavif) til den lette AVIF-udgave.
// Brug: node scripts/baand-3d.mjs [wobs neuro neuro-ring patrickos wobs-executive]   PROEVE=<mappe> gemmer et kontaktark pr. figur, PROEVE_KUN=1 laver kun arket.
// STOR=<mappe> gemmer i stedet store udgaver med gennemsigtig baggrund: stillbillede (PNG) og bevægelse (WebP og MOV). FIN=1 oveni giver 1680 px og 30 billeder i sekundet.
import { execFile, execFileSync } from 'node:child_process'; import { promisify } from 'node:util'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
import { build } from 'esbuild';
const run = promisify(execFile), root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const here = import.meta.dirname, assets = path.join(here, '../public/assets'), out = path.join(assets, 'baand'), { PROEVE, PROEVE_KUN, STOR, FIN } = process.env, N = FIN ? 165 : 110, MS = FIN ? 33 : 50;
const names = process.argv.length > 2 ? process.argv.slice(2) : ['wobs', 'neuro', 'neuro-ring', 'patrickos'], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'baand-'));
const { outputFiles } = await build({ entryPoints: [path.join(here, 'baand-3d.ts')], bundle: true, write: false, format: 'esm', target: 'es2022' });
const read = f => fs.readFileSync(path.join(assets, f));
const files = { '/': ['text/html', '<canvas></canvas><script type="module" src="/film.js"></script>'], '/film.js': ['text/javascript', outputFiles[0].text], '/neuro.png': ['image/png', read('projects/neuro-wordmark.png')], '/wobs.png': ['image/webp', read('projects/wobs-wordmark-light.webp')], '/patrickos.png': ['image/webp', read('baand/patrickos.webp')], '/hjerne.webp': ['image/webp', read('hjerne/hel.webp')] };
// Hjernen i jakkesæt bruges ikke på siden. Dens lag ligger i Patricks grafikmappe: LAG=<mappe med hjerne, ord og linje som PNG>. Jakken tegnes i jakkesaet.ts.
if (process.env.LAG) for (const f of ['hjerne', 'ord', 'linje']) files[`/executive/${f}.png`] = ['image/png', fs.readFileSync(path.join(process.env.LAG, `${f}.png`))];
const server = http.createServer((q, s) => { const f = files[q.url]; if (!f) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f[0]); s.end(f[1]); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] });
await Promise.all(names.map(async name => {
  const page = await browser.newPage(); page.on('pageerror', e => console.error(name, e.message)); page.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && console.error(name, m.text().slice(0, 600)));
  await page.goto(`http://127.0.0.1:${server.address().port}/#${name}${STOR ? '@4' : ''}`); await page.waitForFunction(() => window.film, null, { timeout: 30000 });
  const list = [], jobs = [], wanted = PROEVE_KUN ? [0, 14, 28, 42, 55, 69, 83, 97] : [...Array(N).keys()];
  for (const i of wanted) { const f = path.join(tmp, `${name}-${String(i).padStart(3, '0')}.png`); fs.writeFileSync(f, Buffer.from((await page.evaluate(u => window.film(u), i / N)).split(',')[1], 'base64')); if (STOR && i === 0) fs.copyFileSync(f, path.join(STOR, `${name}-3d-stillbillede.png`)); if (!FIN) jobs.push(run('sips', ['-Z', STOR ? '840' : '340', f])); list.push(f); }
  await Promise.all(jobs); await page.close();
  if (PROEVE) { const eight = PROEVE_KUN ? list : [0, 14, 28, 42, 55, 69, 83, 97].map(i => list[i]); await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=0x2b162e:s=1360x502', ...eight.flatMap(f => ['-i', f]), '-filter_complex', eight.map((_, k) => `[${k ? `v${k}` : '0'}][${k + 1}]overlay=${(k % 4) * 340}:${k > 3 ? 251 : 0}[v${k + 1}]`).join(';'), '-map', '[v8]', '-frames:v', '1', path.join(PROEVE, `3d-${name}.png`)]); }
  if (PROEVE_KUN) return;
  if (STOR) return Promise.all([run('img2webp', ['-loop', '0', '-lossy', '-q', '85', '-m', '3', '-d', String(MS), ...list, '-o', path.join(STOR, `${name}-3d-animeret.webp`)]),
    run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(1000 / MS), '-pattern_type', 'glob', '-i', path.join(tmp, `${name}-[0-9]*.png`), '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', path.join(STOR, `${name}-3d-animeret.mov`)])]);
  await run('img2webp', ['-loop', '0', '-lossy', '-q', '40', '-m', '4', '-d', String(MS), ...list, '-o', path.join(out, `${name}-3d.webp`)]);
  // AVIF fylder en brøkdel og vælges af alle nyere browsere. WebP er reserven.
  await run('avifenc', ['--fps', String(1000 / MS), '-q', '58', '--qalpha', '70', '-s', '4', '-y', '420', '-j', '4', ...list, path.join(out, `${name}-3d.avif`)]);
  await run('cwebp', ['-quiet', '-q', '88', list[0], '-o', path.join(out, `${name}-stille.webp`)]);
  console.log(name, (fs.statSync(path.join(out, `${name}-3d.webp`)).size / 1024).toFixed(0), 'kB');
}));
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true });
