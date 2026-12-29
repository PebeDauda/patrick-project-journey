// Fire filmbilleder pr. hjemmeside til fanen Hjemmesider, i dobbelt opløsning.
// Brug: node scripts/sidebilleder.mjs <id>=<url>[@skærm,skærm,…] …   Gemmes i public/assets/sider/<id>-<n>.webp
// Tallene efter @ er steder på siden fra 0 (top) til 1 (bund).
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const out = path.join(import.meta.dirname, '../public/assets/sider'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sider-'));
fs.mkdirSync(out, { recursive: true });
const browser = await pw.chromium.launch();
await Promise.all(process.argv.slice(2).map(async arg => {
  const [, id, url, spots] = arg.match(/^([a-z-]+)=([^@]+)(?:@(.+))?$/);
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'da-DK' })).newPage();
  const res = await page.goto(url, { waitUntil: 'load' }); console.log(id, res.status(), await page.title());
  // Dansk udgave, hvis siden har en sprogknap, og ingen mailadresse i billedet.
  if (await page.evaluate(() => document.documentElement.lang.slice(0, 2)) !== 'da') await page.getByText('DK', { exact: true }).first().click({ timeout: 2500 }).catch(() => {});
  await page.waitForTimeout(7000);
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  let y = 0, n = 0;
  for (const spot of (spots ?? '0,.3,.6,.9').split(',').map(Number)) {
    while (y < spot * height) { y = Math.min(y + 450, spot * height); await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(90); }
    await page.waitForTimeout(1800); n++;
    await page.evaluate(() => document.querySelectorAll('a[href^="mailto:"]').forEach(a => { a.style.visibility = 'hidden'; }));
    const png = path.join(tmp, `${id}-${n}.png`); await page.screenshot({ path: png });
    execFileSync('cwebp', ['-quiet', '-q', '78', '-resize', '2000', '0', png, '-o', path.join(out, `${id}-${n}.webp`)]);
  }
}));
await browser.close(); fs.rmSync(tmp, { recursive: true });
