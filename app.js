/**
 * AL-OSTAZ  ·  app.js
 * ─────────────────────────────────────────────────────────
 * Modules:
 *  1. Utilities
 *  2. Page Loader
 *  3. Custom Cursor
 *  4. Hero Canvas (subtle floating particles)
 *  5. Active Nav on Scroll
 *  6. Nav Scroll Shadow
 *  7. Hamburger Menu
 *  8. Smooth Scroll
 *  9. Scroll Reveal
 * 10. Stat Counter
 * 11. Feature Row Tilt
 * 12. Magnetic Buttons
 * 13. Hero Arabic Text Parallax
 * ─────────────────────────────────────────────────────────
 */
'use strict';

/* ══════════════════════════════════════════════════════
   1. UTILITIES
   ══════════════════════════════════════════════════════ */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const onReady = fn => {
  if (document.readyState !== 'loading') fn();
  else document.addEventListener('DOMContentLoaded', fn);
};

/* ══════════════════════════════════════════════════════
   2. PAGE LOADER
   ══════════════════════════════════════════════════════ */
(function initLoader() {
  const loader = $('#loader');
  if (!loader) return;

  // Remove loader after animation completes (fill bar = .9s + .1s delay + small buffer)
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 1100);
  });

  // Fallback — never leave loader visible more than 3s
  setTimeout(() => loader.classList.add('done'), 3000);
})();

/* ══════════════════════════════════════════════════════
   3. CUSTOM CURSOR
   ══════════════════════════════════════════════════════ */
(function initCursor() {
  const dot  = $('#cd');
  const ring = $('#cr');
  if (!dot || window.matchMedia('(pointer: coarse)').matches) return;

  let mx = -200, my = -200;   // mouse target
  let rx = -200, ry = -200;   // ring current (lerped)

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener('mousedown', () => ring.classList.add('p'));
  document.addEventListener('mouseup',   () => ring.classList.remove('p'));

  // Interactive elements that grow the ring
  const HOVER_SEL = 'a, button, .fi, .tc, .cc, .abr-item, .hbs';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.add('h');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.remove('h');
  });

  (function loop() {
    dot.style.transform  = `translate(${mx - 4}px, ${my - 4}px)`;
    rx = lerp(rx, mx - 20, .13);
    ry = lerp(ry, my - 20, .13);
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  })();
})();

/* ══════════════════════════════════════════════════════
   4. HERO CANVAS — subtle floating dust particles
   ══════════════════════════════════════════════════════ */
(function initHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    const hero = canvas.parentElement;
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Create particles
  const COUNT = 55;
  const particles = Array.from({ length: COUNT }, () => ({
    x:  Math.random() * 2000,
    y:  Math.random() * 1200,
    vx: (Math.random() - .5) * .3,
    vy: (Math.random() - .5) * .25,
    r:  Math.random() * 1.2 + .3,
    a:  Math.random() * .18 + .03,
    red: Math.random() < .15,           // 15% are red-tinted
  }));

  let mouseX = W / 2, mouseY = H / 2;
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  }, { passive: true });

  (function draw() {
    ctx.clearRect(0, 0, W, H);

    const pdx = (mouseX - W / 2) * .00025;
    const pdy = (mouseY - H / 2) * .00025;

    for (const p of particles) {
      p.x += p.vx + pdx;
      p.y += p.vy + pdy;

      // Wrap around
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.red
        ? `rgba(232,0,29,${p.a})`
        : `rgba(13,13,13,${p.a})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  })();
})();

/* ══════════════════════════════════════════════════════
   5. ACTIVE NAV LINK ON SCROLL
   ══════════════════════════════════════════════════════ */
(function initActiveNav() {
  const navLinks = $$('[data-nav]', $('#nav'));
  const sections = navLinks
    .map(a => ({ a, el: $(`#${a.dataset.nav}`) }))
    .filter(o => o.el);

  if (!sections.length) return;

  function update() {
    const scrollY = window.scrollY + 80; // nav offset

    let current = sections[0].a;
    for (const { a, el } of sections) {
      if (el.offsetTop <= scrollY) current = a;
    }

    navLinks.forEach(a => a.classList.remove('active'));
    current.classList.add('active');
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ══════════════════════════════════════════════════════
   6. NAV SCROLL SHADOW
   ══════════════════════════════════════════════════════ */
(function initNavShadow() {
  const nav = $('#nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

/* ══════════════════════════════════════════════════════
   7. HAMBURGER MENU
   ══════════════════════════════════════════════════════ */
(function initHamburger() {
  const btn  = $('#nhbg');
  const menu = $('#mnav');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    btn.classList.toggle('o');
    menu.classList.toggle('o');
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      btn.classList.remove('o');
      menu.classList.remove('o');
    }
  });
})();

/* ══════════════════════════════════════════════════════
   8. SMOOTH SCROLL
   ══════════════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;

  const target = $(a.getAttribute('href'));
  if (!target) return;

  e.preventDefault();
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - 64,
    behavior: 'smooth',
  });

  // Close mobile nav
  $('#mnav')?.classList.remove('o');
  $('#nhbg')?.classList.remove('o');
});

/* ══════════════════════════════════════════════════════
   9. SCROLL REVEAL
   ══════════════════════════════════════════════════════ */
(function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = +(entry.target.dataset.delay || 0);
      setTimeout(() => entry.target.classList.add('on'), delay);
      io.unobserve(entry.target);
    });
  }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });

  $$('.rv').forEach(el => io.observe(el));
})();

/* ══════════════════════════════════════════════════════
   10. STAT COUNTER
   ══════════════════════════════════════════════════════ */
(function initCounters() {
  $$('[data-count]').forEach(el => {
    const target = +el.dataset.count;
    let fired = false;

    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || fired) return;
      fired = true;
      const t0  = performance.now();
      const dur = 900;

      (function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        const v = 1 - Math.pow(1 - p, 3);           // ease-out cubic
        el.textContent = Math.round(v * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      })(t0);
    }, { threshold: .5 }).observe(el);
  });
})();

/* ══════════════════════════════════════════════════════
   11. FEATURE ROW SUBTLE TILT
   ══════════════════════════════════════════════════════ */
(function initFeatureTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  $$('.fi').forEach(row => {
    row.addEventListener('mousemove', e => {
      const rect = row.getBoundingClientRect();
      const y = (e.clientY - rect.top) / rect.height - .5;
      row.style.transform = `perspective(1000px) rotateX(${-y * 2}deg)`;
    });
    row.addEventListener('mouseleave', () => {
      row.style.transform = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════
   12. MAGNETIC BUTTONS
   Buttons with class .mag get pulled toward cursor
   ══════════════════════════════════════════════════════ */
(function initMagnetic() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  $$('.mag').forEach(btn => {
    const STRENGTH = 0.3;
    let tx = 0, ty = 0;
    let raf = null;

    function tick() {
      tx = lerp(tx, 0, .12);
      ty = lerp(ty, 0, .12);
      btn.style.transform = `translate(${tx}px, ${ty}px)`;
      if (Math.abs(tx) > .2 || Math.abs(ty) > .2) raf = requestAnimationFrame(tick);
    }

    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      tx = (e.clientX - cx) * STRENGTH;
      ty = (e.clientY - cy) * STRENGTH;
      btn.style.transform = `translate(${tx}px, ${ty}px)`;
      cancelAnimationFrame(raf);
    });

    btn.addEventListener('mouseleave', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    });
  });
})();

/* ══════════════════════════════════════════════════════
   13. HERO ARABIC TEXT PARALLAX
   ══════════════════════════════════════════════════════ */
(function initArabicParallax() {
  const ar = $('.hero-ar');
  if (!ar) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY * .09;
    ar.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
  }, { passive: true });
})();

/* ══════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════ */
onReady(() => {
  document.getElementById('yr').textContent = new Date().getFullYear();
});
