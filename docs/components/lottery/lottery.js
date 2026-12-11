/* =====================================================================
   Field Notes component: the tax lottery in an imaginary country (round 2)
   FG.mount('lottery', el, { pTax: 0.5, rates: [20, 40, 80] })
   The explanation of the design is visible by default; its paragraphs
   come from content/site-text.js (ids test.*).
   HYPOTHETICAL THROUGHOUT. Illustrates the ideal experiment proposed in
   our PS3 report (Section 5.3): a lottery decides which provinces get a
   carbon tax and at what rate ($20, $40 or $80 per tonne). The regions,
   towns, roads and every draw are invented; nothing here is data or an
   estimate. Uses no empirical data at all.
   Needs lottery-geo.js (generated invented geography).
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    stamp: 'Thought experiment: an imaginary country, not data',
    title: 'The perfect test',
    intro: 'This imaginary country has twelve regions: towns, farmland and forest. Draw the lots to give some of them a carbon tax of $20, $40 or $80 per tonne.',
    draw: 'Draw the lots', drawAgain: 'Draw again',
    weak: 'Show the weak spot', weakHide: 'Hide the weak spot',
    cartouche: 'An imaginary country', cartoucheSub: 'Every region, road and draw is invented.',
    none: 'No lots drawn yet.',
    count: '{n} of 12 regions drew a tax: {list}.',
    rateItem: '{k} at ${r}',
    oneGroup: 'All twelve landed in one group, so there is nothing to compare. Draw again.',
    taxedLab: 'Taxed', untaxedLab: 'No tax',
    types: { town: 'towns', farm: 'farmland', forest: 'forest' },
    typesOne: { town: 'town', farm: 'farmland', forest: 'forest' },
    balanceTitle: 'Do the two groups start out alike?',
    howTitle: 'How the perfect test would work',
    weakTitle: 'Where even this design falls short',
    /* headings stay here; the paragraphs under them come from content/site-text.js (ids test.*) */
    items: [['Chance decides', 'test.how.chance'], ['Why real tax decisions are a problem', 'test.how.realDecisions'], ['Taxed and untaxed regions', 'test.how.groups'], ['Three tax levels', 'test.how.levels'], ['Data we would need', 'test.how.data'], ['How we would estimate it', 'test.how.estimate']],
    weakItems: [['Fuel crosses borders', 'test.weak.borders'], ['A region is not a country', 'test.weak.region']],
    compareTitle: 'The paper’s test and the perfect test',
    compareHead: ['', 'What the paper does', 'Tax lottery (proposed)'],
    compareRows: [['Who picks when and how much?', 'test.compare.who'], ['Recessions and other policies', 'test.compare.shocks'], ['Different tax levels', 'test.compare.levels'], ['What can still go wrong', 'test.compare.risks']],
    source: 'Illustration of the ideal experiment proposed in our replication report (Section 5.3). It was never run: the island, its regions and every draw are invented, and nothing in this section is a result of the paper or of our replication.',
    weakNone: 'No taxed region shares a road with an untaxed one in this draw. Draw again to see the weak spot.',
    busier: 'busier', quieter: 'quieter',

    srMap: 'Map of an imaginary country with twelve regions. {state}',
    srRegion: 'Region {n}, {type}: {status}.',
    srTaxed: 'taxed at ${r} per tonne', srUntaxed: 'no tax', srNot: 'not drawn yet'
  };
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  /* roads, as chains of region indices (the ring road and spurs) */
  var ROADS = [[4, 5, 1, 6, 7, 10, 9, 8, 4], [1, 2], [4, 0], [7, 3], [9, 11]];

  FG.define('lottery', function (root, opt) {
    var GEO = window.FG_LOTTERY_GEO, E = FG.esc, ILL = window.FG_ILL, id = FG.uid('fglt');
    if (!GEO) { root.innerHTML = '<p class="fg-source">The lottery needs lottery-geo.js.</p>'; return null; }
    var pTax = opt.pTax != null ? opt.pTax : 0.5, RATES = opt.rates || [20, 40, 80];
    var R = GEO.regions, vb = GEO.viewBox, rnd = opt.random || Math.random;
    var st = { draw: null, weak: false, n: 0 };

    /* road segments between neighbouring regions */
    var SEG = [];
    ROADS.forEach(function (ch) { for (var k = 0; k < ch.length - 1; k++) SEG.push([ch[k], ch[k + 1]]); });
    function site(i) { return R[i].site; }
    /* pumps: each region's pump sits on its first road, a little way toward the neighbour */
    var PUMP = R.map(function (r) {
      var s = SEG.filter(function (g) { return g[0] === r.i || g[1] === r.i; })[0], o = s[0] === r.i ? s[1] : s[0];
      var a = site(r.i), b = site(o); return [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3];
    });
    function segPath(a, b) {
      var p = site(a), q = site(b), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1];
      var bend = ((a * 7 + b * 3) % 5 - 2) * 0.09; /* a gentle, fixed curve per road */
      return 'M' + p[0] + ' ' + p[1] + 'Q' + (mx - dy * bend).toFixed(1) + ' ' + (my + dx * bend).toFixed(1) + ' ' + q[0] + ' ' + q[1];
    }

    root.classList.add('fg-lt');
    root.innerHTML =
      '<p class="fg-stamp">' + E(T.stamp) + '</p>' +
      '<div class="fg-lt__head"><h2 class="fg-title">' + E(T.title) + '</h2><p class="fg-lead">' + FG.prose('test.lead') + '</p></div>' +
      '<div class="fg-lt__grid">' +
        '<figure class="fg-lt__map"><div class="fg-lt__svgwrap"></div><figcaption class="fg-lt__cap" hidden><i>' + E(T.cartouche) + '.</i> ' + E(T.cartoucheSub) + '</figcaption><ul class="fg-sr fg-lt__srlist"></ul></figure>' +
        '<div class="fg-lt__text">' +
          '<p>' + E(T.intro) + '</p>' +
          '<div class="fg-row fg-lt__actions">' +
            '<button type="button" class="fg-btn fg-btn--main" data-act="draw">' + ILL.svg('lot', { label: false }) + '<span>' + E(T.draw) + '</span></button>' +
            '<button type="button" class="fg-btn" data-act="weak" disabled aria-pressed="false">' + E(T.weak) + '</button>' +
          '</div>' +
          '<div class="fg-lt__read" aria-live="polite"><p class="fg-lt__count">' + E(T.none) + '</p></div>' +
        '</div>' +
      '</div>' +
      '<section class="fg-lt__how" aria-labelledby="' + id + '-how"><h3 class="fg-lt__h3" id="' + id + '-how">' + E(T.howTitle) + '</h3>' +
        '<div class="fg-lt__items">' + T.items.map(function (it) { return '<div class="fg-lt__item"><h4>' + E(it[0]) + '</h4><p>' + FG.prose(it[1]) + '</p></div>'; }).join('') + '</div>' +
        '<div class="fg-lt__weak"><h4>' + E(T.weakTitle) + '</h4>' + T.weakItems.map(function (it) { return '<p><b>' + E(it[0]) + '.</b> ' + FG.prose(it[1]) + '</p>'; }).join('') + '</div>' +
      '</section>' +
      '<div class="fg-lt__cmp"><h3 class="fg-lt__h3">' + E(T.compareTitle) + '</h3><div class="fg-lt__cmpwrap"><table class="fg-lt__cmptable"><thead><tr>' +
        T.compareHead.map(function (h, k) { return k ? '<th scope="col">' + E(h) + '</th>' : '<td></td>'; }).join('') + '</tr></thead><tbody>' +
        T.compareRows.map(function (r) { return '<tr><th scope="row">' + E(r[0]) + '</th><td>' + FG.prose(r[1] + '.paper') + '</td><td>' + FG.prose(r[1] + '.lottery') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<p class="fg-source">' + E(T.source) + '</p>' + FG.refs([3]);

    var cap = root.querySelector('.fg-lt__cap'), wrap = root.querySelector('.fg-lt__svgwrap'), read = root.querySelector('.fg-lt__read'), srl = root.querySelector('.fg-lt__srlist');
    var btnDraw = root.querySelector('[data-act="draw"]'), btnWeak = root.querySelector('[data-act="weak"]');
    var carRaf = 0;

    function contents(r) {
      var x = r.site[0], y = r.site[1], s = '', k = 1.35;
      function put(id, dx, dy, sc) { return ILL.g(id, { x: x + dx * k, y: y + dy * k, s: sc * k }); }
      if (r.type === 'town') {
        s += put('tree', -76, -28, 0.34);
        s += put('townhouses', -56, -46, 0.5);
        s += put('townhall', 2, -44, 0.46);
        s += put('house', -34, -8, 0.36) + put('house', 12, -4, 0.32);
      } else if (r.type === 'forest') {
        [[-60, -40, .4], [-30, -52, .46], [4, -44, .42], [-46, -12, .38], [-12, -16, .4], [22, -10, .34]].forEach(function (p, n) {
          s += put(n === 4 ? 'tree' : 'pine', p[0], p[1], p[2]);
        });
      } else {
        s += '<g class="fg-lt__field" transform="translate(' + (x - 66 * k) + ' ' + (y - 6 * k) + ') scale(' + k + ')"><path d="M0 26Q40 8 96 14" /><path d="M2 34Q44 17 100 23"/><path d="M6 42Q48 26 104 32"/><path d="M12 50Q52 35 108 41"/></g>';
        s += put('house', -6, -42, 0.4) + put('tree', 22, -40, 0.36);
      }
      return s;
    }

    function render() {
      var W = wrap.clientWidth || 640, k = W / vb[2], fs = Math.max(13, 12 / k), d = st.draw;
      var s = '<svg class="fg-lt__svg" viewBox="' + vb.join(' ') + '" role="img" aria-labelledby="' + id + '-sr">';
      s += '<title id="' + id + '-sr">' + E(fill(T.srMap, { state: d ? fill(T.count, { n: d.filter(Boolean).length, list: rateList(d) }) : T.none })) + '</title>';
      s += '<defs>';
      [20, 40, 80].forEach(function (r) {
        var gap = r === 20 ? 14 : (r === 40 ? 8 : 4.6);
        s += '<pattern id="' + id + '-h' + r + '" patternUnits="userSpaceOnUse" width="' + gap + '" height="' + gap + '" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="' + gap + '" class="fg-lt__hatch"/></pattern>';
      });
      s += '</defs>';
      /* sea */
      s += '<rect class="fg-lt__sea" x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '"/>';
      var waves = [[40, 60], [930, 120], [960, 560], [30, 640], [120, 30], [860, 700], [520, 720], [10, 300]];
      s += '<g class="fg-lt__waves">' + waves.map(function (w) { return '<path d="M' + w[0] + ' ' + w[1] + 'q6 -5 12 0t12 0"/>'; }).join('') + '</g>';
      /* contour rings round the coast, as on an old sea chart */
      [[60, 57], [36, 33.5]].forEach(function (w) { s += '<path class="fg-lt__ring" d="' + GEO.coast + '" style="stroke-width:' + w[0] + 'px"/><path class="fg-lt__ringcut" d="' + GEO.coast + '" style="stroke-width:' + w[1] + 'px"/>'; });
      s += '<path class="fg-lt__coastglow" d="' + GEO.coast + '"/>';
      s += '<g class="fg-lt__sealife">' + ILL.g('boat', { x: 860, y: 540, s: 0.85, cls: 'fg-lt__boat' }) + ILL.g('boat', { x: 0, y: 560, s: 0.66, cls: 'fg-lt__boat fg-lt__boat--2', flip: true }) +
        ILL.g('bird', { x: 700, y: 20, s: 0.9 }) + ILL.g('bird', { x: 740, y: 4, s: 0.65 }) + ILL.g('bird', { x: 150, y: 690, s: 0.7 }) + '</g>';
      /* regions */
      R.forEach(function (r) {
        var t = d ? d[r.i] : null;
        s += '<path class="fg-lt__land' + (t ? ' is-taxed' : '') + '" d="' + r.d + '"/>';
        if (t) s += '<path class="fg-lt__taxhatch" d="' + r.d + '" fill="url(#' + id + '-h' + t + ')"/>';
      });
      s += '<g class="fg-lt__borders">' + GEO.borders.map(function (b) { return '<path d="' + b.d + '"/>'; }).join('') + '</g>';
      s += '<path class="fg-lt__coast" d="' + GEO.coast + '"/>';
      /* roads */
      s += '<g class="fg-lt__roads">' + SEG.map(function (g) { return '<path class="fg-lt__roadedge" d="' + segPath(g[0], g[1]) + '"/>'; }).join('') + SEG.map(function (g) { return '<path class="fg-lt__roadfill" d="' + segPath(g[0], g[1]) + '"/>'; }).join('') + '</g>';
      /* places */
      R.forEach(function (r) { s += '<g class="fg-lt__place">' + contents(r) + '</g>'; });
      /* a lighthouse on the western point */
      s += ILL.g('lighthouse', { x: 40, y: 228, s: 0.72, cls: 'fg-lt__light' });
      /* ambient traffic on the ring road (stills when motion is reduced) */
      s += '<g class="fg-lt__traffic"></g>';
      /* pumps */
      var weakPairs = st.weak && d ? pairs() : [], busy = {}, quiet = {};
      weakPairs.forEach(function (p) { busy[p[1]] = 1; quiet[p[0]] = 1; });
      R.forEach(function (r) {
        var p = PUMP[r.i];
        if (busy[r.i]) s += '<circle class="fg-lt__halo" cx="' + p[0] + '" cy="' + (p[1] - 10) + '" r="26"/>';
        s += ILL.g('pump', { x: p[0] - 19, y: p[1] - 42, s: 0.42, cls: 'fg-lt__pump' });
        if (busy[r.i]) s += '<text class="fg-lt__pumplab" x="' + (p[0] + 16) + '" y="' + (p[1] - 18) + '" style="font-size:' + fs.toFixed(1) + 'px">' + E(T.busier) + '</text>';
        if (quiet[r.i]) s += '<text class="fg-lt__pumplab is-quiet" x="' + (p[0] + 16) + '" y="' + (p[1] - 18) + '" style="font-size:' + fs.toFixed(1) + 'px">' + E(T.quieter) + '</text>';
      });
      /* flags */
      if (d) R.forEach(function (r, n) {
        var t = d[r.i]; if (!t) return;
        var fx = r.site[0] + (r.type === 'town' ? 58 : 44), fy = r.site[1] - 112;
        s += '<g class="fg-lt__flag" style="animation-delay:' + (n * 70) + 'ms;transform-origin:' + fx + 'px ' + (fy + 72) + 'px">' + ILL.g('flag', { x: fx - 40, y: fy, s: 0.8 }) +
          '<text x="' + (fx + 30) + '" y="' + (fy + 30) + '" style="font-size:' + (fs * 1.08).toFixed(1) + 'px">$' + t + '</text></g>';
      });
      /* cars (weak spot) */
      s += '<g class="fg-lt__cars"></g>';
      /* cartouche (on narrow screens it moves below the map as a caption) */
      if (W >= 560) {
      var cx = vb[0] + 24, cy = vb[1] + 22, cw = fs * 20.5, chh = fs * 3.6;
      s += '<g class="fg-lt__cartouche"><rect x="' + cx + '" y="' + cy + '" width="' + cw + '" height="' + chh + '" rx="3"/><rect class="in" x="' + (cx + 4) + '" y="' + (cy + 4) + '" width="' + (cw - 8) + '" height="' + (chh - 8) + '" rx="2"/>' +
        '<text class="t1" x="' + (cx + 16) + '" y="' + (cy + fs * 1.55) + '" style="font-size:' + (fs * 1.3).toFixed(1) + 'px">' + E(T.cartouche) + '</text>' +
        '<text class="t2" x="' + (cx + 16) + '" y="' + (cy + fs * 2.85) + '" style="font-size:' + fs.toFixed(1) + 'px">' + E(T.cartoucheSub) + '</text></g>';
      }
      cap.hidden = W >= 560;
      /* compass */
      var nx = vb[0] + vb[2] - 60, ny = vb[1] + 70;
      s += '<g class="fg-lt__compass"><circle cx="' + nx + '" cy="' + ny + '" r="22"/><path d="M' + nx + ' ' + (ny - 30) + 'L' + (nx + 6) + ' ' + ny + 'L' + nx + ' ' + (ny + 30) + 'L' + (nx - 6) + ' ' + ny + 'Z"/><path class="n" d="M' + nx + ' ' + (ny - 30) + 'L' + (nx + 6) + ' ' + ny + 'L' + (nx - 6) + ' ' + ny + 'Z"/><text x="' + nx + '" y="' + (ny - 36) + '" style="font-size:' + fs.toFixed(1) + 'px">N</text></g>';
      s += '</svg>';
      wrap.innerHTML = s;
      srl.innerHTML = R.map(function (r) { var t = d ? d[r.i] : undefined; return '<li>' + E(fill(T.srRegion, { n: r.i + 1, type: T.typesOne[r.type], status: d ? (t ? fill(T.srTaxed, { r: t }) : T.srUntaxed) : T.srNot })) + '</li>'; }).join('');
      if (st.weak && d) cars(weakPairs);
      traffic();
    }

    /* two small cars drive the ring road; they only move while the island is on screen */
    var trafRaf = 0, trafOn = true, io = null;
    function traffic() {
      cancelAnimationFrame(trafRaf);
      var layer = wrap.querySelector('.fg-lt__traffic'); if (!layer) return;
      var NSURI = 'http://www.w3.org/2000/svg', ring = ROADS[0];
      var d = ring.map(function (i, k) { return (k ? 'L' : 'M') + R[i].site[0] + ' ' + R[i].site[1]; }).join('');
      var path = document.createElementNS(NSURI, 'path'); path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'none');
      layer.appendChild(path);
      var len = path.getTotalLength(), cars2 = [0, 0.5].map(function (off) {
        var g = document.createElementNS(NSURI, 'g'); g.setAttribute('class', 'fg-lt__amb'); g.innerHTML = ILL.g('car', { x: -50, y: -80, s: 1 }); layer.appendChild(g); return { g: g, off: off };
      });
      function place(t) {
        cars2.forEach(function (c) {
          var u = ((t + c.off) % 1) * len, p = path.getPointAtLength(u), q = path.getPointAtLength(Math.min(len, u + 2));
          c.g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + (p.y - 6).toFixed(1) + ') scale(' + (q.x < p.x ? -0.3 : 0.3) + ' 0.3)');
        });
      }
      if (FG.reduced()) { place(0.13); return; }
      var t0 = performance.now(), period = 60000;
      function f(now) { if (trafOn) place(((now - t0) % period) / period); trafRaf = requestAnimationFrame(f); }
      trafRaf = requestAnimationFrame(f);
      if (!io && 'IntersectionObserver' in window) { io = new IntersectionObserver(function (e) { trafOn = e[0].isIntersecting; }); io.observe(wrap); }
    }

    function pairs() {
      var d = st.draw, out = [];
      SEG.forEach(function (g) {
        if (d[g[0]] && !d[g[1]]) out.push([g[0], g[1]]);
        else if (d[g[1]] && !d[g[0]]) out.push([g[1], g[0]]);
      });
      return out;
    }

    function cars(pp) {
      cancelAnimationFrame(carRaf);
      var layer = wrap.querySelector('.fg-lt__cars'); if (!layer || !pp.length) return;
      var NSURI = 'http://www.w3.org/2000/svg', items = [];
      pp.forEach(function (p, k) {
        var path = document.createElementNS(NSURI, 'path');
        var a = site(p[0]), q = PUMP[p[1]];
        var mx = (a[0] + q[0]) / 2, my = (a[1] + q[1]) / 2;
        path.setAttribute('d', 'M' + a[0] + ' ' + a[1] + 'Q' + (mx + 8) + ' ' + (my - 8) + ' ' + q[0] + ' ' + q[1]);
        path.setAttribute('class', 'fg-lt__trip');
        layer.appendChild(path);
        var g = document.createElementNS(NSURI, 'g'); g.innerHTML = ILL.g('car', { x: -50, y: -84, s: 1 }); g.setAttribute('class', 'fg-lt__car');
        layer.appendChild(g);
        items.push({ path: path, g: g, len: path.getTotalLength(), delay: k * 260 });
      });
      var t0 = performance.now(), dur = 2600;
      function place(it, t) {
        var L = it.len * t, pt = it.path.getPointAtLength(L), pt2 = it.path.getPointAtLength(Math.min(it.len, L + 1));
        var flip = pt2.x < pt.x ? -1 : 1;
        it.g.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(' + (0.3 * flip) + ' 0.3)');
      }
      if (FG.reduced()) { items.forEach(function (it) { place(it, 0.92); }); return; }
      function f(now) {
        var done = true;
        items.forEach(function (it) { var t = Math.max(0, Math.min(1, (now - t0 - it.delay) / dur)); t = t < 1 ? t * t * (3 - 2 * t) : 1; place(it, t * 0.92); if (t < 1) done = false; });
        if (!done) carRaf = requestAnimationFrame(f);
      }
      carRaf = requestAnimationFrame(f);
    }

    function rateList(d) {
      return RATES.map(function (r) { var k = d.filter(function (x) { return x === r; }).length; return k ? fill(T.rateItem, { k: k, r: r }) : null; }).filter(Boolean).join(', ');
    }

    function icons(type, n) { var s = ''; for (var k = 0; k < n; k++) s += ILL.svg(type === 'town' ? 'house' : (type === 'forest' ? 'pine' : 'wheat'), { label: false, cls: 'fg-lt__mini' }); return s; }
    function readout() {
      var d = st.draw;
      if (!d) { read.innerHTML = '<p class="fg-lt__count">' + E(T.none) + '</p>'; return; }
      var n = d.filter(Boolean).length;
      if (n === 0 || n === 12) { read.innerHTML = '<p class="fg-lt__count">' + E(T.oneGroup) + '</p>'; return; }
      var rows = ['town', 'farm', 'forest'].map(function (ty) {
        var tx = R.filter(function (r) { return r.type === ty && d[r.i]; }).length, ux = R.filter(function (r) { return r.type === ty && !d[r.i]; }).length;
        return '<tr><th scope="row">' + E(T.types[ty]) + '</th><td><span class="fg-sr">' + tx + '</span>' + icons(ty, tx) + '</td><td><span class="fg-sr">' + ux + '</span>' + icons(ty, ux) + '</td></tr>';
      }).join('');
      read.innerHTML = '<p class="fg-lt__count">' + E(fill(T.count, { n: n, list: rateList(d) })) + '</p>' +
        '<p class="fg-lt__baltitle">' + E(T.balanceTitle) + '</p>' +
        '<table class="fg-lt__table"><thead><tr><td></td><th scope="col">' + E(T.taxedLab) + '</th><th scope="col">' + E(T.untaxedLab) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p class="fg-lt__why">' + FG.prose('test.balanceWhy') + '</p>' +
        (st.weak ? '<p class="fg-note fg-lt__weaknote">' + ILL.svg('car', { label: false, cls: 'fg-note__glyph' }) + (pairs().length ? FG.prose('test.weakSpot') : E(T.weakNone)) + '</p>' : '');
    }

    function draw() {
      var d = R.map(function () { return rnd() < pTax ? RATES[Math.floor(rnd() * RATES.length)] : 0; });
      st.draw = d; st.n += 1;
      var n = d.filter(Boolean).length;
      btnDraw.querySelector('span').textContent = T.drawAgain; btnWeak.disabled = false;
      render(); readout();
      root.dispatchEvent(new CustomEvent('fg:lottery-draw', { bubbles: true, detail: { draw: d.slice(), hypothetical: true } }));
    }
    btnDraw.addEventListener('click', draw);
    btnWeak.addEventListener('click', function () { st.weak = !st.weak; btnWeak.textContent = st.weak ? T.weakHide : T.weak; btnWeak.setAttribute('aria-pressed', String(st.weak)); render(); readout(); });

    var unRes = FG.onResize(wrap, render);
    render();
    return {
      draw: draw,
      set: function (d) { st.draw = d.slice(); st.n += 1; btnWeak.disabled = false; render(); readout(); },
      weak: function (on) { if (!!on !== st.weak) btnWeak.click(); },
      state: function () { return { draw: st.draw && st.draw.slice(), weak: st.weak, draws: st.n, hypothetical: true }; },
      destroy: function () { cancelAnimationFrame(carRaf); cancelAnimationFrame(trafRaf); if (io) io.disconnect(); unRes(); root.innerHTML = ''; root.classList.remove('fg-lt'); }
    };
  }, { noData: true }); /* hypothetical: uses no empirical data at all */
})();
