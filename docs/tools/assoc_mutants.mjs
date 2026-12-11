// Negative control for assoc.mjs: plant known faults in a scratch copy and
// confirm that the association check fails on each one.
// usage (from the version folder): node tools/assoc_mutants.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const src = path.resolve('.'), tmp = fs.mkdtempSync('/tmp/ps4-mut-');
const M = [
  ['map card shows 2018 rates in every year (an earlier fault)', 'components/map/map.js', 'var p = PATH[iso] && PATH[iso][y];\n      if (!p || p.missing)', 'var p = PATH[iso] && PATH[iso][2018];\n      if (!p || p.missing)', 'map'],
  ['map card shows a missing rate as zero', 'components/map/map.js', "if (!p || p.missing) return", "if (!p) return", 'map'],
  ['verdict swaps the GDP and jobs records', 'components/verdict/verdict.js', "gdp = D.at('gdp', 6, 'main'), jobs = D.at('jobs', 6, 'main')", "gdp = D.at('jobs', 6, 'main'), jobs = D.at('gdp', 6, 'main')", 'verdict'],
  ['verdict uses the flexible model', 'components/verdict/verdict.js', "var em = D.at('emissions', 6, 'main')", "var em = D.at('emissions', 6, 'flexible')", 'verdict'],
  ['chart label one year off', 'components/results-chart/results-chart.js', 'var r = R[st.h], ax = x(st.h)', 'var r = R[Math.min(6, st.h + 1)], ax = x(st.h)', 'chart'],
  ['chart label drops the sign', 'components/results-chart/results-chart.js', "<tspan class=\"fg-rc__annoV\">' + FG.fmt(r.est, dpOf(r.est), true)", "<tspan class=\"fg-rc__annoV\">' + FG.fmt(Math.abs(r.est), dpOf(r.est), true)", 'chart'],
  ['table shows the corrected GDP not in PS3', 'components/table/table.js', "if (!cr || cr.provenance !== 'ps3_report') return { none: 'corrNone' };", "if (!cr) return { none: 'corrNone' };", 'table'],
  ['table stars ignore the standard error', 'components/table/table.js', "var stars = c.se != null ? FG.stars(c.est, c.se) : '';", "var stars = c.se != null ? FG.stars(c.est, c.se / 3) : '';", 'table'],
  ['landing tag shows the corrected estimate', 'components/landing/landing.js', "KEYS.forEach(function (k) { res[k] = D.at(k, 6, 'main'); });", "KEYS.forEach(function (k) { res[k] = D.at(k, 6, 'main'); }); res.emissions = Object.assign({}, res.emissions, { est: D.check('corr_cze_svk', 'emissions').est });", 'landing'],
];
let caught = 0;
for (const [name, file, from, to, sec] of M) {
  fs.rmSync(tmp, { recursive: true, force: true }); fs.cpSync(src, tmp, { recursive: true, filter: s => !s.includes('/screens') });
  const f = path.join(tmp, file), t = fs.readFileSync(f, 'utf8');
  if (!t.includes(from)) { console.log('SETUP ERROR (pattern not found):', name); continue; }
  fs.writeFileSync(f, t.replace(from, to));
  let failed = 0;
  try { execFileSync('node', [path.join(src, 'tools/assoc.mjs')], { cwd: tmp, env: { ...process.env, ASSOC_ONLY: sec }, stdio: 'pipe' }); }
  catch (e) { failed = +(String(e.stdout).match(/(\d+) failed/) || [0, 0])[1]; }
  console.log(`${failed ? 'CAUGHT' : 'MISSED'}  ${name}  (${failed} assertions failed)`); if (failed) caught++;
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${caught}/${M.length} planted faults caught`);
process.exit(caught === M.length ? 0 : 1);
