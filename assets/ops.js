// "After launch" system map: ship -> run and scale -> watch -> improve, drawn on one canvas.
// Decorative: the list under it carries the content. Static frame with reduced motion.
(() => {
  const box = document.querySelector('.ops');
  if (!box) return;
  const cv = box.querySelector('canvas');
  const c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONO = '500 {s}px ui-monospace, Menlo, Consolas, monospace';
  const SANS = '600 {s}px "Hanken Grotesk", system-ui, sans-serif';
  const COL = { cy: '34,211,238', vi: '124,92,255', ok: '74,222,128', err: '248,113,113', warn: '251,191,36', ink: '244,245,251' };

  // two layouts in 0..1 coordinates: wide (desktop) and tall (phone)
  const LAYOUT = {
    wide: {
      zones: { ship: [0.1, 0.015], run: [0.06, 0.36], watch: [0.06, 0.83], improve: [0.012, 0.62] },
      n: {
        commit: [0.1, 0.1], ci: [0.24, 0.1], build: [0.38, 0.1], deploy: [0.52, 0.1],
        users: [0.06, 0.46], cdn: [0.17, 0.46], lb: [0.28, 0.46],
        redis: [0.58, 0.3], postgres: [0.62, 0.48], search: [0.58, 0.66],
        queue: [0.72, 0.4], workers: [0.82, 0.4],
        ai: [0.93, 0.24], payments: [0.93, 0.42], email: [0.93, 0.6],
        analytics: [0.16, 0.9], logs: [0.3, 0.9], traces: [0.44, 0.9], metrics: [0.58, 0.9], errors: [0.72, 0.9], alerts: [0.86, 0.9],
      },
      pods: (k) => [0.43, 0.24 + k * 0.088], podLabel: [0.43, 0.185],
      bus: [0.1, 0.94], back: [[null, 0.975], [0.012, 0.975], [0.012, null]],
      box: [70, 22], font: 11, zone: 14,
    },
    tall: {
      zones: { ship: [0.08, 0.01], run: [0.08, 0.15], watch: [0.08, 0.8], improve: [0.03, 0.62] },
      n: {
        commit: [0.17, 0.06], ci: [0.39, 0.06], build: [0.61, 0.06], deploy: [0.83, 0.06],
        users: [0.5, 0.17], cdn: [0.5, 0.25], lb: [0.5, 0.33],
        redis: [0.2, 0.55], postgres: [0.5, 0.55], search: [0.8, 0.55],
        queue: [0.33, 0.65], workers: [0.67, 0.65],
        ai: [0.2, 0.75], payments: [0.5, 0.75], email: [0.8, 0.75],
        logs: [0.2, 0.86], traces: [0.4, 0.86], metrics: [0.6, 0.86], analytics: [0.8, 0.86], errors: [0.4, 0.93], alerts: [0.6, 0.93],
      },
      pods: (k) => [0.2 + k * 0.12, 0.43], podLabel: [0.5, 0.475],
      bus: [0.09, 0.91], back: [[null, 0.975], [0.035, 0.975], [0.035, null]],
      box: [56, 19], font: 9.5, zone: 12,
    },
  };
  const GROUP = { commit: 'ship', ci: 'ship', build: 'ship', deploy: 'ship', analytics: 'watch', logs: 'watch', traces: 'watch', metrics: 'watch', errors: 'watch', alerts: 'watch' };
  const SERVICES = ['redis', 'postgres', 'search', 'queue'];
  const DOWN = ['ai', 'payments', 'email'];
  const RUNTIME = ['users', 'cdn', 'lb', 'redis', 'postgres', 'search', 'queue', 'workers', 'ai', 'payments', 'email'];

  let W = 0, H = 0, dpr = 1, L, BACK = [], P = {}, flash = {}, trips = [], t = 0, last = 0, raf = 0, on = false;
  const pods = Array.from({ length: 6 }, () => ({ a: 0, v: 0 })); // alpha, new-version glow
  let nextReq = 0, nextTele = 0, nextStory = 3, story = null;

  const px = (p) => [p[0] * W, p[1] * H];
  const podPos = (k) => px(L.pods(k));
  const active = () => 2 + Math.round(4 * (0.5 + 0.5 * Math.sin(t * 0.28)));

  const layout = () => {
    const r = box.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    L = W / H > 1.1 ? LAYOUT.wide : LAYOUT.tall;
    P = {}; for (const k in L.n) P[k] = px(L.n[k]);
    trips = []; story = null; nextStory = t + 2;
    // the improve loop: from alerts down, along the bottom, up the left edge and into a new commit
    const b = L.back;
    BACK = [P.alerts, [P.alerts[0], b[0][1] * H], [b[1][0] * W, b[1][1] * H], [b[2][0] * W, P.commit[1]], P.commit];
  };

  // a dot that travels along a list of points at a steady speed
  const trip = (pts, color, speed = 260, r = 2.2, done) => {
    const seg = []; let len = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
    trips.push({ pts, seg, len, d: 0, color, speed, r, done });
  };
  const at = (tr, d) => {
    let i = 0; while (i < tr.seg.length - 1 && d > tr.seg[i]) { d -= tr.seg[i]; i++; }
    const u = tr.seg[i] ? Math.min(1, d / tr.seg[i]) : 1, a = tr.pts[i], b = tr.pts[i + 1];
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  };

  const request = () => {
    const k = Math.floor(Math.random() * active());
    const s = SERVICES[Math.floor(Math.random() * SERVICES.length)];
    const pts = [P.users, P.cdn, P.lb, podPos(k), P[s]];
    if (s === 'queue') pts.push(P.workers, P[DOWN[Math.floor(Math.random() * 3)]]);
    trip(pts, COL.cy, 240 + Math.random() * 80, 2);
  };
  const telemetry = () => {
    const n = RUNTIME[Math.floor(Math.random() * RUNTIME.length)];
    const sig = ['payments', 'users', 'email'].includes(n) && Math.random() < 0.6 ? 'analytics' : ['logs', 'traces', 'metrics'][Math.floor(Math.random() * 3)];
    const p = P[n], y = P.logs[1];
    trip([p, [p[0], y], [P[sig][0], y], P[sig]], COL.vi, 200, 1.8, () => { flash[sig] = Math.max(flash[sig] || 0, 0.5); });
  };
  // the feedback loop as a short story: error -> alert -> fix -> pipeline -> new version on the servers
  const tell = () => {
    story = true;
    const k = Math.floor(Math.random() * active());
    trip([P.users, P.cdn, P.lb, podPos(k), P.postgres], COL.err, 260, 2.6, () => {
      flash.postgres = 1; flash.postgres_c = COL.err;
      trip([P.postgres, [P.postgres[0], P.logs[1]], [P.errors[0], P.logs[1]], P.errors], COL.err, 240, 2.4, () => {
        flash.errors = 1; flash.errors_c = COL.err;
        trip([P.errors, P.alerts], COL.warn, 220, 2.4, () => {
          flash.alerts = 1; flash.alerts_c = COL.warn;
          trip(BACK, COL.vi, 520, 2.8, () => {
            flash.commit = 1; flash.commit_c = COL.ok;
            const steps = ['ci', 'build', 'deploy'];
            const go = (i, from) => trip([P[from], P[steps[i]]], COL.ok, 200, 2.6, () => {
              flash[steps[i]] = 1; flash[steps[i] + '_c'] = COL.ok;
              if (i < steps.length - 1) go(i + 1, steps[i]);
              else trip([P.deploy, [P.deploy[0], podPos(0)[1] - 22], [podPos(0)[0], podPos(0)[1] - 22], podPos(0)], COL.ok, 260, 2.6, () => {
                pods.forEach((p, j) => setTimeout(() => { p.v = 1; }, j * 140));
                story = null; nextStory = t + 7 + Math.random() * 3;
              });
            });
            go(0, 'commit');
          });
        });
      });
    });
  };

  const roundRect = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const line = (pts, color, width = 1, dash) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]);
  };

  const draw = () => {
    if (!L) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const n = active();
    pods.forEach((p, k) => { p.a += ((k < n ? 1 : 0) - p.a) * 0.06; p.v *= 0.985; });

    // faint dot grid and a soft light behind the servers
    c.fillStyle = 'rgba(255,255,255,.05)';
    const g = W > 700 ? 28 : 22;
    for (let y = g / 2; y < H; y += g) for (let x = g / 2; x < W; x += g) c.fillRect(x, y, 1, 1);
    const [gx, gy] = podPos(2), amb = c.createRadialGradient(gx, gy, 0, gx, gy, Math.min(W, H) * 0.45);
    amb.addColorStop(0, `rgba(${COL.vi},.16)`); amb.addColorStop(0.5, `rgba(${COL.cy},.05)`); amb.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = amb; c.fillRect(0, 0, W, H);
    // wires
    const wire = `rgba(${COL.vi},.32)`;
    line([P.users, P.cdn, P.lb], wire);
    for (let k = 0; k < 6; k++) if (pods[k].a > 0.02) {
      c.globalAlpha = pods[k].a;
      line([P.lb, podPos(k)], wire);
      SERVICES.forEach((s) => line([podPos(k), P[s]], `rgba(${COL.vi},.14)`));
      c.globalAlpha = 1;
    }
    line([P.queue, P.workers], wire);
    DOWN.forEach((s) => line([P.workers, P[s]], wire));
    line([P.commit, P.ci, P.build, P.deploy], `rgba(${COL.cy},.45)`, 1.5);
    line([P.deploy, [P.deploy[0], podPos(0)[1] - 22], [podPos(0)[0], podPos(0)[1] - 22], podPos(0)], `rgba(${COL.cy},.22)`, 1, [3, 4]);
    // telemetry drops and the observability bus
    RUNTIME.forEach((k) => line([P[k], [P[k][0], P.logs[1]]], `rgba(${COL.vi},.1)`, 1, [2, 5]));
    line([[L.bus[0] * W, P.logs[1]], [Math.max(P.alerts[0], P.analytics[0]), P.logs[1]]], `rgba(${COL.vi},.5)`, 1.5);
    ['errors', 'alerts'].forEach((k) => { if (Math.abs(P[k][1] - P.logs[1]) > 4) line([[P[k][0], P.logs[1]], P[k]], `rgba(${COL.vi},.5)`, 1.5); });
    if (Math.abs(P.errors[1] - P.alerts[1]) < 4) line([P.errors, P.alerts], `rgba(${COL.vi},.5)`, 1.5);
    // the improve loop back to a new change
    line(BACK, `rgba(${COL.vi},.45)`, 1.2, [5, 5]);

    // zone captions
    c.font = SANS.replace('{s}', L.zone); c.fillStyle = `rgba(${COL.ink},.7)`; c.textBaseline = 'top'; c.textAlign = 'left';
    const Z = { ship: 'Ship', run: 'Run and scale', watch: 'Watch', improve: 'Improve' };
    for (const z in Z) {
      const [x, y] = px(L.zones[z]);
      if (z === 'improve') { c.save(); c.translate(x + 4, y); c.rotate(-Math.PI / 2); c.textAlign = 'right'; c.fillText(Z[z], 0, 0); c.restore(); c.textAlign = 'left'; }
      else c.fillText(Z[z], x, y);
    }

    // trips (requests, telemetry, the story) with a short trail
    c.globalCompositeOperation = 'lighter';
    const finished = [];
    trips = trips.filter((tr) => {
      const h = at(tr, tr.d), glow = c.createRadialGradient(h[0], h[1], 0, h[0], h[1], tr.r * 6);
      glow.addColorStop(0, `rgba(${tr.color},.5)`); glow.addColorStop(1, `rgba(${tr.color},0)`);
      c.fillStyle = glow; c.fillRect(h[0] - tr.r * 6, h[1] - tr.r * 6, tr.r * 12, tr.r * 12);
      for (let j = 4; j >= 0; j--) {
        const p = at(tr, Math.max(0, tr.d - j * 6));
        c.beginPath(); c.arc(p[0], p[1], tr.r * (1 - j * 0.13), 0, Math.PI * 2);
        c.fillStyle = `rgba(${tr.color},${(1 - j * 0.2) * (j ? 0.35 : 1)})`; c.fill();
      }
      if (tr.d >= tr.len) { if (tr.done) finished.push(tr.done); return false; }
      return true;
    });
    c.globalCompositeOperation = 'source-over';
    finished.forEach((f) => f()); // may start the next leg of the story

    // nodes
    const [bw, bh] = L.box;
    c.font = MONO.replace('{s}', L.font); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const k in P) {
      const [x, y] = P[k], f = flash[k] || 0, fc = flash[k + '_c'] || (GROUP[k] === 'watch' ? COL.vi : COL.cy);
      const label = k === 'users' ? 'users' : k;
      roundRect(x - bw / 2, y - bh / 2, bw, bh, 6);
      c.fillStyle = f > 0.05 ? `rgba(${fc},${0.12 + f * 0.3})` : 'rgba(12,14,34,.92)'; c.fill();
      c.strokeStyle = f > 0.05 ? `rgba(${fc},${0.4 + f * 0.6})` : (GROUP[k] === 'watch' ? `rgba(${COL.vi},.5)` : GROUP[k] === 'ship' ? `rgba(${COL.cy},.45)` : 'rgba(255,255,255,.18)');
      c.lineWidth = 1; c.stroke();
      c.fillStyle = `rgba(${COL.ink},${0.75 + f * 0.25})`; c.fillText(label, x, y + 0.5);
      if (flash[k]) flash[k] *= 0.965;
    }
    // app servers (autoscaled)
    const ps = Math.min(bh, 18);
    for (let k = 0; k < 6; k++) {
      const p = pods[k]; if (p.a < 0.02) continue;
      const [x, y] = podPos(k);
      c.globalAlpha = p.a;
      roundRect(x - ps / 2, y - ps / 2, ps, ps, 4);
      c.fillStyle = p.v > 0.05 ? `rgba(${COL.ok},${0.2 + p.v * 0.5})` : `rgba(${COL.cy},.16)`; c.fill();
      c.strokeStyle = p.v > 0.05 ? `rgba(${COL.ok},.9)` : `rgba(${COL.cy},.6)`; c.stroke();
      c.globalAlpha = 1;
    }
    const [lx, ly] = px(L.podLabel);
    c.fillStyle = `rgba(${COL.cy},.9)`; c.fillText(`app × ${n}`, lx, ly);
  };

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    trips.forEach((tr) => { tr.d += tr.speed * dt; });
    const load = 0.5 + 0.5 * Math.sin(t * 0.28);
    if (t > nextReq) { request(); nextReq = t + 0.2 - load * 0.14; }
    if (t > nextTele) { telemetry(); nextTele = t + 0.22; }
    if (!story && t > nextStory) tell();
    draw();
    if (on) raf = requestAnimationFrame(frame); else last = 0;
  };

  const staticFrame = () => {
    if (!L) return;
    // a believable still: some traffic in flight, nothing moving
    for (let i = 0; i < 14; i++) { request(); trips[trips.length - 1].d = Math.random() * trips[trips.length - 1].len * 0.9; }
    for (let i = 0; i < 6; i++) { telemetry(); trips[trips.length - 1].d = Math.random() * trips[trips.length - 1].len * 0.9; }
    t = 2; draw();
  };

  new ResizeObserver(() => { layout(); if (still) staticFrame(); else draw(); }).observe(box);
  if (!still) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }).observe(box);
  document.fonts && document.fonts.ready.then(() => { if (still) staticFrame(); else draw(); });
})();
