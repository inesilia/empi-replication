// Quiz smoke test inside the site: three questions, each answerable with feedback.
import { chromium } from 'playwright';
import path from 'node:path';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + path.resolve('index.html') + '#quiz'); await p.waitForTimeout(900);
const n = await p.$$eval('.ps4-quiz__q', q => q.length);
const res = [];
for (let i = 0; i < n; i++) {
  await p.evaluate(i => { const d = document.querySelectorAll('.ps4-quiz__q details')[i]; if (d) d.open = true; }, i);
  const q = (await p.$$('.ps4-quiz__q'))[i];
  const radios = await q.$$('input[type=radio]');
  // answer every part: first option of each radio group
  const names = [...new Set(await Promise.all(radios.map(r => r.getAttribute('name'))))];
  for (const nm of names) await q.$eval(`input[name="${nm}"]`, e => e.click());
  const nums = await q.$$('input[type=number], input[type=text]');
  for (const t of nums) await t.fill('-0.4');
  for (const btn of await q.$$('button')) { const t = (await btn.textContent()).trim(); if (/check|submit/i.test(t)) await btn.click(); }
  await p.waitForTimeout(200);
  res.push({ q: i + 1, parts: names.length, feedback: (await q.innerText()).match(/Correct|Not quite|Incorrect|right|wrong/gi)?.length || 0 });
}
console.log(JSON.stringify({ questions: n, res, errors: errs }));
await b.close();
