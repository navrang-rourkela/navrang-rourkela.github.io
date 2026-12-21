/* ==========================================================================
   NAVRANG — Lightweight Awwwards-Style Motion & Interaction Engine
   Zero dependencies. Mobile-first. Respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.remove('no-js');

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Trigger hero entry animation immediately
    var hero = document.querySelector('.hero');
    if (hero) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          hero.classList.add('ready');
        });
      });
    }

    // 2. Sticky header elevation + hairline scroll progress bar
    var header = document.querySelector('.site-header');
    var progressBar = document.querySelector('.scroll-progress');
    function updateScroll() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle('scrolled', y > 24);
      }
      if (progressBar) {
        var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progressBar.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
      }
    }
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    // 3. Mobile full-screen editorial drawer
    var menuBtn = document.querySelector('.menu-btn');
    var drawer = document.querySelector('.drawer');
    var closeBtn = document.querySelector('.drawer-close');
    function setDrawer(open) {
      if (!drawer) return;
      drawer.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && closeBtn) closeBtn.focus();
    }
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
      if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
      drawer.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { setDrawer(false); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false);
      });
    }

    // 4. Scroll-triggered reveals (bulletproof IntersectionObserver + immediate viewport check + scroll fallback)
    var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal, .reveal-img'));
    function markIn(el) {
      el.classList.add('in');
      el.querySelectorAll('.reveal-img, .reveal').forEach(function (child) {
        child.classList.add('in');
      });
    }
    function checkVisible() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        if (rect.top < vh + 60 && rect.bottom > -60) {
          markIn(el);
        }
      });
    }
    if (revealEls.length) {
      if (prefersReduced || !('IntersectionObserver' in window)) {
        revealEls.forEach(markIn);
      } else {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              markIn(entry.target);
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.02, rootMargin: '60px 0px 60px 0px' });
        revealEls.forEach(function (el) { io.observe(el); });
        // Immediate check for above-the-fold elements + passive scroll safety net
        requestAnimationFrame(checkVisible);
        window.addEventListener('scroll', checkVisible, { passive: true });
      }
    }

    // 5. Subtle parallax on marked media (GPU transform only)
    var parallaxEls = prefersReduced ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    if (parallaxEls.length) {
      var ticking = false;
      function applyParallax() {
        var vh = window.innerHeight;
        parallaxEls.forEach(function (el) {
          var speed = parseFloat(el.getAttribute('data-parallax')) || 0.08;
          var rect = el.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          var center = rect.top + rect.height / 2 - vh / 2;
          var offset = Math.max(-28, Math.min(28, -center * speed));
          el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0) scale(1.06)';
        });
        ticking = false;
      }
      window.addEventListener('scroll', function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(applyParallax);
        }
      }, { passive: true });
      applyParallax();
    }

    // 6. Hero right-panel editorial crossfade slider with touch swipe
    var slides = document.querySelectorAll('.hero-slide');
    if (slides.length > 1) {
      var idx = 0;
      var numEl = document.querySelector('.hero-cur');
      var barEl = document.querySelector('.hero-bar i');
      var titleEl = document.querySelector('.hero-float-title');
      var subEl = document.querySelector('.hero-float-sub-label');
      var linkEl = document.querySelector('.hero-float-card');
      var timer = null;

      function restartBar() {
        if (!barEl || prefersReduced) return;
        barEl.classList.remove('running');
        void barEl.offsetWidth;
        barEl.classList.add('running');
      }

      function showSlide(n) {
        idx = (n + slides.length) % slides.length;
        slides.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
        var cur = slides[idx];
        if (numEl) numEl.textContent = '0' + (idx + 1);
        if (titleEl && cur.dataset.title) titleEl.textContent = cur.dataset.title;
        if (subEl && cur.dataset.sub) subEl.textContent = cur.dataset.sub;
        if (linkEl && cur.dataset.href) linkEl.setAttribute('href', cur.dataset.href);
        restartBar();
      }

      function startAuto() {
        if (prefersReduced) return;
        stopAuto();
        timer = setInterval(function () { showSlide(idx + 1); }, 6000);
      }
      function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }

      var prevBtn = document.querySelector('.hero-prev');
      var nextBtn = document.querySelector('.hero-next');
      if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(idx - 1); startAuto(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(idx + 1); startAuto(); });

      var rightPanel = document.querySelector('.hero-right');
      if (rightPanel) {
        rightPanel.addEventListener('mouseenter', stopAuto);
        rightPanel.addEventListener('mouseleave', startAuto);
        var startX = 0;
        rightPanel.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; stopAuto(); }, { passive: true });
        rightPanel.addEventListener('touchend', function (e) {
          var dx = e.changedTouches[0].clientX - startX;
          if (Math.abs(dx) > 45) showSlide(idx + (dx < 0 ? 1 : -1));
          startAuto();
        }, { passive: true });
      }
      showSlide(0);
      startAuto();
    }

    // 7. Inner Corner: Men / Women tabs (preserves #women direct links)
    var tabs = document.querySelectorAll('.tab');
    if (tabs.length) {
      document.body.classList.add('js-tabs');
      function showTab(id) {
        tabs.forEach(function (t) {
          var on = t.dataset.tab === id;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          var p = document.getElementById('panel-' + t.dataset.tab);
          if (p) {
            p.hidden = !on;
            if (on) {
              p.querySelectorAll('.reveal-img, .reveal').forEach(function (el) {
                el.classList.add('in');
              });
            }
          }
        });
      }
      tabs.forEach(function (t) {
        t.addEventListener('click', function () {
          showTab(t.dataset.tab);
          try { history.replaceState(null, '', '#' + t.dataset.tab); } catch (e) {}
        });
      });
      var startHash = (location.hash || '').slice(1);
      showTab(document.getElementById('panel-' + startHash) ? startHash : tabs[0].dataset.tab);
    }

    // 8. Editorial Lightbox for school uniform lookbooks
    var triggers = Array.prototype.slice.call(document.querySelectorAll('.look-trigger'));
    if (triggers.length) {
      var lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Uniform photo viewer');
      lb.innerHTML =
        '<button type="button" class="lb-close" aria-label="Close photo viewer">Close ✕</button>' +
        '<div class="lb-img-wrap"><img alt=""></div>' +
        '<div class="lb-bar">' +
          '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">‹</button>' +
          '<span class="lb-cap"></span>' +
          '<button type="button" class="lb-nav lb-next" aria-label="Next photo">›</button>' +
        '</div>';
      document.body.appendChild(lb);

      var lbImg = lb.querySelector('img');
      var lbCap = lb.querySelector('.lb-cap');
      var lbIdx = 0;

      function openLb(i) {
        lbIdx = (i + triggers.length) % triggers.length;
        var el = triggers[lbIdx];
        lbImg.src = el.dataset.full || el.querySelector('img').src;
        lbImg.alt = el.dataset.cap || '';
        lbCap.textContent = el.dataset.cap || '';
        lb.classList.add('open');
        document.body.classList.add('lb-open');
      }
      function closeLb() {
        lb.classList.remove('open');
        document.body.classList.remove('lb-open');
      }
      triggers.forEach(function (t, i) {
        t.addEventListener('click', function () { openLb(i); });
      });
      lb.querySelector('.lb-close').addEventListener('click', closeLb);
      lb.querySelector('.lb-prev').addEventListener('click', function () { openLb(lbIdx - 1); });
      lb.querySelector('.lb-next').addEventListener('click', function () { openLb(lbIdx + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') closeLb();
        if (e.key === 'ArrowLeft') openLb(lbIdx - 1);
        if (e.key === 'ArrowRight') openLb(lbIdx + 1);
      });
    }

    // 9. Dynamic year
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });
})();
