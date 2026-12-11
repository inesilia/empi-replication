// Accessibility scan (axe-core, WCAG 2.1 A/AA) of each standalone component in
// its start and its revealed state, plus the review page.
// usage: node tools/a11y.mjs   (needs axe-core and playwright resolvable)
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const root = path.resolve('.');
const OPEN = "document.querySelectorAll('details').forEach(d => d.open = true)";
const P = [
  ['components/landing/index.html', ['']],
  ['components/scenario/index.html', ['']],
  ['components/extension/index.html', ['', OPEN]],
  ['components/map/index.html', ['', "fgMp.select('IRL')", OPEN]],
  ['components/results-chart/index.html', ['', 'fgRc.show()', OPEN]],
  ['components/table/index.html', ['', 'fgTb.set({ci:true})']],
  ['components/lottery/index.html', ['', 'fgLt.draw(); fgLt.weak(true)']],
  ['components/quiz/index.html', ['']],
  ['components/verdict/index.html', ['', OPEN]],
  ['index.html', ['', ...['answer', 'map', 'emissions', 'trust', 'test', 'verdict', 'quiz', 'sources'].map(id => `ccShow('${id}'); ${OPEN}` + (id === 'emissions' ? '; fgRc.show(); document.querySelector("#rc-host [data-o=gdp]").click()' : id === 'trust' ? '; fgTb.set({ci:true})' : id === 'test' ? '; fgLt.draw()' : ''))]],
];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
let total = 0;
for (const w of [1280, 390]) for (const [file, list] of P) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('file://' + path.join(root, file)); await p.waitForTimeout(800);
  for (const js of list) {
    if (js) { await p.evaluate(js); await p.waitForTimeout(2600); }
    await p.evaluate(AXE);
    const r = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' ; ')));
    total += r.length;
    console.log(`${w} ${file} ${js || 'start'}: ${r.length ? r.join('\n   ') : '0 violations'}`);
  }
  await p.close();
}
await b.close();
console.log('\nTotal violations:', total);
process.exit(total ? 1 : 0);
