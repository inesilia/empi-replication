/* =====================================================================
   Field Notes component: our extension, a second method
   FG.mount('extension', el)
   The second part of "Can we trust it?": a short introduction, the
   emissions event study of our staggered difference-in-differences
   (Callaway and Sant'Anna; PS3 Figure 2) drawn full width, a reading
   guide and a paragraph comparing the two methods under it, and a
   "For the curious" layer on how the extension works.
   Data (read-only via FG.data): results_summary (repl, main, h = 6), did
   (sample 'all'), event_study (method 'cs'). Nothing is computed except
   95% ranges as estimate ± 1.96 s.e. Which comparison sentence shows is
   decided from the data (signs and significance), never typed. The prose
   itself comes from content/site-text.js (ids trust.ext.*).
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    cTitle: 'Our extension: a second method',
    chartTitle: 'Emissions before and after a country adopts a tax',
    chartSub: 'Effect of introducing a carbon tax of any size, not of the $40 example; % relative to the year before the tax',
    axisX: 'years relative to the first year with a tax',
    taxStarts: 'tax starts',
    before: 'before the tax',
    refYear: 'reference year',
    pre: 'Test of equal paths before the tax: p = {p}',
    chartAria: 'Event study for emissions: estimates from 5 years before to 6 years after a country first adopts a carbon tax, relative to the year before. {note}',
    howTitle: 'How to read the chart',
    moreTitle: 'For the curious: how our extension works',
    moreLegend: 'The event-study points are relative to the year before adoption, which is fixed at zero. Shaded: 95% confidence interval.'
  };
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  FG.define('extension', function (root, opt) {
    opt = opt || {};
    var E = FG.esc, D = FG.data, ILL = window.FG_ILL, id = FG.uid('fgex');
    var st = { outcome: 'emissions' };
    var lp = D.summary('emissions', 'repl', 'main'), dE = D.did('emissions');
    var never = D.defRow('did_never_taxed').value;
    var didLo = dE.cs_scaled - 1.96 * dE.cs_scaled_se, didHi = dE.cs_scaled + 1.96 * dE.cs_scaled_se;

    /* which comparison sentences apply, from the data */
    var dG = D.did('gdp'), dJ = D.did('jobs'), lG = D.summary('gdp', 'repl', 'main'), lJ = D.summary('jobs', 'repl', 'main');
    var insig = function (est, se) { return Math.abs(est / se) < 1.96; };
    var agree = insig(dG.cs_scaled, dG.cs_scaled_se) && insig(dJ.cs_scaled, dJ.cs_scaled_se) && !lG.excludes_zero && !lJ.excludes_zero;
    var didSig = didLo > 0 || didHi < 0, emOpp = (dE.cs_scaled > 0) !== (lp.coef > 0);
    var cv = { ext: FG.fmt(dE.cs_scaled, 1, true), lp: FG.fmt(lp.coef, 1, true) };
    var econKey = agree ? 'trust.ext.compare.econAgree' : 'trust.ext.compare.econDisagree';
    var emKey = emOpp && !didSig ? 'trust.ext.compare.emOpposite' : 'trust.ext.compare.emSame';
    var compareHTML = FG.hasProse(econKey) ? FG.prose(econKey, cv) + ' ' + FG.prose(emKey, cv) : FG.prose(econKey);

    root.classList.add('fg-ex', 'fg-ex--compact');
    root.innerHTML =
      '<h3 class="fg-ex__ctitle2" id="' + id + '-t">' + E(T.cTitle) + '</h3>' +
      '<p class="fg-ex__cintro">' + FG.prose('trust.ext.intro', { never: never }) + '</p>' +
      '<figure class="fg-ex__fig fg-ex__fig--wide">' +
        '<figcaption class="fg-ex__ctitle" id="' + id + '-ct"></figcaption>' +
        '<p class="fg-ex__csub">' + E(T.chartSub) + '</p>' +
        '<div class="fg-ex__plot" role="img" aria-labelledby="' + id + '-ct ' + id + '-ca"></div>' +
        '<p class="fg-sr" id="' + id + '-ca"></p>' +
        '<div class="fg-sr fg-ex__srdata"><table id="' + id + '-dt"></table></div>' +
        '<p class="fg-ex__prenote"></p>' +
      '</figure>' +
      '<div class="fg-ex__under">' +
        '<div class="fg-ex__howto"><b>' + E(T.howTitle) + '</b> ' + FG.prose('trust.ext.howToRead') + '</div>' +
        '<div class="fg-ex__ctext"><p>' + compareHTML + '</p></div>' +
      '</div>' +
      '<details class="fg-more fg-ex__more"><summary>' + E(T.moreTitle) + '</summary><div class="fg-more__body">' +
        '<p>' + FG.prose('trust.ext.more1', { rate: FG.fmt(dE.mean_rate_sw_treated, 2) }) + '</p>' +
        '<p>' + FG.prose('trust.ext.more2') + '</p>' +
        '<p>' + FG.prose('trust.ext.more3') + '</p>' +
        '<p>' + E(T.moreLegend) + '</p>' +
      '</div></details>';

    var plot = root.querySelector('.fg-ex__plot');

    /* ---------- event study ---------- */
    function render() {
      var o = st.outcome, R = D.event('cs', o), dd = D.did(o), c = o === 'emissions' ? 'env' : 'econ';
      var W = Math.max(280, Math.round(plot.clientWidth || 600)), narrow = W < 520;
      var H = narrow ? 380 : Math.round(Math.max(400, Math.min(540, W * 0.42))), m = { t: 30, r: narrow ? 14 : 22, b: 46, l: narrow ? 40 : 54 };
      var lo = Math.min.apply(null, R.map(function (r) { return r.ci_low; })), hi = Math.max.apply(null, R.map(function (r) { return r.ci_high; }));
      var dom = [Math.floor(lo / 5) * 5, Math.ceil(hi / 5) * 5];
      var e0 = R[0].e, e1 = R[R.length - 1].e, pw = W - m.l - m.r, ph = H - m.t - m.b;
      var x = function (e) { return m.l + (e - e0 + 0.5) / (e1 - e0 + 1) * pw; };
      var y = function (v) { return m.t + (dom[1] - v) / (dom[1] - dom[0]) * ph; };
      var f = function (n) { return n.toFixed(1); };
      var s = '<svg class="fg-ex__svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
      /* before the tax: a light clay wash */
      s += '<rect class="fg-ex__prewash" x="' + f(x(e0) - pw / (e1 - e0 + 1) / 2) + '" y="' + m.t + '" width="' + f(x(-0.5) - x(e0) + pw / (e1 - e0 + 1) / 2) + '" height="' + ph + '"/>';
      s += '<text class="fg-ex__prelab" x="' + f(x(e0) - pw / (e1 - e0 + 1) / 2 + 6) + '" y="' + (m.t + 16) + '">' + E(T.before) + '</text>';
      for (var v = dom[0]; v <= dom[1]; v += 5) {
        if (v === 0) continue;
        s += '<line class="fg-ex__grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + f(y(v)) + '" y2="' + f(y(v)) + '"/>';
        s += '<text class="fg-ex__ylab" x="' + (m.l - 8) + '" y="' + f(y(v) + 4) + '">' + FG.fmt(v, 0, true) + '%</text>';
      }
      /* band, line and points */
      var up = R.map(function (r) { return [x(r.e), y(r.ci_high)]; }), dn = R.map(function (r) { return [x(r.e), y(r.ci_low)]; }).reverse();
      var path = function (P) { return P.map(function (p, i) { return (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }).join(''); };
      s += '<g class="fg-ex__ev fg-ex__ev--' + c + '">';
      s += '<path class="fg-ex__band" d="' + path(up.concat(dn)) + 'Z"/>';
      s += '<path class="fg-ex__bandedge" d="' + path(up) + '"/><path class="fg-ex__bandedge" d="' + path(dn) + '"/>';
      s += '<path class="fg-ex__line" d="' + path(R.map(function (r) { return [x(r.e), y(r.est)]; })) + '"/>';
      s += '</g>';
      /* zero line drawn as the beam */
      var y0 = y(0), bx0 = m.l - 6, bx1 = W - m.r + 4;
      s += '<g class="fg-ex__beam"><rect class="fg-ex__beamwash" x="' + (bx0 + 2) + '" y="' + f(y0 - 1.5) + '" width="' + (bx1 - bx0) + '" height="6"/>';
      s += '<path class="fg-ex__beamline" d="M' + bx0 + ' ' + f(y0 - 2.5) + 'H' + bx1 + 'Q' + (bx1 + 3.5) + ' ' + f(y0) + ' ' + bx1 + ' ' + f(y0 + 2.5) + 'H' + bx0 + 'Q' + (bx0 - 3.5) + ' ' + f(y0) + ' ' + bx0 + ' ' + f(y0 - 2.5) + 'Z"/>';
      var tk = ''; for (var t = 0; t <= 22; t++) tk += 'M' + f(m.l + t / 22 * pw) + ' ' + f(y0 - 2.5) + 'v' + (t % 4 ? 2 : 3.6);
      s += '<path class="fg-ex__beamtick" d="' + tk + '"/><circle class="fg-ex__pivot" cx="' + bx0 + '" cy="' + f(y0) + '" r="3.2"/></g>';
      s += '<text class="fg-ex__ylab" x="' + (m.l - 14) + '" y="' + f(y0 + 4) + '">0</text>';
      /* the tax starts between -1 and 0 */
      var xt = x(-0.5);
      s += '<line class="fg-ex__taxline" x1="' + f(xt) + '" x2="' + f(xt) + '" y1="' + (m.t - 6) + '" y2="' + (H - m.b + 2) + '"/>';
      s += '<g transform="translate(' + f(xt - 1) + ' ' + (m.t - 22) + ')">' + ILL.g('flag', { s: 0.2 }) + '</g>';
      s += '<text class="fg-ex__taxlab" x="' + f(xt + 16) + '" y="' + (m.t - 8) + '">' + E(T.taxStarts) + '</text>';
      R.forEach(function (r) {
        if (r.e === -1 && r.se == null || (r.e === -1 && r.est === 0)) {
          s += '<circle class="fg-ex__ref" cx="' + f(x(r.e)) + '" cy="' + f(y(0)) + '" r="4.2"/>';
          var prev = R.filter(function (q) { return q.e === r.e - 1; })[0], up = !prev || prev.est < 0;
          if (!narrow) s += '<text class="fg-ex__reflab" x="' + f(x(r.e) - 6) + '" y="' + f(y(0) + (up ? -10 : 20)) + '" text-anchor="end">' + E(T.refYear) + '</text>';
          return;
        }
        var sig = r.ci_low > 0 || r.ci_high < 0;
        s += '<circle class="fg-ex__dot fg-ex__dot--' + c + (sig ? ' is-sig' : '') + '" cx="' + f(x(r.e)) + '" cy="' + f(y(r.est)) + '" r="' + (narrow ? 4 : 5.5) + '"/>';
      });
      /* x axis */
      R.forEach(function (r) { s += '<text class="fg-ex__xlab' + (r.e === 0 ? ' is-zero' : '') + '" x="' + f(x(r.e)) + '" y="' + (H - m.b + 20) + '">' + (r.e > 0 ? '+' + r.e : FG.fmt(r.e, 0)) + '</text>'; });
      s += '<text class="fg-ex__axlab" x="' + f(m.l + pw / 2) + '" y="' + (H - 4) + '">' + E(T.axisX) + '</text>';
      /* the pre-trend test, written into the washed area */
      if (!narrow) s += '<text class="fg-ex__pretxt" x="' + f(x(e0) - pw / (e1 - e0 + 1) / 2 + 6) + '" y="' + (H - m.b - 10) + '">' + E(fill(T.pre, { p: FG.fmt(dd.pretrend_p, 2) })) + '</text>';
      s += '</svg>';
      plot.innerHTML = s;

      root.querySelector('#' + id + '-ct').textContent = T.chartTitle;
      var pv = { p: FG.fmt(dd.pretrend_p, 2) };
      root.querySelector('.fg-ex__prenote').innerHTML = (narrow ? '<b>' + E(fill(T.pre, pv)) + '.</b> ' : '') + FG.prose('trust.ext.chartNote', pv);
      root.querySelector('#' + id + '-ca').textContent = fill(T.chartAria, { note: FG.proseText('trust.ext.chartNote', pv) }).trim();
      root.querySelector('#' + id + '-dt').innerHTML = '<caption>' + E(T.chartTitle) + '</caption><tr><th scope="col">Year relative to tax</th><th scope="col">Estimate, %</th><th scope="col">95% range</th></tr>' +
        R.map(function (r) { return '<tr><td>' + r.e + '</td><td>' + FG.fmt(r.est, 2) + '</td><td>' + FG.fmt(r.ci_low, 2) + ' to ' + FG.fmt(r.ci_high, 2) + '</td></tr>'; }).join('');
    }
    render();
    var off = FG.onResize(plot, render);
    return {
      state: function () { return { outcome: st.outcome }; },
      destroy: function () { off(); root.innerHTML = ''; root.classList.remove('fg-ex', 'fg-ex--compact'); }
    };
  });
})();
