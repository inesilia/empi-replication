// Record-level verification ("association check").
// The older numcheck.mjs only asks whether a shown decimal exists somewhere in
// the data layer. This check asks, for every empirical value a visitor can
// see: is it the RIGHT record? For each displayed value it names the source
// record (table + key fields), rebuilds the expected text here, from the data
// file and the presentation rules alone (no component code), and compares it
// with the text in the exact place on the page. Each assertion is tagged with
// what it pins down: value, sign, outcome, country, year, spec, horizon, se,
// ci, significance, source/estimand.
// Prose passages (content/site-text.js) are checked for the numbers they must
// carry, never for their wording; a passage that is still a placeholder is
// reported as such and not counted as a failure.
// usage (from the website folder): node tools/assoc.mjs
// output: tools/out/ASSOCIATION_CHECK.csv (ASSOC_CSV to change) and a summary on stdout
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data/ps4-data.js', 'utf8'), ctx);
const DATA = ctx.window.PS4_DATA;
const qctx = { window: {} }; vm.createContext(qctx);
vm.runInContext(fs.readFileSync('content/site-text.js', 'utf8'), qctx);
const QUIZ = qctx.window.PS4_CONTENT.quiz;

/* ---------- presentation rules, written out again independently ---------- */
const M = '−';
// site rule (FG.fmt): minus U+2212, optional plus, values that round to 0 show as 0
const fmt = (x, dp = 1, sign = false) => { const v = Math.abs(x) < 0.5 * 10 ** -dp ? 0 : x; const s = Math.abs(v).toFixed(dp); return (v < 0 ? M : sign && v > 0 ? '+' : '') + s; };
// quiz rule (PS4.fmt.num): toFixed, "-0" -> "0", minus U+2212, no plus
const fmtQ = (x, dp) => { let s = Number(x).toFixed(dp); if (Number(s) === 0) s = s.replace('-', ''); return s[0] === '-' ? M + s.slice(1) : s; };
const Z = DATA.meta.ci_z; // 1.96
const starsOf = (e, se) => { const z = Math.abs(e / se); return z >= 2.576 ? '***' : z >= 1.96 ? '**' : z >= 1.645 ? '*' : ''; };
const norm = s => String(s).replace(/\s+/g, ' ').trim();

/* ---------- record lookup: exactly one row or the check fails ---------- */
function rec(table, where) {
  const rows = DATA[table].filter(r => Object.entries(where).every(([k, v]) => r[k] === v));
  if (rows.length !== 1) throw new Error(`${table} ${JSON.stringify(where)}: ${rows.length} rows`);
  return rows[0];
}
const id = (table, where, field) => `${table}[${Object.entries(where).map(([k, v]) => k + '=' + v).join(',')}].${field}`;

const out = [];
function check(section, where, source, dims, expected, found, pass) {
  if (pass === undefined) pass = norm(found) === norm(expected);
  out.push({ section, where, source, dims: dims.join(' '), expected: norm(expected), found: norm(found ?? '(missing)'), pass });
}
const has = (txt, s) => norm(txt).includes(norm(s));
let PH = 0;

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + path.resolve('index.html')); await p.waitForTimeout(900);
const go = async id => { await p.evaluate(i => window.ccShow(i), id); await p.waitForTimeout(250); };
const txt = sel => p.$eval(sel, e => e.textContent).catch(() => null);
const txts = sel => p.$$eval(sel, es => es.map(e => e.textContent));
const OUT = ['emissions', 'gdp', 'jobs'];
const ONLY = (process.env.ASSOC_ONLY || '').split(',').filter(Boolean); // e.g. ASSOC_ONLY=map,verdict
const want = k => !ONLY.length || ONLY.includes(k);
const NAME = { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' };
/* a prose passage: placeholder (counted apart) or a text that must carry these numbers */
async function proseCheck(section, where, source, dims, sel, nums, variant) {
  const st = await p.$eval(sel, e => ({ ph: !!e.querySelector('.fg-tbd, .fg-outline'), t: e.textContent, ids: [...e.querySelectorAll('[data-text-id]')].map(x => x.dataset.textId) })).catch(() => null);
  if (!st) return check(section, where, source, dims, nums.join(' | '), null, false);
  if (st.ph) { PH++; out.push({ section, where, source, dims: dims.join(' ') + ' placeholder', expected: nums.join(' | '), found: '(placeholder: text to be finalised)', pass: true }); return; }
  const ok = nums.every(n => has(st.t, n)) && (!variant || st.ids.includes(variant));
  check(section, where, source, dims, nums.join(' | ') + (variant ? ' [' + variant + ']' : ''), st.t, ok);
}

/* ===== 1. Landing: the hanging tags (results_paths, main, h = 6; decision O17 decimals) ===== */
if (want('landing')) {
  const DP = { emissions: 1, gdp: 1, jobs: 2 };
  check('landing', 'caption', 'scenario', ['horizon', 'source'], 'Estimated change six years after a $40 carbon tax on 30% of emissions', await txt('.fg-ld__tagscap'));
  for (const o of OUT) {
    const w = { outcome_key: o, spec_key: 'main', h: 6 }, r = rec('results_paths', w);
    check('landing', `tag ${o}: label`, id('results_paths', w, 'outcome_key'), ['outcome'], NAME[o], await txt(`.fg-ld__tag--${o} .fg-ld__tagk`));
    check('landing', `tag ${o}: value`, id('results_paths', w, 'est'), ['value', 'sign', 'spec', 'horizon'], fmt(r.est, DP[o]) + '%', await txt(`.fg-ld__tag--${o} .fg-ld__tagv`));
  }
  const n = DATA.sample_definitions.find(r => r.key === 'taxed_countries').value, t = DATA.sample_definitions.find(r => r.key === 'dataset_countries').value;
  await proseCheck('landing', 'In short: country counts', 'sample_definitions[taxed_countries,dataset_countries]', ['value'], '.fg-ld__inshort', [String(n), String(t)]);
}

/* ===== 2. The short answer: the paper in brief + its chart ===== */
if (want('answer')) await go('answer');
if (want('answer')) {
  const DP = { emissions: 1, gdp: 1, jobs: 2 };
  const label = await p.$eval('.fg-an__chart svg', e => e.getAttribute('aria-label'));
  const exp = OUT.map(o => { const r = rec('results_paths', { outcome_key: o, spec_key: 'main', h: 6 }); return `${NAME[o]} ${fmt(r.est, DP[o])}%, 95% confidence interval ${fmt(r.ci_low, 1)} to ${fmt(r.ci_high, 1, true)}${r.excludes_zero ? ', excludes zero' : ', includes zero'}`; }).join('; ');
  check('answer', 'chart: text alternative (all three rows)', 'results_paths[spec_key=main,h=6] est, ci_low, ci_high, excludes_zero', ['value', 'sign', 'outcome', 'ci', 'significance'], exp, label);
  const vals = await txts('.fg-an__chart text.v'), dots = await p.$$eval('.fg-an__chart circle.dot', es => es.map(e => e.classList.contains('sig')));
  for (const [i, o] of OUT.entries()) {
    const w = { outcome_key: o, spec_key: 'main', h: 6 }, r = rec('results_paths', w);
    check('answer', `chart row ${i + 1} (${o}): value`, id('results_paths', w, 'est'), ['value', 'sign', 'outcome'], fmt(r.est, DP[o]) + '%', vals[i]);
    check('answer', `chart row ${i + 1} (${o}): filled dot = significant`, id('results_paths', w, 'excludes_zero'), ['significance'], String(r.excludes_zero), String(dots[i]));
  }
  const em = rec('results_paths', { outcome_key: 'emissions', spec_key: 'main', h: 6 });
  await proseCheck('answer', 'summary: emissions fall', id('results_paths', { outcome_key: 'emissions', spec_key: 'main', h: 6 }, 'est'), ['value', 'outcome', 'horizon'], '.fg-an__box', [fmt(Math.abs(em.est), 1) + '%']);
}

/* ===== 3. Did emissions fall? Every outcome x model x year ===== */
if (want('chart')) await go('emissions');
if (want('chart')) {
  const T = { emissions: 'Did emissions fall?', gdp: 'Did growth suffer?', jobs: 'Did jobs suffer?' };
  const what = { emissions: 'emissions in the taxed sectors', gdp: 'GDP', jobs: 'total employment (jobs)' };
  const dpOf = v => Math.abs(v) < 0.1 ? 2 : 1;
  for (const o of OUT) for (const s of ['main', 'flexible']) {
    await p.evaluate(([o, s]) => { fgRc.set({ outcome: o, spec: s, h: 6 }); fgRc.show(1); }, [o, s]); await p.waitForTimeout(120);
    check('chart', `${o}/${s}: title`, 'outcome', ['outcome'], T[o], await txt('#emissions .fg-title'));
    check('chart', `${o}/${s}: model switch pressed`, 'spec', ['spec'], s, await p.$eval('#rc-host [data-spec][aria-pressed="true"]', e => e.getAttribute('data-spec')));
    const sig = await p.$$eval('#rc-host .fg-rc__dot', es => es.map(e => e.classList.contains('is-sig')));
    for (let h = 0; h <= 6; h++) {
      const w = { outcome_key: o, spec_key: s, h }, r = rec('results_paths', w);
      check('chart', `${o}/${s}/h${h}: dot filled = significant`, id('results_paths', w, 'excludes_zero'), ['significance', 'horizon'], String(r.excludes_zero), String(sig[h]));
      await p.evaluate(h => fgRc.set({ h }), h); await p.waitForTimeout(40);
      check('chart', `${o}/${s}/h${h}: label value`, id('results_paths', w, 'est'), ['value', 'sign', 'horizon', 'spec', 'outcome'], fmt(r.est, dpOf(r.est), true) + '%', await txt('#rc-host .fg-rc__annoV'));
      check('chart', `${o}/${s}/h${h}: label CI`, id('results_paths', w, 'ci_low,ci_high'), ['ci', 'horizon'], `95% CI ${fmt(r.ci_low, 1)} to ${fmt(r.ci_high, 1, true)}`, await txt('#rc-host .fg-rc__annoR'));
      check('chart', `${o}/${s}/h${h}: label significance`, id('results_paths', w, 'excludes_zero'), ['significance'], r.excludes_zero ? 'interval excludes zero' : 'interval includes zero', await txt('#rc-host .fg-rc__annoS'));
      const row = await p.$$eval('#rc-host .fg-rc__side tbody tr', (rs, h) => rs[h] && [...rs[h].children].map(c => c.textContent), h);
      check('chart', `${o}/${s}/h${h}: screen-reader table row`, id('results_paths', w, 'est,ci,excludes_zero'), ['value', 'sign', 'horizon', 'ci', 'significance'],
        [String(h), fmt(r.est, 2) + '%' + (r.excludes_zero ? ' (significant at 5%)' : ''), `${fmt(r.ci_low, 2)} to ${fmt(r.ci_high, 2, true)}`].join(' | '), row && row.join(' | '));
    }
    const r6 = rec('results_paths', { outcome_key: o, spec_key: s, h: 6 });
    const sigKey = r6.excludes_zero ? (r6.est < 0 ? 'emissions.result.sigDown' : 'emissions.result.sigUp') : 'emissions.result.notSig';
    await proseCheck('chart', `${o}/${s}: paragraph value, CI and significance variant`, id('results_paths', { outcome_key: o, spec_key: s, h: 6 }, 'est,ci,excludes_zero'), ['value', 'horizon', 'ci', 'spec', 'significance'], '#rc-host .fg-rc__res',
      [fmt(Math.abs(r6.est), dpOf(r6.est)) + '%', fmt(r6.ci_low, 1) + '%', fmt(r6.ci_high, 1, true) + '%'], sigKey);
  }
}

/* ===== 4. Who taxes carbon? Every card, every year (tax_paths) + the Table 1 table ===== */
if (want('map')) await go('map');
if (want('map')) {
  const TAX = new Set(DATA.countries.map(c => c.iso3));
  let n = 0;
  for (const c of DATA.sample_countries) for (let y = 1989; y <= 2018; y++) {
    if (!TAX.has(c.iso3) && y % 10 !== 8) continue; // non-taxing countries: 1998, 2008, 2018
    await p.evaluate(([i, y]) => { fgMp.year(y); fgMp.select(null, i); }, [c.iso3, y]); await p.waitForTimeout(15);
    const card = await txt('#mp-host .fg-mp__card'); n++;
    check('map', `${c.iso3} ${y}: name and year`, `sample_countries[iso3=${c.iso3}].name; slider year`, ['country', 'year'], `${c.name} ${y}`, card, norm(card).startsWith(`${c.name} ${y}`));
    if (!TAX.has(c.iso3)) { check('map', `${c.iso3} ${y}: no tax`, `countries (not listed)`, ['country'], `No carbon tax in ${y}`, card, has(card, `No carbon tax in ${y}`)); continue; }
    const w = { iso3: c.iso3, year: y }, r = rec('tax_paths', w);
    if (r.missing) { check('map', `${c.iso3} ${y}: missing, not zero`, id('tax_paths', w, 'missing'), ['country', 'year', 'value'], `No rate recorded for ${y}`, card, has(card, `No rate recorded for ${y}`) && !/\$0\.00/.test(card)); continue; }
    if (!(r.rate_usd18 > 0)) { check('map', `${c.iso3} ${y}: not yet`, id('tax_paths', w, 'rate_usd18'), ['country', 'year'], `No carbon tax yet in ${y}`, card, has(card, `No carbon tax yet in ${y}`)); continue; }
    const rate = await p.$eval('#mp-host .fg-mp__card [data-check="rate"]', e => e.textContent).catch(() => null);
    const wt = await p.$eval('#mp-host .fg-mp__card [data-check="w"]', e => e.textContent).catch(() => null);
    const cov = await p.$eval('#mp-host .fg-mp__card [data-check="cov"]', e => e.textContent).catch(() => null);
    const lab = await p.$$eval('#mp-host .fg-mp__card dt', es => es.map(e => e.textContent));
    check('map', `${c.iso3} ${y}: rate`, id('tax_paths', w, 'rate_usd18'), ['value', 'country', 'year'], '$' + fmt(r.rate_usd18, 2), rate);
    check('map', `${c.iso3} ${y}: rate label names the year`, 'slider year', ['year'], `Rate in ${y}`, lab[1]);
    check('map', `${c.iso3} ${y}: weighted rate`, id('tax_paths', w, 'rate_share_weighted'), ['value', 'country', 'year'], '$' + fmt(r.rate_share_weighted, 2), wt);
    check('map', `${c.iso3} ${y}: coverage (2019 share)`, id('tax_paths', w, 'share19'), ['value', 'country', 'source'], Math.round(r.share19 * 100) + '%', cov);
    check('map', `${c.iso3} ${y}: introduced`, id('countries', { iso3: c.iso3 }, 'year_enacted'), ['country', 'year'], String(rec('countries', { iso3: c.iso3 }).year_enacted), card, has(card, 'Introduced' + rec('countries', { iso3: c.iso3 }).year_enacted));
  }
  await p.evaluate(() => { document.querySelector('#mp-host .fg-mp__more').open = true; fgMp.sort('name', 1); });
  const rows = await p.$$eval('#mp-host .fg-mp__table tbody tr', rs => rs.map(r => [r.getAttribute('data-iso'), ...[...r.children].map(c => c.textContent)]));
  for (const [iso, name, since, rate, cov, wt] of rows) {
    const c = rec('countries', { iso3: iso }), r18 = rec('tax_paths', { iso3: iso, year: 2018 });
    check('map table', `${iso}: name, year enacted`, id('countries', { iso3: iso }, 'name,year_enacted'), ['country', 'year'], `${c.name} ${c.year_enacted}`, `${name} ${since}`);
    check('map table', `${iso}: rate 2018 (paper Table 1)`, id('countries', { iso3: iso }, 'rate_2018_usd'), ['value', 'country', 'source'], fmt(c.rate_2018_usd, 2), rate);
    check('map table', `${iso}: coverage (paper Table 1)`, id('countries', { iso3: iso }, 'coverage_share_2019'), ['value', 'country', 'source'], Math.round(c.coverage_share_2019 * 100) + '%', cov);
    check('map table', `${iso}: weighted 2018 (panel)`, id('tax_paths', { iso3: iso, year: 2018 }, 'rate_share_weighted'), ['value', 'country', 'year', 'source'], fmt(r18.rate_share_weighted, 2), wt);
  }
  console.log(`map: ${n} cards`);
}

/* ===== 5. Can we trust it? The four columns (main model only) ===== */
if (want('table')) await go('trust');
if (want('table')) {
  await p.evaluate(() => fgTb.set({ ci: false }));
  const heads = await p.$$eval('#tb-host thead tr:last-child th', ts => ts.map(t => t.querySelector('.fg-who').textContent));
  check('table', 'column order', 'layout', ['source'], 'Paper | Our replication | Corrected | Our extension', heads.join(' | '));
  const groups = await p.$$eval('#tb-host .fg-tb__groups th', ts => ts.map(t => [t.textContent, t.getAttribute('colspan') || '1']));
  check('table', 'estimand groups', 'local projections h = 6 vs DiD average years 0-6', ['source', 'horizon'], 'Local projections: effect after six years ×3 | Difference-in-differences: average of years 0–6a ×1', groups.map(g => g[0] + ' ×' + g[1]).join(' | '));
  const cells = () => p.$$eval('#tb-host tbody tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(td => td.querySelector('.fg-tb__num').textContent)));
  const subs = () => p.$$eval('#tb-host tbody tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(td => (td.querySelector('.fg-tb__sub') || {}).textContent || '')));
  let C = await cells();
  await p.evaluate(() => fgTb.set({ ci: true })); const S = await subs();
  for (const [i, o] of OUT.entries()) {
    const pr = rec('paper_reported', { outcome: o, spec: 'main' });
    if (pr.est == null) check('table', `${o} / Paper: dash (no number printed)`, id('paper_reported', { outcome: o, spec: 'main' }, 'est') + ' = null', ['source'], '–', C[i][0], C[i][0].startsWith('–'));
    else { check('table', `${o} / Paper`, id('paper_reported', { outcome: o, spec: 'main' }, 'est'), ['value', 'sign', 'source'], fmt(pr.est, 1, true) + '%', C[i][0]);
      check('table', `${o} / Paper CI`, id('paper_reported', { outcome: o, spec: 'main' }, 'ci'), ['ci'], `${fmt(pr.ci_low, 1)} to ${fmt(pr.ci_high, 1, true)}`, S[i][0]); }
    const w = { outcome: o, horizon: 6, spec: 'main', source: 'repl' }, rp = rec('results_summary', w);
    check('table', `${o} / Our replication (+stars from est/se)`, id('results_summary', w, 'coef,se'), ['value', 'sign', 'se', 'significance', 'spec', 'horizon'], fmt(rp.coef, 2, true) + '%' + starsOf(rp.coef, rp.se), C[i][1]);
    check('table', `${o} / Our replication CI`, id('results_summary', w, 'ci_low,ci_high'), ['ci'], `${fmt(rp.ci_low, 1)} to ${fmt(rp.ci_high, 1, true)}`, S[i][1]);
    const cw = { check_key: 'corr_cze_svk', outcome: o }, cr = rec('robustness_checks', cw);
    if (cr.provenance === 'ps3_report' && cr.main_site) {
      check('table', `${o} / Corrected`, id('robustness_checks', cw, 'est,se'), ['value', 'sign', 'se', 'significance', 'source'], fmt(cr.est, 2, true) + '%' + starsOf(cr.est, cr.se), C[i][2]);
      check('table', `${o} / Corrected CI`, id('robustness_checks', cw, 'ci'), ['ci'], `${fmt(cr.ci_low, 1)} to ${fmt(cr.ci_high, 1, true)}`, S[i][2]);
    } else check('table', `${o} / Corrected: hidden (not in PS3; provenance ${cr.provenance})`, id('robustness_checks', cw, 'provenance'), ['source'], '–', C[i][2], C[i][2].startsWith('–') && !C[i][2].includes(fmt(Math.abs(cr.est), 2)));
    const xw = { outcome: o, horizon: 6, source: 'ext_cs_rescaled' }, x = rec('results_summary', xw);
    check('table', `${o} / Our extension (+stars from est/se)`, id('results_summary', xw, 'coef,se'), ['value', 'sign', 'se', 'significance', 'source'], fmt(x.coef, 2, true) + '%' + starsOf(x.coef, x.se), C[i][3]);
    check('table', `${o} / Our extension CI = est ± 1.96 se`, id('results_summary', xw, 'coef,se'), ['ci', 'se'], `${fmt(x.coef - Z * x.se, 1)} to ${fmt(x.coef + Z * x.se, 1, true)}`, S[i][3]);
    const d = rec('did', { sample: 'all', outcome: o });
    check('table', `${o} / extension = did.cs_scaled (same record)`, id('did', { sample: 'all', outcome: o }, 'cs_scaled'), ['source'], fmt(d.cs_scaled, 2, true) + '%', fmt(x.coef, 2, true) + '%');
  }
  /* our extension paragraph and the emissions event study */
  const ex = await txt('#ex-host'); const dE = rec('did', { sample: 'all', outcome: 'emissions' }), lp = rec('results_summary', { outcome: 'emissions', horizon: 6, spec: 'main', source: 'repl' });
  await proseCheck('extension', 'emissions: DiD vs replication', 'did[all,emissions].cs_scaled; results_summary[emissions,repl,main]', ['value', 'sign', 'source'], '#ex-host .fg-ex__ctext', [fmt(dE.cs_scaled, 1, true) + '%', fmt(lp.coef, 1, true) + '%']);
  check('extension', 'event study: pre-trend p', id('did', { sample: 'all', outcome: 'emissions' }, 'pretrend_p'), ['value', 'outcome'], `p = ${fmt(dE.pretrend_p, 2)}`, ex, has(ex, `p = ${fmt(dE.pretrend_p, 2)}`));
}

/* ===== 6. Our verdict ===== */
if (want('verdict')) await go('verdict');
if (want('verdict')) {
  const V = '#vd-host';
  for (const o of OUT) {
    const w = { outcome_key: o, spec_key: 'main', h: 6 }, r = rec('results_paths', w);
    check('verdict', `tag ${o}: label`, 'outcome', ['outcome'], NAME[o], await txt(`${V} .fg-vd__tag--${o} .fg-vd__tagk`));
    check('verdict', `tag ${o}: value`, id('results_paths', w, 'est'), ['value', 'sign', 'spec', 'horizon'], fmt(r.est, 2) + '%', await txt(`${V} .fg-vd__tag--${o} [data-check="est"]`));
    check('verdict', `tag ${o}: CI`, id('results_paths', w, 'ci_low,ci_high'), ['ci'], `95% CI ${fmt(r.ci_low, 2)} to ${fmt(r.ci_high, 2, true)}`, await txt(`${V} .fg-vd__tag--${o} [data-check="ci"]`));
    const key = o === 'emissions' ? 'main' : o;
    check('verdict', `ruler ${o}: value`, id('results_paths', w, 'est'), ['value', 'sign'], fmt(r.est, 2) + '%', await txt(`${V} [data-check="row-${key}"] [data-check="est"]`));
    check('verdict', `ruler ${o}: filled dot = significant`, id('results_paths', w, 'excludes_zero'), ['significance'], r.excludes_zero ? '1' : '0', await p.$eval(`${V} [data-check="row-${key}"] .fg-vd__dot`, e => e.getAttribute('data-sig')));
  }
  const cw = { check_key: 'drop_2008_2013', outcome: 'emissions' }, c = rec('robustness_checks', cw);
  check('verdict', 'crisis row: label', 'check_key', ['source'], 'Without 2008–2013', await p.$eval(`${V} [data-check="row-crisis"] .fg-vd__rlab`, e => e.firstChild.textContent));
  check('verdict', 'crisis row: value', id('robustness_checks', cw, 'est'), ['value', 'sign', 'spec', 'horizon'], fmt(c.est, 2) + '%', await txt(`${V} [data-check="row-crisis"] [data-check="est"]`));
  check('verdict', 'crisis row: filled dot = significant', id('robustness_checks', cw, 'excludes_zero'), ['significance'], c.excludes_zero ? '1' : '0', await p.$eval(`${V} [data-check="row-crisis"] .fg-vd__dot`, e => e.getAttribute('data-sig')));
  check('verdict', 'crisis row: same model and horizon as the main row', id('robustness_checks', cw, 'spec,horizon'), ['spec', 'horizon'], 'main/6', `${c.spec}/${c.horizon}`);
  check('verdict', 'crisis row: CI', id('robustness_checks', cw, 'ci_low,ci_high'), ['ci'], `95% CI ${fmt(c.ci_low, 2)} to ${fmt(c.ci_high, 2, true)}`, await txt(`${V} [data-check="row-crisis"] [data-check="ci"]`));
  await proseCheck('verdict', 'crisis sentence: value, CI and significance variant', id('robustness_checks', cw, 'est,ci,excludes_zero'), ['value', 'sign', 'ci', 'significance'], `${V} [data-check="crisis-text"]`,
    [fmt(c.est, 2) + '%', fmt(c.ci_low, 2), fmt(c.ci_high, 2, true)], c.excludes_zero ? 'verdict.crisis.tailOut' : 'verdict.crisis.tailIn');
  const em = rec('results_paths', { outcome_key: 'emissions', spec_key: 'main', h: 6 }), g = rec('results_paths', { outcome_key: 'gdp', spec_key: 'main', h: 6 }), j = rec('results_paths', { outcome_key: 'jobs', spec_key: 'main', h: 6 });
  check('verdict', 'planet: significance line', 'results_paths[emissions,main,6].excludes_zero', ['significance'], em.excludes_zero ? 'Statistically significant in the main model.' : 'Not statistically significant in the main model.', await txt(`${V} [data-check="sig-emissions"]`));
  check('verdict', 'wallet: significance line', 'results_paths[gdp|jobs,main,6].excludes_zero', ['significance'], !g.excludes_zero && !j.excludes_zero ? 'Neither is statistically significant in the main model.' : '(other)', await txt(`${V} [data-check="sig-econ"]`));
  const allChecks = DATA.robustness_checks.filter(r => r.main_site !== false && (r.outcome === 'gdp' || r.outcome === 'jobs')).map(r => r.est < 0 && r.excludes_zero)
    .concat(['gdp', 'jobs'].map(o => { const x = rec('results_summary', { outcome: o, horizon: 6, source: 'ext_cs_rescaled' }); return x.coef < 0 && Math.abs(x.coef / x.se) > Z; }));
  await proseCheck('verdict', 'closing: GDP/jobs statement matches every shown check', 'robustness_checks[gdp|jobs, main_site] + ext', ['significance', 'sign'], `${V} [data-check="close-sub"]`, [], allChecks.some(Boolean) ? 'verdict.closingNote.someLoss' : 'verdict.closingNote.noLoss');
  await proseCheck('verdict', 'closing: emissions fragility statement', 'excludes_zero main vs crisis', ['significance'], `${V} [data-check="close-sub"]`, [], em.excludes_zero && !c.excludes_zero ? 'verdict.closingNote.emFragile' : 'verdict.closingNote.emSolid');
  await p.evaluate(() => document.querySelectorAll('#vd-host details').forEach(d => d.open = true));
  const pl = rec('placebo', { outcome: 'emissions', lead: 1 });
  await proseCheck('verdict', 'placebo: lead 1 estimate, se, joint p', id('placebo', { outcome: 'emissions', lead: 1 }, 'est,se,p_joint'), ['value', 'sign', 'se', 'outcome', 'source'], `${V} .fg-vd__more li:nth-child(4)`, [fmt(pl.est, 2), fmt(pl.se, 2), fmt(pl.p_joint, 2)]);
  const x = rec('results_summary', { outcome: 'emissions', horizon: 6, source: 'ext_cs_rescaled' });
  await proseCheck('verdict', 'second method: DiD emissions', id('results_summary', { outcome: 'emissions', source: 'ext_cs_rescaled' }, 'coef,se'), ['value', 'sign', 'source'], `${V} .fg-vd__more li:nth-child(5)`, [fmt(x.coef, 2, true) + '%']);
}

/* ===== 7. Test yourself: every bound number in its own question ===== */
if (want('quiz')) await go('quiz');
if (want('quiz')) {
  const getTable = t => DATA[t];
  const L = 'abcd';
  function vars(bind) {
    const v = {}, src = {};
    for (const [name, bd] of Object.entries(bind || {})) {
      const r = rec(bd.table, bd.where);
      if (bd.field) { v[name] = fmtQ(r[bd.field], bd.dp ?? 2); src[name] = id(bd.table, bd.where, bd.field); continue; }
      const e = r[bd.est || 'est'], se = r[bd.se || 'se'], lo = e - 1.96 * se, hi = e + 1.96 * se;
      Object.assign(v, { [name + '_est']: fmtQ(e, 2), [name + '_se']: fmtQ(se, 2), [name + '_lo']: fmtQ(lo, 1), [name + '_hi']: fmtQ(hi, 1), [name + '_t']: fmtQ(e / se, 2), [name + '_est_abs']: fmtQ(Math.abs(e), 1), [name + '_lo_abs']: fmtQ(Math.abs(lo), 1) });
      src[name] = id(bd.table, bd.where, (bd.est || 'est') + ',' + (bd.se || 'se'));
    }
    return { v, src };
  }
  const F = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
  for (const [qi, q] of QUIZ.questions.entries()) {
    const { v, src } = vars(q.bind); const S = Object.values(src).join('; ');
    await p.evaluate(i => { const li = document.querySelectorAll('.ps4-quiz__q')[i]; const d = li.querySelector('details'); if (d) d.open = true; }, qi);
    const sel = `.ps4-quiz__q[data-q="${qi}"]`;
    check('quiz', `Q${qi + 1}: context`, S, ['value', 'sign', 'se', 'outcome', 'source'], F(q.context, v), await txt(`${sel} .ps4-quiz__context`));
    const prompts = await txts(`${sel} .ps4-quiz__prompt`);
    for (const [pi, part] of q.parts.entries()) {
      check('quiz', `Q${qi + 1}(${L[pi]}): prompt`, S, ['value'], `(${L[pi]}) ` + F(part.prompt, v), prompts[pi]);
      if (part.options) {
        const opts = await p.$$eval(`${sel} .ps4-quiz__part[data-part="${pi}"] .ps4-quiz__option`, os => os.map(o => o.textContent));
        check('quiz', `Q${qi + 1}(${L[pi]}): options`, S, ['value'], part.options.map(o => F(o.text, v)).join(' | '), opts.join(' | '));
        const ci = part.options.findIndex(o => o.correct);
        await p.$eval(`${sel} .ps4-quiz__part[data-part="${pi}"] input[value="${ci}"]`, e => e.click());
      } else {
        await p.fill(`${sel} .ps4-quiz__part[data-part="${pi}"] input.ps4-quiz__num`, v[part.answer].replace(M, '-'));
      }
      await p.click(`${sel} [data-check="${pi}"]`); await p.waitForTimeout(40);
      const fb = await txt(`${sel} #` + (await p.$eval(`${sel} .ps4-quiz__part[data-part="${pi}"]`, e => e.id)) + '-fb');
      check('quiz', `Q${qi + 1}(${L[pi]}): explanation after answering`, S, ['value', 'sign', 'se', 'ci', 'significance'], F(part.explanation, v), fb, has(fb, F(part.explanation, v)));
      if (!part.options) check('quiz', `Q${qi + 1}(${L[pi]}): accepted answer`, src[part.answer.replace(/_lo$|_hi$|_est$/, '')] || S, ['ci'], `Correct: ${v[part.answer]}`, fb, has(fb, `Correct: ${v[part.answer]}`));
    }
    const model = await p.$eval(`${sel} .ps4-quiz__model`, e => e.textContent);
    check('quiz', `Q${qi + 1}: model answer`, S, ['value', 'sign', 'se', 'ci'], q.model.map(m => F(m, v)).join(' '), model, q.model.every(m => has(model, F(m, v))));
  }
}

/* ===== 8. Did emissions fall? the example tax strip ===== */
if (want('scenario')) await go('emissions');
if (want('scenario')) {
  const sn = await txt('#sn-host');
  check('scenario', 'the example tax', 'meta.scenario ($40 x 30% = $12)', ['value', 'source'], '$40 … 30% … $12', sn, has(sn, '$40') && has(sn, '30%') && has(sn, '$12') && /\$12/.test(DATA.meta.scenario) && /30%/.test(DATA.meta.scenario));
}

await b.close();
if (errs.length) check('page', 'console errors', '-', [], '(none)', errs.join(' | '));

/* ---------- report ---------- */
const CSV = process.env.ASSOC_CSV || 'tools/out/ASSOCIATION_CHECK.csv';
fs.mkdirSync(path.dirname(CSV), { recursive: true });
const csv = ['section,where,source_record,dimensions,expected,found,result'].concat(out.map(o => [o.section, o.where, o.source, o.dims, o.expected, o.found, o.pass ? 'PASS' : 'FAIL'].map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')));
fs.writeFileSync(CSV, csv.join('\n') + '\n');
const by = {}; for (const o of out) { const k = o.section; by[k] = by[k] || [0, 0]; by[k][o.pass ? 0 : 1]++; }
const dims = {}; for (const o of out) for (const d of o.dims.split(' ').filter(Boolean)) { dims[d] = dims[d] || [0, 0]; dims[d][o.pass ? 0 : 1]++; }
console.log('\nBy section:'); for (const [k, [a, f]] of Object.entries(by)) console.log(`  ${k.padEnd(12)} ${a} pass, ${f} fail`);
console.log('By dimension (an assertion can pin several):'); for (const [k, [a, f]] of Object.entries(dims)) console.log(`  ${k.padEnd(12)} ${a} pass, ${f} fail`);
const bad = out.filter(o => !o.pass);
console.log(`\n${out.length} assertions, ${bad.length} failed (${PH} prose passages are placeholders: their numbers are checked once the text is written)`);
bad.slice(0, 30).forEach(o => console.log(`  FAIL ${o.section} | ${o.where}\n    expected: ${o.expected.slice(0, 160)}\n    found:    ${o.found.slice(0, 160)}`));
process.exit(bad.length ? 1 : 0);
