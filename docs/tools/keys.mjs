// Keyboard walk: tabs through each component and reports each stop and whether
// a focus ring is visible (outline, box-shadow, or for SVG buttons an inner
// stroke in the focus colour).
import { chromium } from 'playwright';
import path from 'node:path';
const root = path.resolve('.');
const P = ['landing', 'map', 'results-chart', 'table', 'extension', 'lottery', 'quiz', ...['start', 'answer', 'map', 'emissions', 'trust', 'test', 'verdict', 'quiz', 'sources'].map(id => '../index.html#' + id)];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
let noRing = 0;
for (const c of P) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto('file://' + path.join(root, 'components', c.includes('.html') ? c : c + '/index.html')); await p.waitForTimeout(600);
  const stops = [];
  for (let i = 0; i < (c.includes('.html') ? 200 : 60); i++) {
    await p.keyboard.press('Tab');
    const s = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); let ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none'); if (!ring && e instanceof SVGElement) { const f = getComputedStyle(document.querySelector('.fg')).getPropertyValue('--fg-focus').trim().toLowerCase(); const tmp = document.createElement('i'); tmp.style.color = f; document.body.appendChild(tmp); const fc = getComputedStyle(tmp).color; tmp.remove(); ring = [...e.querySelectorAll('*')].some(k => getComputedStyle(k).stroke === fc && parseFloat(getComputedStyle(k).strokeWidth) >= 2); } return { id: e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').split(' ')[0] : '') + (e.getAttribute('data-act') ? '[' + e.getAttribute('data-act') + ']' : ''), ring }; });
    if (!s) { if (stops.length) break; else continue; } if (await p.evaluate(() => !document.activeElement.closest('.fg'))) continue; stops.push(s);
  }
  const miss = stops.filter(s => !s.ring); noRing += miss.length;
  console.log(`${c}: ${stops.length} tab stops; without visible ring: ${miss.map(s => s.id).join(', ') || 'none'}`);
  await p.close();
}
await b.close();
process.exit(noRing ? 1 : 0);
