// Adfærdskontrol for pakke 1: tab-rækkefølge, piletaster, sprog, reduced motion, uden WebGL, paletter og etiketternes afstand til kanten.
// Brug: node qa/01-synlige-fejl/adfaerd.mjs [url]
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
const url = process.argv[2] ?? 'http://localhost:5173/';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const Axe = createRequire(path.join(root, 'x.js'))('@axe-core/playwright').default;
let bad = 0;
const check = (ok, name, extra = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FEJL', name, extra); };
const gl = await pw.chromium.launch();
import { AsyncLocalStorage } from 'node:async_hooks';
const own = new AsyncLocalStorage(); // hver tests vinduer lukkes bagefter, så WebGL-scenerne ikke hober sig op
const open = async (o = {}, browser = gl) => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...o }); own.getStore().push(c);
  const p = await c.newPage(); p.setDefaultTimeout(6000); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
  await p.goto(url, { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(2200); return p;
};
const tests = [
  async () => {
    const p = await open(); const hidden = [];
    for (let i = 0; i < 30; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => { const d = document.activeElement.closest('.project-detail'); return !!d && !d.closest('.open'); })) hidden.push(i); }
    check(!hidden.length, 'ingen skjulte knapper i tab-rækkefølgen');
    await p.focus('#portfolio-tab-overview'); await p.keyboard.press('ArrowRight');
    check(await p.evaluate(() => document.activeElement.id === 'portfolio-tab-progress' && !document.getElementById('portfolio-panel-progress').hidden), 'piletast skifter fane');
    await p.click('#project-career > button'); await p.waitForTimeout(800); await p.click('#career-tab-progress');
    check(await p.isVisible('#career-panel-progress'), 'klik åbner kort og fane');
    // Etiketterne svæver, så der klikkes på den faktiske skærmposition som med en mus.
    await p.evaluate(() => document.querySelector('.constellation').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(600);
    const node = await p.locator('.constellation-node').nth(1).boundingBox();
    await p.mouse.click(node.x + node.width / 2, node.y + node.height / 2); await p.waitForTimeout(1200);
    check(await p.evaluate(() => document.querySelector('#project-patrickos').classList.contains('open')), 'konstellationen åbner det rigtige kort');
    await p.click('.locale-switch button:last-of-type');
    check(await p.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('.signal-strip').getAttribute('aria-label') === 'Key figures'), 'engelsk inklusive hjælpetekster');
    check(!p.errs.length, 'ingen konsolfejl', p.errs.join(' | ').slice(0, 300));
  },
  async () => {
    const p = await open({ reducedMotion: 'reduce' });
    check(await p.evaluate(() => !document.getAnimations().some(a => a.playState === 'running')), 'reduced motion: ingen løbende CSS-animation');
  },
  async () => {
    const b = await pw.chromium.launch({ args: ['--disable-3d-apis'] }); const p = await open({}, b);
    const spots = await p.evaluate(() => [...document.querySelectorAll('.constellation-node')].map(n => { const r = n.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}`; }));
    check(new Set(spots).size === 4, 'uden WebGL: fire adskilte etiketter'); check(!p.errs.length, 'uden WebGL: ingen konsolfejl', p.errs.join(' | ').slice(0, 200)); await b.close();
  },
  ...[[390, 844], [430, 932], [768, 1024], [1440, 900], [1728, 841], [2560, 1080], [320, 700]].map(([width, height]) => async () => {
    const p = await open({ viewport: { width, height } });
    await p.evaluate(() => document.querySelector('.constellation').scrollIntoView({ block: 'center', behavior: 'instant' }));
    let least = 1e9;
    for (const [x, y] of [[.02, .1], [.98, .9], [.98, .1], [.02, .9]]) {
      const box = await p.locator('.constellation').boundingBox();
      await p.mouse.move(box.x + box.width * x, Math.min(Math.max(box.y + box.height * y, 1), height - 1)); await p.waitForTimeout(900);
      least = Math.min(least, await p.evaluate(() => { const h = document.querySelector('.constellation').getBoundingClientRect(); return Math.min(...[...document.querySelectorAll('.constellation-node')].flatMap(n => { const r = n.getBoundingClientRect(); return [r.left - h.left, h.right - r.right, r.top - h.top, h.bottom - r.bottom]; })); }));
    }
    const overlap = await p.evaluate(() => { const r = [...document.querySelectorAll('.constellation-node,.constellation-hint')].map(n => n.getBoundingClientRect()); return r.some((a, i) => r.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)); });
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(least >= 12 && !overlap && wide <= 0, `etiketter ${width}×${height}`, `mindste afstand ${Math.round(least)} px, overlap ${overlap}, sidelæns ${wide}`);
  }),
  ...['light', 'dark'].map(theme => async () => {
    const p = await open(); await p.evaluate(t => { document.documentElement.dataset.palette = 'sand-syre'; document.documentElement.dataset.theme = t; }, theme); await p.waitForTimeout(900);
    const v = (await new Axe({ page: p }).withRules(['color-contrast']).analyze()).violations.flatMap(x => x.nodes.map(n => n.target.join(' ')));
    check(!v.length, `sand-syre ${theme}: kontrast`, v.slice(0, 5).join(' | '));
  }),
];
await Promise.all([0, 1, 2].map(async () => { while (tests.length) { const t = tests.shift(), used = []; try { await own.run(used, t); } catch (e) { check(false, 'afbrudt', e.message.split('\n').slice(0, 4).join(' ')); } await Promise.all(used.map(c => c.close().catch(() => {}))); } }));
await gl.close(); console.log(bad ? `${bad} fejl` : 'ALT OK'); process.exit(bad ? 1 : 0);
