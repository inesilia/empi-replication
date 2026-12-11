// Acceptance tests for the comparison table. Run from website/: node components/table/tests.mjs
import { chromium } from 'playwright';
import path from 'node:path';
const url = 'file://' + path.resolve('components/table/index.html');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
for (const w of [1280, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url); await p.waitForTimeout(500);
  const cells = () => p.$$eval('.fg-tb__table tbody tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(td => td.textContent.trim())));
  let c = await cells();
  ok(c.length === 3 && c[0].length === 4, w + ': 3 outcomes x 4 sources, always');
  ok(await p.$('[data-col], [data-spec]') === null, w + ': no column filter, no model switch');
  ok(c[0][0].startsWith('−3.9%'), w + ': paper emissions −3.9');
  ok(c[0][1].startsWith('−3.89%**'), w + ': replication emissions −3.89 with ** (got ' + c[0][1].slice(0, 12) + ')');
  ok(c[0][2].startsWith('−3.96%**'), w + ': corrected emissions −3.96 **');
  ok(c[0][3].startsWith('+4.11%') && !c[0][3].includes('*'), w + ': extension +4.11, no stars');
  ok(c[1][0].startsWith('–') && c[2][0].startsWith('–'), w + ': paper GDP and jobs show a dash, no quote');
  ok(c[2][2].startsWith('–'), w + ': corrected jobs shows a dash');
  ok(c[1][2].startsWith('–') && !c[1][2].includes('0.33'), w + ': corrected GDP (not in PS3) hidden behind a dash');
  ok(c[1][1].startsWith('−0.36%') && c[2][1].startsWith('−0.02%'), w + ': replication GDP −0.36, jobs −0.02, no stars');
  ok(c[1][3].startsWith('+2.46%') && c[2][3].startsWith('+1.91%'), w + ': extension GDP +2.46, jobs +1.91');
  const notesTxt = await p.$eval('.fg-tb__notes', e => e.textContent);
  ok(/Figures 5 and 7/.test(notesTxt) && /prints no number/.test(notesTxt), w + ': paper dash names its reason');
  ok(/Related but different quantities/.test(notesTxt) && /six years after/.test(notesTxt) && /average/.test(notesTxt), w + ': one estimand note');
  ok(/Our report gives the corrected result for emissions only/.test(notesTxt), w + ': corrected dash reason');
  if (w === 1280) {
    const g = await p.$$eval('.fg-tb__groups th', t => t.map(x => [x.textContent, x.getAttribute('colspan')]));
    ok(g.length === 2 && /six years/.test(g[0][0]) && g[0][1] === '3' && /average of years 0–6/.test(g[1][0]) && /Difference-in-differences/.test(g[1][0]), w + ': header groups columns by estimand ' + JSON.stringify(g));
  } else {
    ok(/average of years 0–6/.test(c[0][3]) && /after six years/.test(c[0][1]), w + ': estimand named in each stacked cell');
  }
  const txt = await p.evaluate(() => document.querySelector('.fg-tb').innerText);
  ok(!/Czech|Slovak|same result|p\. \d|negligible|not estimated for the site/.test(txt), w + ': no country names, page numbers, quotes or old tags');
  ok(!/ to /.test(c.flat().join(' ')), w + ': intervals hidden by default');
  ok((await p.$$eval('.fg-tb__notes li', l => l.length)) === 3, w + ': three footnotes');
  await p.click('.fg-tb__cibtn'); await p.waitForTimeout(100); c = await cells();
  ok(c[0][1].includes('−7.5 to −0.3'), w + ': intervals on request (got ' + c[0][1] + ')');
  ok(await p.$eval('.fg-tb__cibtn', e => e.getAttribute('aria-pressed')) === 'true', w + ': button pressed state');
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(over <= 0, w + ': no horizontal overflow');
  ok(errs.length === 0, w + ': no console errors ' + errs.join('|'));
  await p.close();
}
await b.close();
console.log(`table tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
