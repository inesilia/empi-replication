// Checks the site as a visitor gets it from a web server (GitHub Pages or
// `python3 -m http.server`): every page and direct chapter link opens, every
// file loads (no 404), the two typefaces load, no request leaves the site,
// no console errors, and the main interactions respond.
// usage: node tools/served.mjs http://localhost:8000/website/ [width]
import { chromium } from 'playwright';
const base = (process.argv[2] || 'http://localhost:8000/website/').replace(/\/?$/, '/');
const W = +(process.argv[3] || 1280);
const origin = new URL(base).origin;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const p = await b.newPage({ viewport: { width: W, height: 900 } });
const errs = [], bad = [], outside = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
p.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) outside.push(r.url()); });
const res = [];
const ok = (name, pass, info = '') => res.push({ name, pass, info });

await p.goto(base); await p.waitForTimeout(1200);
ok('start page: top bar hidden', await p.$eval('.cc-bar', e => e.hidden));
ok('fonts: Spectral and Hanken loaded', await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "FG Spectral"') && document.fonts.check('16px "FG Hanken"') && [...document.fonts].some(f => f.status === 'loaded' && /Spectral/.test(f.family)); }));
await p.click('.fg-ld__cta'); await p.waitForTimeout(600);
ok('"Can we have both?" opens the short answer and the top bar', (await p.evaluate(() => location.hash)) === '#answer' && !(await p.$eval('.cc-bar', e => e.hidden)));

const pages = ['answer', 'map', 'emissions', 'trust', 'test', 'verdict', 'quiz', 'sources'];
for (const id of pages) {
  await p.click(`.cc-bar [data-page="${id}"]`); await p.waitForTimeout(700);
  ok(`top bar link → #${id}`, await p.evaluate(i => !document.getElementById(i).hidden && document.getElementById(i).innerText.trim().length > 40, id));
}
// direct chapter links in a fresh tab
for (const id of pages) {
  const q = await b.newPage({ viewport: { width: W, height: 900 } });
  q.on('pageerror', e => errs.push(id + ': ' + e.message));
  await q.goto(base + 'index.html#' + id); await q.waitForTimeout(900);
  ok(`direct link index.html#${id}`, await q.evaluate(i => !document.getElementById(i).hidden && document.querySelectorAll('.cc-page:not([hidden])').length === 1, id));
  await q.close();
}
// interactions
await p.goto(base + '#map'); await p.waitForTimeout(900);
await p.evaluate(() => fgMp.year(1995)); await p.waitForTimeout(200);
ok('map: year slider to 1995', await p.evaluate(() => fgMp.state().year === 1995));
await p.evaluate(() => fgMp.select('SWE')); await p.waitForTimeout(200);
ok('map: country card for Sweden', /Sweden/.test(await p.evaluate(() => document.querySelector('#mp-host').innerText)));
await p.goto(base + '#emissions'); await p.waitForTimeout(900);
ok('chart: starts without estimates', await p.$$eval('#rc-host .fg-rc__dot', d => d.length === 0));
await p.click('#rc-host [data-act="show"]'); await p.waitForTimeout(1400);
ok('chart: "Show the estimates" reveals 7 points', await p.$$eval('#rc-host .fg-rc__dot', d => d.length === 7));
await p.click('#rc-host [data-o="gdp"]'); await p.waitForTimeout(900);
ok('chart: GDP opens directly after a reveal', await p.$$eval('#rc-host .fg-rc__dot', d => d.length === 7) && /growth/.test(await p.$eval('#emissions .fg-title', e => e.textContent)));
await p.evaluate(() => { document.querySelector('#rc-host details').open = true; }); await p.click('#rc-host [data-spec="flexible"]'); await p.waitForTimeout(500);
ok('chart: model switch to the unrestricted model', await p.$eval('#rc-host [data-spec="flexible"]', e => e.getAttribute('aria-pressed') === 'true'));
await p.goto(base + '#trust'); await p.waitForTimeout(900);
await p.click('.fg-tb__cibtn'); await p.waitForTimeout(300);
ok('table: confidence intervals open on request', await p.$eval('.fg-tb__cibtn', e => e.getAttribute('aria-pressed') === 'true'));
ok('extension: event study drawn', await p.$$eval('#ex-host .fg-ex__dot', d => d.length >= 10));
await p.goto(base + '#test'); await p.waitForTimeout(900);
const drawBtn = await p.$('#lt-host button.fg-btn--main'); if (drawBtn) await drawBtn.click(); await p.waitForTimeout(600);
ok('lottery: drawing the lots tags regions', /taxed at \$/.test(await p.evaluate(() => document.querySelector('#lt-host').innerHTML)));
await p.goto(base + '#verdict'); await p.waitForTimeout(900);
ok('verdict: back button points to the start', await p.$eval('#vd-host a.fg-bigbtn', a => a.getAttribute('href') === '#start'));
await p.goto(base + '#sources'); await p.waitForTimeout(700);
ok('sources: six references', await p.$$eval('.cc-bib li', l => l.length === 6));
const refs = await p.$$eval('a[href^="https://"]', as => as.map(a => a.href));
ok('sources: external links are https', refs.every(u => u.startsWith('https://')), refs.length + ' links');
await p.goto(base + '#quiz'); await p.waitForTimeout(1200);
ok('quiz: three questions', await p.$$eval('.ps4-quiz__q', q => q.length === 3));
const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
ok('no horizontal overflow', !overflow);

ok('no file failed to load (HTTP 4xx/5xx)', bad.length === 0, bad.join(' | '));
ok('no request to another server', outside.length === 0, outside.slice(0, 5).join(' | '));
ok('no console errors', errs.length === 0, errs.slice(0, 5).join(' | '));
await b.close();
for (const r of res) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.info && !r.pass ? '  (' + r.info + ')' : ''}`);
console.log(`\n${res.filter(r => r.pass).length}/${res.length} passed at ${W}px, ${base}`);
process.exitCode = res.every(r => r.pass) ? 0 : 1;
