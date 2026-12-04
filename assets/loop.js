// After launch: the feedback loop as one infinity track.
// Right lobe (violet) is "learn": collect, monitor, alert, evaluate. Left lobe (cyan) is "improve": improve, ship.
// Signals stream in from the page edges to Collect and ride the loop. One example at a time travels the
// whole loop: the right lobe says what was heard, the left lobe what shipped because of it.
// Phones turn the loop upright. Reduced motion: one still frame with a finished example.
(() => {
  const box = document.querySelector('.loopviz');
  if (!box) return;
  const cv = box.querySelector('canvas');
  const c = cv.getContext('2d');
  const track = document.createElement('canvas'), tctx = track.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RGB = { cy: '34,211,238', vi: '124,92,255', ink: '244,245,251', ok: '74,222,128', err: '248,113,113', warn: '251,191,36' };
  const TAU = Math.PI * 2;
  // stations along the track, in travel order of u
  const ST = { collect: (5 * Math.PI) / 4, monitor: (7 * Math.PI) / 4, alert: 0, evaluate: Math.PI / 4, improve: (3 * Math.PI) / 4, ship: Math.PI };
  const LEARN = { collect: 1, monitor: 1, alert: 1, evaluate: 1 };
  const labs = {};
  box.querySelectorAll('[data-st]').forEach((e) => { labs[e.dataset.st] = e; });
  const heard = box.querySelector('.lv__heard'), shipped = box.querySelector('.lv__shipped');
  const $ = (el, s) => el.querySelector(s);

  // real changes from MySpeedPuzzling's public history (github.com/MySpeedPuzzling/myspeedpuzzling.com)
  // [tag, heard, shipped, the steps on the way], all real
  const FB = ['Sent in by puzzlers', 'Asked for again and again', 'Flagged to me', 'Worth building now'];
  const ERR = ['Caught in the error log', 'Seen on the dashboards', 'Alert sent', 'Worth fixing now'];
  const SLOW = ['Measured on every visit', 'Seen on the dashboards', 'Flagged to me', 'Worth fixing now'];
  const STORIES = [
    ['Feedback', 'Puzzlers ask to filter puzzles by brand', 'Searchable brand filter, with logos', FB],
    ['Error', 'Error when answering a puzzle swap request', 'Swap replies work again', ERR],
    ['Slow page', 'Slow database queries on result pages', 'Those queries now 4–6× faster', SLOW],
    ['Error', 'iPhone app: blank screen after signing out', 'Fixed in the next app update', ERR],
    ['Slow builds', 'New app versions take too long to build', 'App updates build faster and more reliably', SLOW],
  ];
  let si = 0, prevShip = null, mode = 'scrub';
  // the example's path: offsets of each station from Collect, in travel order
  const KEYS = ['collect', 'monitor', 'alert', 'evaluate', 'improve', 'ship'];
  const OFF = [0, Math.PI / 2, (3 * Math.PI) / 4, Math.PI, (3 * Math.PI) / 2, (7 * Math.PI) / 4], END = OFF[5];
  
  box.classList.add('is-on');
  let W = 0, H = 0, dpr = 1, A = 0, K = 1.25, V = false, cx = 0, cy = 0, t = 0, last = 0, raf = 0, on = false, fdt = 0;
  let parts = [], inflow = [], streams = [], story = null, nextStory = 2.5;
  const glow = { collect: 0, monitor: 0, alert: 0, evaluate: 0, improve: 0, ship: 0 };

  // lemniscate of Bernoulli; s offsets the lane; V stands it upright
  const pt = (u, s = 1) => {
    const sn = Math.sin(u), cs = Math.cos(u), d = 1 + sn * sn, a = (A * s * cs) / d, b = ((A * s * sn * cs) / d) * K;
    return V ? [cx + b, cy - a] : [cx + a, cy + b];
  };

  // ---------- readouts inside the lobes
  const setHeard = (st, stepText) => {
    $(heard, '.lv__tag').textContent = st[0];
    $(heard, '.lv__msg').textContent = st[1];
    $(heard, '.lv__step').textContent = stepText;
    heard.classList.add('is-on');
  };
  const step = (el, text, tone) => { $(el, '.lv__step').textContent = text; if (tone) el.dataset.tone = tone; };
  const hot = (k) => { glow[k] = 1; const e = labs[k]; e.classList.remove('is-hot'); void e.offsetWidth; e.classList.add('is-hot'); };
  const showShipped = (st, building, prev) => {
    if (!st) { shipped.classList.remove('is-on', 'is-prev'); return; }
    shipped.classList.add('is-on'); shipped.classList.toggle('is-prev', !!prev);
    $(shipped, '.lv__ver').textContent = prev ? 'Shipped last time' : 'MySpeedPuzzling';
    $(shipped, '.lv__msg').textContent = st[2];
    step(shipped, building ? 'Building and testing' : 'Live for every user', building ? 'cy' : 'ok');
    shipped.classList.toggle('is-live', !building);
  };

  // ---------- layout
  const layout = () => {
    const r = box.getBoundingClientRect();
    W = r.width; dpr = Math.min(2, devicePixelRatio || 1);
    const sec = box.parentElement, cs = getComputedStyle(sec);
    const col = sec.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), edge = Math.max(16, (W - col) / 2);
    V = W < 940 && innerHeight >= 560; K = V ? 1.05 : 1.25;
    box.classList.toggle('is-v', V);
    box.classList.toggle('is-c', !V && W < 1000);
    const off = 16;
    const lh = (ks) => Math.max(...ks.map((k) => labs[k].offsetHeight));
    if (V) {
      A = Math.max(150, Math.min(270, (W / 2 - edge - 80) / (0.354 * K)));
      H = Math.round(2 * A + 2 * (off + lh(['alert', 'ship'])) + 24);
    } else {
      A = Math.max(240, Math.min(720, W / 2 - 24 - 44 - labs.ship.offsetWidth));
      H = Math.round(0.834 * A + 2 * (off + lh(['improve', 'monitor', 'collect', 'evaluate'])) + 32);
    }
    box.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx = W / 2; cy = H / 2;
    for (const k in ST) {
      const [x, y] = pt(ST[k]), e = labs[k];
      let pos;
      if (V) pos = k === 'alert' ? 't' : k === 'ship' ? 'b' : x < cx ? 'l' : 'r';
      else pos = k === 'ship' ? 'l' : k === 'alert' ? 'r' : y < cy ? 't' : 'b';
      e.dataset.pos = pos; e.style.left = x + 'px'; e.style.top = y + 'px';
    }
    // lobe centres for the readouts
    const lobe = (sgn) => (V ? [cx, cy - sgn * A * 0.56] : [cx + sgn * A * 0.56, cy]);
    const rw = V ? Math.min(170, 0.62 * A * K) : Math.min(260, 0.6 * A);
    [[heard, lobe(1)], [shipped, lobe(-1)]].forEach(([e, [x, y]]) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = rw + 'px'; });
    // streams that bring signals in from the page edges to Collect
    const [qx, qy] = pt(ST.collect);
    streams = [];
    const n = V ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const from = V ? [W + 10, qy - 120 + f * 260] : [-10, qy - 160 + f * 230];
      const ctrl = V ? [W - 30 - f * 20, qy - 20 + f * 60] : [qx - 260 + f * 60, qy + 40 - f * 60];
      streams.push([from, ctrl, [qx, qy]]);
    }
    paintTrack();
  };

  // ---------- particles
  const KINDS = [[RGB.cy, 0.45], [RGB.vi, 0.33], [RGB.ink, 0.22]];
  const pickColor = () => { let r = Math.random(); for (const [col, p] of KINDS) { if ((r -= p) < 0) return col; } return RGB.cy; };
  const seed = () => {
    parts = []; inflow = [];
    const n = V ? 38 : 70;
    for (let i = 0; i < n; i++) parts.push({ u: Math.random() * TAU, v: 0.12 + Math.random() * 0.06, s: 0.94 + Math.random() * 0.12, col: pickColor(), r: 0.8 + Math.random() * 1, len: 0.05 + Math.random() * 0.06 });
  };
  const IN = [[RGB.ink, 0.5], [RGB.vi, 0.5]];
  const spawnIn = () => {
    let r = Math.random(), col = RGB.ink; for (const [cc, p] of IN) { if ((r -= p) < 0) { col = cc; break; } }
    inflow.push({ s: streams[Math.floor(Math.random() * streams.length)], d: 0, v: 0.16 + Math.random() * 0.1, col });
  };
  const bez = ([a, b, e], d) => { const m = 1 - d; return [m * m * a[0] + 2 * m * d * b[0] + d * d * e[0], m * m * a[1] + 2 * m * d * b[1] + d * d * e[1]]; };

  // show the example at station k (idempotent, works forwards and backwards for the scroll)
  const showStage = (sx, k) => {
    if (k === sx.stage) return;
    if (k > sx.stage) for (let i = Math.max(0, sx.stage + 1); i <= k; i++) hot(KEYS[i]);
    sx.stage = k;
    sx.col = k >= 3 ? RGB.cy : RGB.vi;
    if (k <= 4) setHeard(sx.st, sx.st[3][Math.min(k, 3)]); else heard.classList.remove('is-on');
    if (k >= 4) showShipped(sx.st, k === 4); else showShipped(prevShip, false, true);
  };
  const stageAt = (rel) => { let k = 0; for (let i = 0; i < 6; i++) if (rel >= OFF[i] - 1e-6) k = i; return k; };
  const tell = () => {
    story = { rel: 0, u: ST.collect, st: STORIES[si++ % STORIES.length], stage: -1, col: RGB.ink };
    showStage(story, 0);
  };
  const finish = () => { showStage(story, 5); prevShip = story.st; story = null; nextStory = t + 3.5 + Math.random() * 2.5; };
  // the first lap follows the scroll: from the loop entering the screen to it sitting in the middle
  const scrollP = () => {
    const r = box.getBoundingClientRect(), vh = innerHeight, start = vh * 0.85, end = vh * 0.4 - r.height / 2;
    return Math.max(0, Math.min(1, (start - r.top) / Math.max(300, start - end)));
  };
  const passed = (a, b, mark) => { const n = (x) => ((x % TAU) + TAU) % TAU; const d = n(mark - a); return d > 0 && d <= n(b - a); };

  // ---------- drawing
  const paintTrack = () => {
    const c = tctx;
    track.width = cv.width; track.height = cv.height;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // soft light behind the crossing, an ellipse that fits inside the canvas so it never shows an edge
    const rx = V ? W * 0.48 : A, ry = V ? A : H * 0.46;
    c.save(); c.translate(cx, cy); c.scale(1, ry / rx);
    const amb = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    amb.addColorStop(0, `rgba(${RGB.vi},.16)`); amb.addColorStop(0.5, `rgba(${RGB.cy},.04)`); amb.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = amb; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
    // inflow streams
    c.lineWidth = 1;
    for (const s of streams) {
      const g = c.createLinearGradient(s[0][0], s[0][1], s[2][0], s[2][1]);
      g.addColorStop(0, `rgba(${RGB.ink},0)`); g.addColorStop(1, `rgba(${RGB.ink},.16)`);
      c.strokeStyle = g; c.beginPath(); c.moveTo(...s[0]); c.quadraticCurveTo(...s[1], ...s[2]); c.stroke();
    }
    // the track
    const grad = V ? c.createLinearGradient(cx, cy + A, cx, cy - A) : c.createLinearGradient(cx - A, 0, cx + A, 0);
    grad.addColorStop(0, `rgba(${RGB.cy},1)`); grad.addColorStop(0.5, `rgba(${RGB.ink},1)`); grad.addColorStop(1, `rgba(${RGB.vi},1)`);
    const lane = (s, w, a) => { c.beginPath(); for (let i = 0; i <= 720; i++) { const [x, y] = pt((i / 720) * TAU, s); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.globalAlpha = a; c.strokeStyle = grad; c.lineWidth = w; c.stroke(); c.globalAlpha = 1; };
    lane(1, 16, 0.045); lane(1, 6, 0.08); lane(0.93, 1, 0.14); lane(1.07, 1, 0.14); lane(1, 1.4, 0.55);
  };
  const draw = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(track, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // stations
    const k8 = Math.pow(0.3, Math.min(0.05, fdt));
    for (const k in ST) {
      const [x, y] = pt(ST[k]), g = glow[k], col = LEARN[k] ? RGB.vi : RGB.cy;
      const halo = c.createRadialGradient(x, y, 0, x, y, 24 + g * 22);
      halo.addColorStop(0, `rgba(${col},${0.3 + g * 0.5})`); halo.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = halo; c.fillRect(x - 50, y - 50, 100, 100);
      c.beginPath(); c.arc(x, y, 7 + g * 3, 0, TAU); c.fillStyle = '#05060f'; c.fill();
      c.strokeStyle = `rgba(${col},${0.7 + g * 0.3})`; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.arc(x, y, 2.6 + g * 1.4, 0, TAU); c.fillStyle = `rgba(${RGB.ink},.95)`; c.fill();
      glow[k] *= k8;
    }
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    // signals coming in
    for (const p of inflow) {
      for (let j = 0; j < 6; j++) {
        const a = bez(p.s, Math.max(0, p.d - j * 0.012)), b = bez(p.s, Math.max(0, p.d - (j + 1) * 0.012));
        c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle = `rgba(${p.col},${(1 - j / 6) * 0.8 * Math.min(1, p.d * 4)})`; c.lineWidth = 2 - j * 0.2; c.stroke();
      }
    }
    // signals on the loop, and the example as a brighter comet
    const comet = (p, a0, steps) => {
      for (let j = 0; j < steps; j++) {
        const a = pt(p.u - (p.len * j) / steps, p.s), b = pt(p.u - (p.len * (j + 1)) / steps, p.s);
        c.beginPath(); c.moveTo(...a); c.lineTo(...b);
        c.strokeStyle = `rgba(${p.col},${(1 - j / steps) * a0})`; c.lineWidth = p.r * 2 * (1 - (j / steps) * 0.6); c.stroke();
      }
    };
    for (const p of parts) comet(p, 0.7, 10);
    if (story) {
      comet({ u: story.u, s: 1, col: story.col, r: 2.8, len: 0.22 }, 1, 16);
      const [x, y] = pt(story.u), h = c.createRadialGradient(x, y, 0, x, y, 22);
      h.addColorStop(0, `rgba(${story.col},.65)`); h.addColorStop(1, `rgba(${story.col},0)`); c.fillStyle = h; c.fillRect(x - 22, y - 22, 44, 44);
    }
    c.globalCompositeOperation = 'source-over';
  };

  const advance = (dt) => {
    for (const p of parts) {
      const was = p.u; p.u += p.v * dt;
      for (const k in ST) if (passed(was, p.u, ST[k])) glow[k] = Math.max(glow[k], 0.22);
    }
    inflow = inflow.filter((p) => { p.d += p.v * dt; if (p.d >= 1) { glow.collect = Math.max(glow.collect, 0.35); return false; } return true; });
    if (Math.random() < dt * (V ? 2.2 : 3.2)) spawnIn();
    if (mode === 'scrub') {
      if (!story) tell();
      const target = scrollP() * END;
      // follow the scroll, but never faster than a calm glide (a fast scroll must not make it jump)
      const d = target - story.rel, cap = 1.6 * dt;
      story.rel += Math.max(-cap, Math.min(cap, d * Math.min(1, dt * 5)));
      if (target >= END && story.rel > END - 0.03) { finish(); mode = 'auto'; }
    } else if (story) {
      story.rel += 0.3 * dt;
      if (story.rel >= END) finish();
    } else if (t > nextStory) tell();
    if (story) { story.u = ST.collect + story.rel; showStage(story, stageAt(story.rel)); }
  };

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt; fdt = dt;
    advance(dt);
    draw();
    if (on) raf = requestAnimationFrame(frame); else last = 0;
  };

  const render = () => { layout(); seed(); if (still) { for (let i = 0; i < 24; i++) spawnIn(); inflow.forEach((p) => { p.d = Math.random(); }); } draw(); };
  if (still) { setHeard(STORIES[0], STORIES[0][3][3]); showShipped(STORIES[0], false); } else { tell(); }
  new ResizeObserver(render).observe(box);
  if (!still) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '300px 0px' }).observe(box);
  document.fonts && document.fonts.ready.then(render);
})();
