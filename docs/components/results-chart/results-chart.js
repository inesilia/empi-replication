/* =====================================================================
   Field Notes component: results chart with "draw your guess" (round 2)
   FG.mount('results-chart', el, { outcome: 'emissions'|'gdp'|'jobs', outcomes: [...], spec: 'main' })
   - Optional: the visitor sketches the path they expect, in pencil.
   - "Show the estimates" reveals the verified path and its 95% band in ink.
     Nothing is scored; the pencil line simply stays for comparison.
   - The zero line is the beam of the scale, lying down.
   Data (read-only via FG.data): results_paths h = 0..6 (est, ci_low,
   ci_high, excludes_zero), paper_reported (paper's printed numbers or words).
   No interpolation of data: estimates are drawn only at whole years and
   joined by straight segments.
   (team decision 13, 10 Dec): the visitor guesses first (sketchFirst
   is the default, the estimates stay hidden until "Show the estimates");
   the guess and reveal buttons sit at the top; bigger outcome buttons;
   no estimates table beside the chart (kept for screen readers only); the
   legend sits directly under the chart; a short generated paragraph on the
   result and its confidence interval replaces the paper note; the model
   switch moved into "For the curious"; one reference line to the
   bibliography instead of the source paragraph.
   (team decision 3, 10 Dec): the chart still starts empty (sketch or
   reveal). Once the visitor has revealed the evidence for one outcome,
   the other outcome buttons open their estimates straight away; nobody has
   to repeat the guess. "Sketch a guess for GDP" / "Sketch another guess"
   stays available after every reveal. Nothing is scored.
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    titles: { emissions: 'Did emissions fall?', gdp: 'Did growth suffer?', jobs: 'Did jobs suffer?' },
    names: { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' },
    longNames: { emissions: 'emissions in taxed sectors (road transport, buildings and households)', gdp: 'real GDP', jobs: 'total employment' },
    icons: { emissions: 'leaf', gdp: 'coins', jobs: 'factory' },
    ask: 'First, your guess: draw what you expect, year by year.',
    askHint: 'Drag across the empty chart, or focus it and use the arrow keys. Nothing is scored. Or skip straight to the estimates.',
    pick: 'Show the result for',
    show: 'Show the estimates',
    clear: 'Clear my line',
    redraw: 'Draw again',
    start: 'start here',
    yours: 'your guess',
    noChange: 'no change',
    axisX: 'years after the tax rises',
    yearN: ['the year it rises', '1 year', '2 years', '3 years', '4 years', '5 years', '6 years'],
    readout: '{when}: {est}%',
    range: '95% CI {lo} to {hi}',
    excl: 'interval excludes zero',
    incl: 'interval includes zero',
    legendBand: '95% confidence interval',
    legendSig: 'interval excludes zero',
    legendNot: 'interval includes zero',
    legendPencil: 'your guess',
    whatLong: { emissions: 'emissions in the taxed sectors', gdp: 'GDP', jobs: 'total employment (jobs)' },
    lower: 'lower', higher: 'higher',
    flexPrefix: 'In the flexible model: ',
    hidden: 'Draw your guess or press “Show the estimates” to see the result.',
    specLabel: 'Can a lasting tax change the long-run growth rate?',
    specs: { main: 'No: restricted model (our baseline)', flexible: 'Yes: unrestricted model' },
    sketch: 'Sketch your own guess',
    sketchFor: 'Sketch a guess for {name} first',
    sketchAgain: 'Sketch another guess',
    askAgain: 'Your guess for {name}: draw what you expect, year by year.',
    sketchHint: 'The estimates are hidden while you sketch.',
    moreSpec: 'For the curious: a more flexible model',
    sideTitle: 'Year by year',
    sideCols: ['Year', 'Estimate', '95% range'],
    sigMark: 'significant at 5%',
    refs: [1, 3, 4]
  };
  var DOMAIN = { main: [-9, 5], flexible: [-13, 5] };
  /* readouts: always signed; two decimals when one decimal would read as 0.0 (audit L4) */
  function dpOf(v) { return Math.abs(v) < 0.1 ? 2 : 1; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  FG.define('results-chart', function (root, opt) {
    var E = FG.esc, D = FG.data, ILL = window.FG_ILL, id = FG.uid('fgrc');
    var outcomes = opt.outcomes || ['emissions', 'gdp', 'jobs'];
    var st = { outcome: opt.outcome || outcomes[0], spec: opt.spec || 'main', h: 6, guess: {}, shown: {}, sketching: {}, revealed: opt.sketchFirst === false, dom: DOMAIN[opt.spec || 'main'] };
    outcomes.forEach(function (o) { st.guess[o] = [null, null, null, null, null, null, null]; st.shown[o] = opt.sketchFirst === false; st.sketching[o] = false; });

    root.classList.add('fg-rc');
    root.innerHTML =
      '<div class="fg-rc__head">' +
        '<h2 class="fg-title" id="' + id + '-t"></h2>' +
        (outcomes.length > 1 ? '<div class="fg-rc__pick"><span id="' + id + '-pk">' + E(T.pick) + '</span><div class="fg-rc__tabs" role="group" aria-labelledby="' + id + '-pk">' + outcomes.map(function (o) {
          return '<button type="button" class="fg-rc__tab fg-rc__tab--' + (o === 'emissions' ? 'env' : 'econ') + '" data-o="' + o + '" aria-pressed="false">' + ILL.svg(T.icons[o], { label: false }) + '<span>' + E(T.names[o]) + '</span></button>';
        }).join('') + '</div></div>' : '') +
      '</div>' +
      '<div class="fg-rc__top">' +
        '<div class="fg-rc__ask"><p class="fg-ask">' + E(T.ask) + '</p><p class="fg-rc__hint" id="' + id + '-hint">' + E(T.askHint) + '</p></div>' +
        '<div class="fg-row fg-rc__actions">' +
          '<button type="button" class="fg-btn fg-btn--main" data-act="show">' + E(T.show) + '</button>' +
          '<button type="button" class="fg-btn fg-btn--quiet" data-act="clear" hidden>' + E(T.clear) + '</button>' +
          '<button type="button" class="fg-btn fg-rc__sketch" data-act="sketch">' + ILL.svg('pencil', { label: false }) + E(T.sketch) + '</button>' +
        '</div>' +
      '</div>' +
      '<p class="fg-rc__readout" hidden></p>' +
      '<div class="fg-rc__body"><div class="fg-rc__stage">' +
        '<div class="fg-rc__plot" tabindex="0" role="group" aria-roledescription="drawing area" aria-describedby="' + id + '-hint" aria-label="Your guess"></div>' +
        '<div class="fg-rc__years"><input type="range" class="fg-range" min="0" max="6" step="1" value="6" aria-label="Years after the tax rises" id="' + id + '-h"></div>' +
      '</div><div class="fg-sr fg-rc__side"></div></div>' +
      '<div class="fg-rc__legend"></div>' +
      '<p class="fg-sr" aria-live="polite" id="' + id + '-live"></p>' +
      '<div class="fg-rc__para"></div>' +
      '<details class="fg-more fg-rc__more"><summary>' + E(T.moreSpec) + '</summary><div class="fg-more__body">' +
        '<div class="fg-rc__spec"><span id="' + id + '-sl">' + E(T.specLabel) + '</span><div class="fg-switch" role="group" aria-labelledby="' + id + '-sl">' +
          ['main', 'flexible'].map(function (s) { return '<button type="button" data-spec="' + s + '" aria-pressed="' + (s === st.spec) + '">' + E(T.specs[s]) + '</button>'; }).join('') + '</div></div>' +
        '<p class="fg-rc__spectext"></p>' +
        '<p class="fg-rc__test"></p>' +
      '</div></details>' +
      FG.refs(T.refs);

    var plot = root.querySelector('.fg-rc__plot'), yr = root.querySelector('#' + id + '-h'), live = root.querySelector('#' + id + '-live');
    var btnShow = root.querySelector('[data-act="show"]'), btnClear = root.querySelector('[data-act="clear"]'), btnSketch = root.querySelector('[data-act="sketch"]');
    var sideEl = root.querySelector('.fg-rc__side');
    function side() {
      if (!st.shown[st.outcome]) { sideEl.innerHTML = ''; return; }
      var R = D.path(st.outcome, st.spec), c = st.outcome === 'emissions' ? 'env' : 'econ';
      sideEl.innerHTML = '<p class="fg-rc__sidet">' + E(T.sideTitle) + ': ' + E(T.longNames[st.outcome]) + '</p>' +
        '<table class="fg-rc__tbl fg-rc__tbl--' + c + '"><thead><tr>' + T.sideCols.map(function (h) { return '<th scope="col">' + E(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        R.map(function (r) {
          return '<tr><th scope="row">' + r.h + '</th>' +
            '<td><span class="dot' + (r.excludes_zero ? ' sig' : '') + '" aria-hidden="true"></span>' + FG.fmt(r.est, 2) + '%' + (r.excludes_zero ? '<span class="fg-sr"> (' + E(T.sigMark) + ')</span>' : '') + '</td>' +
            '<td>' + FG.fmt(r.ci_low, 2) + ' to ' + FG.fmt(r.ci_high, 2, true) + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '';
    }
    var title = root.querySelector('#' + id + '-t'), legend = root.querySelector('.fg-rc__legend'), para = root.querySelector('.fg-rc__para');
    var G = {}; /* geometry */
    var revealT = opt.sketchFirst === false ? 1 : 0; /* 0..1 reveal progress for the band */
    var anim = null;

    function rows() { return D.path(st.outcome, st.spec); }
    function cls() { return st.outcome === 'emissions' ? 'env' : 'econ'; }

    function geom() {
      var W = Math.max(300, Math.round(plot.clientWidth || 700));
      var narrow = W < 560;
      var H = narrow ? Math.round(Math.max(340, W * 0.95)) : Math.round(Math.min(440, Math.max(300, W * 0.56)));
      var m = { l: narrow ? 38 : 52, r: narrow ? 20 : 150, t: 24, b: 30 };
      G = { W: W, H: H, m: m, narrow: narrow, pw: W - m.l - m.r, ph: H - m.t - m.b };
      G.x = function (h) { return m.l + h / 6 * G.pw; };
      G.y = function (v) { return m.t + (st.dom[1] - v) / (st.dom[1] - st.dom[0]) * G.ph; };
      G.vInv = function (py) { return st.dom[1] - (py - m.t) / G.ph * (st.dom[1] - st.dom[0]); };
      G.hInv = function (px) { return Math.max(0, Math.min(6, Math.round((px - m.l) / G.pw * 6))); };
      var yrs = root.querySelector('.fg-rc__years');
      yrs.style.paddingLeft = (m.l - 11) + 'px'; yrs.style.paddingRight = (m.r - 11) + 'px';
    }

    function linePath(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }

    function render() {
      geom();
      var W = G.W, H = G.H, m = G.m, x = G.x, y = G.y, R = rows(), c = cls(), shown = st.shown[st.outcome];
      var s = '<svg class="fg-rc__svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
      s += '<defs><clipPath id="' + id + '-clip"><rect x="0" y="0" height="' + H + '" width="' + (m.l + G.pw * revealT + 6).toFixed(1) + '"/></clipPath></defs>';
      /* gridlines every 2 %, labels on the left */
      for (var v = Math.ceil(st.dom[0] / 2) * 2; v <= st.dom[1]; v += 2) {
        if (v === 0) continue;
        s += '<line class="fg-rc__grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/>';
        s += '<text class="fg-rc__ylab" x="' + (m.l - 10) + '" y="' + (y(v) + 4).toFixed(1) + '">' + FG.fmt(v, 0, true) + '%</text>';
      }
      for (var h = 0; h <= 6; h++) s += '<line class="fg-rc__vgrid' + (h === st.h && shown ? ' is-on' : '') + '" x1="' + x(h).toFixed(1) + '" x2="' + x(h).toFixed(1) + '" y1="' + m.t + '" y2="' + (H - m.b + 4) + '"/>';
      /* evidence */
      if (shown) {
        var up = R.map(function (r) { return [x(r.h), y(r.ci_high)]; }), lo = R.map(function (r) { return [x(r.h), y(r.ci_low)]; }).reverse();
        s += '<g clip-path="url(#' + id + '-clip)" class="fg-rc__ev fg-rc__ev--' + c + '">';
        s += '<path class="fg-rc__band" d="' + linePath(up.concat(lo)) + 'Z"/>';
        s += '<path class="fg-rc__bandedge" d="' + linePath(up) + '"/><path class="fg-rc__bandedge" d="' + linePath(lo.slice().reverse()) + '"/>';
        s += '<path class="fg-rc__line" d="' + linePath(R.map(function (r) { return [x(r.h), y(r.est)]; })) + '"/>';
        R.forEach(function (r) { s += '<circle class="fg-rc__dot' + (r.excludes_zero ? ' is-sig' : '') + (r.h === st.h ? ' is-on' : '') + '" cx="' + x(r.h).toFixed(1) + '" cy="' + y(r.est).toFixed(1) + '" r="' + (r.h === st.h ? 5.5 : 4) + '"/>'; });
        /* the paper's printed value, where it prints one */
        s += '</g>';
      }
      /* the beam as zero line: a slim ruler with a pivot at the start */
      var y0 = y(0), bx0 = m.l - 8, bx1 = W - m.r + 8;
      s += '<g class="fg-rc__beam">';
      s += '<rect class="fg-rc__beamwash" x="' + (bx0 + 2) + '" y="' + (y0 - 1.5) + '" width="' + (bx1 - bx0) + '" height="6"/>';
      s += '<path class="fg-rc__beamline" d="M' + bx0 + ' ' + (y0 - 2.5) + 'H' + bx1 + 'Q' + (bx1 + 3.5) + ' ' + y0 + ' ' + bx1 + ' ' + (y0 + 2.5) + 'H' + bx0 + 'Q' + (bx0 - 3.5) + ' ' + y0 + ' ' + bx0 + ' ' + (y0 - 2.5) + 'Z"/>';
      var tk = ''; for (var t = 0; t <= 24; t++) { var tx = m.l + t / 24 * G.pw; tk += 'M' + tx.toFixed(1) + ' ' + (y0 - 2.5) + 'v' + (t % 4 ? 2 : 3.6); }
      s += '<path class="fg-rc__beamtick" d="' + tk + '"/>';
      s += '<circle class="fg-rc__pivot" cx="' + bx0 + '" cy="' + y0 + '" r="3.4"/>';
      s += '</g>';
      if (!G.narrow) s += '<text class="fg-rc__zlab" x="' + (bx1 + 10) + '" y="' + (y0 + 4) + '">' + E(T.noChange) + '</text>';
      else s += '<text class="fg-rc__zlab" x="' + (m.l - 15) + '" y="' + (y0 + 4) + '" text-anchor="end">0</text>';

      /* the visitor's pencil */
      var gs = st.guess[st.outcome], gp = [];
      gs.forEach(function (gv, i) { if (gv != null) gp.push([x(i), y(gv)]); });
      if (gp.length) {
        s += '<g class="fg-rc__pencil">';
        if (gp.length > 1) s += '<path d="' + linePath(gp) + '"/>';
        gp.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6"/>'; });
        var idx = gs.map(function (v, i) { return v != null ? i : -1; }).filter(function (i) { return i >= 0; });
        var li = shown ? idx[Math.floor((idx.length - 1) / 2)] : idx[idx.length - 1];
        var above = !shown || gs[li] >= R[li].est;
        s += '<text class="fg-rc__pencillab" x="' + (x(li) + (shown ? 6 : 9)).toFixed(1) + '" y="' + (y(gs[li]) + (above ? -10 : 20)).toFixed(1) + '">' + E(T.yours) + '</text>';
        s += '</g>';
      } else if (!shown) {
        s += '<g class="fg-rc__start" transform="translate(' + (x(0) - 4) + ' ' + (y0 - 46) + ')">' + ILL.g('pencil', { s: 0.42 }) + '<text x="44" y="20">' + E(T.start) + '</text></g>';
      }
      /* direct annotation for the selected year */
      var ro = root.querySelector('.fg-rc__readout');
      ro.hidden = !(shown && G.narrow);
      if (shown && G.narrow) {
        var rr = R[st.h];
        ro.className = 'fg-rc__readout fg-rc__readout--' + c;
        ro.innerHTML = '<b>' + E(T.yearN[st.h].replace(/^./, function (ch) { return ch.toUpperCase(); })) + ': ' + FG.fmt(rr.est, dpOf(rr.est), true) + '%</b> <span>' + E(fill(T.range, { lo: FG.fmt(rr.ci_low, 1), hi: FG.fmt(rr.ci_high, 1, true) })) + ', ' + E(rr.excludes_zero ? T.excl : T.incl) + '</span>';
      }
      if (shown && revealT >= 1 && !G.narrow) {
        var r = R[st.h], ax = x(st.h), ay = y(r.est);
        var right = st.h === 6 && !G.narrow;
        var tx2 = right ? ax + 16 : (st.h >= 4 ? ax - 12 : ax + 12), anchor = right ? 'start' : (st.h >= 4 ? 'end' : 'start');
        var ty = Math.max(m.t + 14, Math.min(H - m.b - 40, ay + (r.est < -1 ? 34 : -42)));
        if (right) ty = Math.max(m.t + 14, Math.min(H - m.b - 40, ay - 8));
        /* keep the label clear of the beam's "no change" tag when the estimate sits on zero */
        if (right && ty > y(0) - 14 && ty < y(0) + 22) ty = y(0) + 24;
        s += '<g class="fg-rc__anno fg-rc__anno--' + c + '">';
        s += '<text x="' + tx2.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + anchor + '"><tspan class="fg-rc__annoV">' + FG.fmt(r.est, dpOf(r.est), true) + '%</tspan>';
        s += '<tspan x="' + tx2.toFixed(1) + '" dy="18" class="fg-rc__annoR">' + E(fill(T.range, { lo: FG.fmt(r.ci_low, 1), hi: FG.fmt(r.ci_high, 1, true) })) + '</tspan>';
        s += '<tspan x="' + tx2.toFixed(1) + '" dy="16" class="fg-rc__annoS">' + E(r.excludes_zero ? T.excl : T.incl) + '</tspan></text>';
        s += '</g>';
      }
      s += '</svg>';
      plot.innerHTML = s;

      /* captions under the year slider */
      var yl = root.querySelector('.fg-rc__ylabs');
      if (!yl) { yl = document.createElement('div'); yl.className = 'fg-rc__ylabs'; root.querySelector('.fg-rc__years').appendChild(yl); }
      yl.innerHTML = [0, 1, 2, 3, 4, 5, 6].map(function (h) { return '<span' + (h === st.h && shown ? ' class="is-on"' : '') + '>' + h + '</span>'; }).join('') + '<em>' + E(T.axisX) + '</em>';
      yr.disabled = !shown;
    }

    function texts() {
      title.textContent = T.titles[st.outcome];
      root.querySelectorAll('[data-o]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-o') === st.outcome)); });
      root.querySelectorAll('[data-spec]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-spec') === st.spec)); });
      var shown = st.shown[st.outcome], hasGuess = st.guess[st.outcome].some(function (v) { return v != null; });
      root.querySelector('.fg-rc__ask').hidden = shown;
      root.querySelector('.fg-rc__ask .fg-ask').textContent = st.revealed ? fill(T.askAgain, { name: T.names[st.outcome] }) : T.ask;
      root.querySelector('.fg-rc__top').classList.toggle('is-shown', shown);
      btnShow.hidden = shown;
      btnSketch.hidden = !shown;
      btnSketch.lastChild.textContent = hasGuess ? T.sketchAgain : fill(T.sketchFor, { name: T.names[st.outcome] });
      root.querySelector('.fg-rc__spectext').innerHTML = FG.prose('emissions.model.' + st.spec);
      side();
      btnClear.hidden = shown || !hasGuess;
      btnClear.textContent = T.clear;
      plot.setAttribute('aria-label', shown ? 'Estimates for ' + T.longNames[st.outcome] : 'Your guess for ' + T.longNames[st.outcome] + '. Left and right arrows choose a year, up and down set your guess.');
      var c = cls();
      legend.innerHTML = shown ? '<ul class="fg-rc__leg">' +
        '<li><svg viewBox="0 0 34 14" aria-hidden="true"><rect x="1" y="2" width="32" height="10" rx="5" class="fg-rc__sw fg-rc__sw--' + c + '"/></svg>' + E(T.legendBand) + '</li>' +
        '<li><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" class="fg-rc__swdot fg-rc__swdot--' + c + ' is-sig"/></svg>' + E(T.legendSig) + '</li>' +
        '<li><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" class="fg-rc__swdot fg-rc__swdot--' + c + '"/></svg>' + E(T.legendNot) + '</li>' +
        (hasGuess ? '<li><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M2 9 L32 5" class="fg-rc__swpencil"/></svg>' + E(T.legendPencil) + '</li>' : '') + '</ul>' : '';
      var r6 = D.at(st.outcome, 6, st.spec), txt = '';
      if (shown) {
        /* the result sentence and its significance clause come from content/site-text.js;
           every number in them is filled here from the data layer */
        var rv = { what: T.whatLong[st.outcome], are: st.outcome === 'emissions' ? 'are' : 'is', abs: FG.fmt(Math.abs(r6.est), dpOf(r6.est)), dir: r6.est < 0 ? T.lower : T.higher, lo: FG.fmt(r6.ci_low, 1), hi: FG.fmt(r6.ci_high, 1, true) };
        var sigKey = r6.excludes_zero ? (r6.est < 0 ? 'emissions.result.sigDown' : 'emissions.result.sigUp') : 'emissions.result.notSig';
        txt = FG.hasProse('emissions.result') ? (st.spec === 'flexible' ? E(T.flexPrefix) : '') + FG.prose('emissions.result', rv) + ' ' + FG.prose(sigKey, rv) : FG.prose('emissions.result');
      }
      para.innerHTML = '<p class="fg-rc__res">' + (shown ? txt : E(T.hidden)) + '</p>' +
        (shown ? '<div class="fg-rc__disc">' + FG.prose('emissions.discussion') + '</div>' : '') +
        '<p class="fg-rc__method">' + FG.prose('emissions.method') + '</p>';
    }

    function announce() {
      if (!st.shown[st.outcome]) return;
      var r = rows()[st.h];
      live.textContent = T.yearN[st.h] + ': ' + FG.fmt(r.est, dpOf(r.est), true) + '%, ' + fill(T.range, { lo: FG.fmt(r.ci_low, 1), hi: FG.fmt(r.ci_high, 1, true) }) + ', ' + (r.excludes_zero ? T.excl : T.incl) + '.';
    }

    function show(ms) {
      st.shown[st.outcome] = true; st.sketching[st.outcome] = false; st.revealed = true; revealT = 0; st.h = 6; yr.value = 6; texts();
      if (anim) anim.stop();
      anim = FG.tween(typeof ms === 'number' ? ms : 1100, function (t) { revealT = t; render(); }, function () { revealT = 1; render(); announce(); });
      root.dispatchEvent(new CustomEvent('fg:results-shown', { bubbles: true, detail: { outcome: st.outcome, spec: st.spec, guess: st.guess[st.outcome].slice() } }));
    }
    function clear() {
      st.guess[st.outcome] = [null, null, null, null, null, null, null];
      st.shown[st.outcome] = false; st.sketching[st.outcome] = true; revealT = 0; texts(); render(); plot.focus();
    }

    /* ---- drawing with pointer ---- */
    var drawing = false, lastH = null;
    function setGuess(h, v) {
      v = Math.max(st.dom[0], Math.min(st.dom[1], Math.round(v * 10) / 10));
      var g = st.guess[st.outcome];
      if (lastH != null && Math.abs(h - lastH) > 1 && g[lastH] != null) {
        var a = Math.min(h, lastH), b = Math.max(h, lastH), va = h < lastH ? v : g[lastH], vb = h < lastH ? g[lastH] : v;
        for (var k = a + 1; k < b; k++) g[k] = Math.round((va + (vb - va) * (k - a) / (b - a)) * 10) / 10; /* fills the visitor's own sketch, not data */
      }
      g[h] = v; lastH = h;
    }
    function pt(e) { var r = plot.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    plot.addEventListener('pointerdown', function (e) {
      if (st.shown[st.outcome]) { /* after the reveal, a click picks a year */
        var p0 = pt(e); st.h = G.hInv(p0[0]); yr.value = st.h; render(); side(); announce(); return;
      }
      drawing = true; lastH = null; plot.setPointerCapture(e.pointerId);
      var p = pt(e); setGuess(G.hInv(p[0]), G.vInv(p[1])); texts(); render(); e.preventDefault();
    });
    plot.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pt(e); setGuess(G.hInv(p[0]), G.vInv(p[1])); render();
    });
    function endDraw() { if (drawing) { drawing = false; texts(); } }
    plot.addEventListener('pointerup', endDraw); plot.addEventListener('pointercancel', endDraw);

    /* ---- drawing with keys ---- */
    var kh = 0;
    plot.addEventListener('keydown', function (e) {
      var k = e.key;
      if (st.shown[st.outcome]) {
        if (k === 'ArrowLeft' || k === 'ArrowRight') { st.h = Math.max(0, Math.min(6, st.h + (k === 'ArrowRight' ? 1 : -1))); yr.value = st.h; render(); side(); announce(); e.preventDefault(); }
        return;
      }
      var g = st.guess[st.outcome];
      if (k === 'ArrowLeft' || k === 'ArrowRight') { kh = Math.max(0, Math.min(6, kh + (k === 'ArrowRight' ? 1 : -1))); if (g[kh] == null) g[kh] = kh > 0 && g[kh - 1] != null ? g[kh - 1] : 0; }
      else if (k === 'ArrowUp' || k === 'ArrowDown') { g[kh] = Math.max(st.dom[0], Math.min(st.dom[1], Math.round(((g[kh] || 0) + (k === 'ArrowUp' ? 0.5 : -0.5)) * 10) / 10)); }
      else return;
      e.preventDefault(); lastH = null; texts(); render();
      live.textContent = 'Your guess, ' + T.yearN[kh] + ': ' + FG.fmt(g[kh], 1, true) + '%';
    });

    yr.addEventListener('input', function () { st.h = +yr.value; render(); side(); announce(); });
    btnSketch.addEventListener('click', function () { st.shown[st.outcome] = false; st.sketching[st.outcome] = true; revealT = 0; st.guess[st.outcome] = [null, null, null, null, null, null, null]; texts(); render(); plot.focus(); });
    var tl = { gdp: D.lpTest('gdp'), jobs: D.lpTest('jobs'), em: D.lpTest('emissions'), man: D.lpTest('jobs_manuf') };
    root.querySelector('.fg-rc__test').innerHTML = FG.prose('emissions.modelTest', { gdp: FG.fmt(tl.gdp.t_stat, 2), jobs: FG.fmt(tl.jobs.t_stat, 2), em: FG.fmt(tl.em.t_stat, 2), man: FG.fmt(tl.man.t_stat, 2), manP: FG.fmt(tl.man.p_value, 2) });
    btnShow.addEventListener('click', function () { show(); });
    btnClear.addEventListener('click', clear);
    root.querySelectorAll('[data-o]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.outcome = b.getAttribute('data-o'); if (anim) anim.stop();
        /* after the first reveal, other outcomes open with their estimates (no second guess needed),
           unless the visitor chose to sketch a guess for this outcome */
        if (st.revealed && !st.shown[st.outcome] && !st.sketching[st.outcome] && !st.guess[st.outcome].some(function (v) { return v != null; })) { show(500); return; }
        revealT = st.shown[st.outcome] ? 1 : 0; texts(); render(); announce();
      });
    });
    root.querySelectorAll('[data-spec]').forEach(function (b) {
      b.addEventListener('click', function () {
        var to = b.getAttribute('data-spec'); if (to === st.spec) return;
        var from = st.dom.slice(), d1 = DOMAIN[to]; st.spec = to; texts();
        FG.tween(600, function (t) { st.dom = [from[0] + (d1[0] - from[0]) * t, from[1] + (d1[1] - from[1]) * t]; render(); }, function () { st.dom = d1.slice(); render(); announce(); });
        side();
      });
    });

    var unRes = FG.onResize(plot, function () { render(); });
    texts(); render();

    return {
      set: function (o) { if (o.outcome) st.outcome = o.outcome; if (o.spec) { st.spec = o.spec; st.dom = DOMAIN[o.spec].slice(); } if (o.h != null) { st.h = o.h; yr.value = o.h; } revealT = st.shown[st.outcome] ? 1 : 0; texts(); render(); },
      guess: function (arr) { st.guess[st.outcome] = arr.slice(); texts(); render(); },
      show: show, clear: clear,
      state: function () { return JSON.parse(JSON.stringify({ outcome: st.outcome, spec: st.spec, h: st.h, shown: st.shown, guess: st.guess })); },
      destroy: function () { unRes(); if (anim) anim.stop(); root.innerHTML = ''; root.classList.remove('fg-rc'); }
    };
  });
})();
