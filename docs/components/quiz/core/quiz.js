/* =====================================================================
   PS4 Carbon Tax Website · Component "quiz" (C10, exam-style questions)
   Owner: Exam Questions & Content thread. Contract: docs/INTEGRATION_CONTRACT.md
    8 Dec 2026 (collapsible questions, optional hint, rounding-exact number check). Classic script, no dependencies besides shared/ps4-core.js
   (and shared/icons.js for the check/x icons, optional).

   All visible text comes from ctx.content (content.en.json -> "quiz").
   All numbers come from ctx.data through the "bind" blocks of each question:
     { table, where, est, se }  -> vars <name>_est, _se, _lo, _hi, _t, _est_abs, _lo_abs
     { table, where, field, dp } -> var <name>
   Nothing empirical is typed in this file.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.PS4 || !PS4.register) { console.error('[ps4] quiz.js needs shared/ps4-core.js loaded first'); return; }

  var LETTERS = 'abcdefghij';
  var Z = 1.96; // 95% normal critical value (display constant, same as PS4.fmt.ci)

  /* ---------- data access (tolerant to the final ps4-data.json shape) ---------- */
  function getTable(data, name) {
    if (!data || !name) return null;
    var t = data[name] || (data.tables && data.tables[name]) || (data.datasets && data.datasets[name]) || null;
    if (t && !Array.isArray(t) && Array.isArray(t.rows)) t = t.rows;
    return Array.isArray(t) ? t : null;
  }
  function findRow(rows, where) {
    if (!rows) return null;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], ok = true;
      for (var k in where) { if (Object.prototype.hasOwnProperty.call(where, k) && String(r[k]) !== String(where[k])) { ok = false; break; } }
      if (ok) return r;
    }
    return null;
  }
  function num(x) { return x == null || x === '' || isNaN(x) ? null : Number(x); }

  /** Resolves a question's bind block. Returns { vars (display strings), raw (numbers), missing: [names] }. */
  function resolveBinds(bind, data) {
    var vars = {}, raw = {}, missing = [];
    var f = PS4.fmt;
    Object.keys(bind || {}).forEach(function (name) {
      var b = bind[name];
      var row = findRow(getTable(data, b.table), b.where || {});
      if (b.field) {
        var v = row ? num(row[b.field]) : null;
        if (v == null) { missing.push(name); return; }
        raw[name] = v; vars[name] = f.num(v, b.dp == null ? 2 : b.dp);
        return;
      }
      var est = row ? num(row[b.est || 'est']) : null, se = row ? num(row[b.se || 'se']) : null;
      if (est == null || se == null) { missing.push(name); return; }
      var lo = est - Z * se, hi = est + Z * se, t = est / se;
      raw[name + '_est'] = est; raw[name + '_se'] = se; raw[name + '_lo'] = lo; raw[name + '_hi'] = hi; raw[name + '_t'] = t;
      vars[name + '_est'] = f.num(est, 2);
      vars[name + '_se'] = f.num(se, 2);
      vars[name + '_lo'] = f.num(lo, 1);
      vars[name + '_hi'] = f.num(hi, 1);
      vars[name + '_t'] = f.num(t, 2);
      vars[name + '_est_abs'] = f.num(Math.abs(est), 1);
      vars[name + '_lo_abs'] = f.num(Math.abs(lo), 1);
    });
    return { vars: vars, raw: raw, missing: missing };
  }

  /** Parses "−1.8", "-1,8", "–1.8" etc. Returns a number or NaN. */
  function parseUserNumber(s) {
    s = String(s || '').trim().replace(/[−–—]/g, '-').replace(',', '.').replace(/\s+/g, '').replace(/%$/, '');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }

  PS4.register('quiz', {
    defaults: { showHeader: true, headingLevel: 2, showYourWords: true, collapsed: true },
    mount: function (el, ctx) {
      var C = ctx.content || {}, L = C.labels || {}, opts = ctx.options || {};
      var questions = (C.questions || []).slice();
      var hN = Math.min(Math.max(parseInt(opts.headingLevel, 10) || 2, 2), 5);
      var icon = function (n) { return PS4.icon ? PS4.icon(n, 'ps4-icon--sm') : ''; };
      var uid = PS4.uid('quiz');
      var state = {}; // partId -> { first: true|false|undefined, done: bool }
      var totalParts = 0;

      function T(str, vars) { return PS4.tpl(PS4.esc(str || ''), vars || {}, { raw: true }); }
      // T escapes the template text once, then inserts vars that are already safe (escaped below).
      function safeVars(v) { var o = {}; Object.keys(v).forEach(function (k) { o[k] = PS4.esc(v[k]); }); return o; }

      var resolved = questions.map(function (q) {
        var r = resolveBinds(q.bind, ctx.data);
        var na = L.notAvailable || '[not available]';
        r.missing.forEach(function (m) { ['', '_est', '_se', '_lo', '_hi', '_t', '_est_abs', '_lo_abs'].forEach(function (s) { if (!(m + s in r.vars)) r.vars[m + s] = na; }); });
        r.safe = safeVars(r.vars);
        return r;
      });

      /* ---------- render ---------- */
      var html = [];
      if (opts.showHeader) {
        html.push('<header class="ps4-quiz__head">');
        html.push('<div class="ps4-eyebrow"><span class="ps4-stepnum" aria-hidden="true">' + PS4.esc(C.eyebrow || '?') + '</span>' + (C.eyebrowText ? '<span>' + T(C.eyebrowText) + '</span>' : '') + '</div>');
        html.push('<h' + hN + ' class="ps4-h2">' + T(C.title) + '</h' + hN + '>');
        if (C.intro) html.push('<p class="ps4-quiz__intro">' + T(C.intro) + '</p>');
        if (C.lead) html.push('<p class="ps4-lead">' + T(C.lead) + '</p>');
        html.push('</header>');
      }
      html.push('<ol class="ps4-quiz__list">');
      questions.forEach(function (q, qi) {
        var R = resolved[qi], V = R.safe, missing = R.missing.length > 0;
        var lvl = q.level || 'easy', qid = uid + '-' + qi;
        html.push('<li class="ps4-quiz__q ps4-quiz__q--' + PS4.esc(lvl) + '" data-q="' + qi + '">');
        // Shared disclosure pattern (DESIGN_SYSTEM §10 R2): native <details class="ps4-details">.
        html.push('<article aria-labelledby="' + qid + '-t">');
        html.push('<details class="ps4-details ps4-quiz__details" data-toggle="' + qi + '"' + (opts.collapsed ? '' : ' open') + '>');
        html.push('<summary class="ps4-quiz__summary"><span class="ps4-quiz__summary-main">');
        html.push('<span class="ps4-quiz__meta"><span class="ps4-badge ps4-badge--' + PS4.esc(lvl) + '">' + T((L.levels || {})[lvl] || lvl) + '</span>');
        html.push('<span class="ps4-quiz__count">' + T(L.question, { n: qi + 1, total: questions.length }) + '</span></span>');
        html.push('<span class="ps4-h3 ps4-quiz__title" id="' + qid + '-t" role="heading" aria-level="' + (hN + 1) + '">' + T(q.title) + '</span></span>');
        html.push('<span class="ps4-quiz__toggle-hint" aria-hidden="true" data-open="' + T(L.close) + '" data-closed="' + T(L.open) + '"></span></summary>');
        html.push('<div class="ps4-quiz__body" id="' + qid + '-b">');
        html.push('<p class="ps4-quiz__context">' + T(q.context, V) + '</p>');
        if (missing) html.push('<p class="ps4-missing ps4-quiz__missing" role="note">' + T(L.dataMissing) + '</p>');
        (q.parts || []).forEach(function (p, pi) {
          var pid = qid + '-' + pi; totalParts += 1; state[pid] = {};
          html.push('<fieldset class="ps4-quiz__part" data-part="' + pi + '" id="' + pid + '"' + (missing ? ' disabled' : '') + '>');
          html.push('<legend class="ps4-quiz__prompt"><span class="ps4-quiz__letter">' + T(L.part, { letter: LETTERS[pi] }) + '</span> ' + T(p.prompt, V) + '</legend>');
          if (p.type === 'number') {
            html.push('<div class="ps4-quiz__numrow"><label class="ps4-sr-only" for="' + pid + '-in">' + T(p.prompt, V) + '</label>');
            html.push('<input class="ps4-quiz__num" id="' + pid + '-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="' + pid + '-fb">');
            html.push('<span class="ps4-quiz__unit" aria-hidden="true">%</span></div>');
            if (p.hint) {
              html.push('<button type="button" class="ps4-btn ps4-btn--ghost ps4-quiz__hint-btn" aria-expanded="false" aria-controls="' + pid + '-hint" data-hint>' + T(L.showHint) + '</button>');
              html.push('<p class="ps4-quiz__hint" id="' + pid + '-hint" hidden>' + T(p.hint, V) + '</p>');
            }
          } else {
            html.push('<div class="ps4-quiz__options">');
            (p.options || []).forEach(function (o, oi) {
              html.push('<label class="ps4-quiz__option"><input type="radio" name="' + pid + '" value="' + oi + '"><span>' + T(o.text, V) + '</span></label>');
            });
            html.push('</div>');
          }
          html.push('<div class="ps4-quiz__actions"><button type="button" class="ps4-btn ps4-quiz__check" data-check="' + pi + '">' + T(L.check) + '</button></div>');
          html.push('<div class="ps4-quiz__feedback" id="' + pid + '-fb" aria-live="polite"></div>');
          html.push('</fieldset>');
        });
        if (opts.showYourWords && L.yourWords) {
          html.push('<div class="ps4-quiz__words"><label for="' + qid + '-w">' + T(L.yourWords) + '</label>');
          html.push('<textarea id="' + qid + '-w" rows="3" placeholder="' + T(L.yourWordsPlaceholder) + '"></textarea></div>');
        }
        html.push('<div class="ps4-quiz__model-wrap"><button type="button" class="ps4-btn ps4-btn--ghost ps4-quiz__model-btn" aria-expanded="false" aria-controls="' + qid + '-m" data-model="' + qi + '"' + (missing ? ' disabled' : '') + '>' + T(L.showModel) + '</button>');
        html.push('<div class="ps4-quiz__model" id="' + qid + '-m" hidden><p class="ps4-quiz__model-title">' + T(L.modelTitle) + '</p>');
        (q.model || []).forEach(function (para) { html.push('<p>' + T(para, V) + '</p>'); });
        html.push('</div></div>');
        if (q.source) html.push('<p class="ps4-source">' + T(L.sourceLabel) + ': ' + T(q.source, V) + '</p>');
        html.push('</div></details></article></li>');
      });
      html.push('</ol>');
      html.push('<div class="ps4-quiz__foot"><p class="ps4-quiz__score" aria-live="polite"></p>');
      html.push('<button type="button" class="ps4-btn ps4-quiz__reset">' + icon('refresh') + '<span>' + T(L.reset) + '</span></button></div>');
      el.innerHTML = html.join('');
      el.setAttribute('data-ps4-quiz', '');

      /* ---------- behaviour ---------- */
      function partEl(qi, pi) { return el.querySelector('#' + uid + '-' + qi + '-' + pi); }
      function setFeedback(fs, kind, htmlStr) {
        var fb = fs.querySelector('.ps4-quiz__feedback');
        fb.className = 'ps4-quiz__feedback' + (kind ? ' ps4-quiz__feedback--' + kind : '');
        fb.innerHTML = htmlStr || '';
      }
      function updateScore() {
        var right = 0, done = 0;
        Object.keys(state).forEach(function (k) { if (state[k].first === true) right += 1; if (state[k].first !== undefined) done += 1; });
        var s = el.querySelector('.ps4-quiz__score');
        if (!done) { s.textContent = ''; return; }
        s.innerHTML = T(done === totalParts ? L.scoreAll : L.score, { right: right, total: totalParts });
      }
      function check(qi, pi) {
        var q = questions[qi], p = q.parts[pi], R = resolved[qi], V = R.safe, fs = partEl(qi, pi), key = fs.id;
        var ok, lead, body = '';
        if (p.type === 'number') {
          var input = fs.querySelector('input');
          if (!input.value.trim()) { setFeedback(fs, 'warn', T(L.enterNumber)); return; }
          var val = parseUserNumber(input.value);
          if (isNaN(val)) { setFeedback(fs, 'warn', T(L.notANumber)); return; }
          var target = R.raw[p.answer];
          if (target == null) return;
          if (p.dp != null) {
            // The question asks for a rounded value: accept any input that rounds to the same value.
            var f = Math.pow(10, p.dp);
            var rnd = function (x) { return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9); }; // half away from zero, like the displayed value
            ok = rnd(val) === rnd(target);
          } else {
            ok = Math.abs(val - target) <= (p.tolerance == null ? 0.15 : p.tolerance);
          }
          lead = T(ok ? L.numberClose : L.numberOff, { value: V[p.answer] });
        } else {
          var sel = fs.querySelector('input[type=radio]:checked');
          if (!sel) { setFeedback(fs, 'warn', T(L.pickFirst)); return; }
          var opt = p.options[+sel.value];
          ok = !!opt.correct;
          lead = T(ok ? L.correct : L.notQuite);
          if (!ok && opt.why) body += ' ' + T(opt.why, V);
        }
        if (p.explanation) body += ' ' + T(p.explanation, V);
        setFeedback(fs, ok ? 'ok' : 'no', icon(ok ? 'check' : 'x') + '<p><b>' + lead + '</b>' + body + '</p>');
        if (state[key].first === undefined) { state[key].first = ok; updateScore(); }
        ctx.emit('quiz-answer', { question: q.id, part: LETTERS[pi], correct: ok, firstTry: state[key].first });
      }
      function onClick(e) {
        var t = e.target.closest ? e.target.closest('button') : null;
        if (!t || !el.contains(t)) return;
        var li = t.closest('[data-q]');
        if (t.hasAttribute('data-hint')) {
          var hint = el.querySelector('#' + t.getAttribute('aria-controls'));
          var show = t.getAttribute('aria-expanded') !== 'true';
          t.setAttribute('aria-expanded', String(show)); hint.hidden = !show;
          t.innerHTML = T(show ? L.hideHint : L.showHint);
          return;
        }
        if (t.hasAttribute('data-check')) { check(+li.getAttribute('data-q'), +t.getAttribute('data-check')); return; }
        if (t.hasAttribute('data-model')) {
          var box = el.querySelector('#' + t.getAttribute('aria-controls'));
          var open = t.getAttribute('aria-expanded') !== 'true';
          t.setAttribute('aria-expanded', String(open)); box.hidden = !open;
          t.innerHTML = T(open ? L.hideModel : L.showModel);
          if (open) ctx.emit('quiz-model', { question: questions[+t.getAttribute('data-model')].id });
          return;
        }
        if (t.classList.contains('ps4-quiz__reset')) reset();
      }
      function onChange(e) {
        var fs = e.target.closest && e.target.closest('.ps4-quiz__part');
        if (fs && el.contains(fs)) setFeedback(fs, '', ''); // changing the answer clears the feedback
      }
      function onKey(e) {
        if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('ps4-quiz__num')) {
          e.preventDefault(); var fs = e.target.closest('.ps4-quiz__part'), li = fs.closest('[data-q]');
          check(+li.getAttribute('data-q'), +fs.getAttribute('data-part'));
        }
      }
      function reset() {
        Object.keys(state).forEach(function (k) { state[k] = {}; });
        el.querySelectorAll('.ps4-quiz__part').forEach(function (fs) { setFeedback(fs, '', ''); });
        el.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; });
        el.querySelectorAll('input.ps4-quiz__num, textarea').forEach(function (i) { i.value = ''; });
        el.querySelectorAll('[data-model]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.innerHTML = T(L.showModel); });
        el.querySelectorAll('.ps4-quiz__model').forEach(function (m) { m.hidden = true; });
        el.querySelectorAll('[data-hint]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.innerHTML = T(L.showHint); });
        el.querySelectorAll('.ps4-quiz__hint').forEach(function (h) { h.hidden = true; });
        updateScore();
        var first = el.querySelector('details[open] .ps4-quiz__part:not([disabled]) input') || el.querySelector('.ps4-quiz__summary');
        if (first) first.focus();
      }
      el.addEventListener('click', onClick);
      el.addEventListener('change', onChange);
      el.addEventListener('input', onChange);
      el.addEventListener('keydown', onKey);
      function onToggle(e) {
        var d = e.target;
        if (d && d.hasAttribute && d.hasAttribute('data-toggle') && d.open) ctx.emit('quiz-open', { question: questions[+d.getAttribute('data-toggle')].id });
      }
      el.addEventListener('toggle', onToggle, true); // 'toggle' does not bubble

      return {
        reset: reset,
        /** For tests: the resolved display values per question. */
        values: function () { return resolved.map(function (r) { return { vars: r.vars, raw: r.raw, missing: r.missing }; }); },
        destroy: function () {
          el.removeEventListener('click', onClick); el.removeEventListener('change', onChange);
          el.removeEventListener('input', onChange); el.removeEventListener('keydown', onKey); el.removeEventListener('toggle', onToggle, true);
          el.innerHTML = ''; el.removeAttribute('data-ps4-quiz'); el.classList.remove('ps4-quiz');
        }
      };
    }
  });

  // exposed for tests only
  PS4._quizInternals = { parseUserNumber: parseUserNumber, resolveBinds: resolveBinds };
})();
