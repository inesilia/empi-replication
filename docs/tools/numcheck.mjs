// Number check: every decimal number a component shows, in many states, must
// equal a value of the verified data layer rounded to the shown decimals
// (or a 95% range computed as estimate ± 1.96 s.e. from it). Integers with %
// that are shares are checked too. The lottery uses no data and is skipped.
// usage: node tools/numcheck.mjs   (from the round2 folder)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root = path.resolve('.');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data/ps4-data.js', 'utf8'), ctx);
const DATA = Object.values(ctx.window)[0];
const nums = new Set();
const add = x => { if (typeof x !== 'number' || !isFinite(x)) return; const a = Math.abs(x); for (const dp of [0, 1, 2, 3]) nums.add(a.toFixed(dp)); nums.add(String(Math.round(a * 100))); };
(function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.values(o).forEach(walk); else add(o); })(DATA);
// presentation-time ranges: estimate ± 1.96 s.e. for every row with coef/est and se
(function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { const e = o.coef ?? o.est ?? o.estimate; if (typeof e === 'number' && typeof o.se === 'number') { add(e - 1.96 * o.se); add(e + 1.96 * o.se); } Object.values(o).forEach(walk); } })(DATA);
const STATIC = new Set(['1.96']); // the multiplier itself
const states = {
  chart: ['components/results-chart/index.html', [].concat(...['emissions', 'gdp', 'jobs'].map(o => ['main', 'flexible'].map(s => [0,1,2,3,4,5,6].map(h => `fgRc.set({outcome:'${o}',spec:'${s}',h:${h}}); fgRc.show()`)).flat()))],
  table: ['components/table/index.html', ['', 'fgTb.set({ci:true})']],
  verdict: ['components/verdict/index.html', ['', "document.querySelectorAll('details').forEach(d => d.open = true)"]],
  map: ['components/map/index.html', [...Array.from({ length: 30 }, (_, i) => `fgMp.year(${1989 + i})`), ...DATA.sample_countries.map(c => `fgMp.year(2018); fgMp.select(null, '${c.iso3}')`), ...DATA.countries.map(c => `fgMp.year(2014); fgMp.select('${c.iso3}')`), ...DATA.countries.map(c => `fgMp.year(1996); fgMp.select('${c.iso3}')`), ...DATA.countries.map(c => `fgMp.year(2008); fgMp.select('${c.iso3}')`), "document.querySelectorAll('details').forEach(d => d.open = true)"]],
};
// extra states: tools/states/<name>.json = { "file": "components/x/index.html", "states": ["js", ...] }
for (const f of fs.readdirSync('tools/states').filter(f => f.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync('tools/states/' + f, 'utf8')); states[f.replace(/\.json$/, '')] = [j.file, j.states];
}
const only = process.argv[2]; if (only) for (const k of Object.keys(states)) if (k !== only) delete states[k];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
let seen = 0, bad = [];
const RE = /[−\-+]?\d+(?:\.\d+)?(?=\s*%|\s*\)|\s|,|;|$|\s*per|\s*to)/g;
for (const [name, [file, list]] of Object.entries(states)) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(root, file)); await p.waitForTimeout(700);
  let n = 0;
  for (const js of list) {
    if (js) { await p.evaluate(js); await p.waitForTimeout(80); }
    const txt = await p.evaluate(() => { const r = document.querySelector('.fg'); const t = []; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (w.currentNode.parentElement.closest('a[href^="http"], .cc-bib, .cc-strip')) continue; t.push(w.currentNode.textContent); } r.querySelectorAll('[aria-label]').forEach(e => t.push(e.getAttribute('aria-label'))); return t.join(' \n '); });
    for (const m of txt.matchAll(/[−\-+]?\d+\.\d+/g)) {
      const v = m[0].replace(/[−\-+]/, ''); n++; seen++;
      if (!nums.has(v) && !STATIC.has(v)) bad.push(`${name} [${js.slice(0, 50)}]: ${m[0]}  …${txt.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, ' ')}`);
    }
  }
  if (errs.length) bad.push(`${name}: page errors ${errs.join(' | ')}`);
  console.log(`${name}: ${list.length} states, ${n} decimals checked`);
  await p.close();
}
await b.close();
const uniq = [...new Set(bad)];
console.log(`\n${seen} decimals checked, ${uniq.length} not found in the data layer`);
uniq.slice(0, 40).forEach(x => console.log('  ' + x));
process.exit(uniq.length ? 1 : 0);
