// Acceptance tests for the Field Notes atlas map (tests 30-45: the card follows the year).
// usage (from the version folder): node components/map/tests.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root = path.resolve('.');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data/ps4-data.js', 'utf8'), ctx);
const DATA = Object.values(ctx.window)[0];
const taxedIn = y => DATA.tax_paths.filter(r => r.main_site !== false && r.year === y && !r.missing && r.rate_usd18 > 0).length;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const url = 'file://' + path.join(root, 'components/map/index.html');
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(url); await p.waitForTimeout(600);
// 1-8: year slider moves the year text and the count matches the data
for (const y of [1990, 2000, 2010, 2018]) {
  await p.$eval('.fg-mp .fg-range', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, String(y));
  await p.waitForTimeout(60);
  ok(+(await p.textContent('.fg-mp__yr')) === y, `year text ${y}`);
  const cnt = await p.textContent('.fg-mp__cnt'); ok(cnt.startsWith(taxedIn(y) + ' of 31'), `count ${y}: "${cnt}" vs ${taxedIn(y)}`);
}
// 9-10: one tax style only: hatched countries = count, a single hatch pattern
ok(await p.$$eval('.fg-mp__hatch', e => e.length) === taxedIn(2018), 'hatch count 2018');
ok(await p.$$eval('.fg-mp__hatch', e => new Set(e.map(x => x.getAttribute('fill'))).size) === 1, 'one hatch pattern (no shading by rate)');
// 11: no-tax shade on the 16 non-taxing study countries in 2018
ok(await p.$$eval('.fg-mp__c--none', e => e.length) === 31 - taxedIn(2018), 'no-tax shade count 2018');
// 12: dropdown lists only the taxing countries
ok((await p.$$eval('.fg-mp__select option', o => o.filter(x => x.value).length)) === DATA.countries.length, 'dropdown = 15 taxing countries');
// 13-17: hover card shows the four Table 1 facts
await p.hover('.fg-mp__c[data-iso="SWE"]'); await p.waitForTimeout(100);
const se = DATA.countries.find(c => c.iso3 === 'SWE');
let card = await p.textContent('.fg-mp__card');
ok(!(await p.$eval('.fg-mp__card', e => e.hidden)), 'card visible on hover');
ok(card.includes('Sweden') && card.includes(String(se.year_enacted)), 'card: name and year');
ok(card.includes(se.rate_2018_usd.toFixed(2)), 'card: rate');
ok(card.includes(Math.round(se.coverage_share_2019 * 100) + '%'), 'card: coverage');
ok(card.includes(DATA.tax_paths.find(r => r.iso3 === 'SWE' && r.year === 2018).rate_share_weighted.toFixed(2)), 'card: weighted rate 2018 (panel)');
await p.mouse.move(5, 5); await p.waitForTimeout(80);
ok(await p.$eval('.fg-mp__card', e => e.hidden), 'card hides when the pointer leaves');
// 18-19: selecting from the list pins the card
await p.selectOption('.fg-mp__select', 'IRL'); await p.waitForTimeout(80);
card = await p.textContent('.fg-mp__card');
ok(card.includes('Ireland') && card.includes('2010'), 'select → card');
ok(await p.$('.fg-mp__selline') !== null, 'select → outline');
// 20: no-tax country hover card
await p.hover('.fg-mp__c[data-iso="DEU"]'); await p.waitForTimeout(80);
ok((await p.textContent('.fg-mp__card')).includes('No carbon tax'), 'no-tax card');
// 21-22: no merge-error callout, no coordinate labels, no shade switch
ok(await p.$('.fg-mp__lost, [data-w], .fg-mp__grat text') === null, 'no lost-in-code tag, no shade switch, no grid labels');
const txt = await p.evaluate(() => document.querySelector('.fg-mp').innerText);
ok(!/Czech|Slovak|merge/i.test(txt), 'no Czechia or merge error text');
// 23-25: full table inside "For the curious", sortable
ok(await p.$eval('.fg-mp__table', e => !!e.closest('details')), 'table inside For the curious');
await p.evaluate(() => document.querySelector('.fg-mp__more').open = true);
ok((await p.$$eval('.fg-mp__table tbody tr', r => r.length)) === DATA.countries.length, 'table rows = 15');
await p.click('.fg-mp__table [data-sort="rate"]'); await p.waitForTimeout(60);
ok((await p.$$eval('.fg-mp__table tbody tr', r => r[0].getAttribute('data-iso'))) === [...DATA.countries].sort((a, b) => b.rate_2018_usd - a.rate_2018_usd)[0].iso3, 'sort by rate');
// 26: missing ≠ zero: dotted fill for unrecorded rates (1992)
await p.evaluate('fgMp.year(1992)');
const missIso = DATA.tax_paths.filter(r => r.year === 1992 && r.missing).map(r => r.iso3);
ok(missIso.length > 0 && (await p.$$eval('.fg-mp__miss', e => e.length)) === missIso.length, 'dotted missing count 1992');
// 27: play advances the year
await p.evaluate('fgMp.year(2000)'); await p.click('[data-act="play"]'); await p.waitForTimeout(1300); await p.click('[data-act="play"]');
ok((await p.evaluate('fgMp.state().year')) > 2000, 'play advances');
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));

// 30-45: the card shows the selected year, from the rebuilt panel
const tp = (iso, y) => DATA.tax_paths.find(r => r.iso3 === iso && r.year === y);
const cardAt = async (iso, y) => { await p.evaluate(([i, yy]) => { fgMp.year(yy); fgMp.select(i); }, [iso, y]); await p.waitForTimeout(60); return p.textContent('.fg-mp__card'); };
let c2 = await cardAt('SWE', 2000);
ok(c2.includes('Rate in 2000') && c2.includes('$' + tp('SWE', 2000).rate_usd18.toFixed(2)), 'SWE 2000 rate from the panel: ' + c2);
ok(c2.includes('Weighted rate in 2000') && c2.includes('$' + tp('SWE', 2000).rate_share_weighted.toFixed(2)), 'SWE 2000 weighted rate');
ok(tp('SWE', 2000).rate_usd18.toFixed(2) !== tp('SWE', 2018).rate_usd18.toFixed(2), 'SWE 2000 differs from 2018 (test is meaningful)');
ok(c2.includes('For reference, 2018: rate $' + tp('SWE', 2018).rate_usd18.toFixed(2)), '2018 reference labelled in other years');
ok(c2.includes(Math.round(tp('SWE', 2000).share19 * 100) + '%') && c2.includes('2019 share'), 'coverage = 2019 share, labelled');
c2 = await cardAt('SWE', 2018);
ok(!c2.includes('For reference'), 'no reference line in 2018');
c2 = await cardAt('FRA', 2005);
ok(c2.includes('No carbon tax yet in 2005') && c2.includes('Introduced in 2014') && !c2.includes('$'), 'FRA 2005: not yet, no rate shown');
const miss = DATA.tax_paths.find(r => r.missing && r.year >= 1989);
c2 = await cardAt(miss.iso3, miss.year);
ok(c2.includes('No rate recorded for ' + miss.year) && /not the same as a rate of zero/.test(c2) && !c2.includes('$0'), `missing ${miss.iso3} ${miss.year} not shown as zero`);
// every taxing country × every slider year: rate and weighted rate equal the panel row
let allOk = true, nChecked = 0;
for (const c of DATA.countries) for (let y = 1989; y <= 2018; y++) {
  const r = tp(c.iso3, y); const t = await cardAt(c.iso3, y); nChecked++;
  if (!r || r.missing) { if (!t.includes('No rate recorded for ' + y)) { allOk = false; console.log('FAIL card', c.iso3, y, t); } continue; }
  if (!(r.rate_usd18 > 0)) { if (!t.includes('No carbon tax yet in ' + y)) { allOk = false; console.log('FAIL card', c.iso3, y, t); } continue; }
  if (!(t.includes('Rate in ' + y + '$' + r.rate_usd18.toFixed(2)) && t.includes('Weighted rate in ' + y + '$' + r.rate_share_weighted.toFixed(2)))) { allOk = false; console.log('FAIL card', c.iso3, y, t); }
}
ok(allOk, `all ${nChecked} country-year cards match the panel`);
// the hover card follows the slider too
await p.evaluate('fgMp.select(null); fgMp.year(1995)'); await p.hover('.fg-mp__c[data-iso="SWE"]'); await p.waitForTimeout(80);
ok((await p.textContent('.fg-mp__card')).includes('Rate in 1995$' + tp('SWE', 1995).rate_usd18.toFixed(2)), 'hover card in 1995');
await p.mouse.move(5, 5);
ok(errs.length === 0, 'no console errors after year checks: ' + errs.join(' | '));
// 29: no horizontal overflow at 390
const m = await b.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(url); await m.waitForTimeout(600); await m.evaluate("fgMp.select('ESP')");
ok(await m.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'no overflow at 390');
await b.close();
console.log(`map tests: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
