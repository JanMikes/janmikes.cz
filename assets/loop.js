// After launch: one infinity loop. Ship -> Run and scale -> Monitor and alert -> Evaluate -> Ship.
// Signals ride the track; an error or a piece of user feedback turns into a fix at Evaluate and ships.
// The cards carry the content; the canvas is decoration. One still frame with reduced motion.
(() => {
  const box = document.querySelector('.loopviz');
  if (!box) return;
  const cv = box.querySelector('canvas');
  const c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = { ship: box.querySelector('[data-st="ship"]'), run: box.querySelector('[data-st="run"]'), mon: box.querySelector('[data-st="mon"]'), ev: box.querySelector('[data-st="ev"]') };
  const RGB = { cy: '34,211,238', vi: '124,92,255', ink: '244,245,251', ok: '74,222,128', err: '248,113,113', warn: '251,191,36' };
  const TAU = Math.PI * 2;
  // stations on the curve, in travel order (t grows)
  const ST = { ev: Math.PI / 4, ship: (3 * Math.PI) / 4, run: (5 * Math.PI) / 4, mon: (7 * Math.PI) / 4 };
  box.classList.add('is-on');

  let W = 0, H = 0, dpr = 1, A = 0, cx = 0, cy = 0, t = 0, last = 0, raf = 0, on = false;
  let frameDt = 0, parts = [], nextStory = 2, glow = { ship: 0, run: 0, mon: 0, ev: 0 };

  // lemniscate of Bernoulli; s scales the lane inside the band
  const pt = (u, s = 1) => { const sn = Math.sin(u), cs = Math.cos(u), d = 1 + sn * sn; return [cx + (A * s * cs) / d, cy + (A * s * sn * cs) / d * 1.25]; };

  // ---------- the cards' mini charts (SVG, updated a few times a second)
  const NS = 'http://www.w3.org/2000/svg';
  const spark = (el, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 28'); s.setAttribute('preserveAspectRatio', 'none'); s.classList.add('spk', cls); s.innerHTML = '<path class="a"/><path class="l"/>'; el.appendChild(s); return s; };
  const drawSpark = (s, v) => {
    const max = Math.max(...v), min = Math.min(...v), k = (x) => 26 - ((x - min) / (max - min || 1)) * 22;
    const d = v.map((y, i) => `${i ? 'L' : 'M'}${((i / (v.length - 1)) * 100).toFixed(1)} ${k(y).toFixed(1)}`).join(' ');
    s.querySelector('.l').setAttribute('d', d); s.querySelector('.a').setAttribute('d', `${d} L100 28 L0 28Z`);
  };
  const mini = {};
  const buildMinis = () => {
    const m = (k) => cards[k].querySelector('.st__viz');
    // Ship: deploy ticks
    const ticks = m('ship'); ticks.classList.add('st__ticks'); for (let i = 0; i < 16; i++) ticks.appendChild(document.createElement('i'));
    mini.ticks = [...ticks.children]; mini.ticks.forEach((e, i) => { if (i < 11) e.className = 'on'; });
    // Run: servers that scale with traffic
    const srv = m('run'); srv.classList.add('st__srv'); for (let i = 0; i < 8; i++) srv.appendChild(document.createElement('i'));
    mini.srv = [...srv.children];
    // Monitor: response time and errors
    const mon = m('mon'); mini.rt = spark(mon, 'spk--cy'); mini.er = spark(mon, 'spk--err');
    mini.rtv = Array.from({ length: 24 }, (_, i) => 40 + Math.sin(i * 0.7) * 6 + Math.random() * 6);
    mini.erv = Array.from({ length: 24 }, () => 2 + Math.random() * 2);
    // Evaluate: sign-ups growing, feedback coming in
    const ev = m('ev'); mini.su = spark(ev, 'spk--vi'); mini.fb = document.createElement('span'); mini.fb.className = 'st__fb'; ev.appendChild(mini.fb);
    mini.suv = Array.from({ length: 24 }, (_, i) => 10 + i * 1.2 + Math.random() * 4);
    for (let i = 0; i < 10; i++) mini.fb.appendChild(document.createElement('i'));
    mini.fbn = 4;
    paintMinis();
  };
  const paintMinis = () => {
    drawSpark(mini.rt, mini.rtv); drawSpark(mini.er, mini.erv); drawSpark(mini.su, mini.suv);
    const n = 3 + Math.round(5 * (0.5 + 0.5 * Math.sin(t * 0.12)));
    mini.srv.forEach((e, i) => e.classList.toggle('on', i < n));
    [...mini.fb.children].forEach((e, i) => e.classList.toggle('on', i < mini.fbn));
  };
  let tickMinis = 0;
  const stepMinis = () => {
    mini.rtv.push(38 + Math.sin(t) * 5 + Math.random() * 7); mini.rtv.shift();
    mini.erv.push(1.5 + Math.random() * 2); mini.erv.shift();
    mini.suv.push(mini.suv[mini.suv.length - 1] + 0.6 + Math.random() * 1.6); mini.suv.shift();
    paintMinis();
  };
  const event = { // what each card shows when the story passes
    error: () => { mini.erv[mini.erv.length - 1] = 9; paintMinis(); pulse('mon', 'err'); },
    feedback: () => { mini.fbn = Math.min(10, mini.fbn + 1); paintMinis(); pulse('ev', 'warn'); },
    fixed: () => pulse('ev', 'ok'),
    shipped: () => { mini.ticks.push(mini.ticks.shift()); const p = mini.ticks[0].parentNode; p.appendChild(mini.ticks[mini.ticks.length - 1]); mini.ticks.forEach((e, i) => { e.className = i >= 5 ? 'on' : ''; }); mini.ticks[mini.ticks.length - 1].className = 'on new'; if (mini.fbn > 3) mini.fbn--; pulse('ship', 'ok'); },
  };
  const pulse = (k, tone) => { const e = cards[k]; e.dataset.tone = tone; e.classList.remove('is-pulse'); void e.offsetWidth; e.classList.add('is-pulse'); glow[k] = 1; };

  // ---------- layout: the loop in the middle, each card beside its station
  const layout = () => {
    const r = box.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const sec = box.parentElement, cs = getComputedStyle(sec);
    const col = sec.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), edge = Math.max(0, (W - col) / 2);
    A = W < 600 ? W * 0.44 : Math.min(W * 0.37, 600);
    const gap = W < 600 ? 14 : 22, yoff = (A * 1.25) / 3, ch = Math.max(...Object.values(cards).map((e) => e.offsetHeight));
    const want = Math.round(2 * (yoff + gap + ch) + 16);
    if (Math.abs(H - want) > 2) { box.style.height = want + 'px'; H = want; cv.height = Math.round(H * dpr); }
    cx = W / 2; cy = H / 2;
    for (const k in cards) {
      const [x, y] = pt(ST[k]), e = cards[k], w = e.offsetWidth, h = e.offsetHeight;
      // narrow screens: two clean columns; wide: centred on the station
      const left = W < 600 ? (x < cx ? edge : W - edge - w) : Math.max(edge, Math.min(W - edge - w, x - w / 2));
      e.style.left = left + 'px';
      e.style.top = (y < cy ? y - gap - h : y + gap) + 'px';
    }
  };

  // ---------- particles
  const KINDS = [[RGB.cy, 0.42], [RGB.vi, 0.24], [RGB.ink, 0.2], [RGB.warn, 0.08], [RGB.ok, 0.06]];
  const pickColor = () => { let r = Math.random(); for (const [col, p] of KINDS) { if ((r -= p) < 0) return col; } return RGB.cy; };
  const seed = () => {
    parts = [];
    const n = W < 600 ? 40 : 76;
    for (let i = 0; i < n; i++) parts.push({ u: Math.random() * TAU, v: 0.13 + Math.random() * 0.06, s: 0.93 + Math.random() * 0.14, col: pickColor(), r: 0.9 + Math.random() * 1.1, len: 0.05 + Math.random() * 0.07 });
  };
  // a story particle: born at Run as an error or a piece of feedback, becomes a fix at Evaluate, ships at Ship
  const tell = () => {
    const err = Math.random() < 0.5;
    parts.push({ u: ST.run, v: 0.3, s: 1, col: err ? RGB.err : RGB.warn, r: 2.6, len: 0.16, story: err ? 'error' : 'feedback', stage: 0 });
  };
  const passed = (a, b, mark) => { const n = (x) => ((x % TAU) + TAU) % TAU; const d = n(mark - a); return d > 0 && d <= n(b - a); };

  const draw = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // soft light behind the crossing
    const amb = c.createRadialGradient(cx, cy, 0, cx, cy, A * 0.9);
    amb.addColorStop(0, `rgba(${RGB.vi},.18)`); amb.addColorStop(0.5, `rgba(${RGB.cy},.05)`); amb.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = amb; c.fillRect(0, 0, W, H);
    // the track: a few lanes, cyan on the left loop, violet on the right
    const grad = c.createLinearGradient(cx - A, 0, cx + A, 0);
    grad.addColorStop(0, `rgba(${RGB.cy},1)`); grad.addColorStop(0.5, `rgba(${RGB.ink},1)`); grad.addColorStop(1, `rgba(${RGB.vi},1)`);
    const lane = (s, w, a) => { c.beginPath(); for (let i = 0; i <= 720; i++) { const [x, y] = pt((i / 720) * TAU, s); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.globalAlpha = a; c.strokeStyle = grad; c.lineWidth = w; c.stroke(); c.globalAlpha = 1; };
    lane(1, 14, 0.05); lane(1, 6, 0.08); lane(0.94, 1, 0.18); lane(1.06, 1, 0.18); lane(1, 1.4, 0.5);
    // stations
    const dt = Math.min(0.05, frameDt);
    for (const k in ST) {
      const [x, y] = pt(ST[k]), g = glow[k];
      const halo = c.createRadialGradient(x, y, 0, x, y, 26 + g * 20);
      halo.addColorStop(0, `rgba(${RGB.ink},${0.25 + g * 0.5})`); halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo; c.fillRect(x - 50, y - 50, 100, 100);
      c.beginPath(); c.arc(x, y, 4 + g * 2, 0, TAU); c.fillStyle = `rgba(${RGB.ink},.95)`; c.fill();
      c.beginPath(); c.arc(x, y, 9 + g * 6, 0, TAU); c.strokeStyle = `rgba(${RGB.ink},${0.25 + g * 0.4})`; c.lineWidth = 1; c.stroke();
      glow[k] *= Math.pow(0.25, dt);
    }
    // signals as comet streaks
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (const p of parts) {
      const steps = 10;
      for (let j = 0; j < steps; j++) {
        const a = pt(p.u - (p.len * j) / steps, p.s), b = pt(p.u - (p.len * (j + 1)) / steps, p.s);
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
        c.strokeStyle = `rgba(${p.col},${(1 - j / steps) * (p.story ? 1 : 0.75)})`; c.lineWidth = p.r * 2 * (1 - j / steps * 0.6); c.stroke();
      }
      if (p.story) { const [x, y] = pt(p.u, p.s), h = c.createRadialGradient(x, y, 0, x, y, 16); h.addColorStop(0, `rgba(${p.col},.6)`); h.addColorStop(1, `rgba(${p.col},0)`); c.fillStyle = h; c.fillRect(x - 16, y - 16, 32, 32); }
    }
    c.globalCompositeOperation = 'source-over';
  };

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt; frameDt = dt;
    parts = parts.filter((p) => {
      const was = p.u; p.u += p.v * dt;
      if (p.story) {
        if (p.stage === 0 && passed(was, p.u, ST.mon)) { p.stage = 1; if (p.story === 'error') event.error(); else pulse('mon', 'warn'); }
        else if (p.stage === 1 && passed(was, p.u, ST.ev)) { p.stage = 2; if (p.story === 'feedback') event.feedback(); p.col = RGB.ok; event.fixed(); }
        else if (p.stage === 2 && passed(was, p.u, ST.ship)) { event.shipped(); nextStory = t + 4 + Math.random() * 3; return false; }
      } else {
        for (const k in ST) if (passed(was, p.u, ST[k])) glow[k] = Math.max(glow[k], 0.25);
      }
      return true;
    });
    if (t > nextStory && !parts.some((p) => p.story)) tell();
    if ((tickMinis += dt) > 1.1) { tickMinis = 0; stepMinis(); }
    draw();
    if (on) raf = requestAnimationFrame(frame); else last = 0;
  };

  buildMinis();
  new ResizeObserver(() => { layout(); seed(); draw(); }).observe(box);
  if (!still) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }).observe(box);
  document.fonts && document.fonts.ready.then(() => { layout(); draw(); });
})();
