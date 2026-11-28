// Floss and Flora: shared page behaviour.

// Videos that have a companion notes page on this site. Add a line here when a new notes page is published.
var NOTES = {
  '5wKFfNAZL5s': { url: '/videos/bad-breath/', dur: '20:47',
    blurb: 'The common causes of bad breath and how to treat them, from alcohol-free mouthwash to grapes to your trusty floss.' },
  'BW6_1fEB9Fs': { url: '/videos/nighttime-teeth-grinding/', dur: '19:14',
    blurb: "Clenching and grinding are easy to miss. Here's how to spot the signs, what it can cost you, and what to do about it." },
  'ANbw_RXVAdI': { url: '/videos/bleeding-gums-heart-attack/', dur: '12:33',
    blurb: "What your gums may be signaling about your cardiovascular health, and why it's worth paying attention." }
};

var PLAY_ICON = '<svg class="play" viewBox="0 0 68 48" aria-hidden="true"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3S12.8.3 7.5 1.7a8.5 8.5 0 0 0-6 6C0 13 0 24 0 24s0 11 1.5 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C68 35 68 24 68 24s0-11-1.5-16.3z" fill="#c4302b"/><path d="M27 34V14l18 10z" fill="#fff"/></svg>';

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function videoCard(v) {
  var n = NOTES[v.id];
  var title = esc(v.title);
  var blurb = esc(n ? n.blurb : v.description || '');
  var heading = n ? '<a href="' + n.url + '">' + title + '</a>' : title;
  var link = n
    ? '<a class="notes" href="' + n.url + '">Read the video notes →</a>'
    : '<a class="notes" href="https://www.youtube.com/watch?v=' + esc(v.id) + '" target="_blank" rel="noopener">Watch on YouTube →</a>';
  return '<article class="video">' +
    '<button class="player" data-id="' + esc(v.id) + '" aria-label="Play: ' + title + '">' +
      '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="" loading="lazy">' + PLAY_ICON +
      (n ? '<span class="dur">' + n.dur + '</span>' : '') +
    '</button>' +
    '<div class="meta"><h3>' + heading + '</h3><p>' + blurb + '</p>' + link + '</div>' +
  '</article>';
}

// Click-to-play: swap the thumbnail for the real player only when asked.
document.addEventListener('click', function (e) {
  var btn = e.target.closest && e.target.closest('button.player');
  if (!btn || btn.dataset.playing) return;
  btn.dataset.playing = '1';
  btn.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(btn.dataset.id) +
    '?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  btn.style.cursor = 'default';
  if (window.gtag) gtag('event', 'video_play', { video_id: btn.dataset.id });
});

// Homepage: replace the built-in cards with the channel's live upload list.
// If the feed can't be reached, the cards already in the page stay as they are.
(function () {
  var list = document.querySelector('[data-feed]');
  if (!list || !window.fetch) return;
  var max = Number(list.dataset.feed) || 6;
  fetch('/api/videos')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var vids = (data.videos || []).filter(function (v) { return v.id && v.title; }).slice(0, max);
      if (vids.length) list.innerHTML = vids.map(videoCard).join('');
    })
    .catch(function () {});
})();

// Checklists: remember ticks on this device; self-checks also show a tally.
document.querySelectorAll('.checklist').forEach(function (box) {
  var key = 'ff:' + location.pathname + ':' + (box.id || 'list');
  var inputs = box.querySelectorAll('input[type=checkbox]');
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
  inputs.forEach(function (input, i) { input.checked = saved.indexOf(i) !== -1; });

  var out = box.parentNode.querySelector('.check-result');
  function update() {
    var on = [];
    inputs.forEach(function (input, i) { if (input.checked) on.push(i); });
    try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) {}
    if (!out) return;
    if (box.classList.contains('selfcheck')) {
      out.innerHTML = on.length === 0 ? 'Tick any that sound familiar.'
        : '<strong>' + on.length + ' of ' + inputs.length + ' sound familiar.</strong> ' + out.dataset.some;
    } else {
      out.textContent = on.length + ' of ' + inputs.length + ' done';
    }
  }
  inputs.forEach(function (input) { input.addEventListener('change', update); });
  update();
});

var yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();
