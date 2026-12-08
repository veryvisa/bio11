/* Level decks (bin/deck.py): swipe/keys/buttons, narration drives the slides (chapters in #dk-ch), tap a term to hear it. localStorage only. */
(function () {
  var wrap = document.querySelector('.dk-wrap'); if (!wrap) return;
  var deck = wrap.querySelector('.dk-deck'), slides = [].slice.call(deck.querySelectorAll('.dk-slide')), n = slides.length;
  var KEY = 'bio11.deck.' + wrap.dataset.key, cur = 0, follow = true;
  var au = document.getElementById('dk-audio'), chEl = document.getElementById('dk-ch'), CH = chEl ? JSON.parse(chEl.textContent) : null;
  var pos = wrap.querySelector('.dk-pos'), bar = wrap.querySelector('.dk-prog i'), playB = wrap.querySelector('.dk-play'), rateB = wrap.querySelector('.dk-rate');
  if (/[?&]print\b/.test(location.search)) { wrap.querySelectorAll('.dk-recall details').forEach(function (d) { d.open = true; }); return; }
  function off(i) { return slides[i].offsetLeft - slides[0].offsetLeft; }
  function paint(i) {
    cur = i; pos.textContent = (i + 1) + ' / ' + n; bar.style.width = ((i + 1) / n * 100) + '%';
    slides.forEach(function (s, k) { s.classList.toggle('cur', k === i); });
    try { localStorage.setItem(KEY, String(i)); } catch (e) {}
    try { history.replaceState(null, '', '#s' + (i + 1)); } catch (e) {}
  }
  function go(i, fromAudio) {
    i = Math.max(0, Math.min(n - 1, i));
    deck.scrollTo({ left: off(i), behavior: fromAudio ? 'smooth' : 'smooth' });
    paint(i);
    if (!fromAudio && au && CH && !au.paused) { follow = false; au.currentTime = CH[i] + 0.01; setTimeout(function () { follow = true; }, 900); }
  }
  var st; deck.addEventListener('scroll', function () {
    clearTimeout(st); st = setTimeout(function () {
      var x = deck.scrollLeft, best = 0, bd = 1e9;
      slides.forEach(function (s, k) { var d = Math.abs(off(k) - x); if (d < bd) { bd = d; best = k; } });
      if (best !== cur) { paint(best); if (au && CH && !au.paused && follow && Math.abs(au.currentTime - CH[best]) > 2 && chapter(au.currentTime) !== best) { follow = false; au.currentTime = CH[best] + 0.01; setTimeout(function () { follow = true; }, 900); } }
    }, 120);
  }, { passive: true });
  wrap.querySelector('.dk-prev').addEventListener('click', function () { go(cur - 1); });
  wrap.querySelector('.dk-next').addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
    else if (e.key === ' ' && au && e.target === document.body) { e.preventDefault(); toggle(); }
  });
  function chapter(t) { var k = 0; for (var i = 0; i < CH.length; i++) if (t >= CH[i] - 0.05) k = i; return k; }
  function toggle() {
    if (!au) return;
    if (au.paused) { if (Math.abs(au.currentTime - CH[cur]) > 1 && chapter(au.currentTime) !== cur) au.currentTime = CH[cur] + 0.01; au.play(); } else au.pause();
  }
  if (au && CH) {
    playB.addEventListener('click', toggle);
    au.addEventListener('play', function () { playB.textContent = '❚❚'; playB.classList.add('on'); playB.setAttribute('aria-label', 'Pause'); });
    au.addEventListener('pause', function () { playB.textContent = '▶'; playB.classList.remove('on'); playB.setAttribute('aria-label', 'Play the narration'); });
    au.addEventListener('timeupdate', function () { if (!follow) return; var k = chapter(au.currentTime); if (k !== cur) go(k, true); });
    var rates = [1, 1.25, 1.5, 0.85], ri = 0;
    rateB.addEventListener('click', function () { ri = (ri + 1) % rates.length; au.playbackRate = rates[ri]; rateB.textContent = rates[ri] + '×'; });
  }
  /* tap a term to hear it */
  var SAY = {}; var se = document.getElementById('lesson-say'); if (se) SAY = JSON.parse(se.textContent);
  var sp = new Audio();
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-w]'); if (!b || !SAY[b.dataset.w]) return;
    var resume = au && !au.paused; if (resume) au.pause();
    sp.src = SAY[b.dataset.w]; sp.play(); b.classList.add('pl'); setTimeout(function () { b.classList.remove('pl'); }, 700);
  });
  var start = 0; var m = location.hash.match(/^#s(\d+)$/); if (m) start = +m[1] - 1; else { try { start = +localStorage.getItem(KEY) || 0; } catch (e) {} }
  window.addEventListener('hashchange', function () { var h = location.hash.match(/^#s(\d+)$/); if (h && +h[1] - 1 !== cur) go(+h[1] - 1); });
  requestAnimationFrame(function () { deck.style.scrollBehavior = 'auto'; deck.scrollLeft = off(Math.min(start, n - 1)); paint(Math.min(start, n - 1)); deck.style.scrollBehavior = ''; });
})();
