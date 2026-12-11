/* =====================================================================
   Field Notes component: an atlas of Europe's carbon taxes
   STATUS (10 Dec, team decision 12): one map, full width.
   FG.mount('map', el, { year: 2018 })
   API: year(y), select(iso), sort(key, dir), state(), destroy()
   - One style for "has a carbon tax" (no shading by rate any more), one
     shade for "no carbon tax", a dotted fill where no rate is recorded
     (missing is never shown as zero), faint outlines outside the study.
   - Hover a country (or pick a taxing country from the list) to see a
     small card for the year on the slider: year of introduction,
     the real rate in that year, the coverage share (the 2019 share, which
     the study applies to every year) and the weighted rate in that year,
     all from our rebuilt panel (tax_paths). Missing rates say so and are
     never shown as zero; before a tax starts the card says "no carbon tax
     yet". In other years than 2018 a quiet line gives the 2018 rate as a
     reference, labelled as such.
   - The table of the fifteen taxing countries moved into "For the curious".
   - No country-specific code notes and no coordinate labels.
   Data (read-only via FG.data):
     sample_countries (31 EU+ countries)
     countries (15 taxed; paper Table 1: year enacted, 2018 rate, 2019 coverage)
     tax_paths (country-year real rate; missing flags kept as missing)
   Outlines: map-geo.js (Natural Earth via world-atlas, public domain).
   ===================================================================== */
(function () {
  'use strict';
  var T = {
    title: 'Who taxes carbon?',
    how: 'Move through the years. Hover over a country, or pick one from the list.',
    yearLabel: 'Year',
    newIn: '{y}: carbon tax introduced in {list}',
    noneIn: '{y}: no new carbon tax',
    play: 'Play the years', pause: 'Pause',
    legTax: 'carbon tax', noTax: 'no carbon tax', noRecord: 'no rate recorded yet', notInData: 'not in the study',
    counter: '{n} of {total} countries tax carbon in {y}',
    pick: 'Pick a taxing country',
    card: {
      since: 'Introduced', rate: 'Rate in {y}', cov: 'Emissions covered', covSub: '2019 share', w: 'Weighted rate in {y}',
      perT: '${v}', unit: 'US$ per tonne of CO₂, 2018 prices', none: 'No carbon tax in {y}', noneSub: 'No carbon tax up to 2018: part of the comparison group in the study.',
      notYet: 'No carbon tax yet in {y}', notYetSub: 'Introduced in {since}.',
      missing: 'No rate recorded for {y}', missingSub: 'Missing in the data, which is not the same as a rate of zero. Introduced in {since}.',
      ref: 'For reference, 2018: rate ${r}, weighted ${w}'
    },
    cardNote: 'Weighted rate = rate × share of emissions covered (the 2019 share, applied to every year). It is what the study’s model uses.',
    tableTitle: 'All fifteen taxing countries',
    cols: { name: 'Country', since: 'Introduced', rate: 'Rate 2018', cov: 'Covered', w: 'Weighted 2018' },
    colsLong: { name: 'Country', since: 'Year the tax was introduced', rate: 'Rate in 2018, US$ per tonne of CO₂', cov: 'Share of emissions covered (2019)', w: 'Weighted rate in 2018 (rate × coverage), US$ per tonne' },
    sortBy: 'Sort by {c}',
    tableNote: 'US$ per tonne of CO₂ at 2018 prices. Rate and coverage (the 2019 share) as in the paper’s Table 1; weighted rate = rate × coverage, from our rebuilt panel. Click a column to sort, a row to show the country on the map.',
    moreTitle: 'For the curious: the full table',
    refs: [1, 2, 6]
  };
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  var Y0 = 1989, Y1 = 2018;
  var BINS = { rate: [10, 30, 60], w: [3, 10, 20] };
  var GAPS = [9, 5.5, 3.4, 2]; /* hatch spacing per bin */

  FG.define('map', function (root, opt) {
    var E = FG.esc, D = FG.data, GEO = window.PS4_MAP_GEO, id = FG.uid('fgmp');
    var SAMPLE = {}, TAXED = {}, PATH = {};
    D.sample().forEach(function (r) { SAMPLE[r.iso3] = r; });
    D.countries().forEach(function (r) { TAXED[r.iso3] = r; });
    D.taxPaths().forEach(function (r) { (PATH[r.iso3] = PATH[r.iso3] || {})[r.year] = r; });
    var TOTAL = D.def('dataset_countries');
    var st = { year: opt.year || Y1, sel: null, hover: null, playing: false, sortKey: 'since', sortDir: 1 };
    var P = GEO.meta.projection;
    function proj(lon, lat) { var l = lon * Math.PI / 180, f = lat * Math.PI / 180; return [P.scale * l + P.translate[0], P.translate[1] - P.scale * Math.log(Math.tan(Math.PI / 4 + f / 2))]; }

    root.classList.add('fg-mp');
    root.innerHTML =
      '<div class="fg-mp__head"><h2 class="fg-title">' + E(T.title) + '</h2><p class="fg-lead">' + FG.prose('map.lead', { n: D.def('taxed_countries'), total: TOTAL }) + '</p></div>' +
      '<div class="fg-mp__bar">' +
        '<p class="fg-mp__how">' + E(T.how) + '</p>' +
        '<div class="fg-mp__pickrow"><label class="fg-mp__selectlab" for="' + id + '-sel">' + E(T.pick) + '</label>' +
        '<select id="' + id + '-sel" class="fg-mp__select"><option value="">—</option>' +
          D.countries().slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; }).map(function (r) { return '<option value="' + r.iso3 + '">' + E(r.name) + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<figure class="fg-mp__fig">' +
        '<div class="fg-mp__year" aria-hidden="true"></div>' +
        '<div class="fg-mp__svgwrap"></div>' +
        '<div class="fg-mp__card" role="status" aria-live="polite" hidden></div>' +
        '<div class="fg-mp__legend"></div>' +
      '</figure>' +
      '<div class="fg-mp__time">' +
        '<button type="button" class="fg-btn" data-act="play">' + E(T.play) + '</button>' +
        '<div class="fg-mp__ruler"><div class="fg-mp__flags" aria-hidden="true"></div>' +
          '<input type="range" class="fg-range" min="' + Y0 + '" max="' + Y1 + '" step="1" value="' + st.year + '" aria-label="' + E(T.yearLabel) + '">' +
          '<div class="fg-mp__ticks" aria-hidden="true"></div>' +
          '<p class="fg-mp__newin" aria-hidden="true"></p></div>' +
      '</div>' +
      '<p class="fg-sr" aria-live="polite" id="' + id + '-live"></p>' +
      '<details class="fg-more fg-mp__more"><summary>' + E(T.moreTitle) + '</summary><div class="fg-more__body">' +
        '<div class="fg-mp__tbl"><div class="fg-mp__tblwrap"></div><p class="fg-mp__tblnote">' + E(T.tableNote) + '</p></div>' +
        ['map.more1', 'map.more2'].map(function (k) { return '<p>' + FG.prose(k) + '</p>'; }).join('') + '</div></details>' +
      FG.refs(T.refs);

    var wrap = root.querySelector('.fg-mp__svgwrap'), yearEl = root.querySelector('.fg-mp__year'), legend = root.querySelector('.fg-mp__legend');
    var card = root.querySelector('.fg-mp__card'), fig = root.querySelector('.fg-mp__fig');
    var sel = root.querySelector('#' + id + '-sel'), live = root.querySelector('#' + id + '-live');
    var range = root.querySelector('.fg-range'), btnPlay = root.querySelector('[data-act="play"]');

    /* tax: rate > 0 that year; missing: no rate recorded (kept apart from zero); none: no tax */
    function kindOf(iso, y) {
      var p = PATH[iso] && PATH[iso][y]; if (!p) return 'none';
      if (p.missing) return 'missing';
      return p.rate_usd18 > 0 ? 'tax' : 'none';
    }

    /* ---- static map layers ---- */
    var defs = '<defs><pattern id="' + id + '-tax" patternUnits="userSpaceOnUse" width="4.2" height="4.2" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="4.2"/></pattern>' +
      '<pattern id="' + id + '-miss" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="3" cy="3" r=".9"/></pattern></defs>';
    var feats = GEO.features.filter(function (f) { return f.iso3 !== 'GRL'; }); /* Greenland is clipped by the projection box and not part of the story */
    var VB = [8, 8, GEO.meta.viewBox[2] - 16, GEO.meta.viewBox[3] - 16];
    /* an atlas graticule from the same Mercator projection, lines only (no labels); decoration, no data */
    var GRAT = (function () {
      var k = P.scale, tx = P.translate[0], ty = P.translate[1], rad = Math.PI / 180;
      var X = function (lon) { return tx + k * lon * rad; }, Y = function (lat) { return ty - k * Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)); };
      var x0 = VB[0], x1 = VB[0] + VB[2], y0 = VB[1], y1 = VB[1] + VB[3], g = '';
      for (var lon = -30; lon <= 50; lon += 10) { var x = X(lon); if (x > x0 + 4 && x < x1 - 4) g += 'M' + x.toFixed(1) + ' ' + y0 + 'V' + y1; }
      for (var lat = 30; lat <= 80; lat += 10) { var yy = Y(lat); if (yy > y0 + 4 && yy < y1 - 4) g += 'M' + x0 + ' ' + yy.toFixed(1) + 'H' + x1; }
      return '<g class="fg-mp__grat" aria-hidden="true"><path d="' + g + '"/></g>';
    })();

    function count(y) { var n = 0; Object.keys(SAMPLE).forEach(function (iso) { if (kindOf(iso, y) === 'tax') n++; }); return n; }

    function render() {
      var y = st.year, n = count(y);
      var s = '<svg class="fg-mp__svg" viewBox="' + VB.join(' ') + '" role="img" aria-labelledby="' + id + '-t">';
      s += '<title id="' + id + '-t">' + E(fill(T.counter, { n: n, total: TOTAL, y: y })) + '</title>' + defs;
      s += '<rect class="fg-mp__sea" x="0" y="0" width="' + GEO.meta.viewBox[2] + '" height="' + GEO.meta.viewBox[3] + '"/>';
      s += GRAT;
      s += '<g class="fg-mp__glow">' + feats.filter(function (f) { return f.iso3 && SAMPLE[f.iso3]; }).map(function (f) { return '<path d="' + f.d + '"/>'; }).join('') + '</g>';
      feats.forEach(function (f) {
        if (!(f.iso3 && SAMPLE[f.iso3])) { s += '<path class="fg-mp__out" d="' + f.d + '"/>'; return; }
        var k = kindOf(f.iso3, y);
        s += '<path class="fg-mp__c fg-mp__c--' + k + (st.sel === f.iso3 ? ' is-sel' : '') + '" data-iso="' + f.iso3 + '" d="' + f.d + '"/>';
        if (k === 'tax') s += '<path class="fg-mp__hatch" fill="url(#' + id + '-tax)" d="' + f.d + '" pointer-events="none"/>';
        if (k === 'missing') s += '<path class="fg-mp__miss" fill="url(#' + id + '-miss)" d="' + f.d + '" pointer-events="none"/>';
      });
      var hl = st.hover || st.sel;
      if (hl) feats.filter(function (f) { return f.iso3 === hl; }).forEach(function (f) { s += '<path class="fg-mp__selline" d="' + f.d + '" pointer-events="none"/>'; });
      s += '</svg>';
      wrap.innerHTML = s;
      yearEl.innerHTML = '<span class="fg-mp__yr">' + y + '</span><span class="fg-mp__cnt">' + E(fill(T.counter, { n: n, total: TOTAL, y: y }).replace(' in ' + y, '')) + '</span>';
      wrap.querySelectorAll('.fg-mp__c').forEach(function (el) {
        var iso = el.getAttribute('data-iso');
        el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; st.hover = iso; showCard(iso, e); hiLine(); });
        el.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; place(e.clientX, e.clientY); });
        el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; st.hover = null; hiLine(); if (st.sel) showCard(st.sel); else hideCard(); });
        el.addEventListener('click', function (e) { select(TAXED[iso] ? iso : null, iso, e); });
      });
    }
    /* move only the highlight line on hover, without redrawing the whole map */
    function hiLine() {
      var svg = wrap.querySelector('svg'); if (!svg) return;
      var old = svg.querySelectorAll('.fg-mp__selline'); old.forEach(function (o) { o.remove(); });
      var hl = st.hover || st.sel; if (!hl) return;
      var src = svg.querySelector('.fg-mp__c[data-iso="' + hl + '"]'); if (!src) return;
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('class', 'fg-mp__selline'); p.setAttribute('d', src.getAttribute('d')); p.setAttribute('pointer-events', 'none');
      svg.appendChild(p);
    }

    function cardHTML(iso) {
      var sc = SAMPLE[iso], c = TAXED[iso], y = st.year, h = '<p class="fg-mp__cname">' + E(sc.name) + ' <span class="fg-mp__cyear">' + y + '</span></p>';
      if (!c) return h + '<p class="fg-mp__cnone">' + E(fill(T.card.none, { y: y })) + '</p><p class="fg-mp__cnonesub">' + E(T.card.noneSub) + '</p>';
      var p = PATH[iso] && PATH[iso][y];
      if (!p || p.missing) return h + '<p class="fg-mp__cnone" data-state="missing">' + E(fill(T.card.missing, { y: y })) + '</p><p class="fg-mp__cnonesub">' + E(fill(T.card.missingSub, { since: c.year_enacted })) + '</p>';
      if (!(p.rate_usd18 > 0)) return h + '<p class="fg-mp__cnone" data-state="notyet">' + E(fill(T.card.notYet, { y: y })) + '</p><p class="fg-mp__cnonesub">' + E(fill(T.card.notYetSub, { since: c.year_enacted })) + '</p>';
      h += '<p class="fg-mp__cunit">' + E(T.card.unit) + '</p>';
      h += '<dl class="fg-mp__cdl">' +
        '<div><dt>' + E(T.card.since) + '</dt><dd>' + c.year_enacted + '</dd></div>' +
        '<div><dt>' + E(fill(T.card.rate, { y: y })) + '</dt><dd data-check="rate">' + E(fill(T.card.perT, { v: FG.fmt(p.rate_usd18, 2) })) + '</dd></div>' +
        '<div><dt>' + E(T.card.cov) + ' <small>(' + E(T.card.covSub) + ')</small></dt><dd data-check="cov">' + Math.round(p.share19 * 100) + '%</dd></div>' +
        '<div class="is-w"><dt>' + E(fill(T.card.w, { y: y })) + '</dt><dd data-check="w">' + E(fill(T.card.perT, { v: FG.fmt(p.rate_share_weighted, 2) })) + '</dd></div></dl>';
      var r18 = PATH[iso][2018];
      if (y !== 2018 && r18 && !r18.missing) h += '<p class="fg-mp__cref" data-check="ref2018">' + E(fill(T.card.ref, { r: FG.fmt(r18.rate_usd18, 2), w: FG.fmt(r18.rate_share_weighted, 2) })) + '</p>';
      h += '<p class="fg-mp__cnote2">' + E(T.cardNote) + '</p>';
      return h;
    }
    var lastXY = null;
    function place(cx, cy) {
      var fr = fig.getBoundingClientRect(), cw = card.offsetWidth || 240, ch = card.offsetHeight || 160;
      var x = cx - fr.left + 16, y = cy - fr.top + 16;
      if (x + cw > fr.width) x = cx - fr.left - cw - 16;
      if (x < 0) x = Math.max(0, fr.width - cw);
      if (y + ch > fr.height) y = Math.max(0, cy - fr.top - ch - 16);
      card.style.left = Math.round(x) + 'px'; card.style.top = Math.round(y) + 'px';
      lastXY = [cx, cy];
    }
    /* anchor for keyboard and list selection: the country's centroid from the data (Table 1 lon/lat) or its path box */
    function anchor(iso) {
      var el = wrap.querySelector('.fg-mp__c[data-iso="' + iso + '"]'), svg = wrap.querySelector('svg');
      var c = TAXED[iso];
      if (c && svg && svg.createSVGPoint) {
        var p = proj(c.lon, c.lat), pt = svg.createSVGPoint(); pt.x = p[0]; pt.y = p[1];
        var m = svg.getScreenCTM(); if (m) { var q = pt.matrixTransform(m); return [q.x, q.y]; }
      }
      if (el) { var b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
      return null;
    }
    function showCard(iso, e) {
      card.innerHTML = cardHTML(iso); card.hidden = false;
      card.classList.toggle('is-none', !TAXED[iso]);
      if (e && e.clientX != null) place(e.clientX, e.clientY);
      else { var a = anchor(iso); if (a) place(a[0], a[1]); }
    }
    function hideCard() { card.hidden = true; }

    function drawLegend() {
      legend.innerHTML = '<ul>' +
        '<li><svg viewBox="0 0 28 18" aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" class="sw sw--tax"/><rect x="1" y="1" width="26" height="16" rx="2" fill="url(#' + id + '-legtax)"/></svg>' + E(T.legTax) + '</li>' +
        '<li><svg viewBox="0 0 28 18" aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" class="sw sw--none"/></svg>' + E(T.noTax) + '</li>' +
        '<li><svg viewBox="0 0 28 18" aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" class="sw sw--none"/><rect x="1" y="1" width="26" height="16" rx="2" fill="url(#' + id + '-legmiss)"/></svg>' + E(T.noRecord) + '</li>' +
        '<li><svg viewBox="0 0 28 18" aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" class="swo"/></svg>' + E(T.notInData) + '</li></ul>' +
        '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><pattern id="' + id + '-legtax" patternUnits="userSpaceOnUse" width="4.2" height="4.2" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="4.2"/></pattern><pattern id="' + id + '-legmiss" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="3" cy="3" r=".9"/></pattern></defs></svg>';
    }

    function flags() {
      var ruler = root.querySelector('.fg-mp__ruler'), narrow = ruler.clientWidth < 760;
      ruler.classList.toggle('is-narrow', narrow);
      var byY = {};
      D.countries().forEach(function (c) { (byY[c.year_enacted] = byY[c.year_enacted] || []).push(c); });
      root.querySelector('.fg-mp__flags').innerHTML = Object.keys(byY).map(function (y) {
        var left = (y - Y0) / (Y1 - Y0) * 100;
        return '<span class="fg-mp__flag' + (+y <= st.year ? ' is-past' : '') + '" style="left:' + left + '%">' + byY[y].map(function (c) { return '<i title="' + E(c.name) + '">' + c.iso3 + '</i>'; }).join('') + '</span>';
      }).join('');
      var t = ''; for (var y = Y0; y <= Y1; y++) {
        var lab = narrow ? (y % 10 === 0 || y === Y1) : (y % 5 === 0 || y === Y0 || y === Y1);
        t += '<span style="left:' + ((y - Y0) / (Y1 - Y0) * 100) + '%" class="' + (lab ? 'lab' : '') + (y === Y1 ? ' end' : '') + '">' + (lab ? y : '') + '</span>';
      }
      root.querySelector('.fg-mp__ticks').innerHTML = t;
      var now = byY[st.year];
      root.querySelector('.fg-mp__newin').textContent = now ? fill(T.newIn, { y: st.year, list: now.map(function (c) { return c.name; }).join(', ') }) : fill(T.noneIn, { y: st.year });
    }

    /* ---- the fifteen taxing countries (paper Table 1 values), inside "For the curious" ---- */
    var COLS = ['name', 'since', 'rate', 'cov', 'w'];
    /* weighted 2018 rate from the rebuilt panel (the paper's Table 1 prints no weighted rate) */
    function w18(iso) { var r = PATH[iso] && PATH[iso][2018]; return r && !r.missing ? r.rate_share_weighted : null; }
    function cval(c, k) { return k === 'name' ? c.name : k === 'since' ? c.year_enacted : k === 'rate' ? c.rate_2018_usd : k === 'cov' ? c.coverage_share_2019 : w18(c.iso3); }
    var tblWrap = root.querySelector('.fg-mp__tblwrap');
    function table() {
      var rows = D.countries().slice().sort(function (a, b) {
        var x = cval(a, st.sortKey), y = cval(b, st.sortKey);
        var r = typeof x === 'string' ? x.localeCompare(y) : x - y;
        return (r || a.name.localeCompare(b.name)) * st.sortDir;
      });
      var h = '<table class="fg-mp__table"><caption class="fg-sr">' + E(T.tableTitle) + '</caption><thead><tr>' + COLS.map(function (k) {
        var on = st.sortKey === k, srt = on ? (st.sortDir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" aria-sort="' + srt + '" class="fg-mp__th fg-mp__th--' + k + '"><button type="button" data-sort="' + k + '" title="' + E(fill(T.sortBy, { c: T.colsLong[k] })) + '">' + E(T.cols[k]) + (T.colsLong[k] !== T.cols[k] ? '<span class="fg-sr">: ' + E(T.colsLong[k]) + '</span>' : '') + '<span class="fg-mp__arrow" aria-hidden="true">' + (on ? (st.sortDir > 0 ? '▲' : '▼') : '') + '</span></button></th>';
      }).join('') + '</tr></thead><tbody>';
      rows.forEach(function (c) {
        h += '<tr data-iso="' + c.iso3 + '" class="' + (st.sel === c.iso3 ? 'is-sel' : '') + '">' +
          '<th scope="row"><button type="button" class="fg-mp__rowbtn" data-iso="' + c.iso3 + '">' + E(c.name) + '</button></th>' +
          '<td>' + c.year_enacted + '</td><td>' + FG.fmt(c.rate_2018_usd, 2) + '</td><td>' + Math.round(c.coverage_share_2019 * 100) + '%</td><td>' + FG.fmt(w18(c.iso3), 2) + '</td></tr>';
      });
      tblWrap.innerHTML = h + '</tbody></table>';
      tblWrap.querySelectorAll('[data-sort]').forEach(function (b) {
        b.addEventListener('click', function () { var k = b.getAttribute('data-sort'); if (st.sortKey === k) st.sortDir *= -1; else { st.sortKey = k; st.sortDir = k === 'name' || k === 'since' ? 1 : -1; } table(); var nb = tblWrap.querySelector('[data-sort="' + k + '"]'); if (nb) nb.focus(); });
      });
      tblWrap.querySelectorAll('tbody tr').forEach(function (tr) { tr.addEventListener('click', function () { select(tr.getAttribute('data-iso')); fig.scrollIntoView({ block: 'nearest', behavior: FG.reduced() ? 'auto' : 'smooth' }); }); });
    }
    /* select(iso): a taxing country (list, table or click); a click on a
       country without a tax shows its card without selecting it */
    function select(iso, clicked, e) {
      st.sel = iso || null; sel.value = st.sel || '';
      render(); table();
      var show = st.sel || clicked;
      if (show) { showCard(show, e); live.textContent = card.textContent; } else hideCard();
    }
    function setYear(y) { st.year = y; range.value = y; render(); flags(); if (st.sel) showCard(st.sel); live.textContent = fill(T.counter, { n: count(y), total: TOTAL, y: y }); }

    sel.addEventListener('change', function () { select(sel.value); });
    range.addEventListener('input', function () { stop(); setYear(+range.value); });
    var timer = 0;
    function stop() { clearInterval(timer); st.playing = false; btnPlay.textContent = T.play; }
    btnPlay.addEventListener('click', function () {
      if (st.playing) { stop(); return; }
      st.playing = true; btnPlay.textContent = T.pause;
      if (st.year >= Y1) setYear(Y0);
      timer = setInterval(function () { if (st.year >= Y1) { stop(); return; } setYear(st.year + 1); }, FG.reduced() ? 900 : 420);
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { st.sel = null; sel.value = ''; render(); table(); hideCard(); } });

    render(); drawLegend(); flags(); table();
    var offRs = FG.onResize(root.querySelector('.fg-mp__ruler'), function () { flags(); if (!card.hidden && st.sel) showCard(st.sel); });
    return {
      year: setYear, select: select,
      sort: function (k, dir) { st.sortKey = k; st.sortDir = dir || 1; table(); },
      state: function () { return { year: st.year, sel: st.sel, sort: st.sortKey, dir: st.sortDir, card: card.hidden ? null : card.textContent }; },
      destroy: function () { stop(); offRs(); root.innerHTML = ''; root.classList.remove('fg-mp'); }
    };
  });
})();
