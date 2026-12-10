/* youthactivityprofile.org: small shared script. The site works without it;
   it adds the mobile menu, the YouTube embed and the lists read from /data. */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.year').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  // Mobile menu
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // YouTube embed: set data-youtube-id on the .video box to show the video
  document.querySelectorAll('.video[data-youtube-id]').forEach(function (box) {
    var id = box.getAttribute('data-youtube-id');
    if (!id) return;
    box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '" title="' + (box.getAttribute('data-title') || 'YAP video') +
      '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
  });

  var D = window.YAP || {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fmt(d) {
    var t = new Date(d + 'T12:00:00');
    return isNaN(t) ? esc(d) : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
  var today = new Date().toISOString().slice(0, 10);

  // Next webinar (the first upcoming one in data/webinars.js)
  var w = document.getElementById('next-webinar');
  if (w && D.webinars) {
    var next = D.webinars.filter(function (x) { return x.date >= today; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    if (next) {
      w.innerHTML = '<p class="meta">Next webinar</p><h3>' + esc(next.title) + '</h3>' +
        '<p><time datetime="' + esc(next.date) + '">' + fmt(next.date) + (next.time ? ' · ' + esc(next.time) : '') + '</time></p>' +
        (next.summary ? '<p>' + esc(next.summary) + '</p>' : '') +
        '<a class="btn btn-primary" href="' + esc(next.link || 'join/index.html#webinars') + '">Register</a>';
    }
  }

  // Latest news (newest three in data/news.js)
  var n = document.getElementById('news-list');
  if (n && D.news && D.news.length) {
    n.innerHTML = D.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 3).map(function (x) {
      return '<li><time datetime="' + esc(x.date) + '">' + fmt(x.date) + '</time>' +
        (x.link ? '<a href="' + esc(x.link) + '">' + esc(x.title) + '</a>' : esc(x.title)) + '</li>';
    }).join('');
  }
});
