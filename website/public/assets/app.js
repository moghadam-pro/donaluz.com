/* donaluz — coming soon interactions (vanilla, no dependencies) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const body = document.body;
  body.classList.add('is-loading');

  /* ---------- preloader ---------- */
  const count = $('.loader__count');
  const loader = $('.loader');
  const minTime = reduce ? 0 : 1700;
  const t0 = performance.now();
  const imgReady = new Promise((res) => {
    const img = $('.stage__img');
    if (img.complete) return res();
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
    setTimeout(res, 5000);
  });
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  let shown = 0;
  (function tick() {
    const p = Math.min(1, (performance.now() - t0) / Math.max(minTime, 1));
    const target = Math.floor(p * 100);
    if (target > shown) { shown = target; count.textContent = String(shown).padStart(2, '0'); }
    if (p < 1) requestAnimationFrame(tick);
  })();
  Promise.all([imgReady, fontsReady, new Promise((r) => setTimeout(r, minTime))]).then(() => {
    count.textContent = '100';
    loader.classList.add('is-done');
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    setTimeout(() => loader.remove(), 1300);
    startTerminal();
  });

  /* ---------- pointer: cursor, luz light, parallax ---------- */
  const root = document.documentElement;
  const cursor = $('.cursor');
  const hero = $('.hero');
  const layers = $$('[data-depth]');
  const pointer = { x: innerWidth / 2, y: innerHeight * 0.4 };
  const smooth = { x: pointer.x, y: pointer.y };
  const cur = { x: pointer.x, y: pointer.y };
  let heroVisible = true;

  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

  // gentle idle drift on touch devices so the light still "breathes"
  let idle = 0;
  function loop() {
    if (!fine) {
      idle += 0.006;
      pointer.x = innerWidth * (0.5 + Math.sin(idle) * 0.25);
      pointer.y = innerHeight * (0.38 + Math.cos(idle * 0.8) * 0.08);
    }
    smooth.x += (pointer.x - smooth.x) * 0.08;
    smooth.y += (pointer.y - smooth.y) * 0.08;
    cur.x += (pointer.x - cur.x) * 0.25;
    cur.y += (pointer.y - cur.y) * 0.25;
    if (cursor) cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;

    if (heroVisible) {
      root.style.setProperty('--mx', smooth.x + 'px');
      root.style.setProperty('--my', smooth.y + 'px');
      const nx = smooth.x / innerWidth - 0.5;
      const ny = smooth.y / innerHeight - 0.5;
      for (const el of layers) {
        const d = parseFloat(el.dataset.depth);
        el.style.translate = `${(nx * d * 40).toFixed(2)}px ${(ny * d * 24).toFixed(2)}px`;
      }
    }
    requestAnimationFrame(loop);
  }
  if (!reduce) requestAnimationFrame(loop);

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  // cursor hover state + magnetic buttons
  if (fine && !reduce) {
    $$('a, button, [data-magnetic]').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
    });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.3;
        const y = (e.clientY - r.top - r.height / 2) * 0.4;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
        setTimeout(() => (el.style.transition = ''), 600);
      });
    });
  }

  /* ---------- 3D tilt (boarding pass + cards) ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transform = `rotateY(${(px - 0.5) * 10}deg) rotateX(${(0.5 - py) * 10}deg)`;
        el.style.setProperty('--gx', px * 100 + '%');
        el.style.setProperty('--gy', py * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- dust in the light (canvas) ---------- */
  const canvas = $('.dust');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, parts = [];
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 14000));
      parts = Array.from({ length: n }, () => spawn(true));
    };
    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.6 + 0.3,
      vy: -(Math.random() * 0.35 + 0.08),
      vx: (Math.random() - 0.5) * 0.15,
      ph: Math.random() * Math.PI * 2,
    });
    resize();
    addEventListener('resize', resize);
    (function draw() {
      if (heroVisible && !document.hidden) {
        ctx.clearRect(0, 0, w, h);
        const lx = smooth.x, ly = smooth.y;
        for (const p of parts) {
          p.ph += 0.02; p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * 0.15;
          if (p.y < -10) Object.assign(p, spawn(false));
          const dist = Math.hypot(p.x - lx, p.y - ly);
          const lit = Math.max(0, 1 - dist / 380); // glow brighter near the "luz"
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, ${200 + lit * 40 | 0}, ${150 + lit * 60 | 0}, ${0.18 + lit * 0.7})`;
          ctx.arc(p.x, p.y, p.r + lit * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- plane flying along the dashed path ---------- */
  const path = $('#flightPath');
  const plane = $('.plane');
  const svg = $('.flight');
  if (path && plane && !reduce) {
    const len = path.getTotalLength();
    let t = 0;
    (function fly() {
      if (heroVisible && body.classList.contains('is-ready')) {
        t = (t + 0.0011) % 1;
        const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), hr = hero.getBoundingClientRect();
        const sx = r.width / vb.width, sy = r.height / vb.height;
        const a = path.getPointAtLength(t * len), b = path.getPointAtLength(Math.min(len, t * len + 2));
        const ang = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 180 / Math.PI;
        const x = r.left - hr.left + a.x * sx, y = r.top - hr.top + a.y * sy;
        const fade = Math.sin(t * Math.PI);
        plane.style.opacity = (0.85 * fade).toFixed(3);
        plane.style.transform = `translate(${x - 9}px, ${y - 12}px) rotate(${ang}deg)`;
      }
      requestAnimationFrame(fly);
    })();
  }

  const onNav = () => body.classList.toggle('is-scrolled', scrollY > 60);
  addEventListener('scroll', onNav, { passive: true }); onNav();

  /* ---------- live Istanbul clock ---------- */
  const clock = $('.hero__clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tickClock = () => { if (clock) clock.textContent = 'IST ' + fmt.format(new Date()); };
  tickClock(); setInterval(tickClock, 1000);

  /* ---------- scroll reveals ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.18 });
  $$('.reveal-up').forEach((el) => { if (!el.closest('.hero')) io.observe(el); });

  /* ---------- terminal build log ---------- */
  function startTerminal() {
    const out = $('.term__body code');
    if (!out) return;
    const script = [
      ['p', '$ ', 'git clone don@luz:world.git'],
      ['mut', '', 'Cloning into \'world\'... done.'],
      ['p', '$ ', 'npm run explore -- --cities=∞'],
      ['ok', '✓ ', 'packed  2 engineers, 1 camera'],
      ['ok', '✓ ', 'linked  instagram  @donaluz_hs'],
      ['ok', '✓ ', 'linked  youtube    @donaluz_hs'],
      ['ok', '✓ ', 'domain  donaluz.com → cloudflare'],
      ['p', '$ ', 'npm run build:website'],
      ['bar', '', ''],
    ];
    let line = 0;
    const caret = '<span class="caret"></span>';
    let html = '';
    const typeLine = () => {
      if (line >= script.length) return;
      const [cls, pre, text] = script[line];
      if (cls === 'bar') return progress();
      let i = 0;
      const speed = cls === 'p' ? 38 : 12;
      const step = () => {
        i++;
        out.innerHTML = html + `<span class="${cls}">${pre}</span>${esc(text.slice(0, i))}${caret}`;
        if (i < text.length) setTimeout(step, reduce ? 0 : speed + Math.random() * 30);
        else {
          html += `<span class="${cls}">${pre}</span>${esc(text)}\n`;
          line++;
          setTimeout(typeLine, reduce ? 0 : cls === 'p' ? 420 : 180);
        }
      };
      step();
    };
    const progress = () => {
      let p = 0;
      const total = 22;
      const draw = () => {
        const fill = Math.round((p / 100) * total);
        out.innerHTML = html + `<span class="mut">building</span> [${'█'.repeat(fill)}${'░'.repeat(total - fill)}] ${p}%\n` +
          (p >= 87 ? `<span class="p">… </span>coming soon ${caret}` : caret);
        if (p < 87) { p += 1; setTimeout(draw, 45 + Math.random() * 90); }
      };
      draw();
    };
    // start typing when the terminal scrolls into view
    new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { obs.disconnect(); typeLine(); } }, { threshold: 0.3 }).observe(out);
  }
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  /* ---------- notify form ---------- */
  const form = $('.form');
  if (form) {
    const msg = $('.form__msg', form);
    const btn = $('button', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      msg.className = 'form__msg';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'That email doesn\'t look right.'; msg.classList.add('err'); return; }
      btn.disabled = true;
      msg.textContent = 'Reserving your seat…';
      try {
        const r = await fetch('/api/subscribe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, website: form.website.value, lang: navigator.language }),
        });
        const data = await r.json().catch(() => ({}));
        if (r.ok && data.ok) {
          msg.textContent = 'Seat reserved ✈ We\'ll let you know the moment we land.';
          msg.classList.add('ok');
          form.reset();
        } else if (r.status === 429) {
          msg.textContent = 'Too many tries — please wait a moment.'; msg.classList.add('err');
        } else {
          msg.textContent = 'Something went wrong. Please try again.'; msg.classList.add('err');
        }
      } catch {
        msg.textContent = 'Connection failed. Please try again.'; msg.classList.add('err');
      } finally {
        btn.disabled = false;
      }
    });
  }
})();
