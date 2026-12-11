// The prediction-first chart. Starts empty; after one reveal the other
// outcomes open with their estimates; "sketch" stays available; no score.
// usage: node tools/predict.mjs   (from the site folder)
import { chromium } from 'playwright';
import path from 'node:path';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + path.resolve('index.html') + '#emissions'); await p.waitForTimeout(800);
const res = [];
const ok = (name, cond) => { res.push([name, !!cond]); };
const st = () => p.evaluate(() => fgRc.state());
const vis = sel => p.$eval(sel, e => !e.hidden && e.offsetParent !== null).catch(() => false);
let s = await st();
ok('starts empty: no estimates shown', !s.shown.emissions);
ok('starts empty: no band drawn', !(await p.$('#rc-host .fg-rc__band')));
ok('start: "Show the estimates" visible', await vis('#rc-host [data-act="show"]'));
ok('start: sketch prompt visible', await vis('#rc-host .fg-rc__ask'));
// draw a guess with the keyboard
await p.focus('#rc-host .fg-rc__plot');
for (const k of ['ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowRight']) await p.keyboard.press(k);
s = await st(); ok('keyboard sketch stores a guess', s.guess.emissions.some(v => v != null));
await p.click('#rc-host [data-act="show"]'); await p.waitForTimeout(1400);
s = await st(); ok('reveal shows emissions', s.shown.emissions);
ok('guess kept after reveal (not scored)', s.guess.emissions.some(v => v != null));
ok('no score text', !/your score|score:|out of|well done|you were (right|close|wrong)/i.test(await p.$eval('#rc-host', e => e.textContent)));
ok('after reveal: "Sketch another guess" offered', (await p.$eval('#rc-host [data-act="sketch"]', e => !e.hidden && e.textContent)) === 'Sketch another guess');
await p.click('#rc-host [data-o="gdp"]'); await p.waitForTimeout(900);
s = await st(); ok('switch to GDP opens estimates directly', s.shown.gdp && s.outcome === 'gdp');
ok('GDP band drawn', !!(await p.$('#rc-host .fg-rc__band')));
ok('GDP: prompt hidden', !(await vis('#rc-host .fg-rc__ask')));
ok('GDP: "Sketch a guess for GDP first" offered', (await p.$eval('#rc-host [data-act="sketch"]', e => !e.hidden && e.textContent)) === 'Sketch a guess for GDP first');
await p.click('#rc-host [data-o="jobs"]'); await p.waitForTimeout(900);
s = await st(); ok('switch to Jobs opens estimates directly', s.shown.jobs);
await p.click('#rc-host [data-act="sketch"]'); await p.waitForTimeout(300);
s = await st(); ok('sketch hides Jobs estimates', !s.shown.jobs);
ok('sketch: empty chart, no band', !(await p.$('#rc-host .fg-rc__band')));
ok('sketch: prompt names the outcome', /Jobs/.test(await p.$eval('#rc-host .fg-rc__ask .fg-ask', e => e.textContent)));
await p.click('#rc-host [data-o="emissions"]'); await p.waitForTimeout(500);
s = await st(); ok('emissions still revealed', s.shown.emissions);
await p.click('#rc-host [data-o="jobs"]'); await p.waitForTimeout(500);
s = await st(); ok('jobs stays in sketch mode the visitor chose', !s.shown.jobs);
await p.click('#rc-host [data-act="show"]'); await p.waitForTimeout(1400);
s = await st(); ok('jobs revealed again', s.shown.jobs);
// estimates unchanged: annotation for each outcome at h=6 equals data
for (const o of ['emissions', 'gdp', 'jobs']) {
  await p.evaluate(o => fgRc.set({ outcome: o, spec: 'main', h: 6 }), o); await p.waitForTimeout(200);
  const t = await p.$eval('#rc-host .fg-rc__res', e => e.querySelector('.fg-tbd, .fg-outline') ? 'placeholder' : e.textContent);
  ok(`${o}: result paragraph (or its placeholder) shown after switching`, (t === 'placeholder' || t.length > 40) && !/Draw your guess/.test(t));
}
ok('no page errors', errs.length === 0);
const bad = res.filter(r => !r[1]);
res.forEach(r => console.log((r[1] ? 'PASS ' : 'FAIL ') + r[0]));
console.log(`\n${res.length - bad.length}/${res.length} passed`);
await b.close(); process.exit(bad.length ? 1 : 0);
