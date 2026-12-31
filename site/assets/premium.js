// The Brand's Amma — shared motion layer: header, services dropdown, reveals, gallery, counters, transitions, cursor.
(function () {
  window.__pr = true;
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = matchMedia('(min-width: 901px)');
  var header = document.querySelector('header.nav, header.top');
  setTimeout(function () { root.classList.add('pt-done'); }, 1200); // never leave the entrance curtain up

  /* ---------- Header: glass on scroll, hide on scroll down, progress line ---------- */
  var prog;
  if (header) {
    prog = document.createElement('div');
    prog.className = 'prog';
    header.appendChild(prog);
  }
  var lastY = scrollY;

  /* ---------- Services dropdown ---------- */
  document.querySelectorAll('header .dd').forEach(function (dd) {
    var btn = dd.querySelector('.dd-btn'), t;
    function set(open) {
      clearTimeout(t);
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      if (open && header) header.classList.remove('is-hidden');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('open')); });
    dd.addEventListener('mouseenter', function () { if (desktop.matches) set(true); });
    dd.addEventListener('mouseleave', function () { if (desktop.matches) { clearTimeout(t); t = setTimeout(function () { set(false); }, 200); } });
    dd.addEventListener('focusout', function (e) { if (desktop.matches && !dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('open')) { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    desktop.addEventListener('change', function () { set(false); });
  });

  /* ---------- Reveals: IntersectionObserver + time-based transitions ---------- */
  var SEL = '.rv, .sec > *, .big, .lc .bl, .rc .bl, .zoom, .card, .spec > *, .sf-brand, .sf-cta, .sf-cols > *, .rm-list li';
  var targets = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) { return !el.closest('header'); });
  function finish(el) { el.classList.add('done'); el.classList.remove('in'); }
  function show(el) {
    if (el.classList.contains('in') || el.classList.contains('done')) return;
    el.classList.add('in');
    setTimeout(function () { finish(el); }, 1300 + (parseFloat(el.style.getPropertyValue('--dl')) || 0) * 1000);
  }
  // stagger siblings (cards, spec rows, footer columns)
  targets.forEach(function (el) {
    var p = el.parentElement, sib = [].filter.call(p.children, function (c) { return targets.indexOf(c) > -1; });
    var i = sib.indexOf(el);
    if (sib.length > 1 && i > 0) el.style.setProperty('--dl', Math.min(i, 6) * 0.08 + 's');
  });
  var io = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 }) : null;
  targets.forEach(function (el) { if (io) io.observe(el); else finish(el); });
  // backup for very fast scrolling: anything already above the fold line gets shown
  var pending = io ? targets.slice() : [];
  function sweep() {
    if (!pending.length) return;
    var lim = innerHeight * 0.95;
    pending = pending.filter(function (el) {
      if (el.classList.contains('in') || el.classList.contains('done')) return false;
      if (el.getBoundingClientRect().top < lim) { show(el); io.unobserve(el); return false; }
      return true;
    });
  }

  // "on" observers for decorative extras (label lines, roadmap pins)
  var io2 = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(e.target.dataset.on || 'on'); io2.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 }) : null;
  document.querySelectorAll('section > .lb, .sx > .lb, .sc > .lb').forEach(function (el) {
    if (el.children.length || el.closest('header, footer')) return;
    el.classList.add('pr-line');
    if (io2) io2.observe(el); else el.classList.add('on');
  });
  var rm = document.querySelector('.rm-wrap');
  if (rm) {
    rm.querySelectorAll('.pin-l').forEach(function (p, i) { p.style.setProperty('--dl', 0.2 + i * 0.1 + 's'); });
    rm.dataset.on = 'pins';
    if (io2) io2.observe(rm); else rm.classList.add('pins');
  }

  /* ---------- Service-page gallery: tiles fly out, featured work grows ---------- */
  var gals = [].slice.call(document.querySelectorAll('.gal'));
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  function gallery() {
    gals.forEach(function (g) {
      var r = g.getBoundingClientRect(), total = r.height + innerHeight;
      var p = clamp((innerHeight - r.top) / total); // 0 → entering, 1 → gone
      g.style.setProperty('--o', ease(clamp((p - 0.34) / 0.26)).toFixed(3));
      g.style.setProperty('--a', ease(clamp((p - 0.36) / 0.30)).toFixed(3));
      g.style.setProperty('--c', ease(clamp((p - 0.58) / 0.08)).toFixed(3));
    });
  }
  if (reduce) gals.forEach(function (g) { g.style.setProperty('--a', 1); g.style.setProperty('--o', 1); g.style.setProperty('--c', 1); });

  /* ---------- One scroll loop for everything ---------- */
  var ticking = false;
  function frame() {
    var y = scrollY, max = root.scrollHeight - innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      var busy = header.querySelector('.dd.open, .links.open');
      if (!busy && y > 360 && y > lastY + 6) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 360) header.classList.remove('is-hidden');
      prog.style.setProperty('--p', max > 0 ? Math.min(1, y / max) : 0);
    }
    lastY = y;
    if (!reduce) gallery();
    sweep();
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } });
  frame();

  /* ---------- Count-up numbers ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var m = el.textContent.match(/^(\D*)([\d.,]+)(.*)$/);
    if (!m || reduce || !('IntersectionObserver' in window)) return;
    var pre = m[1], num = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, post = m[3], final = pre + m[2] + post;
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now(), dur = 1500;
      setTimeout(function () { el.textContent = final; }, dur + 300);
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = k < 1 ? pre + (num * e).toFixed(dec) + post : final;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.5 });
    o.observe(el);
  });

  /* ---------- Footer headline: hoverable words ---------- */
  document.querySelectorAll('.sf-big').forEach(function (p) {
    p.innerHTML = p.innerHTML.split(/(<br\s*\/?>)/i).map(function (part) {
      return /^<br/i.test(part) ? part : part.split(' ').map(function (w) { return w ? '<span class="w">' + w + '</span>' : ''; }).join(' ');
    }).join('');
  });

  /* ---------- Page-to-page curtain ---------- */
  if (!reduce) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || !/\.html?$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      var c = document.createElement('div');
      c.className = 'pt-go';
      document.body.appendChild(c);
      setTimeout(function () { location.href = url.href; }, 380);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) document.querySelectorAll('.pt-go').forEach(function (c) { c.remove(); }); });
  }

  /* ---------- Cursor ring (mouse only) ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var cur = document.createElement('div');
    cur.className = 'cur';
    document.body.appendChild(cur);
    var x = 0, y = 0, cx = 0, cy = 0, running = false;
    function loop() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(x - cx) > 0.3 || Math.abs(y - cy) > 0.3) requestAnimationFrame(loop); else running = false;
    }
    addEventListener('mousemove', function (e) {
      if (!cur.classList.contains('on')) { cx = e.clientX; cy = e.clientY; }
      x = e.clientX; y = e.clientY; cur.classList.add('on');
      var t = e.target;
      cur.classList.toggle('big', !!t.closest('a, button, label, summary, input, textarea, select'));
      cur.classList.toggle('dark', !!t.closest('.sf, .fin, .hero, .mono, .gal, .mg-f'));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
  }
})();
