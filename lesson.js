/* Lesson page: tap-to-hear terms, favourite ways, teach-back ticks, cat games (feed / detective / paw match / label). No network, localStorage only. */
(function () {
  var LS = 'bio11.lesson.' + (location.pathname.split('/').pop() || 'x');
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} }
  var S = load(); S.fish = S.fish || 0; S.fav = S.fav || {}; S.tb = S.tb || {}; S.seen = S.seen || {};
  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function zhOn() { return document.documentElement.getAttribute('data-lang') !== 'en'; }

  /* ---------- sound ---------- */
  var SAY = {}; var sayEl = $('#lesson-say'); if (sayEl) SAY = JSON.parse(sayEl.textContent);
  var player = new Audio();
  function play(src) { try { player.pause(); player.src = src; player.currentTime = 0; player.play(); } catch (e) {} }
  function sfx(ok) {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return; var c = sfx.c || (sfx.c = new C());
      var o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination);
      o.frequency.value = ok ? 880 : 220; o.type = ok ? 'sine' : 'triangle'; g.gain.value = .06;
      o.start(); if (ok) o.frequency.setValueAtTime(1320, c.currentTime + .08); o.stop(c.currentTime + (ok ? .18 : .25));
    } catch (e) {}
  }
  var MEMO = {}; var memoEl = $('#lesson-memo'); if (memoEl) MEMO = JSON.parse(memoEl.textContent);
  var chip = null, chipT = 0;
  function showChip(k) {
    var m = MEMO[k]; if (!m) return;
    if (!chip) { chip = document.createElement('div'); chip.className = 'memochip'; chip.setAttribute('role', 'region'); chip.setAttribute('aria-label', 'Memory talk'); document.body.appendChild(chip); }
    var zl = zhOn() ? '中文' : 'ZH';
    chip.innerHTML = '<span class="mc-t">🧠 <b></b></span>' + (m.en ? '<button type="button" data-memo="en">▶ EN</button>' : '') + (m.zh ? '<button type="button" data-memo="zh">▶ ' + zl + '</button>' : '') + '<button type="button" class="mc-x" aria-label="Close">✕</button>';
    $('b', chip).textContent = k; chip.dataset.k = k; chip.classList.add('on');
    clearTimeout(chipT); chipT = setTimeout(function () { chip.classList.remove('on'); }, 12000);
  }
  document.addEventListener('click', function (e) {
    var mb = e.target.closest('.memochip button'); if (mb) {
      if (mb.classList.contains('mc-x')) { chip.classList.remove('on'); return; }
      var m = MEMO[chip.dataset.k]; play(m[mb.getAttribute('data-memo')]); clearTimeout(chipT); chipT = setTimeout(function () { chip.classList.remove('on'); }, 40000); return;
    }
    var w = e.target.closest('[data-w], [data-say]'); if (!w) return;
    var k = w.getAttribute('data-w') || w.getAttribute('data-say');
    if (w.hasAttribute('data-w') && SAY[k]) { e.preventDefault(); play(SAY[k]); w.classList.add('pl'); setTimeout(function () { w.classList.remove('pl'); }, 600); }
    showChip(k);
  });
  /* wrap known terms inside English text so every word on the page can be heard */
  var terms = Object.keys(SAY).sort(function (a, b) { return b.length - a.length; });
  var re = terms.length ? new RegExp('\\b(' + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\b', 'gi') : null;
  var lower = {}; terms.forEach(function (t) { lower[t.toLowerCase()] = t; });
  function wrap(root) {
    if (!re) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode; if (!p || p.closest('button,a,script,style,svg,[data-w],.zh,textarea,audio,video')) return NodeFilter.FILTER_REJECT;
        re.lastIndex = 0; return re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var f = document.createDocumentFragment(), s = n.nodeValue, last = 0; re.lastIndex = 0; var m;
      while ((m = re.exec(s))) {
        f.appendChild(document.createTextNode(s.slice(last, m.index)));
        var b = document.createElement('span'); b.className = 'tw'; b.setAttribute('data-w', lower[m[0].toLowerCase()]); b.setAttribute('role', 'button'); b.tabIndex = 0;
        b.title = 'Tap to hear'; b.textContent = m[0]; f.appendChild(b); last = m.index + m[0].length;
      }
      f.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(f, n);
    });
  }
  $$('.gpts, .story, .cmp, .lslide, .tq, .anim figcaption, .gtxt').forEach(wrap);
  new MutationObserver(function (ms) { ms.forEach(function (m) { $$('.lslide, .bt-back', m.target).forEach(function (x) { if (!x.dataset.wr) { x.dataset.wr = 1; wrap(x); } }); }); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-w]')) { e.preventDefault(); e.target.click(); } });

  /* ---------- level folds: open the fold that holds a linked section ---------- */
  function openHash() { var id = location.hash.slice(1); if (!id) return; var t = document.getElementById(id); if (!t) return; var d = t.closest('details'); if (d && !d.open) { d.open = true; } if (t.tagName === 'DETAILS') t.open = true; setTimeout(function () { t.scrollIntoView(); }, 30); }
  window.addEventListener('hashchange', openHash); openHash();

  /* ---------- favourite ways ---------- */
  function paintFav() {
    $$('[data-fav]').forEach(function (b) { var on = !!S.fav[b.getAttribute('data-fav')]; b.classList.toggle('on', on); b.firstChild.nodeValue = on ? '★ ' : '☆ '; });
    var box = $('.modes'); if (!box) return;
    var cells = $$('.mode', box);
    cells.forEach(function (c) { var k = c.getAttribute('data-mode'); c.classList.toggle('fav', !!S.fav[k]); $('.mfav', c).textContent = S.fav[k] ? '★' : (S.seen[k] ? '✓' : ''); });
    cells.sort(function (a, b) { return (S.fav[b.dataset.mode] ? 1 : 0) - (S.fav[a.dataset.mode] ? 1 : 0); }).forEach(function (c) { box.appendChild(c); });
    var n = Object.keys(S.fav).filter(function (k) { return S.fav[k]; }).length, t = $('#tried');
    if (t) t.innerHTML = n ? ('<span class="en" lang="en">Your ways: ' + n + ' marked ★</span><span class="zh" lang="zh-Hans">你标记了 ' + n + ' 种适合的方式 ★</span>') : '';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fav]'); if (!b) return; var k = b.getAttribute('data-fav'); S.fav[k] = !S.fav[k]; save(S); paintFav();
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { S.seen[x.target.id] = 1; save(S); paintFav(); } }); }, { threshold: .25 });
    ['listen', 'watch', 'look', 'story', 'practice', 'games', 'teach', 'compare'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
  paintFav();

  /* ---------- teach back ---------- */
  $$('[data-tb]').forEach(function (c, i) { c.checked = !!S.tb[i]; c.addEventListener('change', function () { S.tb[i] = c.checked; save(S); }); });

  /* ---------- cats ---------- */
  var gd = $('#lesson-game-data'); if (!gd) return; var G = null;
  fetch(gd.getAttribute('data-src')).then(function (r) { return r.json(); }).then(function (d) { G = d; games(); });
  function games() {
  var STICK = [[10, '😺'], [25, '😸'], [50, '😻'], [80, '🦁'], [120, '👑']];
  var CATS = ['🐱', '😺', '😸', '😻', '🦁'];
  function paintFish() {
    $('#fish').textContent = S.fish;
    $('#stickers').textContent = STICK.filter(function (s) { return S.fish >= s[0]; }).map(function (s) { return s[1]; }).join(' ');
    var lvl = STICK.filter(function (s) { return S.fish >= s[0]; }).length; $('#catface').textContent = CATS[Math.min(lvl, CATS.length - 1)];
  }
  function fish(n) {
    var before = STICK.filter(function (s) { return S.fish >= s[0]; }).length;
    S.fish += n; save(S); paintFish(); var cf = $('#catface'); cf.classList.remove('hop'); void cf.offsetWidth; cf.classList.add('hop');
    var after = STICK.filter(function (s) { return S.fish >= s[0]; }).length;
    if (after > before) toast(STICK[after - 1][1] + ' New sticker! 新贴纸！');
  }
  function toast(t) { var d = document.createElement('div'); d.className = 'ctoast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bi(en, zh) { return '<span class="en" lang="en">' + en + '</span><span class="zh" lang="zh-Hans">' + zh + '</span>'; }
  paintFish();
  $$('.gtabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.gtabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('.game').forEach(function (g) { g.hidden = g.id !== 'g-' + b.dataset.g; });
      start[b.dataset.g]();
    });
  });

  /* 1. Feed the cat: 10 random questions, the cat's bowl fills */
  function feed() {
    var box = $('#g-feed'), qs = shuffle(G.quiz).slice(0, 10), i = 0, right = 0;
    function show() {
      if (i >= qs.length) {
        box.innerHTML = '<div class="gend"><div class="bigcat">' + (right >= 8 ? '😻' : right >= 5 ? '😺' : '🙀') + '</div><p>' +
          bi('The cat ate ' + right + ' of 10 fish!', '猫猫吃了 ' + right + ' / 10 条小鱼！') + '</p><button type="button" class="gbtn" id="feed-again">' + bi('Feed again', '再喂一次') + '</button></div>';
        $('#feed-again').onclick = feed; return;
      }
      var q = qs[i], order = shuffle([0, 1, 2, 3]);
      box.innerHTML = '<div class="bowl" aria-label="bowl">' + '🐟'.repeat(right) + '<span class="empty">' + '·'.repeat(10 - right) + '</span></div>' +
        '<p class="gq"><b>' + (i + 1) + '/10</b> ' + esc(q[0]) + '</p><div class="gopts">' +
        order.map(function (k) { return '<button type="button" class="gopt" data-k="' + k + '">' + esc(q[1][k]) + '</button>'; }).join('') + '</div><p class="gwhy" aria-live="polite"></p>';
      $$('.gopt', box).forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.k, ok = k === q[2], w = q[3].split('|');
          $$('.gopt', box).forEach(function (x) { x.disabled = true; if (+x.dataset.k === q[2]) x.classList.add('ok'); });
          if (ok) { right++; fish(1); sfx(true); } else { b.classList.add('no'); sfx(false); }
          $('.gwhy', box).innerHTML = (ok ? '😸 ' : '🙀 ') + bi(esc(w[0]), esc(w[1] || '')) + ' <button type="button" class="gbtn" id="nx">' + bi('Next →', '下一题 →') + '</button>';
          $('#nx').onclick = function () { i++; show(); }; $('#nx').focus();
        };
      });
    }
    show();
  }

  /* 2. Cat detective: which worm does the clue belong to? */
  function detective() {
    var box = $('#g-detective'), clues = shuffle(G.sort), i = 0, right = 0;
    var NAMES = { O: ['Earthworm', '蚯蚓', 'Oligochaeta'], P: ['Sandworm', '沙蚕', 'Polychaeta'], H: ['Leech', '水蛭', 'Hirudinea'], A: ['All three!', '三个都有！', 'Annelida'] };
    function show() {
      if (i >= clues.length) {
        box.innerHTML = '<div class="gend"><div class="bigcat">🕵️🐱</div><p>' + bi('Case closed: ' + right + '/' + clues.length + ' clues solved.', '破案啦：' + right + '/' + clues.length + ' 条线索答对。') +
          '</p><button type="button" class="gbtn" id="det-again">' + bi('New case', '新案子') + '</button></div>'; $('#det-again').onclick = detective; return;
      }
      var c = clues[i];
      box.innerHTML = '<p class="gq">🕵️🐱 ' + bi('Detective Mochi found a clue. Whose is it?', '侦探猫麻薯找到一条线索。是谁的？') + ' <small>' + (i + 1) + '/' + clues.length + '</small></p>' +
        '<p class="clue">🔎 “' + esc(c[0]) + '”</p><div class="suspects">' + ['O', 'P', 'H', 'A'].map(function (k) {
          return '<button type="button" class="sus" data-k="' + k + '"><span>' + { O: '🪱', P: '🌊', H: '🩸', A: '💍' }[k] + '</span><b>' + bi(NAMES[k][0], NAMES[k][1]) + '</b><small>' + NAMES[k][2] + '</small></button>';
        }).join('') + '</div><p class="gwhy" aria-live="polite"></p>';
      $$('.sus', box).forEach(function (b) {
        b.onclick = function () {
          var ok = b.dataset.k === c[1]; $$('.sus', box).forEach(function (x) { x.disabled = true; if (x.dataset.k === c[1]) x.classList.add('ok'); });
          if (ok) { right++; fish(1); sfx(true); } else { b.classList.add('no'); sfx(false); }
          $('.gwhy', box).innerHTML = (ok ? '😸 ' + bi('Purr-fect!', '答对啦！') : '🙀 ' + bi('It was: ' + NAMES[c[1]][0], '答案是：' + NAMES[c[1]][1])) +
            ' <button type="button" class="gbtn" id="nx2">' + bi('Next →', '下一条 →') + '</button>';
          $('#nx2').onclick = function () { i++; show(); }; $('#nx2').focus();
        };
      });
    }
    show();
  }

  /* 3. Paw match: flip paw cards, pair a word root with its meaning */
  function paw() {
    var box = $('#g-paw'), ps = shuffle(G.pairs).slice(0, 6), cards = [], open = [], done = 0, tries = 0;
    ps.forEach(function (p, k) { cards.push({ k: k, t: p[0], r: 1 }); cards.push({ k: k, t: p[1], r: 0 }); });
    cards = shuffle(cards);
    box.innerHTML = '<p class="gq">🐾 ' + bi('Flip two paws: match each word root to its meaning.', '翻两张猫爪卡：把词根和意思配成对。') + '</p><div class="paws">' +
      cards.map(function (c, i) { return '<button type="button" class="pawc" data-i="' + i + '"><span class="back">🐾</span><span class="face' + (c.r ? ' root' : '') + '">' + esc(c.t) + '</span></button>'; }).join('') + '</div><p class="gwhy" aria-live="polite"></p>';
    $$('.pawc', box).forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains('up') || open.length === 2) return; b.classList.add('up'); open.push(b);
        if (open.length < 2) return; tries++;
        var a = cards[open[0].dataset.i], c = cards[open[1].dataset.i];
        if (a.k === c.k && a.r !== c.r) {
          open.forEach(function (x) { x.classList.add('got'); x.disabled = true; }); open = []; done++; fish(1); sfx(true);
          if (done === ps.length) $('.gwhy', box).innerHTML = '😻 ' + bi('All matched in ' + tries + ' tries!', tries + ' 次就全部配对！') + ' <button type="button" class="gbtn" id="pw">' + bi('Play again', '再玩一次') + '</button>', $('#pw').onclick = paw;
        } else { sfx(false); setTimeout(function () { open.forEach(function (x) { x.classList.remove('up'); }); open = []; }, 900); }
      };
    });
  }

  /* 4. Label for Kitty: tap the parts of the gut in order */
  function label() {
    var box = $('#g-label'), want = G.gut, step = 0, miss = 0;
    var svg = $('#look svg[aria-label^="Earthworm digestive"]');
    var opts = shuffle(want);
    function draw() {
      box.innerHTML = '<p class="gq">🏷️ ' + bi('Kitty is following a crumb through the earthworm. Tap the parts in order, mouth first.', '猫猫跟着一粒食物穿过蚯蚓。按顺序点出各部分，从口开始。') + '</p>' +
        '<div class="track">' + want.map(function (w, i) { return '<span class="tk' + (i < step ? ' done' : '') + '">' + (i < step ? w : (i + 1)) + '</span>'; }).join('<span class="ar">→</span>') + (step >= want.length ? '' : '<span class="kit">🐱</span>') + '</div>' +
        '<div class="gopts">' + opts.map(function (w) { return '<button type="button" class="gopt" data-w="' + w.toLowerCase() + '" data-g="' + esc(w) + '"' + (want.indexOf(w) < step ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>' +
        '<p class="gwhy" aria-live="polite">' + (step >= want.length ? '😻 ' + bi('Kitty made it to the end! Mistakes: ' + miss, '猫猫走到终点啦！错了 ' + miss + ' 次') + ' <button type="button" class="gbtn" id="lb">' + bi('Again', '再来') + '</button>' : bi('Hint: My Pet Eats Crunchy Granola In August', '提示：My Pet Eats Crunchy Granola In August')) + '</p>';
      if (step >= want.length) { $('#lb').onclick = label; return; }
      $$('.gopt', box).forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.dataset.g === want[step]) { step++; fish(1); sfx(true); draw(); } else { miss++; sfx(false); b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
        });
      });
    }
    draw();
  }
  var start = { feed: feed, detective: detective, paw: paw, label: label };
  feed();
  }
})();

// Copy-link buttons on the download strip (lesson page "Take it with you")
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.dl-copy'); if (!b) return;
  var u = b.getAttribute('data-copy'), done = function () { b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); }, 1500); };
  var pick = function () { var c = b.parentNode.querySelector('.dl-url'); if (!c) return; var r = document.createRange(); r.selectNodeContents(c); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, pick); else pick();
});
