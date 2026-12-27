// Tekstregler for Project Journey: ingen tankestreger eller semikolon i synlig tekst, titler, beskrivelser og alt-tekster, og ingen omtale af AI-billeder.
// Siden renderes af en server, så den hentes fra en adresse. Begge sprog kontrolleres i en browser.
// Brug: node scripts/copy-check.mjs [http://localhost:5173]   Exitkode 1 ved brud.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const url = process.argv[2] ?? 'http://localhost:5173';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const { chromium } = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const rules = [
  ['tankestreg', /[\u2013\u2014]|\s--\s/],
  ['semikolon', /;/],
  ['omtale af AI-billede', /AI-genereret billede|AI-generated image|generated image|illustrativ|konceptbillede|concept image/i],
];
const browser = await chromium.launch();
let failures = 0;
for (const locale of ['da', 'en']) {
  const page = await browser.newPage();
  await page.addInitScript(l => localStorage.setItem('pos-locale', l), locale);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(l => document.documentElement.lang === l, locale);
  const texts = await page.evaluate(() => {
    const out = [document.title, ...[...document.querySelectorAll('meta[name=description],meta[property^="og:"]')].map(m => m.content)];
    document.querySelectorAll('[alt],[aria-label],[title]').forEach(e => !e.matches('.brand') && ['alt', 'aria-label', 'title'].forEach(a => out.push(e.getAttribute(a) ?? '')));
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const parent = walk.currentNode.parentElement;
      // Logoet P\u2014OS er en godkendt undtagelse.
      if (!parent.closest('script,style,.brand')) out.push(walk.currentNode.textContent);
    }
    return [...new Set(out.map(t => t.trim()).filter(Boolean))];
  });
  for (const text of texts) for (const [name, re] of rules) if (re.test(text)) { failures++; console.error(`FEJL ${locale} ${name}: ${text.slice(0, 160)}`); }
  await page.close();
}
await browser.close();
console.log(failures ? `${failures} brud` : 'OK: tekstreglerne holder på dansk og engelsk');
process.exit(failures ? 1 : 0);
