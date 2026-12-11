/* =====================================================================
   Field Notes core (creative round 2). window.FG
   - Read-only adapter over the verified data layer (window.PS4_DATA from
     data/ps4-data.js, data_version 1.1.0). It never changes, rounds or
     adds values; rounding happens only in fmt() at presentation.
   - Rows with main_site:false (additional analyses, decision of 8 Dec)
     are refused.
   - Tiny component registry: FG.define(name, mountFn), FG.mount(name, el, opts).
   No dependencies; classic script.
   ===================================================================== */
(function () {
  'use strict';
  var FG = window.FG || {};
  var reg = {};
  function D() { return window.PS4_DATA; }
  function onSite(r) { return r && r.main_site !== false; }
  function need(rows, what) { if (!rows || !rows.length) throw new Error('FG data: no verified row for ' + what); return rows; }

  FG.data = {
    ok: function () { return !!(D() && D().results_paths); },
    version: function () { return D().meta.data_version; },
    meta: function () { return D().meta; },
    /* LP path, spec 'main' (restricted, paper's D) or 'flexible' (unrestricted, L), h = 0..6 */
    path: function (outcome, spec) {
      spec = spec || 'main';
      return need(D().results_paths.filter(function (r) { return onSite(r) && r.outcome_key === outcome && r.spec_key === spec; })
        .sort(function (a, b) { return a.h - b.h; }), outcome + '/' + spec);
    },
    at: function (outcome, h, spec) { return FG.data.path(outcome, spec).filter(function (r) { return r.h === h; })[0]; },
    check: function (key, outcome) {
      return need(D().robustness_checks.filter(function (r) { return onSite(r) && r.check_key === key && r.outcome === outcome; }), key + '/' + outcome)[0];
    },
    windows: function (outcome) {
      return need(D().leave_one_out.filter(function (r) { return onSite(r) && r.panel === 'window' && r.outcome === outcome; })
        .sort(function (a, b) { return a.unit < b.unit ? -1 : 1; }), 'windows/' + outcome);
    },
    share: function (outcome, period) { return D().variation_shares.filter(function (r) { return onSite(r) && r.outcome === outcome && r.period === period; })[0]; },
    paper: function (outcome, spec) { return D().paper_reported.filter(function (r) { return onSite(r) && r.outcome === outcome && r.spec === (spec || 'main'); })[0]; },
    summary: function (outcome, source, spec) {
      return D().results_summary.filter(function (r) { return onSite(r) && r.outcome === outcome && r.source === source && r.horizon === 6 && (spec == null || r.spec === spec); })[0];
    },
    did: function (outcome) { return D().did.filter(function (r) { return onSite(r) && r.sample === 'all' && r.outcome === outcome; })[0]; },
    countries: function () { return D().countries.filter(onSite); },
    sample: function () { return D().sample_countries.filter(onSite); },
    taxPaths: function () { return D().tax_paths.filter(onSite); },
    def: function (key) { var r = D().sample_definitions.filter(function (r) { return r.key === key; })[0]; return r && r.value; },
    fact: function (key) { return D().case_facts.filter(function (r) { return onSite(r) && r.key === key; })[0]; },
    /* additions (read-only) */
    didRows: function () { return D().did.filter(function (r) { return onSite(r) && r.sample === 'all'; }); },
    event: function (method, outcome) {
      return D().event_study.filter(function (r) { return onSite(r) && r.method === method && r.outcome === outcome; }).sort(function (a, b) { return a.e - b.e; });
    },
    loo: function (panel, outcome) {
      return D().leave_one_out.filter(function (r) { return onSite(r) && r.panel === panel && r.outcome === outcome; }).sort(function (a, b) { return a.unit < b.unit ? -1 : 1; });
    },
    placebo: function (outcome) { return D().placebo.filter(function (r) { return onSite(r) && r.outcome === outcome; }).sort(function (a, b) { return a.lead - b.lead; }); },
    lpTest: function (key) { return D().lp_tests.filter(function (r) { return onSite(r) && r.outcome_key === key; })[0]; },
    checks: function (outcome) { return D().robustness_checks.filter(function (r) { return onSite(r) && r.outcome === outcome; }); },
    defRow: function (key) { return D().sample_definitions.filter(function (r) { return r.key === key; })[0]; }
  };

  /* presentation only: minus sign U+2212, optional plus, fixed decimals */
  FG.fmt = function (x, dp, sign) {
    if (dp == null) dp = 1;
    if (x == null || isNaN(x)) return '–';
    var v = Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x;
    var s = Math.abs(v).toFixed(dp);
    return (v < 0 ? '−' : (sign && v > 0 ? '+' : '')) + s;
  };
  /* significance stars from a two-sided normal test of est / se (presentation only) */
  FG.stars = function (est, se) {
    if (est == null || se == null || !se) return '';
    var z = Math.abs(est / se);
    return z >= 2.576 ? '***' : z >= 1.96 ? '**' : z >= 1.645 ? '*' : '';
  };
  FG.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  FG.reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  FG.uid = (function () { var n = 0; return function (p) { n += 1; return (p || 'fg') + '-' + n; }; })();
  FG.tween = function (ms, step, done) {
    if (FG.reduced() || ms <= 1) { step(1); if (done) done(); return { stop: function () {} }; }
    var t0 = performance.now(), stop = false;
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function f(now) { if (stop) return; var t = Math.min(1, (now - t0) / ms); step(ease(t)); if (t < 1) requestAnimationFrame(f); else if (done) done(); }
    requestAnimationFrame(f);
    return { stop: function () { stop = true; } };
  };
  FG.onResize = function (el, fn) {
    if (!window.ResizeObserver) { window.addEventListener('resize', fn); return function () { window.removeEventListener('resize', fn); }; }
    var w0 = 0, ro = new ResizeObserver(function (e) { var w = Math.round(e[0].contentRect.width); if (w !== w0) { w0 = w; fn(w); } });
    ro.observe(el); return function () { ro.disconnect(); };
  };
  FG.missing = function (el, what) {
    el.innerHTML = '<p class="fg-source" role="status">This graphic needs the verified data file (data/ps4-data.js). ' + FG.esc(what || '') + '</p>';
  };

  /* one bibliography at the end of the site. Components print only a
     tiny reference line, e.g. "Sources [1] [3]", linking to the list. The
     host can point the links elsewhere with FG.refsHref. */
  FG.refsHref = '#sources';
  FG.refs = function (nums, label) {
    return '<p class="fg-source fg-refs">' + FG.esc(label || 'Sources') + ' ' + nums.map(function (n) {
      return '<a href="' + FG.esc(FG.refsHref) + '" data-ref="' + n + '" aria-label="Source ' + n + ' in the bibliography">[' + n + ']</a>';
    }).join(' ') + '</p>';
  };

  /* Visitor prose lives in one central file, content/site-text.js
     (window.FG_TEXT, one entry per passage). FG.prose(id, vars) returns the
     passage as escaped HTML, with {variables} filled from the data layer by
     the component. An entry with an empty "text" shows the placeholder,
     sized by its "lines" field [desktop, phone], so the layout can be
     reviewed before the final wording exists. */
  FG.PLACEHOLDER = 'Text to be finalised by Feli & Kathi';
  function proseFill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
  FG.proseEntry = function (id) {
    var e = (window.FG_TEXT || {})[id];
    if (!e && window.console) console.warn('FG.prose: no entry "' + id + '" in content/site-text.js');
    return e || {};
  };
  FG.hasProse = function (id) { return !!FG.proseEntry(id).text; };
  /* plain text (for aria labels and live regions); '' when not written yet */
  FG.proseText = function (id, vars) { var e = FG.proseEntry(id); return e.text ? proseFill(e.text, vars) : ''; };
  FG.prose = function (id, vars) {
    var e = FG.proseEntry(id), a = ' data-text-id="' + FG.esc(id) + '"';
    if (e.text) return '<span class="fg-prose"' + a + '>' + FG.esc(proseFill(e.text, vars)) + '</span>';
    /* a passage still being written: a short outline of what it will cover */
    if (e.outline && e.outline.length) return '<span class="fg-outline"' + a + '><span class="fg-outline__label">' + FG.esc(FG.PLACEHOLDER) + '</span>' +
      '<span class="fg-outline__list" role="list">' + e.outline.map(function (b) { return '<span class="fg-outline__item" role="listitem">' + FG.esc(proseFill(b, vars)) + '</span>'; }).join('') + '</span></span>';
    if (e.inOutline) return '';
    return '<span class="fg-tbd"' + a + '><span class="fg-tbd__note">' + FG.esc(FG.PLACEHOLDER) + '</span></span>';
  };

  var noData = {};
  FG.define = function (name, fn, meta) { reg[name] = fn; if (meta && meta.noData) noData[name] = true; };
  FG.mount = function (name, el, opts) {
    if (!reg[name]) throw new Error('FG: unknown component ' + name);
    if (!el.closest('.fg')) el.classList.add('fg');
    if (!noData[name] && !FG.data.ok()) { FG.missing(el, name); return null; }
    return reg[name](el, opts || {});
  };
  window.FG = FG;
})();
