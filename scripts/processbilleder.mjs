// Billeder til «Sådan bliver en idé»: NEURO Ring med tre skærme, Team Nord og Ink & Art på én skærm, og Ink & Art på mobil.
// Brug: node scripts/processbilleder.mjs   Gemmes i public/assets/sider/
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const assets = path.join(import.meta.dirname, '../public/assets'), out = path.join(assets, 'sider'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'proces-'));
const src = file => `data:image/webp;base64,${fs.readFileSync(path.join(assets, file)).toString('base64')}`;
const save = (name, width) => execFileSync('cwebp', ['-quiet', '-q', '82', '-resize', String(width), '0', path.join(tmp, `${name}.png`), '-o', path.join(out, `${name}.webp`)]);
const browser = await pw.chromium.launch();
async function compose(name, html) {
  const page = await browser.newPage({ viewport: { width: 2000, height: 1250 } });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:2000px;height:1250px;overflow:hidden;position:relative}img{position:absolute;display:block}</style>${html}`);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.screenshot({ path: path.join(tmp, `${name}.png`) }); save(name, 2000);
}
const phone = (file, x, y, turn) => `<img src="${src(`projects/neuro-ring-${file}.webp`)}" style="left:${x}px;top:${y}px;width:450px;border-radius:66px;border:9px solid #150b1a;box-shadow:0 40px 90px #0d0613cc,0 0 0 2px #edb2ba55;transform:rotate(${turn}deg)">`;
async function mobile() {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'da-DK' })).newPage();
  const res = await page.goto('https://inkandart.dk/', { waitUntil: 'load' }); console.log('Ink & Art', res.status());
  await page.waitForTimeout(6000);
  // Tre skærme nede står «Først en idé» med den færdige tegning.
  for (let i = 0; i < 30; i++) { await page.evaluate(() => scrollBy({ top: 84.4, behavior: 'instant' })); await page.waitForTimeout(i % 5 === 4 ? 1500 : 50); }
  await page.waitForTimeout(2500); await page.screenshot({ path: path.join(tmp, 'hjemmesider-mobil.png') }); save('hjemmesider-mobil', 780);
}
await Promise.all([
  compose('neuro-ring-1', `<body style="background:radial-gradient(ellipse 60% 75% at 48% 45%,#573068,#231230)">${phone('uge', 130, 170, -4)}${phone('moenstre', 1180, 170, 4)}${phone('forside', 655, 110, 0)}`),
  compose('hjemmesider-1', `<img src="${src('sider/teamnord-1.webp')}" style="inset:0;width:2000px"><div style="position:absolute;inset:0;background:#fff4ee;clip-path:polygon(58.5% 0,100% 0,100% 100%,45.5% 100%)"></div><div style="position:absolute;inset:0;clip-path:polygon(59% 0,100% 0,100% 100%,46% 100%)"><img src="${src('sider/ink-art-2.webp')}" style="left:0;top:0;width:2000px"></div>`),
  mobile(),
]);
await browser.close(); fs.rmSync(tmp, { recursive: true });
