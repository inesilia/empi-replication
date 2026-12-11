/* =====================================================================
   Field Notes component: scenario strip. Static, no interaction.
   FG.mount('scenario', el)
   The introduction at the top of "Did emissions fall?": one paragraph
   (content/site-text.js, id emissions.intro) and the strip drawing of the
   study's example tax (meta.scenario). The strip is an explanatory
   drawing, not data.
   ========================================================================== */
(function () {
  'use strict';
  var T = {
    diagramLabel: 'Diagram: a country’s emissions as a strip of 10 blocks; 3 blocks carry a $40 tax, 7 carry none. Spread over all emissions, that is $12 per tonne.',
    covered: '30% of emissions taxed at $40',
    uncovered: '70% untaxed',
    eq: 'Spread over all emissions, that is $12 per tonne.'
  };

  FG.define('scenario', function (root) {
    var E = FG.esc;
    var blocks = '';
    for (var i = 0; i < 10; i++) {
      var on = i < 3, x = 6 + i * 46;
      blocks += '<rect class="b' + (on ? ' on' : '') + '" x="' + x + '" y="40" width="40" height="40" rx="3"/>';
      if (on) blocks += '<rect x="' + x + '" y="40" width="40" height="40" rx="3" fill="url(#fgsc-hatch)"/>';
    }
    root.classList.add('fg-sn');
    root.innerHTML =
      '<div class="fg-sn__row">' +
        '<p class="fg-sn__lead">' + FG.prose('emissions.intro') + '</p>' +
        '<figure class="fg-sn__fig">' +
          '<svg viewBox="0 0 470 104" role="img" aria-label="' + E(T.diagramLabel) + '">' +
            '<defs><pattern id="fgsc-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="h"/></pattern></defs>' +
            blocks +
            '<path class="br" d="M6 92 V98 H144 V92"/>' +
            '<path class="br" d="M144 92 V98 H466 V92"/>' +
            '<g class="tag"><path d="M10 10 h44 l8 8 l-8 8 h-44 z"/><text x="30" y="22">$40</text></g>' +
          '</svg>' +
          '<div class="fg-sn__keys" aria-hidden="true"><span class="on">' + E(T.covered) + '</span><span>' + E(T.uncovered) + '</span></div>' +
          '<figcaption class="fg-sn__eq">' + E(T.eq) + '</figcaption>' +
        '</figure>' +
      '</div>';
    return { destroy: function () { root.innerHTML = ''; root.classList.remove('fg-sn'); } };
  });
})();
