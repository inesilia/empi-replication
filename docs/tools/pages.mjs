// open every page of the click-through preview, collect console errors,
// take screenshots. usage: NODE_PATH=$(npm root -g) node tools/pages.mjs <outdir> [width]
import { chromium } from 'playwright';
import path from 'node:path';
const out = process.argv[2] || 'screens', W = +(process.argv[3] || 1280);
const url = 'file://' + path.resolve('index.html');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: W, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(url); await p.waitForTimeout(1800);
await p.screenshot({ path: `${out}/${W}-01-start.png`, fullPage: true });
const barHidden = await p.$eval('.cc-bar', e => e.hidden);
await p.click('.fg-ld__cta'); await p.waitForTimeout(700);
const ids = ['answer', 'map', 'emissions', 'trust', 'test', 'verdict', 'quiz', 'sources'];
let i = 2;
for (const id of ids) {
  await p.evaluate(h => { location.hash = h; }, id); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/${W}-${String(i++).padStart(2, '0')}-${id}.png`, fullPage: true });
}
const overflow = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
console.log(JSON.stringify({ barHiddenAtStart: barHidden, errors: errs, overflow }));
await b.close();
