// usage: node tools/shot.mjs <url-or-file> <out.png> [width] [height] [fullPage 0/1] [clickSelector...]
import { chromium } from 'playwright';
const [,, url, out, w = '1280', h = '900', full = '1', ...clicks] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errs = [];
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(url.startsWith('http') ? url : 'file://' + url);
await p.waitForTimeout(700);
for (const c of clicks) {
  if (c.startsWith('wait:')) { await p.waitForTimeout(+c.slice(5)); continue; }
  if (c.startsWith('js:')) { await p.evaluate(c.slice(3)); continue; }
  await p.click(c); await p.waitForTimeout(400);
}
await p.waitForTimeout(1200);
await p.screenshot({ path: out, fullPage: full === '1' });
if (errs.length) console.log(errs.join('\n')); else console.log('ok', out);
await b.close();
