/* =====================================================================
   Field Notes components: landing + short answer (10 Dec 2026)

   FG.mount('landing', el)   page 1, before any navigation is shown
     The everyday dilemma and the illustrated scale. The three six-year
     estimates hang from the pans as paper tags from the start (the team's
     point 8). They carry no significance label (point 4, team decision);
     significance is explained on the next page. The reason the beam stays
     level is the prominent caption under the scale (point 5).
     One call to action, "Can we have both?". It fires 'fg:landing-open'
     on the root; the page shell then opens the short answer and shows the
     top bar (point 3).

   FG.mount('answer', el, { next: '#map' })   page 2, "The short answer"
     The required paper summary box directly under the headline (point 6),
     in plain language and about the paper only (point 9); the compact chart
     of the three estimates on the right; one plain explanation of the 95%
     confidence interval; one prominent "Show me the evidence" button
     (point 10). No merge-error note, no repeated text rows.

   Data (read-only via FG.data): results_paths main, h = 6 (PS3 Table 1,
   our exact replication of the paper's main model); sample_definitions;
   countries; tax_paths. Nothing is typed or rounded here except at
   presentation (FG.fmt).
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    title: 'Protect the planet or protect your wallet?',
    inShortLabel: 'In short',
    cta: 'Can we have both?',
    ctaHint: 'Open the short answer',
    planet: 'The planet', planetSub: 'emissions in the taxed sectors',
    wallet: 'Your wallet', walletSub: 'GDP and jobs',
    base: 'Can we trust it?',
    tagsCap: 'Estimated change six years after a $40 carbon tax on 30% of emissions',
    tagNames: { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' },
    levelQ: 'Why does the scale stay level?'
  };
  var A = {
    title: 'The short answer',
    boxTitle: 'The paper in brief',
    chartTitle: 'Six years after a $40 tax on 30% of emissions',
    chartSub: 'How much lower (or higher) than without the tax, in %',
    rows: { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' },
    rowsSub: { emissions: 'taxed sectors', gdp: '', jobs: 'total employment' },
    ciTitle: 'How to read the bars',
    ciHere: { one: 'Here only the {list} bar stays clear of zero; its dot is filled.', none: 'Here every bar crosses zero.', some: 'Here the {list} bars stay clear of zero; their dots are filled.' },
    values: 'Values: the paper’s main model, as reproduced exactly in our replication.',
    next: 'Show me the evidence',
    nextSub: 'Who taxes carbon, and what happened next'
  };
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  var KEYS = ['emissions', 'gdp', 'jobs'];
  var DP = { emissions: 1, gdp: 1, jobs: 2 }; /* decision O17: −3.9 / −0.4 / −0.02 */

  function numbers() {
    var D = FG.data, res = {};
    KEYS.forEach(function (k) { res[k] = D.at(k, 6, 'main'); });
    var period = String(D.def('panel_period')).split(/[-‐‑]/);
    var lastYear = Math.max.apply(null, D.taxPaths().map(function (r) { return r.year; }).filter(function (y) { return y; })) || 2018;
    return {
      res: res,
      n: { n: D.def('taxed_countries'), total: D.def('dataset_countries'), lastYear: lastYear, p0: period[0], p1: period[1],
        eEst: FG.fmt(Math.abs(res.emissions.est), 1), eLo: FG.fmt(res.emissions.ci_low, 1), eHi: FG.fmt(res.emissions.ci_high, 1),
        gEst: FG.fmt(res.gdp.est, DP.gdp), jEst: FG.fmt(res.jobs.est, DP.jobs) }
    };
  }

  /* ------------------------------------------------------------------ */
  FG.define('landing', function (root) {
    var E = FG.esc, ILL = window.FG_ILL, id = FG.uid('fgld');
    var N = numbers(), res = N.res;

    root.classList.add('fg-ld');
    root.innerHTML =
      '<header class="fg-ld__masthead">' +
        '<div class="fg-ld__meta">' +
          'Empirical Methods · University of Zurich · HS 2026' +
        '</div>' +
        '<div class="fg-ld__authors">' +
          '<span>Felicia Krönig</span>' +
          '<span>David Preda</span>' +
          '<span>Sylvia Sanders</span>' +
          '<span>Katharina Wenzl</span>' +
        '</div>' +
      '</header>' +
      '<div class="fg-ld__top">' +
        '<div class="fg-ld__text">' +
          '<h1 class="fg-title fg-title--hero" id="' + id + '-t">' + E(T.title) + '</h1>' +
          '<p class="fg-lead">' + FG.prose('start.tagline') + '</p>' +
          '<p class="fg-ld__inshort"><span class="fg-ld__inshortl">' + E(T.inShortLabel) + '</span> ' + FG.prose('start.inShort', N.n) + '</p>' +
          '<button type="button" class="fg-btn fg-btn--main fg-ld__cta" aria-describedby="' + id + '-ch">' + E(T.cta) + '</button>' +
          '<span class="fg-sr" id="' + id + '-ch">' + E(T.ctaHint) + '</span>' +
        '</div>' +
        '<figure class="fg-ld__art" aria-labelledby="' + id + '-cap">' +
          '<figcaption class="fg-ld__tagscap" id="' + id + '-cap">' + E(T.tagsCap) + '</figcaption>' +
          '<div class="fg-ld__stage">' +
          '<svg class="fg-ld__svg" viewBox="0 0 520 360" role="img" aria-labelledby="' + id + '-sd">' +
            '<desc id="' + id + '-sd">A balance scale in a small landscape, level. Left pan: a tree, a house and a car, standing for the planet. Right pan: groceries, a wallet and coins, standing for your wallet.</desc>' +
            ILL.scale({ angle: 0 }) + '</svg>' +
            '<ul class="fg-ld__tags" aria-label="' + E(T.tagsCap) + '">' + KEYS.map(function (k, i) {
              var r = res[k];
              return '<li class="fg-ld__tag fg-ld__tag--' + k + '" style="--d:' + (600 + i * 160) + 'ms">' +
                '<svg class="fg-ld__tagshape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M16 1.5H84L98.5 14V98.5H1.5V14Z"/></svg>' +
                '<span class="fg-ld__tagk">' + E(T.tagNames[k]) + '</span>' +
                '<b class="fg-ld__tagv">' + FG.fmt(r.est, DP[k]) + '%</b></li>';
            }).join('') + '</ul>' +
          '</div>' +
          '<div class="fg-ld__labels">' +
            '<span><b>' + E(T.planet) + '</b>' + E(T.planetSub) + '</span>' +
            '<em class="fg-ld__base">' + E(T.base) + '</em>' +
            '<span><b>' + E(T.wallet) + '</b>' + E(T.walletSub) + '</span>' +
          '</div>' +
        '</figure>' +
      '</div>' +
      '<div class="fg-ld__level"><p class="fg-ld__levelq">' + E(T.levelQ) + '</p><p class="fg-ld__levela">' + FG.prose('start.whyLevel') + '</p></div>' +
      FG.refs([1, 3]);

    var svg = root.querySelector('.fg-ld__svg'), btn = root.querySelector('.fg-ld__cta');

    /* ---- one orchestrated moment: the beam sways once and settles level
           while the tags drop onto the pans. Reduced motion: still. ---- */
    var th = 0, om = 0, target = 0, raf = 0, last = 0;
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      var a = -30 * (th - target) - 4.2 * om; om += a * dt; th += om * dt;
      ILL.setScale(svg, th);
      if (Math.abs(th - target) > 0.01 || Math.abs(om) > 0.01) raf = requestAnimationFrame(tick);
      else { th = target; ILL.setScale(svg, th); raf = 0; }
    }
    if (!FG.reduced()) { th = -7; ILL.setScale(svg, th); last = performance.now(); raf = requestAnimationFrame(tick); }

    btn.addEventListener('click', function () { root.dispatchEvent(new CustomEvent('fg:landing-open', { bubbles: true })); });

    return {
      values: function () { return res; },
      state: function () { return { angle: th }; },
      destroy: function () { cancelAnimationFrame(raf); root.innerHTML = ''; root.classList.remove('fg-ld'); }
    };
  });

  /* ------------------------------------------------------------------ */
  FG.define('answer', function (root, opt) {
    opt = opt || {};
    var E = FG.esc, id = FG.uid('fgan');
    var N = numbers(), res = N.res;
    var sigList = KEYS.filter(function (k) { return res[k].excludes_zero; }).map(function (k) { return A.rows[k].toLowerCase(); });
    var here = sigList.length === 0 ? A.ciHere.none : fill(sigList.length === 1 ? A.ciHere.one : A.ciHere.some, { list: sigList.join(' and ').replace('gdp', 'GDP') });

    root.classList.add('fg-an');
    root.innerHTML =
      '<h2 class="fg-title" id="' + id + '-t">' + E(A.title) + '</h2>' +
      '<div class="fg-an__grid">' +
        '<section class="fg-an__box" aria-labelledby="' + id + '-bt">' +
          '<h3 class="fg-an__boxt" id="' + id + '-bt">' + E(A.boxTitle) + '</h3>' +
          ['answer.summary1', 'answer.summary2', 'answer.summary3'].map(function (k) { var h = FG.prose(k, N.n); return h ? '<p>' + h + '</p>' : ''; }).join('') +
        '</section>' +
        '<div class="fg-an__right">' +
          '<figure class="fg-an__fig">' +
            '<figcaption><b>' + E(A.chartTitle) + '</b><span>' + E(A.chartSub) + '</span></figcaption>' +
            '<div class="fg-an__chart"></div>' +
          '</figure>' +
          '<div class="fg-an__ci"><h3>' + E(A.ciTitle) + '</h3><p>' + FG.prose('answer.ciExplained') + '</p><p>' + E(here) + '</p></div>' +
          '<p class="fg-an__values">' + E(A.values) + '</p>' +
        '</div>' +
      '</div>' +
      (opt.next ? '<p class="fg-an__next"><a class="fg-bigbtn" href="' + E(opt.next) + '"><b>' + E(A.next) + '</b><span>' + E(A.nextSub) + '</span></a></p>' : '') +
      FG.refs([1, 3]);

    var chart = root.querySelector('.fg-an__chart');
    function drawChart() {
      var W = Math.max(280, Math.round(chart.clientWidth || 480)), narrow = W < 420;
      var lab = narrow ? 0 : 120, padR = 62, rowH = narrow ? 62 : 56, top = 30, H = top + rowH * 3 + 30;
      var lo = -8, hi = 4, x0 = lab + 8, x1 = W - padR;
      var x = function (v) { return x0 + (v - lo) / (hi - lo) * (x1 - x0); };
      var s = '';
      for (var v = lo; v <= hi; v += 2) {
        s += '<line class="g" x1="' + x(v) + '" x2="' + x(v) + '" y1="' + (top - 6) + '" y2="' + (H - 24) + '"/>';
        s += '<text class="t" x="' + x(v) + '" y="' + (H - 8) + '">' + (v === 0 ? '0' : FG.fmt(v, 0, true) + '%') + '</text>';
      }
      s += '<rect class="beamwash" x="' + (x(0) - 2) + '" y="' + (top - 12) + '" width="4" height="' + (H - top - 10) + '"/>';
      s += '<line class="zero" x1="' + x(0) + '" x2="' + x(0) + '" y1="' + (top - 12) + '" y2="' + (H - 22) + '"/>';
      s += '<text class="zl" x="' + (x(0) + 6) + '" y="' + (top - 14) + '">no change</text>';
      KEYS.forEach(function (key, i) {
        var r = res[key], cls = key === 'emissions' ? 'env' : 'econ';
        var yc = top + rowH * i + (narrow ? 38 : rowH / 2);
        var ly = narrow ? yc - 18 : yc - (A.rowsSub[key] ? 2 : -5);
        s += '<text class="rl ' + cls + '" x="0" y="' + ly + '">' + E(A.rows[key]) + '</text>';
        if (A.rowsSub[key] && !narrow) s += '<text class="rs" x="0" y="' + (ly + 16) + '">' + E(A.rowsSub[key]) + '</text>';
        s += '<g class="est ' + cls + '"><rect class="band" x="' + x(r.ci_low) + '" y="' + (yc - 7) + '" width="' + (x(r.ci_high) - x(r.ci_low)) + '" height="14" rx="7"/>' +
          '<circle class="dot' + (r.excludes_zero ? ' sig' : '') + '" cx="' + x(r.est) + '" cy="' + yc + '" r="6.5"/></g>';
        s += '<text class="v ' + cls + '" x="' + (x1 + 10) + '" y="' + (yc + 5) + '">' + FG.fmt(r.est, DP[key]) + '%</text>';
      });
      chart.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + E(KEYS.map(function (k) {
        var r = res[k]; return A.rows[k] + ' ' + FG.fmt(r.est, DP[k]) + '%, 95% confidence interval ' + FG.fmt(r.ci_low, 1) + ' to ' + FG.fmt(r.ci_high, 1, true) + (r.excludes_zero ? ', excludes zero' : ', includes zero');
      }).join('; ')) + '">' + s + '</svg>';
    }
    drawChart();
    var unRes = FG.onResize(chart, drawChart);
    return {
      values: function () { return res; },
      destroy: function () { unRes(); root.innerHTML = ''; root.classList.remove('fg-an'); }
    };
  });
})();
