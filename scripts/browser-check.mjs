// Browser regression with Playwright headless engines: chromium (headless shell), webkit (Safari engine) and chrome (the installed Google Chrome app as a separate headless instance with a temporary profile; never touches the user's own Chrome). Playwright is installed globally (npm i -g playwright).
// Usage: node scripts/browser-check.mjs <baseURL> [--pages /,/om] [--engines chromium,webkit,chrome] [--out qa/<pakke>] [--a11y] [--compare <tidligere-out-mappe>]
// --a11y     adds axe-core accessibility checks (off by default)
// --themes light,dark  temaer, der kontrolleres (gemmes i localStorage som på siden)
// Motorer og bredder køres samtidig. Der ventes på 'load' og ikke 'networkidle', fordi Sanity Live kan holde en forbindelse åben.
// --compare  reports screenshots whose bytes differ from an earlier run (hash comparison, not a visual diff; informational)
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const base = (args.find(a => /^https?:/.test(a)) ?? 'http://127.0.0.1:8766').replace(/\/$/, '');
const opt = (name, fallback) => { const i = args.indexOf(name); return i > -1 && args[i + 1] ? args[i + 1] : fallback; };
const pages = opt('--pages', '/').split(',');
const engines = opt('--engines', 'chromium,webkit').split(',');
const out = path.resolve(opt('--out', 'qa/browser-check'));
const widths = [320, 390, 768, 1440, 1728];
const themes = opt('--themes', 'light,dark').split(',');
const settle = 2500;
const a11y = args.includes('--a11y');
const compareDir = opt('--compare', null) && path.resolve(opt('--compare', null));
const changed = [];

if (process.platform === 'darwin' && process.env.CODEX_SANDBOX === 'seatbelt') {
  console.error('Browserkontrollen er stoppet før browserstart. Codex-sandkassen på macOS blokerer Playwright. Brug projektets isolerede Chrome DevTools eller Safari MCP.');
  process.exit(2);
}

const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const requirePlaywright = createRequire(path.join(globalRoot, 'playwright', 'package.json'));
const playwright = requirePlaywright('./index.js');
const AxeBuilder = a11y ? createRequire(path.join(globalRoot, 'x.js'))('@axe-core/playwright').default : null;
fs.mkdirSync(out, { recursive: true });

const results = [];
let failures = 0;
const fail = (msg, rec) => { rec.problems.push(msg); failures++; };

await Promise.all(engines.map(async engine => {
  const browser = engine === 'chrome' ? await playwright.chromium.launch({ channel: 'chrome', headless: true }) : await playwright[engine].launch({ headless: true });
  const jobs = pages.flatMap(pagePath => widths.flatMap(width => themes.map(theme => ({ pagePath, width, theme }))));
  // Tre sider ad gangen pr. motor: hurtigt uden at WebGL-scenerne overbelaster maskinen.
  await Promise.all([0, 1, 2].map(async () => {
    while (jobs.length) {
      const { pagePath, width, theme } = jobs.shift();
      const rec = { engine, page: pagePath, width, theme, problems: [] };
      const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 1000 } }); await context.addInitScript(() => { try { sessionStorage.setItem('journey-launch-v18', 'seen'); } catch {} });
      const page = await context.newPage();
      await page.addInitScript(t => localStorage.setItem('pos-theme', t), theme);
      const errors = [];
      page.on('pageerror', e => errors.push('pageerror: ' + e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
      page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
      await page.goto(base + pagePath, { waitUntil: 'load' });
      await page.waitForTimeout(settle);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail('horizontal overflow', rec);
      const slug = pagePath.replace(/[^a-z0-9]+/gi, '_') || '_';
      const shot = `${engine}-${slug}-${width}-${theme}.png`;
      await page.screenshot({ path: path.join(out, shot), fullPage: true });
      if (compareDir && fs.existsSync(path.join(compareDir, shot)) && !fs.readFileSync(path.join(compareDir, shot)).equals(fs.readFileSync(path.join(out, shot)))) changed.push(shot);
      if (a11y) {
        const axe = await new AxeBuilder({ page }).analyze();
        rec.a11yViolations = axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
        axe.violations.forEach(v => fail(`a11y ${v.id} (${v.impact}, ${v.nodes.length} nodes)`, rec));
      }
      await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => { const e = document.activeElement; return e && e !== document.body ? { tag: e.tagName, visible: !!(e.offsetWidth || e.offsetHeight) } : null; });
      rec.firstTabStop = focus;
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // Some pages reload themselves when the motion setting changes. Let that finish first.
      await page.waitForTimeout(250);
      await page.waitForLoadState('load');
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(500);
      errors.forEach(e => fail(e, rec));
      results.push(rec);
      await context.close();
    }
  }));
  await browser.close();
}));
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ results, changedScreenshots: changed }, null, 2));
if (compareDir) console.log(`Changed since ${compareDir}: ${changed.length ? changed.join(', ') : 'none'}`);
console.log(failures ? `FAIL: ${failures} problem(s), see ${out}/results.json` : `PASS: ${results.length} checks (${engines.join(', ')}) at ${widths.join('/')} px`);
process.exit(failures ? 1 : 0);
