/* ================================================
   Writing Desk — releases.js
   Search, type chips and month filter for /releases/
   ================================================ */
(function () {
  'use strict';
  var bar = document.getElementById('rel-bar');
  if (!bar) return;
  bar.hidden = false;

  var q = document.getElementById('rel-q');
  var sel = document.getElementById('rel-month');
  var status = document.getElementById('rel-status');
  var empty = document.getElementById('rel-empty');
  var chips = Array.prototype.slice.call(bar.querySelectorAll('.rel-chip'));
  var months = Array.prototype.slice.call(document.querySelectorAll('.rel-month'));
  var type = 'all';

  function apply() {
    var term = q.value.trim().toLowerCase();
    var month = sel.value;
    var shown = 0;
    months.forEach(function (m) {
      var inMonth = !month || m.getAttribute('data-month') === month;
      var visible = 0;
      Array.prototype.forEach.call(m.querySelectorAll('.rel-entry'), function (e) {
        var ok = inMonth &&
          (type === 'all' || e.getAttribute('data-type') === type) &&
          (!term || e.getAttribute('data-search').indexOf(term) !== -1);
        e.hidden = !ok;
        if (ok) visible++;
      });
      m.hidden = visible === 0;
      shown += visible;
    });
    empty.hidden = shown !== 0;
    var filtered = term || month || type !== 'all';
    status.textContent = filtered
      ? (shown === 0 ? '' : 'Showing ' + shown + (shown === 1 ? ' update' : ' updates'))
      : '';
  }

  function setType(t) {
    type = t;
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-type') === t ? 'true' : 'false');
    });
    apply();
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () { setType(c.getAttribute('data-type')); });
  });
  q.addEventListener('input', apply);
  sel.addEventListener('change', function () {
    apply();
    if (sel.value && history.replaceState) {
      history.replaceState(null, '', '#' + sel.value);
      var target = document.getElementById(sel.value);
      if (target) target.scrollIntoView();
    } else if (history.replaceState) {
      history.replaceState(null, '', location.pathname);
    }
  });
  document.getElementById('rel-reset').addEventListener('click', function () {
    q.value = '';
    sel.value = '';
    setType('all');
  });

  // Landing on /releases/#november-2026 selects that month in the dropdown.
  var hash = decodeURIComponent(location.hash.replace('#', ''));
  if (hash) {
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === hash) { sel.value = hash; apply(); break; }
    }
  }
})();
