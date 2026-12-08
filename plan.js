// Home-page plan (content/plan.yaml → bin/build.py plan_html): show the block for today's date, mark this week in the calendar,
// dim the weeks that are over, and keep the Sunday check-boxes per week on this device only (localStorage).
(function () {
  var t = new Date(), today = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  try { var q = new URLSearchParams(location.search).get('date'); if (q && /^\d{4}-\d\d-\d\d$/.test(q)) today = q; } catch (e) { }
  var inR = function (el) { return el.getAttribute('data-from') <= today && today <= el.getAttribute('data-to'); };
  var bodies = document.querySelectorAll('.pl-now-body'), shown = null, i;
  for (i = 0; i < bodies.length; i++) if (!shown && inR(bodies[i])) { bodies[i].hidden = false; shown = bodies[i]; }
  if (!shown && bodies.length) { bodies[0].hidden = false; shown = bodies[0]; }   // before the plan starts: the first week
  var rows = document.querySelectorAll('.pl-week');
  for (i = 0; i < rows.length; i++) {
    if (inR(rows[i])) { rows[i].classList.add('now'); rows[i].setAttribute('aria-current', 'date'); }
    else if (rows[i].getAttribute('data-to') < today) rows[i].classList.add('past');
  }
  var tick = document.querySelector('.pl-tick');
  if (tick && shown && shown.getAttribute('data-to') < '2099') {
    tick.hidden = false;
    var key = 'bio11.plan.' + shown.getAttribute('data-from'), st = {};
    try { st = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { }
    Array.prototype.forEach.call(tick.querySelectorAll('input[data-k]'), function (c) {
      c.checked = !!st[c.getAttribute('data-k')];
      c.addEventListener('change', function () { st[c.getAttribute('data-k')] = c.checked; try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { } });
    });
  }
})();
// Unit grid: tag the unit of this week ("This week") and the units already done (✓)
(function () {
  var now = document.querySelector('.pl-week.now'), u = now && now.getAttribute('data-u');
  if (u && now.classList.contains('pl-learn')) { var c = document.querySelector('.ugrid .ucard[data-u="' + u + '"]'); if (c) c.classList.add('u-now'); }
  Array.prototype.forEach.call(document.querySelectorAll('.pl-done a'), function (a) {
    var m = (a.getAttribute('href') || '').match(/unit-(u\d+)/); if (!m) return;
    var c = document.querySelector('.ugrid .ucard[data-u="' + m[1] + '"]'); if (c) c.classList.add('u-done');
  });
})();
