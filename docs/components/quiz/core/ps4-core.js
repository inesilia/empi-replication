/* =====================================================================
   PS4 Carbon Tax Website · Core runtime  (v1.0 · 8 Dec 2026)
   Owner: Design System thread. Contract: docs/INTEGRATION_CONTRACT.md §4
   Classic script, no dependencies, works from file://.
   Global: window.PS4
   ===================================================================== */
(function () {
  'use strict';
  var PS4 = window.PS4 = window.PS4 || {};
  var MINUS = '−';
  var registry = {};
  var dataPromise = null, contentPromise = null;

  PS4.version = '1.0.0';

  /* ---------------- Config (override before mounting) ---------------- */
  PS4.config = Object.assign({
    basePath: './',
    anchors: {
      top: 'ps4-top', evidence: 'ps4-evidence', map: 'ps4-map', emissions: 'ps4-emissions',
      growth: 'ps4-growth', trust: 'ps4-trust', 'perfect-test': 'ps4-perfect-test',
      quiz: 'ps4-quiz', footer: 'ps4-footer'
    },
    reducedMotion: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, PS4.config || {});

  /* ---------------- Small helpers ---------------- */
  var uidN = 0;
  PS4.uid = function (prefix) { uidN += 1; return (prefix || 'ps4') + '-' + uidN + '-' + Math.random().toString(36).slice(2, 6); };
  PS4.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  /** Fills "{name}" placeholders. Values are escaped unless opts.raw. Unknown keys stay visible. */
  PS4.tpl = function (str, vars, opts) {
    return String(str == null ? '' : str).replace(/\{(\w+)\}/g, function (m, k) {
      if (!vars || !(k in vars)) return m;
      return opts && opts.raw ? String(vars[k]) : PS4.esc(vars[k]);
    });
  };
  function withSlash(p) { p = p == null ? './' : String(p); return p === '' || /\/$/.test(p) ? p : p + '/'; }

  /* ---------------- Formatting (Unicode minus, CI = est ± 1.96·se) ---------------- */
  PS4.fmt = {
    num: function (x, dp) {
      if (x == null || x === '' || isNaN(x)) return null;
      var s = Number(x).toFixed(dp == null ? 1 : dp);
      if (Number(s) === 0) s = s.replace('-', '');
      return s.charAt(0) === '-' ? MINUS + s.slice(1) : s;
    },
    /** pct(-3.886) -> "−3.9%"; pct(0.27, 1, {plus:true}) -> "+0.3%". Returns null for missing. */
    pct: function (x, dp, opts) {
      var s = PS4.fmt.num(x, dp); if (s == null) return null;
      if (opts && opts.plus && Number(x) > 0 && Number(s) !== 0) s = '+' + s;
      return s + (opts && opts.noUnit ? '' : '%');
    },
    ci: function (est, se) {
      if (est == null || se == null || isNaN(est) || isNaN(se)) return null;
      return [Number(est) - 1.96 * Number(se), Number(est) + 1.96 * Number(se)];
    },
    /** True when the 95% band excludes zero ("clearly different from zero"). null if unknown. */
    excludesZero: function (est, se) {
      var c = PS4.fmt.ci(est, se); if (!c) return null; return c[0] > 0 || c[1] < 0;
    },
    ciText: function (est, se, dp) {
      var c = PS4.fmt.ci(est, se); if (!c) return null;
      return PS4.fmt.num(c[0], dp) + ' to ' + PS4.fmt.num(c[1], dp);
    }
  };

  /* ---------------- Data and content loading ---------------- */
  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
      return r.json();
    });
  }
  /** Resolves to the website data object, or rejects. Uses window.PS4_DATA when present. */
  PS4.loadData = function (opts) {
    if (window.PS4_DATA) return Promise.resolve(window.PS4_DATA);
    if (!dataPromise) {
      var base = withSlash((opts && opts.basePath) || PS4.config.basePath);
      dataPromise = fetchJSON(base + 'data/ps4-data.json').catch(function (e) { dataPromise = null; throw e; });
    }
    return dataPromise;
  };
  /** Resolves to the content object ({} if none). Uses window.PS4_CONTENT when present. */
  PS4.loadContent = function (opts) {
    if (window.PS4_CONTENT) return Promise.resolve(window.PS4_CONTENT);
    if (!contentPromise) {
      var base = withSlash((opts && opts.basePath) || PS4.config.basePath);
      contentPromise = fetchJSON(base + 'content/content.en.json').catch(function (e) {
        console.warn('[ps4] content not loaded:', e.message); return {};
      });
    }
    return contentPromise;
  };

  /* ---------------- Registry and mounting ---------------- */
  PS4.register = function (key, def) {
    if (!def || typeof def.mount !== 'function') throw new Error('[ps4] component "' + key + '" needs a mount(el, ctx) function');
    registry[key] = def;
  };
  PS4.registered = function (key) { return !!registry[key]; };

  /**
   * Mounts a component. Never rejects because data is missing: the component
   * receives ctx.data = null and ctx.dataError, and must show "not available".
   */
  PS4.mount = function (key, el, options) {
    var def = registry[key];
    if (!def) return Promise.reject(new Error('[ps4] component "' + key + '" is not registered (is its script loaded?)'));
    if (!el) return Promise.reject(new Error('[ps4] mount target for "' + key + '" not found'));
    options = Object.assign({}, def.defaults || {}, options || {});
    var o = { basePath: options.basePath || PS4.config.basePath };
    var dataErr = null;
    var pData = def.needsData === false ? Promise.resolve(null)
      : PS4.loadData(o).catch(function (e) { dataErr = e; console.warn('[ps4] data not loaded for "' + key + '":', e.message); return null; });
    return Promise.all([pData, PS4.loadContent(o)]).then(function (res) {
      var all = res[1] || {};
      var content = Object.assign({}, all[key] || {}, options.content || {});
      el.classList.add('ps4-' + key);
      var ctx = {
        key: key, data: res[0], dataError: dataErr, content: content, contentAll: all, options: options,
        emit: function (name, detail) { el.dispatchEvent(new CustomEvent('ps4:' + name, { bubbles: true, detail: detail })); }
      };
      var inst = def.mount(el, ctx) || {};
      if (typeof inst.destroy !== 'function') inst.destroy = function () { el.innerHTML = ''; };
      return inst;
    });
  };

  /* ---------------- Navigation ---------------- */
  /** Smooth-scrolls to a section by key ('map', 'emissions', …) or raw id; moves focus there. */
  PS4.navigate = function (sectionKey) {
    var id = PS4.config.anchors[sectionKey] || sectionKey;
    var target = document.getElementById(id);
    document.dispatchEvent(new CustomEvent('ps4:navigate', { detail: { key: sectionKey, id: id, found: !!target } }));
    if (!target) { console.warn('[ps4] navigate: no element #' + id + ' on this page'); return false; }
    target.scrollIntoView({ behavior: PS4.config.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); } catch (e) { /* old browsers */ }
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    return true;
  };
})();
