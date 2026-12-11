/* =====================================================================
   Field Notes component: our verdict (10 Dec 2026)
   FG.mount('verdict', el, { back: '#start', quiz: '#quiz' })
   The closing spread of the story. The opening scale comes back, level,
   and is opened into two pages: the planet on the left, the wallet on
   the right, each pan hanging its paper tags (estimate and 95% CI). One
   static ruler per side, on one shared % axis:
     left  : main estimate vs. the same model without 2008-2013
     right : GDP and jobs in the main model
   Then the closing statement, the way back to the question and the quiz.
   Data (read-only via FG.data, nothing typed, nothing computed except
   presentation rounding):
     results_paths       emissions / gdp / jobs, spec main, h = 6
                         (PS3 Table 1, our exact replication)
     robustness_checks   drop_2008_2013, emissions (PS3 Table 3, Panel A)
                         and every main-site check for gdp/jobs (for the
                         generated "no check finds a loss" sentence)
     did                 ext_cs_rescaled (PS3 Table 2, col. 4) via
                         results_summary, for the "For the curious" layer
     placebo             emissions, lead 1 (PS3 Section 5.2)
   Every sentence that states a direction or significance is chosen by the
   data (excludes_zero, sign), never typed.
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    title: 'Our verdict',
    planet: 'The planet', planetSub: 'emissions in the taxed sectors',
    wallet: 'Your wallet', walletSub: 'GDP and jobs',
    tag: { emissions: 'Emissions', gdp: 'GDP', jobs: 'Jobs' },
    ci: '95% CI {lo} to {hi}',
    sigOne: 'Statistically significant in the main model.',
    notOne: 'Not statistically significant in the main model.',
    sigNone: 'Neither is statistically significant in the main model.',
    sigBoth: 'Both are statistically significant in the main model.',
    sigMixed: 'Only {k} is statistically significant in the main model.',
    rowMain: 'Main estimate', rowCrisis: 'Without 2008–2013',
    rowCi: '95% CI {lo} to {hi}',
    axis: '% change after six years, 0 = no change',
    back: 'Back to the question', backSub: 'Protect the planet or protect your wallet?',
    quiz: 'Test yourself', quizSub: 'Three exam-style questions, from easy to hard',
    moreTitle: 'For the curious: what these statements rest on',
    sr: 'Rulers: dots are estimates, bars are 95% confidence intervals, the vertical line is zero. A filled dot means the interval excludes zero.',
    refs: [1, 3, 5]
  };
  var DOM = [-8, 3]; /* one shared axis for both sides, in % */
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  FG.define('verdict', function (root, opt) {
    opt = opt || {};
    var E = FG.esc, D = FG.data, ILL = window.FG_ILL, id = FG.uid('fgvd');
    var em = D.at('emissions', 6, 'main'), gdp = D.at('gdp', 6, 'main'), jobs = D.at('jobs', 6, 'main');
    var crisis = D.check('drop_2008_2013', 'emissions');
    var f2 = function (v, s) { return FG.fmt(v, 2, s); };
    var ci = function (r) { return fill(T.ci, { lo: f2(r.ci_low), hi: f2(r.ci_high, true) }); };
    var pct = function (v) { return (v - DOM[0]) / (DOM[1] - DOM[0]) * 100; };

    /* ---- the two pans: drawings from the opening scale ---- */
    function pan(items, wash) {
      var cx = 120, rim = 98, h = 64;
      var on = function (k, x, s) { return ILL.g(k, { x: x, y: rim - 90 * s - 1.5, s: s }); };
      return '<svg class="fg-vd__pan" viewBox="0 0 240 134" aria-hidden="true" focusable="false">' +
        '<g class="fg-vd__strings" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path vector-effect="non-scaling-stroke" d="M' + cx + ' 2L' + (cx - h + 4) + ' ' + rim + 'M' + cx + ' 2L' + (cx + h - 4) + ' ' + rim + '"/></g>' +
        (wash || '') + items +
        '<path class="fg-vd__panwash" d="M' + (cx - h) + ' ' + (rim + 1) + 'Q' + cx + ' ' + (rim + 32) + ' ' + (cx + h) + ' ' + (rim + 1) + 'Z" transform="translate(2.5 2)"/>' +
        '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="M' + (cx - h) + ' ' + rim + 'Q' + cx + ' ' + (rim + 31) + ' ' + (cx + h) + ' ' + rim + '"/><path vector-effect="non-scaling-stroke" d="M' + (cx - h - 3) + ' ' + rim + 'H' + (cx + h + 3) + '"/></g>' +
        '</svg>';
    }
    var leftPan = pan(
      ILL.g('tree', { x: 120 - 64 - 6, y: 98 - 90 * 0.66 - 1.5, s: 0.66 }) +
      ILL.g('house', { x: 120 - 30 - 4, y: 98 - 90 * 0.54 - 1.5, s: 0.54 }) +
      ILL.g('car', { x: 120 + 10 - 2, y: 98 - 90 * 0.44 - 1.5, s: 0.44 }),
      '<path class="fg-vd__mound" d="M' + (120 - 58) + ' 98Q120 89 ' + (120 + 58) + ' 98Z"/>');
    var rightPan = pan(
      ILL.g('groceries', { x: 120 - 64 - 4, y: 98 - 90 * 0.56 - 1.5, s: 0.56 }) +
      ILL.g('wallet', { x: 120 - 26 - 2, y: 98 - 90 * 0.5 - 1.5, s: 0.5 }) +
      ILL.g('coins', { x: 120 + 14, y: 98 - 90 * 0.46 - 1.5, s: 0.46 }));

    function tag(k, r) {
      return '<li class="fg-vd__tag fg-vd__tag--' + k + '" data-check="tag-' + k + '">' +
        '<svg class="fg-vd__tagshape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M16 1.5H84L98.5 14V98.5H1.5V14Z"/></svg>' +
        '<span class="fg-vd__tagk">' + E(T.tag[k]) + '</span>' +
        '<b class="fg-vd__tagv" data-check="est">' + E(f2(r.est) + '%') + '</b>' +
        '<span class="fg-vd__tagci" data-check="ci">' + E(ci(r)) + '</span></li>';
    }
    function row(label, r, cls, key, withCi) {
      var lo = pct(Math.max(DOM[0], r.ci_low)), hi = pct(Math.min(DOM[1], r.ci_high));
      return '<div class="fg-vd__row fg-vd__row--' + cls + '" data-check="row-' + key + '">' +
        '<span class="fg-vd__rlab">' + E(label) + (withCi ? '<small data-check="ci">' + E(fill(T.rowCi, { lo: f2(r.ci_low), hi: f2(r.ci_high, true) })) + '</small>' : '') + '</span>' +
        '<span class="fg-vd__track"><i class="fg-vd__band" style="left:' + lo.toFixed(2) + '%;width:' + (hi - lo).toFixed(2) + '%"></i>' +
        '<i class="fg-vd__dot' + (r.excludes_zero ? ' is-sig' : '') + '" data-sig="' + (r.excludes_zero ? '1' : '0') + '" style="left:' + pct(r.est).toFixed(2) + '%"></i></span>' +
        '<span class="fg-vd__rval" data-check="est">' + E(f2(r.est) + '%') + '</span></div>';
    }
    function axis() {
      var t = ''; for (var v = DOM[0]; v <= DOM[1]; v += 2) t += '<span style="left:' + pct(v).toFixed(2) + '%"' + (v === 0 ? ' class="is-zero"' : '') + '>' + E(FG.fmt(v, 0, true)) + '</span>';
      return '<div class="fg-vd__axis"><span class="fg-vd__rlab"></span><span class="fg-vd__ticks" aria-hidden="true">' + t + '</span><span class="fg-vd__rval"></span></div>' +
        '<p class="fg-vd__axlab">' + E(T.axis) + '</p>';
    }

    /* ---- generated sentences ---- */
    /* The prose comes from content/site-text.js (ids verdict.*); which variant
       applies, and every number in it, is decided here from the data layer. */
    var cv = { c: f2(crisis.est), lo: f2(crisis.ci_low), hi: f2(crisis.ci_high, true) };
    var crisisKey = Math.abs(crisis.est) < Math.abs(em.est) && crisis.est * em.est > 0 ? 'verdict.crisis.shrinks' : 'verdict.crisis.grows';
    var crisisTxt = FG.hasProse(crisisKey) ? FG.prose(crisisKey, cv) + ' ' + FG.prose(crisis.excludes_zero ? 'verdict.crisis.tailOut' : 'verdict.crisis.tailIn', cv) : FG.prose(crisisKey);
    var econSig = [['GDP', gdp], ['jobs', jobs]].filter(function (p) { return p[1].excludes_zero; });
    var econLine = econSig.length === 0 ? T.sigNone : econSig.length === 2 ? T.sigBoth : fill(T.sigMixed, { k: econSig[0][0] });
    var econPara = FG.prose(econSig.length === 0 ? 'verdict.economy.allInclude' : 'verdict.economy.some');
    /* every check shown on the site for GDP and jobs, plus our extension */
    var z = D.meta().ci_z || 1.96;
    var econChecks = D.checks('gdp').concat(D.checks('jobs')).map(function (r) { return { est: r.est, sig: r.excludes_zero }; })
      .concat(['gdp', 'jobs'].map(function (o) { var x = D.summary(o, 'ext_cs_rescaled'); return x ? { est: x.coef, sig: Math.abs(x.coef / x.se) > z } : null; }).filter(Boolean));
    var anyLoss = econChecks.some(function (c) { return c.est < 0 && c.sig; });
    var emFragile = em.excludes_zero && !crisis.excludes_zero;
    var lossKey = anyLoss ? 'verdict.closingNote.someLoss' : 'verdict.closingNote.noLoss';
    var emKey = emFragile ? 'verdict.closingNote.emFragile' : (em.excludes_zero && crisis.excludes_zero ? 'verdict.closingNote.emSolid' : '');
    var closeSub = FG.hasProse(lossKey) ? FG.prose(lossKey) + (emKey ? ' ' + FG.prose(emKey) : '') : FG.prose(lossKey);
    var pl = D.placebo('emissions')[0];
    var ext = D.summary('emissions', 'ext_cs_rescaled');
    var extSig = ext ? (Math.abs(ext.coef / ext.se) > z && ext.coef < 0) : false;
    var more = [FG.prose('verdict.more.sectors'), FG.prose('verdict.more.significance'), FG.prose('verdict.more.crisis'),
      pl ? FG.prose('verdict.more.placebo', { p: f2(pl.est), se: f2(pl.se), pj: f2(pl.p_joint) }) : null,
      ext ? FG.prose('verdict.more.secondMethod', { didTxt: FG.proseText(extSig ? 'verdict.more.secondMethod.fall' : 'verdict.more.secondMethod.noFall'), ext: f2(ext.coef, true) }) : null].filter(Boolean);

    root.classList.add('fg-vd');
    root.innerHTML =
      '<header class="fg-vd__head"><h2 class="fg-title" id="' + id + '-t">' + E(T.title) + '</h2><p class="fg-lead">' + FG.prose('verdict.lead') + '</p></header>' +
      '<div class="fg-vd__scale" aria-hidden="true"><span class="fg-vd__beam"></span>' + ILL.svg('leaf', { label: false, cls: 'fg-vd__sprout' }) + '</div>' +
      '<div class="fg-vd__spread">' +
        '<section class="fg-vd__side fg-vd__side--env" aria-labelledby="' + id + '-p" data-check="planet">' +
          leftPan +
          '<h3 class="fg-vd__h" id="' + id + '-p"><b>' + E(T.planet) + '</b><span>' + E(T.planetSub) + '</span></h3>' +
          '<ul class="fg-vd__tags">' + tag('emissions', em) + '</ul>' +
          '<p class="fg-vd__sig" data-check="sig-emissions">' + E(em.excludes_zero ? T.sigOne : T.notOne) + '</p>' +
          '<div class="fg-vd__ruler">' + row(T.rowMain, em, 'env', 'main') + row(T.rowCrisis, crisis, 'doubt', 'crisis', true) + axis() + '</div>' +
          '<p class="fg-vd__note" data-check="crisis-text">' + crisisTxt + '</p>' +
        '</section>' +
        '<section class="fg-vd__side fg-vd__side--econ" aria-labelledby="' + id + '-w" data-check="wallet">' +
          rightPan +
          '<h3 class="fg-vd__h" id="' + id + '-w"><b>' + E(T.wallet) + '</b><span>' + E(T.walletSub) + '</span></h3>' +
          '<ul class="fg-vd__tags">' + tag('gdp', gdp) + tag('jobs', jobs) + '</ul>' +
          '<p class="fg-vd__sig" data-check="sig-econ">' + E(econLine) + '</p>' +
          '<div class="fg-vd__ruler">' + row(T.tag.gdp, gdp, 'econ', 'gdp') + row(T.tag.jobs, jobs, 'econ', 'jobs') + axis() + '</div>' +
          '<p class="fg-vd__note">' + econPara + '</p>' +
        '</section>' +
        '<span class="fg-vd__base" aria-hidden="true"></span>' +
      '</div>' +
      '<p class="fg-sr">' + E(T.sr) + '</p>' +
      '<div class="fg-vd__close">' +
        (FG.hasProse('verdict.closing1') ? '<p class="fg-vd__quote"><span>' + FG.prose('verdict.closing1') + '</span> <span>' + FG.prose('verdict.closing2') + '</span></p>' : '<div class="fg-vd__quote--tbd">' + FG.prose('verdict.closing1') + '</div>') +
        '<p class="fg-vd__closesub" data-check="close-sub">' + closeSub + '</p>' +
        '<div class="fg-vd__go">' +
          '<a class="fg-bigbtn" href="' + E(opt.back || '#start') + '"><b>' + E(T.back) + '</b><span>' + E(T.backSub) + '</span></a>' +
          '<a class="fg-bigbtn fg-vd__quiz" href="' + E(opt.quiz || '#quiz') + '"><b>' + E(T.quiz) + '</b><span>' + E(T.quizSub) + '</span></a>' +
        '</div>' +
      '</div>' +
      '<details class="fg-more fg-vd__more"><summary>' + E(T.moreTitle) + '</summary><div class="fg-more__body"><ul>' +
        more.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul></div></details>' +
      FG.refs(T.refs);

    return {
      values: function () { return { emissions: em, gdp: gdp, jobs: jobs, crisis: crisis }; },
      refs: T.refs,
      destroy: function () { root.innerHTML = ''; root.classList.remove('fg-vd'); }
    };
  });
})();
