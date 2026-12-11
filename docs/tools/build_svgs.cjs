/* Regenerates illustrations/svg/*.svg (standalone, hex colours, editable)
   from the single source shared/fg-illustrations.js.  Run: node tools/build_svgs.cjs */
const fs = require('fs'), path = require('path');
global.window = {};
require(path.join(__dirname, '..', 'shared', 'fg-illustrations.js'));
const ILL = window.FG_ILL, dir = path.join(__dirname, '..', 'illustrations', 'svg');
fs.mkdirSync(dir, { recursive: true });
let n = 0;
for (const id of ILL.list()) {
  let s = ILL.svg(id, { standalone: true, ground: true });
  s = s.replace(/ vector-effect="non-scaling-stroke"/g, '');
  fs.writeFileSync(path.join(dir, id + '.svg'), '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Field Notes illustration "' + id + '". Original drawing for the PS4 carbon tax site (creative round 2). Edit freely; source of truth: shared/fg-illustrations.js -->\n' + s + '\n');
  n++;
}
fs.writeFileSync(path.join(dir, 'scale-tipped.svg'), '<?xml version="1.0" encoding="UTF-8"?>\n' + ILL.svg('scale', { standalone: true, angle: -6 }).replace(/ vector-effect="non-scaling-stroke"/g, '') + '\n');
console.log('wrote', n + 1, 'svg files to', dir);
