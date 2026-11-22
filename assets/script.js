document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = 'Menu';
      });
    });
  }

  // Inner Corner: Men / Women tabs (open #women directly from a link)
  var tabs = document.querySelectorAll('.tab');
  if (tabs.length) {
    document.body.classList.add('js-tabs');
    function show(id) {
      tabs.forEach(function (t) {
        var on = t.dataset.tab === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var p = document.getElementById('panel-' + t.dataset.tab);
        if (p) p.hidden = !on;
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        show(t.dataset.tab);
        try { history.replaceState(null, '', '#' + t.dataset.tab); } catch (e) {}
      });
    });
    var start = (location.hash || '').slice(1);
    show(document.getElementById('panel-' + start) ? start : tabs[0].dataset.tab);
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
});
