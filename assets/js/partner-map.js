/* Partner-country map for the International Applications page.
   Reads the list in data/partners.js and colours each country by its status.
   Map shapes: Natural Earth via the world-atlas package, drawn with D3 (both from the jsDelivr CDN).
   This replaces the R/tmap map from the earlier Quarto draft, so no R build step is needed. */
(function () {
  var box = document.getElementById('partner-map');
  if (!box) return;
  var partners = (window.YAP && YAP.partners) || [];

  // Status → colour: the five international stages and their colours are in data/stages.js
  var STAGES = (window.YAP && YAP.stages && YAP.stages.intl) || [];
  function colorOf(status) { return YAP.stageColor ? YAP.stageColor(STAGES, status) : '#314D9E'; }
  function stageOf(status) { return (YAP.stageAliases && YAP.stageAliases[status]) || status || 'Exploring'; }
  var LAND = '#DCDDE5';

  // Spellings people often use → the name in the map data
  var ALIAS = {
    'united states': 'united states of america', 'usa': 'united states of america', 'us': 'united states of america',
    'uk': 'united kingdom', 'great britain': 'united kingdom', 'england': 'united kingdom', 'scotland': 'united kingdom', 'wales': 'united kingdom',
    'czech republic': 'czechia', 'south korea': 'south korea', 'republic of korea': 'south korea',
    'ivory coast': "côte d'ivoire", 'turkey': 'turkey', 'türkiye': 'turkey', 'north macedonia': 'macedonia',
    'swaziland': 'eswatini', 'bosnia and herzegovina': 'bosnia and herz.', 'dominican republic': 'dominican rep.',
    'democratic republic of the congo': 'dem. rep. congo', 'central african republic': 'central african rep.'
  };
  function key(name) { var k = String(name || '').trim().toLowerCase(); return ALIAS[k] || k; }

  var byName = {};
  partners.forEach(function (p) { byName[key(p.country)] = p; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  // ----- Directory cards (also the accessible, no-JavaScript-map version of the map) -----
  var list = document.getElementById('partner-list');
  if (list) {
    if (!partners.length) {
      list.innerHTML = '<p>Partner countries will appear here as they join.</p>';
    } else {
      list.innerHTML = partners.slice().sort(function (a, b) { return a.country.localeCompare(b.country); }).map(function (p) {
        var c = colorOf(p.status);
        return '<div class="partner-card" style="border-top-color:' + c + '">' +
          '<p class="meta">' + esc(stageOf(p.status)) + '</p>' +
          '<h3>' + (p.page ? '<a href="' + esc(p.page) + '">' + esc(p.country) + '</a>' : esc(p.country)) + '</h3>' +
          (p.institution ? '<p>' + esc(p.institution) + '</p>' : '') +
          (p.contact ? '<p class="small">Lead: ' + esc(p.contact) + '</p>' : '') +
          (p.languages && p.languages.length ? '<p class="small">Language: ' + esc(p.languages.join(', ')) + '</p>' : '') +
          '</div>';
      }).join('');
    }
  }

  // ----- Map key, built from the stage list -----
  var legend = document.getElementById('partner-legend');
  if (legend && STAGES.length) {
    legend.innerHTML = STAGES.map(function (st) { return '<li><i style="background:' + colorOf(st.name) + '"></i>' + esc(st.name) + '</li>'; }).join('');
  }

  // ----- The map -----
  function load(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  var tip = document.createElement('div'); tip.className = 'map-tip'; tip.hidden = true; box.appendChild(tip);

  Promise.all([
    load('https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js'),
    load('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js')
  ]).then(function () {
    return fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json').then(function (r) { return r.json(); });
  }).then(function (world) {
    var land = topojson.feature(world, world.objects.countries).features
      .filter(function (f) { return f.properties.name !== 'Antarctica'; });
    var found = {};
    var svg = d3.select(box).insert('svg', ':first-child').attr('role', 'img')
      .attr('aria-label', 'World map of YAP partner countries: ' + (partners.map(function (p) { return p.country; }).join(', ') || 'none yet'));
    var g = svg.append('g');

    function draw() {
      var W = box.clientWidth, H = Math.round(W * 0.5);
      svg.attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', W).attr('height', H);
      var proj = d3.geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features: land });
      var path = d3.geoPath(proj);
      var sel = g.selectAll('path').data(land);
      sel.enter().append('path').merge(sel)
        .attr('d', path)
        .attr('fill', function (f) {
          var p = byName[f.properties.name.toLowerCase()];
          if (p) { found[f.properties.name.toLowerCase()] = 1; return colorOf(p.status); }
          return LAND;
        })
        .attr('stroke', '#fff').attr('stroke-width', 0.5)
        .on('mousemove', function (ev, f) {
          var p = byName[f.properties.name.toLowerCase()];
          if (!p) { tip.hidden = true; return; }
          tip.innerHTML = '<strong>' + esc(p.country) + '</strong>' + (p.institution ? '<br>' + esc(p.institution) : '') + '<br><span>' + esc(stageOf(p.status)) + '</span>';
          var r = box.getBoundingClientRect();
          tip.style.left = (ev.clientX - r.left + 12) + 'px'; tip.style.top = (ev.clientY - r.top + 12) + 'px'; tip.hidden = false;
        })
        .on('mouseleave', function () { tip.hidden = true; });
    }
    draw();
    var ro = new ResizeObserver(draw); ro.observe(box);
    box.classList.add('ready');
    // Help whoever edits data/partners.js: list countries the map couldn't match.
    Object.keys(byName).forEach(function (k) { if (!found[k]) console.warn('Partner map: no country called "' + byName[k].country + '". Check the spelling in data/partners.js.'); });
  }).catch(function () {
    box.classList.add('failed');
  });
})();
