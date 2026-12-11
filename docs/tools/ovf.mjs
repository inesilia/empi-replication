import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('file://' + process.argv[2]); await p.waitForTimeout(900);
console.log(await p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter(e => !e.closest('.rv-nav ol') && e.getBoundingClientRect().right > W + 0.5).slice(0, 12).map(e => e.tagName + '.' + (e.getAttribute('class')||'') + ' ' + Math.round(e.getBoundingClientRect().right)); }));
await b.close();
