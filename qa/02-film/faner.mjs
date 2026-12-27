// Skift mellem fanerne: adresse, tilbageknap, sprog, tema og at hjernen starter igen. Brug: node qa/02-film/faner.mjs
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import path from 'node:path';
const root = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); const pw = createRequire(path.join(root, 'playwright', 'package.json'))('./index.js');
const b = await pw.webkit.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []; let bad = 0;
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
const ok = (v, n) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FEJL', n); }; const live = () => p.waitForSelector('.hero[data-stage="live"]', { timeout: 12000 }).then(() => true, () => false);
await p.goto('http://localhost:5173/', { waitUntil: 'load' }); ok(await live(), 'hjernen starter');
await p.click('.locale-switch button:last-of-type'); await p.click('.theme-switch');
await p.click('.site-tabs a >> nth=1'); await p.waitForURL('**/hjemmesider'); await p.waitForSelector('#teamnord');
ok((await p.textContent('h1')).startsWith('Websites'), 'sproget følger med'); ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'temaet følger med');
ok(await p.getAttribute('.site-tabs a >> nth=1', 'aria-current') === 'page', 'aktiv fane er markeret');
await p.goBack(); await p.waitForSelector('#vision'); ok(await live(), 'tilbageknappen virker, og hjernen starter igen');
ok(!errs.length, 'ingen konsolfejl ' + errs.join(' | ').slice(0, 300)); await b.close(); process.exit(bad ? 1 : 0);
