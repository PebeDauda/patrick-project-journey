// Samler foer/ og efter/ til én selvstændig HTML-fil. Brug: node qa/01-synlige-fejl/byg-side.mjs
import fs from 'node:fs'; import path from 'node:path';
const d = import.meta.dirname, img = (m, id) => `data:image/jpeg;base64,${fs.readFileSync(path.join(d, m, id + '.jpg')).toString('base64')}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fixes = [
  ['Bunden kan læses i mørk tilstand', 'Logo og bundtekst var mørke på mørk baggrund. Nu er de lyse i begge tilstande.', [['footer-moerk', 'Computer'], ['footer-moerk-mobil', 'Mobil']]],
  ['Destination kan læses i mørk tilstand', 'Den store tekst forsvandt ind i hjernen. Nu er den lys, og de små linjer øverst har også fået nok kontrast.', [['destination-moerk', 'Computer']]],
  ['Projektnavnene er skarpe i konstellationen', 'I mørk tilstand lå mørk tekst på grå felter. Nu følger felterne siden.', [['etiketter-moerk', 'Computer, mørk']]],
  ['Alle fire projekter er inde i billedet', 'Creative Studio og Portfolio blev skåret af, og siden kunne rulle sidelæns på tablet og små mobiler. Kameraet finder nu selv den rette afstand på alle skærme.', [['konstellation-desktop', 'Computer'], ['konstellation-tablet', 'Tablet'], ['konstellation-mobil', 'Mobil']]],
  ['Pilen er rund igen', 'Teksten ved siden af klemte cirklen til en smal oval på mobil.', [['pil-mobil', 'Mobil']]],
  ['Procesfigurerne ses på mobil', 'De kom kun frem med en mus. Nu er de altid synlige på mobil, og på computer tegnes kun den figur, du peger på.', [['proces-mobil', 'Mobil']]],
  ['Små skærme får plads til nøgletallene', 'Tallene stak ud over kanten på de smalleste mobiler.', [['noegletal-320', 'Lille mobil']]],
  ['Siden virker uden 3D', 'Uden grafikmotor lå alle fire projekter oven i hinanden i hjørnet. Nu vises et enkelt kort med streger.', [['uden-webgl', 'Computer uden 3D']]],
  ['Små tekster er større', 'Tekster på 7 til 10 pixel er nu mindst 11, og de svageste farver er gjort tydeligere.', [['projektkort-desktop', 'Computer'], ['projektkort-mobil', 'Mobil']]],
];
const hidden = [
  ['Klik på projektkort', 'Nogle klik ramte kortet i stedet for knappen og gjorde ingenting. Det er rettet.'],
  ['Tastatur', 'Tab-tasten går ikke længere gennem seks usynlige knapper, og piletasterne skifter mellem Oversigt og Fremdrift.'],
  ['Deling og Google', 'Siden har fået delingsbillede, fast adresse og sitemap. Et gammelt udviklermærke er fjernet.'],
  ['Sikkerhed', 'Fem sikkerhedsindstillinger er slået til. Sanity Studio er tilladt i opsætningen, men visningen dér er først testet, når siden er udgivet.'],
  ['Ubrugte billeder', 'Fem billeder på 1,3 MB er flyttet fra den offentlige mappe til idébanken. Intet er slettet.'],
];
const texts = [
  ['Under projektlisten', 'Fremdriftstallene er retningsgivende statusestimater — ikke falsk præcision.', 'Fremdriftstallene er vejledende skøn, ikke præcise målinger.', 'Progress figures are rough estimates, not exact measurements.'],
  ['Career Suite, oversigt', '… der finder et menneskes reelle styrker — ikke bare matcher ord i et CV.', 'Et rekrutterings- og karriereopdagelseslag, der finder et menneskes reelle styrker og ikke bare matcher ord i et CV.', 'A recruitment and career-discovery layer that finds a person’s real strengths, not just matching words in a CV.'],
  ['PatrickOS, destination', '… en koordineret AI-organisation ud — modulær, sikker og i stand til …', 'Et produkt andre kan tage i brug: personlig kontekst ind, en koordineret AI-organisation ud. Den er modulær, sikker og i stand til at udføre meningsfuldt arbejde med menneskelig godkendelse.', 'A product others can adopt: personal context in, a coordinated AI organisation out. It is modular, safe and capable of executing meaningful work with human approval.'],
  ['PatrickOS, næste bevægelse', '… agentisolering og distribution — og forbind derefter systemet …', 'Styrk deterministiske hooks, skill-pakning, agentisolering og distribution. Forbind derefter systemet med virkeligt arbejde som karriereudvikling og kreativ produktion.', 'Strengthen deterministic hooks, skill packaging, agent isolation and distribution. Then connect the system to real work such as career development and creative production.'],
  ['Øverst på siden', 'Opdateret 18.08.26', 'Ny dato, når du har bekræftet, at projekternes status stadig passer.', 'Same date in English.'],
];
let n = 0;
const slider = ([id, label]) => { n++; return `<figure><figcaption>${label}</figcaption><div class="ba"><img src="${img('foer', id)}" alt="Før: ${label}"><img class="after" src="${img('efter', id)}" alt="Efter: ${label}"><span class="tag l">Før</span><span class="tag r">Efter</span><i></i><input type="range" min="0" max="100" value="50" aria-label="Sammenlign før og efter, ${label}, billede ${n}"></div></figure>`; };
const html = `<!DOCTYPE html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Project Journey: før og efter</title><style>
:root{--ink:#2c0d32;--paper:#fff7e5;--pink:#f28ea2;--rose:#a8336a;--line:#2c0d3230}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 "Helvetica Neue",Helvetica,Arial,sans-serif}
main{max-width:1180px;margin:auto;padding:56px 24px 90px}h1{font-size:clamp(40px,7vw,84px);line-height:.95;letter-spacing:-.04em;margin:0 0 20px}h2{font-size:clamp(25px,3vw,36px);line-height:1.1;letter-spacing:-.025em;margin:0 0 10px;text-wrap:balance}
p{max-width:65ch;margin:0}section{padding:56px 0 0}.shots{display:flex;flex-wrap:wrap;gap:26px;margin-top:24px;align-items:flex-start}
figure{margin:0;flex:1 1 620px;max-width:100%}figure.p{flex:0 1 340px}figcaption{font-size:14px;margin-bottom:8px}
.ba{--x:50%;position:relative;overflow:hidden;border-radius:12px;background:#0001;touch-action:pan-y}.ba img{display:block;width:100%}.ba .after{position:absolute;inset:0;clip-path:inset(0 0 0 var(--x))}
.ba i{position:absolute;top:0;bottom:0;left:var(--x);width:3px;margin-left:-1.5px;background:var(--pink);pointer-events:none}.ba i:after{content:"";position:absolute;top:50%;left:50%;width:38px;height:38px;margin:-19px;border-radius:50%;background:var(--pink);border:3px solid var(--paper);box-shadow:0 3px 12px #0005}
.ba input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}.ba:has(input:focus-visible){outline:3px solid var(--rose);outline-offset:4px}
.tag{position:absolute;top:12px;padding:4px 11px;border-radius:99px;background:var(--ink);color:var(--paper);font-size:14px;pointer-events:none;z-index:1}.l{left:12px}.r{right:12px}
dl{margin:22px 0 0}dl div{display:grid;grid-template-columns:230px 1fr;gap:6px 24px;padding:15px 0;border-top:1px solid var(--line)}dt{font-weight:700}dd{margin:0;max-width:65ch}
.tw{overflow-x:auto;margin-top:22px}table{border-collapse:collapse;width:100%;min-width:820px;font-size:16px}th,td{text-align:left;vertical-align:top;padding:14px 18px 14px 0;border-top:1px solid var(--line)}
@media(max-width:640px){dl div{grid-template-columns:1fr}main{padding:36px 16px 60px}figure.p{flex-basis:100%}}
</style></head><body><main><h1>Før og efter</h1><p>Ni synlige rettelser på Project Journey. Træk i billederne for at sammenligne. Alt ligger kun lokalt, og den udgivne side er ikke ændret.</p>
${fixes.map(([h, t, s]) => `<section><h2>${h}</h2><p>${t}</p><div class="shots">${s.map(x => slider(x).replace('<figure>', /mobil|320/.test(x[0]) ? '<figure class="p">' : '<figure>')).join('')}</div></section>`).join('\n')}
<section><h2>Rettelser, der ikke ses på et billede</h2><dl>${hidden.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
<section><h2>Tekster til din godkendelse</h2><p>Intet er ændret i Sanity endnu. Sig ja, eller skriv din egen version.</p><div class="tw" tabindex="0" role="region" aria-label="Tekstforslag"><table><thead><tr><th>Sted</th><th>Nu</th><th>Forslag på dansk</th><th>Forslag på engelsk</th></tr></thead><tbody>${texts.map(r => `<tr>${r.map((c, i) => `<td${i === 3 ? ' lang="en"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
</main><script>document.querySelectorAll('.ba input').forEach(i=>i.addEventListener('input',()=>i.parentElement.style.setProperty('--x',i.value+'%')))</script></body></html>`;
fs.writeFileSync(path.join(d, 'foer-efter.html'), html); console.log((html.length / 1e6).toFixed(1), 'MB');
