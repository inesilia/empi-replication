/* =====================================================================
   Field Notes component: four answers to one question (10 Dec)
   FG.mount('table', el, { title: null })
   A real <table>: rows = outcomes, columns = who produced the number.
   (team decision 15): main model only; all four columns always shown
   (no column filter, no model switch); numbers only (no quotes, no page
   numbers, no "same result" tag); a cell without a number shows "–" with a
   footnote; the 95% confidence intervals appear only on request ("For the
   curious" button). No country names in visitor text.
   Data (read-only via FG.data):
     paper_reported (paper's printed year-6 number where it prints one)
     results_summary source repl (PS3 Table 1) and ext_cs_rescaled (PS3 Table 2 col. 4)
     robustness_checks corr_cze_svk (corrected replication; main_site rows only)
   The extension's interval is estimate ± 1.96 s.e. (meta.ci_z), computed at
   presentation from the verified estimate and standard error.
   (team decision 5): a header row groups the columns by estimand (local
   projections, year 6 | difference-in-differences, average of years 0-6),
   with one note on why they differ; corrected values not printed in our
   PS3 report (provenance other than ps3_report, e.g. the corrected GDP
   estimate) show a dash, the data layer keeps them; the paper's dash
   names its reason (charts and words only, pp. 277-278).
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    title: 'Four answers to one question',
    caption: 'Effect of a $40 tax on 30% of emissions, % change in the level',
    groups: { lp: ['Local projections:', 'effect after six years'], did: ['Difference-in-differences:', 'average of years 0–6'] },
    cols: {
      paper: ['Paper', 'what Metcalf and Stock (2023) print'],
      repl: ['Our replication', 'their method and data, re-run by us'],
      corr: ['Corrected', 'a data error fixed, all {n} countries'],
      ext: ['Our extension', 'taxed vs never-taxed countries']
    },
    rows: { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' },
    rowsSub: { emissions: 'taxed sectors', gdp: '', jobs: 'total employment' },
    icons: { emissions: 'leaf', gdp: 'coins', jobs: 'factory' },
    ciBtn: 'For the curious: show the 95% confidence intervals',
    ciBtnOff: 'Hide the confidence intervals',
    ci: '{lo} to {hi}',
    stars: 'Stars: ** statistically significant at the 5% level, * at the 10% level (estimate ÷ standard error). The paper prints no standard errors, so its number carries no stars.',
    foot: {
      paperWords: 'The paper prints no number here: it shows the six-year GDP and jobs effects only in charts (its Figures 5 and 7) and describes both in words as close to zero.',
      corrNone: 'Our report gives the corrected result for emissions only.',
      ext: 'Related but different quantities. The local projections give the effect six years after a tax change; our extension averages the effect over the first six years after a country introduces a tax, rescaled to $40 × 30% on the assumption that effects grow in proportion to the tax. Compare direction and uncertainty, not exact size.'
    },
    refs: [1, 3, 5]
  };
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  var DOM = [-13, 11], OUT = ['emissions', 'gdp', 'jobs'], COLS = ['paper', 'repl', 'corr', 'ext'];

  FG.define('table', function (root, opt) {
    opt = opt || {};
    var E = FG.esc, D = FG.data, ILL = window.FG_ILL, z = D.meta().ci_z || 1.96;
    var st = { ci: !!opt.ci };
    var notes = [], noteIdx = {};
    function mark(key) {
      if (!(key in noteIdx)) { noteIdx[key] = notes.length; notes.push(key); }
      return 'abcdefgh'.charAt(noteIdx[key]);
    }

    function cell(col, o) {
      if (col === 'paper') {
        var p = D.paper(o, 'main');
        if (!p || p.est == null) return { none: 'paperWords' };
        return { est: p.est, lo: p.ci_low, hi: p.ci_high, se: null, dp: 1 };
      }
      if (col === 'repl') { var r = D.summary(o, 'repl', 'main'); return r ? { est: r.coef, se: r.se, lo: r.ci_low, hi: r.ci_high, sig: r.excludes_zero, dp: 2 } : null; }
      if (col === 'corr') {
        var cr = null; try { cr = D.check('corr_cze_svk', o); } catch (e) { cr = null; }
        /* only values reported in our PS3 report are shown (decision of 8 Dec / point 5 of 10 Dec) */
        if (!cr || cr.provenance !== 'ps3_report') return { none: 'corrNone' };
        return { est: cr.est, se: cr.se, lo: cr.ci_low, hi: cr.ci_high, sig: cr.excludes_zero, dp: 2 };
      }
      var x = D.summary(o, 'ext_cs_rescaled');
      return x ? { est: x.coef, se: x.se, lo: x.coef - z * x.se, hi: x.coef + z * x.se, sig: Math.abs(x.coef / x.se) > z, dp: 2, ext: true } : null;
    }
    function ruler(c, cls) {
      var W = 180, H = 22, x = function (v) { return 4 + (v - DOM[0]) / (DOM[1] - DOM[0]) * (W - 8); }, y = 11, s = '';
      s += '<line class="ax" x1="4" x2="' + (W - 4) + '" y1="' + y + '" y2="' + y + '"/><line class="z" x1="' + x(0) + '" x2="' + x(0) + '" y1="3" y2="19"/>';
      if (c.lo != null) s += '<rect class="b ' + cls + '" x="' + x(c.lo).toFixed(1) + '" y="' + (y - 4.5) + '" width="' + (x(c.hi) - x(c.lo)).toFixed(1) + '" height="9" rx="4.5"/>';
      if (c.ext) s += '<rect class="m ext" x="' + (x(c.est) - 4).toFixed(1) + '" y="' + (y - 4) + '" width="8" height="8" transform="rotate(45 ' + x(c.est).toFixed(1) + ' ' + y + ')"/>';
      else if (c.se == null) s += '<circle class="m paper" cx="' + x(c.est).toFixed(1) + '" cy="' + y + '" r="5"/>';
      else s += '<circle class="m ' + (c.sig ? 'sig ' : '') + cls + '" cx="' + x(c.est).toFixed(1) + '" cy="' + y + '" r="4.5"/>';
      return '<svg class="fg-tb__ruler" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + s + '</svg>';
    }
    function render() {
      notes = []; noteIdx = {};
      var nCorr = D.def('corrected_regression_countries');
      var h = '<table class="fg-tb__table"><caption class="fg-sr">' + E(T.caption) + '</caption><thead>' +
        '<tr class="fg-tb__groups"><td></td><th scope="colgroup" colspan="3" class="fg-tb__grp fg-tb__grp--lp">' + E(T.groups.lp[0]) + ' <span>' + E(T.groups.lp[1]) + '</span></th>' +
        '<th scope="colgroup" class="fg-tb__grp fg-tb__grp--did">' + E(T.groups.did[0]) + ' <span>' + E(T.groups.did[1]) + '<sup class="fg-tb__fn">' + mark('ext') + '</sup></span></th></tr><tr><td></td>' +
        COLS.map(function (c) {
          var sub = fill(T.cols[c][1], { n: nCorr });
          var m = '';
          return '<th scope="col" class="fg-tb__col fg-tb__col--' + c + '"><span class="fg-who fg-who--' + (c === 'repl' ? 'ours' : c) + '">' + E(T.cols[c][0]) + '</span>' + m + '<small>' + E(sub) + '</small></th>';
        }).join('') + '</tr></thead><tbody>';
      OUT.forEach(function (o) {
        var cls = o === 'emissions' ? 'env' : 'econ';
        h += '<tr><th scope="row" class="fg-tb__row">' + ILL.svg(T.icons[o], { label: false }) + '<span>' + E(T.rows[o]) + (T.rowsSub[o] ? '<small>' + E(T.rowsSub[o]) + '</small>' : '') + '</span></th>';
        COLS.forEach(function (col) {
          var c = cell(col, o), who = ' data-who="' + E(T.cols[col][0]) + '"';
          if (!c) { h += '<td' + who + ' class="fg-tb__cell is-missing"><span class="fg-tb__num">–</span></td>'; return; }
          if (c.none) { h += '<td' + who + ' class="fg-tb__cell is-missing"><span class="fg-tb__num"><span aria-hidden="true">–</span><span class="fg-sr">no number, see note</span><sup class="fg-tb__fn">' + mark(c.none) + '</sup></span></td>'; return; }
          var stars = c.se != null ? FG.stars(c.est, c.se) : '';
          var fn = c.foot ? '<sup class="fg-tb__fn">' + mark(c.foot) + '</sup>' : '';
          h += '<td' + who + ' class="fg-tb__cell fg-tb__cell--' + cls + (c.ext ? ' is-ext' : '') + '"><span class="fg-tb__num">' + E(FG.fmt(c.est, c.dp, true) + '%') + (stars ? '<sup class="fg-tb__stars">' + stars + '</sup>' : '') + fn + '</span>' +
            '<span class="fg-tb__estm">' + E((c.ext ? T.groups.did : T.groups.lp).join(' ')) + '</span>' +
            (st.ci ? ruler(c, cls) + '<span class="fg-tb__sub">' + E(fill(T.ci, { lo: FG.fmt(c.lo, 1), hi: FG.fmt(c.hi, 1, true) })) + '</span>' : '') + '</td>';
        });
        h += '</tr>';
      });
      h += '</tbody></table>';
      root.querySelector('.fg-tb__wrap').innerHTML = h;
      root.querySelector('.fg-tb__notes').innerHTML = notes.map(function (k, i) { return '<li><sup>' + 'abcdefgh'.charAt(i) + '</sup> ' + E(T.foot[k]) + '</li>'; }).join('');
      var b = root.querySelector('.fg-tb__cibtn');
      b.setAttribute('aria-pressed', String(st.ci)); b.textContent = st.ci ? T.ciBtnOff : T.ciBtn;
    }

    root.classList.add('fg-tb');
    root.innerHTML = (opt.title === false ? '' : '<h3 class="fg-tb__title">' + E(opt.title || T.title) + '</h3>') +
      '<p class="fg-tb__cap">' + E(T.caption) + '</p>' +
      '<div class="fg-tb__wrap" tabindex="0" role="region" aria-label="' + E(T.caption) + '"></div>' +
      '<div class="fg-tb__under"><button type="button" class="fg-btn fg-tb__cibtn" aria-pressed="false"></button>' +
      '<p class="fg-tb__starsnote">' + E(T.stars) + '</p></div>' +
      '<ul class="fg-tb__notes"></ul>';
    root.querySelector('.fg-tb__cibtn').addEventListener('click', function () { st.ci = !st.ci; render(); });
    render();
    return { set: function (o) { if ('ci' in o) st.ci = !!o.ci; render(); }, state: function () { return { ci: st.ci }; }, refs: T.refs, destroy: function () { root.innerHTML = ''; root.classList.remove('fg-tb'); } };
  });
})();
