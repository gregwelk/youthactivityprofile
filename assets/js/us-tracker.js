/* YAP Partnership map (U.S.): hidden preview page at us/tracker/.
   Reads data/us-partnership.csv: one line per school, district or partner that agreed to be shown.
   The GitHub Action in .github/workflows/partnership-map.yml keeps that file up to date from the join form.
   Add ?demo to the page address to see made-up example entries. */
(function () {
  var box = document.getElementById('us-map');
  if (!box) return;
  var D = window.YAP || {};
  var STAGES = (D.stages && D.stages.us) || [];
  var root = (document.querySelector('script[src$="us-tracker.js"]').getAttribute('src') || '').replace(/assets\/js\/us-tracker\.js$/, '');
  var demo = /[?&]demo\b/.test(location.search);

  var STATES = {AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',PR:'Puerto Rico'};

  var DEMO = [
    ['2026-12-01','Example Elementary School','School','Champion','Ames','Iowa','Implementing',''],
    ['2026-12-02','Example Middle School','School','Champion','Ankeny','Iowa','Piloting','Pat Example'],
    ['2026-12-03','Example Community School District','District','Ambassador','Des Moines','Iowa','Planning',''],
    ['2026-12-03','Example Intermediate School','School','Champion','Dallas','Georgia','Sustaining',''],
    ['2026-12-04','Example County Schools','District','Ambassador','Atlanta','Georgia','Implementing',''],
    ['2026-12-05','Example State University','Organization','Partner','Manhattan','Kansas','Exploring','Sam Example'],
    ['2026-12-06','Example Academy','School','Champion','Greeley','Colorado','Exploring',''],
    ['2026-12-07','Example Health Coalition','Organization','Partner','Harrisonburg','Virginia','Planning','']
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function parseCSV(text) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.join('').trim(); });
  }
  function toEntries(rows) {
    return rows.map(function (r) {
      return { date: r[0], name: r[1], type: r[2], role: r[3], city: r[4], state: STATES[r[5]] || r[5], stage: r[6], contact: r[7] };
    }).filter(function (e) { return e.name && e.state; });
  }

  var entries = [], filter = '';
  var note = document.getElementById('us-note');

  function shown() { return entries.filter(function (e) { return !filter || e.role === filter; }); }

  function renderBoard() {
    var list = shown();
    var board = document.getElementById('us-board');
    board.innerHTML = STAGES.map(function (st, i) {
      var items = list.filter(function (e) { return e.stage === st.name; })
        .sort(function (a, b) { return a.state.localeCompare(b.state) || a.name.localeCompare(b.name); });
      var c = D.stageColors[i];
      return '<section class="board-col"><h3 style="background:' + c + ';color:' + (i < 2 ? 'var(--ink)' : '#fff') + '">' +
        esc(st.name) + ' <em>(' + items.length + ')</em></h3><ul>' +
        (items.length ? items.map(function (e) {
          return '<li><span class="r">' + esc(e.role) + '</span><b>' + esc(e.name) + '</b>' +
            esc([e.city, e.state].filter(Boolean).join(', ')) +
            (e.contact ? '<br><small>Contact: ' + esc(e.contact) + '</small>' : '') + '</li>';
        }).join('') : '<li class="empty">None yet</li>') + '</ul></section>';
    }).join('');
    var states = {}; list.forEach(function (e) { states[e.state] = 1; });
    var count = function (r) { return list.filter(function (e) { return e.role === r; }).length; };
    document.getElementById('us-stats').innerHTML =
      '<li><b>' + count('Champion') + '</b>Champion schools</li>' +
      '<li><b>' + count('Ambassador') + '</b>Ambassador districts</li>' +
      '<li><b>' + count('Partner') + '</b>Partners</li>' +
      '<li><b>' + Object.keys(states).length + '</b>States</li>';
  }

  function shade(n) { return n === 0 ? '#DCDDE5' : n === 1 ? '#C3CBEA' : n < 5 ? '#7F93D1' : '#314D9E'; }
  var redrawMap = function () {};

  function load(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  var tip = document.createElement('div'); tip.className = 'map-tip'; tip.hidden = true; box.appendChild(tip);

  function startMap() {
    Promise.all([
      load('https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js'),
      load('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js')
    ]).then(function () {
      return fetch('https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json').then(function (r) { return r.json(); });
    }).then(function (us) {
      var states = topojson.feature(us, us.objects.states).features;
      var svg = d3.select(box).insert('svg', ':first-child').attr('role', 'img').attr('aria-label', 'Map of U.S. states with YAP Partnership members. The list below the map has the same information.');
      var g = svg.append('g');
      redrawMap = function () {
        var W = box.clientWidth, H = Math.round(W * 0.6);
        svg.attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', W).attr('height', H);
        var proj = d3.geoAlbersUsa().fitSize([W, H], { type: 'FeatureCollection', features: states });
        var path = d3.geoPath(proj);
        var list = shown();
        var sel = g.selectAll('path').data(states);
        sel.enter().append('path').merge(sel)
          .attr('d', path)
          .attr('fill', function (f) { return shade(list.filter(function (e) { return e.state === f.properties.name; }).length); })
          .attr('stroke', '#fff').attr('stroke-width', 0.8)
          .on('mousemove', function (ev, f) {
            var here = shown().filter(function (e) { return e.state === f.properties.name; });
            tip.innerHTML = '<strong>' + esc(f.properties.name) + '</strong>' + (here.length
              ? here.slice(0, 8).map(function (e) { return '<br>' + esc(e.name) + ' · <span>' + esc(e.stage) + '</span>'; }).join('') + (here.length > 8 ? '<br>and ' + (here.length - 8) + ' more' : '')
              : '<br>No members yet');
            var r = box.getBoundingClientRect();
            tip.style.left = Math.min(ev.clientX - r.left + 12, r.width - 250) + 'px'; tip.style.top = (ev.clientY - r.top + 12) + 'px'; tip.hidden = false;
          })
          .on('mouseleave', function () { tip.hidden = true; });
      };
      redrawMap();
      new ResizeObserver(redrawMap).observe(box);
      box.classList.add('ready');
    }).catch(function () { box.classList.add('failed'); });
  }

  document.querySelectorAll('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-role');
      document.querySelectorAll('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderBoard(); redrawMap();
    });
  });

  function show(list, msg) { entries = list; if (note) note.textContent = msg || ''; renderBoard(); redrawMap(); }

  startMap();
  if (demo) { show(toEntries(DEMO), 'Showing made-up example entries (demo mode). Remove ?demo from the address to see the real list.'); return; }
  fetch(root + 'data/us-partnership.csv', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw 0; return r.text(); })
    .then(function (t) {
      var list = toEntries(parseCSV(t).slice(1));
      show(list, list.length ? '' : 'No one has joined the map yet. Add ?demo to the address to preview it with example entries.');
    })
    .catch(function () { show([], 'The list could not load. (When you double-click the file on your computer, browsers block it: add ?demo to preview, or view the page on the test site.)'); });
})();
