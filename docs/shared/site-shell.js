/* =====================================================================
   Page shell: the click-through site (index.html).
   The team's agreed structure:
   - one page at a time, chosen by the address (#start, #answer, ...);
   - the top bar stays hidden until the visitor presses "Can we have
     both?" (or arrives on an inner page by a link);
   - each component is mounted the first time its page is shown, so charts
     measure their real width;
   - one bibliography (#sources); notes on each figure are built from the
     data layer, never typed.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ORDER = ['start', 'answer', 'map', 'emissions', 'trust', 'test', 'verdict', 'quiz', 'sources'];
  var TITLE = { start: 'Start', answer: 'The short answer', map: 'Who taxes carbon?', emissions: 'Did emissions fall?', trust: 'Can we trust it?', test: 'The perfect test', verdict: 'Our verdict', quiz: 'Test yourself', sources: 'Sources' };
  var bar = $('.cc-bar'), mounted = {}, current = null, first = true;
  var D = FG.data;
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  /* ---- page ends: one quiet way back, one clear way on ---- */
  function pageNav(id) {
    var i = ORDER.indexOf(id), prev = ORDER[i - 1], next = ORDER[i + 1];
    if (id === 'start' || id === 'answer' || id === 'verdict' || id === 'sources') return;
    var el = document.createElement('nav'); el.className = 'cc-pnav'; el.setAttribute('aria-label', 'Page');
    el.innerHTML = (prev ? '<a class="fg-btn fg-btn--quiet" href="#' + prev + '">Back: ' + FG.esc(TITLE[prev]) + '</a>' : '<span></span>') +
      (next && next !== 'sources' ? '<a class="fg-bigbtn cc-pnav__next" href="#' + next + '"><b>Next: ' + FG.esc(TITLE[next]) + '</b></a>' :
        '<a class="fg-btn" href="#sources">Sources</a>');
    $('#' + id + ' > .fg-component').appendChild(el);
  }

  var MOUNT = {
    start: function () {
      window.fgLd = FG.mount('landing', $('#ld-host'));
      $('#ld-host').addEventListener('fg:landing-open', function () { unlock(); go('answer'); });
    },
    answer: function () { window.fgAn = FG.mount('answer', $('#an-host'), { next: '#map' }); },
    map: function () { window.fgMp = FG.mount('map', $('#mp-host')); },
    emissions: function () {
      window.fgSn = FG.mount('scenario', $('#sn-host'));
      window.fgRc = FG.mount('results-chart', $('#rc-host'), { outcome: 'emissions' });
      /* the page title leads the page; it still follows the chosen outcome */
      var t = $('#rc-host .fg-rc__head .fg-title'); if (t) $('#emissions > .fg-component').insertBefore(t, $('#sn-host'));
    },
    trust: function () {
      window.fgTb = FG.mount('table', $('#tb-host'), {});
      window.fgEx = FG.mount('extension', $('#ex-host'), { compact: true });
      $('#trust-refs').innerHTML = FG.refs([1, 3, 5]);
    },
    test: function () { window.fgLt = FG.mount('lottery', $('#lt-host')); },
    verdict: function () { window.fgVd = FG.mount('verdict', $('#vd-host'), { back: '#start', quiz: '#quiz' }); },
    quiz: function () {
      /* The quiz, unchanged in content, in the Field Notes skin. Each question
         carries a drawing from earlier in the story. */
      window.fgQz = PS4.mount('quiz', $('#ps4-quiz'), { basePath: './' }).then(function () {
        var art = ['coins', 'cloud', 'lot'];
        document.querySelectorAll('#ps4-quiz .ps4-quiz__q').forEach(function (li, i) {
          var d = document.createElement('div'); d.className = 'fg-qz__art'; d.setAttribute('aria-hidden', 'true');
          d.innerHTML = FG_ILL.svg(art[i] || 'pencil', { label: false }) + '<div class="fg-qz__steps">' + [0, 1, 2].map(function (k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
          li.insertBefore(d, li.firstChild);
        });
      });
      $('#quiz-refs').innerHTML = FG.refs([1, 3]);
    },
    sources: function () { notes(); }
  };

  /* ---- notes on each figure: the detail that used to sit under each chart ---- */
  function notes() {
    var dash = function (s) { return String(s).replace(/[-‐‑]/, '–'); };
    var n = {
      reg: D.def('paper_regression_countries'), corr: D.def('corrected_regression_countries'), total: D.def('dataset_countries'),
      gdpP: dash(D.def('gdp_jobs_estimation_period')), emP: dash(D.def('emissions_estimation_period')), emData: dash(D.def('emissions_data_period')),
      panel: dash(D.def('panel_period')), never: D.def('did_never_taxed')
    };
    var rows = [
      ['The scale and the short answer', 'Main model of Metcalf and Stock [1] (restricted local projection [4]), six years after the tax; values from our exact replication [3], Table 1. {reg} countries; GDP and jobs years {gdpP}, emissions {emP}. 95% confidence interval = estimate ± 1.96 standard errors.'],
      ['Who taxes carbon?', 'Country cards: the year on the slider, from our rebuilt panel of the authors’ replication data [2] (World Bank carbon tax data; real rate in US$ at 2018 prices; weighted rate = rate × the 2019 coverage share, which the study applies to every year; years without a recorded rate are marked as missing, not zero). Full table: [1], Table 1 (year of enactment, 2018 rate, 2019 coverage); weighted 2018 rate from the panel. {total} countries: the EU28 plus Iceland, Norway and Switzerland, {panel}. Outlines: [6].'],
      ['Did emissions fall?', 'Our replication [3] of [1], Figures 5, 7 and 10 (cumulative effects). Our report [3] shows the year-6 values (Table 1) and the full emissions path (Figure 1); the other years for GDP and jobs come from the same replication code. {reg} countries; robust standard errors; emissions data {emData}. The model test in “For the curious” is in our report [3], Table 1, Panel B.'],
      ['Can we trust it? (table)', 'Paper: [1]; emissions pp. 279–280 (Figure 10); GDP and jobs only as charts (Figures 5 and 7) and in words, pp. 277–278, hence the dash. Our replication: [3], Table 1 ({reg} countries). Corrected: {corr} countries; emissions only, [3], Section 3.1 (the corrected GDP and jobs estimates are not in our report and are not shown). Our extension: [3], Table 2, column 4 (Callaway and Sant’Anna [5], average of years 0–6 rescaled to $40 × 30%); its interval is the estimate ± 1.96 standard errors. Local projections (year 6) and difference-in-differences (average of years 0–6) estimate related but different quantities.'],
      ['Can we trust it? (chart)', 'Our extension: [3], Section 5.1, Table 2 and Figure 2; Callaway and Sant’Anna [5]. Taxing countries compared with {never} countries that never taxed carbon.'],
      ['The perfect test', 'Illustration of the ideal experiment proposed in our report [3], Section 5.3. It was never run: the island, its regions and every draw are invented.'],
      ['Our verdict', 'Main model of [1] as reproduced in our replication [3], Table 1 (six years after the tax, 95% confidence interval = estimate ± 1.96 standard errors). Without 2008–2013: [3], Table 3, Panel A. Placebo test: [3], Section 5.2. Second method: [3], Table 2, column 4 (Callaway and Sant’Anna [5]). Both rulers share one axis, in % change.']
    ];
    $('#cc-notes').innerHTML = rows.map(function (r) { return '<dt>' + FG.esc(r[0]) + '</dt><dd>' + FG.esc(fill(r[1], n)) + '</dd>'; }).join('');
  }

  function unlock() { bar.hidden = false; try { sessionStorage.setItem('cc-open', '1'); } catch (e) { /* private mode */ } }

  function show(id) {
    if (ORDER.indexOf(id) < 0) id = 'start';
    if (id !== 'start') unlock();
    if (!mounted[id]) { mounted[id] = true; document.getElementById(id).hidden = false; MOUNT[id](); pageNav(id); }
    ORDER.forEach(function (p) { document.getElementById(p).hidden = p !== id; });
    var page = document.getElementById(id);
    page.classList.remove('is-in'); void page.offsetWidth; page.classList.add('is-in');
    var h = page.querySelector('h1, h2');
    if (h && !page.getAttribute('aria-labelledby')) { if (!h.id) h.id = id + '-h'; page.setAttribute('aria-labelledby', h.id); }
    document.querySelectorAll('.cc-bar [data-page]').forEach(function (a) {
      if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var cur = $('.cc-bar [aria-current="page"]');
    if (cur && cur.scrollIntoView && !first) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    document.title = (id === 'start' ? '' : TITLE[id] + ': ') + 'Weighing the Carbon Tax';
    if (!first) {
      window.scrollTo(0, 0);
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    current = id; first = false;
  }
  function go(id) { if (location.hash !== '#' + id) location.hash = id; else show(id); }

  /* print / save as PDF: mount every page first, so the printout has the whole site */
  window.addEventListener('beforeprint', function () {
    ORDER.forEach(function (id) {
      if (mounted[id]) return; mounted[id] = true;
      var pg = document.getElementById(id), was = pg.hidden; pg.hidden = false; MOUNT[id](); pageNav(id); pg.hidden = was;
    });
  });
  /* static prose in index.html (data-prose="id"), from content/site-text.js */
  document.querySelectorAll('[data-prose]').forEach(function (el) { el.innerHTML = FG.prose(el.getAttribute('data-prose')); });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  try { if (sessionStorage.getItem('cc-open')) bar.hidden = false; } catch (e) { /* private mode */ }
  show(location.hash.slice(1) || 'start');
  window.ccShow = show;
})();
