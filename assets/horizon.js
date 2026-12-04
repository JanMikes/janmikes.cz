// The hero horizon: a planet edge whose skyline is the last 365 days of GitHub activity.
// Data comes from the generated <svg class="pulse"> (data-d / data-c on each rect).
// Progressive enhancement: without JS the SVG bar chart shows instead.
(() => {
  const box = document.querySelector('.horizon');
  const canvas = box && box.querySelector('canvas');
  const svg = box && box.querySelector('.pulse');
  const readout = box && box.querySelector('.year__readout');
  const caption = box && box.querySelector('figure');
  const scrub = box && box.querySelector('.horizon__scrub');
  if (!canvas || !svg || !readout || !scrub || !canvas.getContext) return;

  // per day: total contributions, and commits per product (data-p); the rest is "other work"
  const days = [...svg.querySelectorAll('rect')].map(r => ({ d: r.dataset.d, c: Number(r.dataset.c) || 0, p: r.dataset.p ? r.dataset.p.split(',').map(Number) : null }));
  const legend = box && box.querySelector('.year__legend');
  const COLOURS = legend && legend.dataset.colours ? legend.dataset.colours.split(',') : null;
  if (!days.length) return;
  svg.setAttribute('aria-hidden', 'true');

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const lctx = layer.getContext('2d');
  const max = Math.max(1, ...days.map(x => x.c));
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  // A label on the chart itself, so a line visibly means a day. It rests on the busiest day.
  const tip = document.createElement('div');
  tip.className = 'hz-tip';
  tip.setAttribute('aria-hidden', 'true');
  scrub.appendChild(tip);
  const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  let busiest = 0, tipReady = still;

  let W = 0, H = 0, dpr = 1, geo = null, rise = still ? 1 : 0, t0 = 0, active = null, visible = true, raf = 0;

  // Arc geometry: a big circle whose top touches `base` at the centre.
  const layout = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = layer.width = Math.round(W * dpr);
    canvas.height = layer.height = Math.round(H * dpr);
    const capTop = caption.getBoundingClientRect().top - r.top;
    const R = Math.max(W * 1.15, 900);
    // keep the whole caption under the curve: drop the arc by how far it falls at the caption's edges
    const what = caption.querySelector('.year__what');
    const wide = Math.max(W * 0.3, ...[...caption.querySelectorAll('.year__title,.year__what,.year__legend')].map(textWidth));
    const half = Math.min(W / 2, wide / 2 + 32);
    const drop = R - Math.sqrt(R * R - half * half);
    // the products stand on the rim: it meets the bottom of the centre window
    const centre = box.querySelector('.w-c a');
    const stand = centre ? centre.getBoundingClientRect().bottom - r.top - 6 : Infinity;
    const base = Math.max(H * 0.3, Math.min(stand, capTop - 50 - drop));
    const peak = Math.min(base - 16, 420);
    // Narrow screens: one column per week keeps the lines crisp.
    const bins = (W < 640 ? weekly() : days.map((x, i) => ({ c: x.c, from: i, to: i }))).map(b => ({ ...b, share: share(b) }));
    // say "week" when a line is a week
    const unit = W < 640 ? 'week' : 'day';
    const lead = caption.querySelector('.year__what');
    if (lead && lead.firstChild && lead.firstChild.nodeType === 3) lead.firstChild.nodeValue = lead.firstChild.nodeValue.replace(/one (day|week)/, `one ${unit}`);
    if (lead && lead.lastChild && lead.lastChild.nodeType === 3) lead.lastChild.nodeValue = lead.lastChild.nodeValue.replace(/per (day|week)/, `per ${unit}`);
    const sorted = bins.map(b => b.c).sort((a, b) => a - b);
    const bmax = Math.max(1, sorted[Math.floor(sorted.length * 0.97)]); // one outlier day must not flatten the rest
    const pad = W < 640 ? 2 : W * 0.004, span = W - pad * 2; // edge to edge
    const cols = bins.map((b, i) => {
      const x = pad + span * (i + 0.5) / bins.length;
      const dx = x - W / 2;
      const y = base + (R - Math.sqrt(Math.max(0, R * R - dx * dx)));
      const ang = Math.asin(Math.max(-1, Math.min(1, dx / R)));
      const fall = Math.cos(Math.min(1, Math.abs(dx) / (W / 2)) * Math.PI / 2) ** 0.8; // perspective: the far edges sink
      const h = (b.c ? 6 + Math.sqrt(Math.min(1.08, b.c / bmax)) * (peak - 6) : 2) * (0.42 + 0.58 * fall);
      return { x, y, ang, h, ...b };
    });
    busiest = cols.reduce((m, col, i) => (col.c > cols[m].c ? i : m), 0);
    geo = { base, R, cols, w: Math.max(1, (span / bins.length) * (bins.length > 100 ? 0.5 : 0.42)) };
    paintLayer();
    frame(performance.now());
    if (active !== null) placeTip(active);
  };

  // how a column splits between the products and other work, as fractions from the rim up
  const share = (b) => {
    if (!COLOURS) return null;
    const n = COLOURS.length - 1, s = new Array(n + 1).fill(0);
    for (let j = b.from; j <= b.to; j++) {
      const d = days[j]; let known = 0;
      if (d.p) d.p.forEach((v, q) => { if (q < n) { s[q] += v; known += v; } });
      s[n] += Math.max(0, d.c - known);
    }
    const tot = s.reduce((a, v) => a + v, 0);
    return tot ? s.map(v => v / tot) : null;
  };

  const weekly = () => {
    const out = [];
    for (let i = 0; i < days.length; i += 7) {
      const slice = days.slice(i, i + 7);
      out.push({ c: slice.reduce((s, x) => s + x.c, 0), from: i, to: i + slice.length - 1 });
    }
    return out;
  };

  // Static layer: atmosphere, planet surface, grid. Painted once per resize.
  const paintLayer = () => {
    const c = lctx, { base, R } = geo, cx = W / 2, cy = base + R;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const atm = c.createRadialGradient(cx, base, 0, cx, base, W * 0.6);
    atm.addColorStop(0, 'rgba(124,92,255,.32)');
    atm.addColorStop(0.45, 'rgba(34,211,238,.07)');
    atm.addColorStop(1, 'rgba(5,6,15,0)');
    c.fillStyle = atm; c.fillRect(0, 0, W, H);
    // fade the glow out towards the top edge so the canvas has no seam
    c.globalCompositeOperation = 'destination-in';
    const fade = c.createLinearGradient(0, 0, 0, base);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.55, 'rgba(0,0,0,1)');
    c.fillStyle = fade; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    // planet body
    c.save();
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
    const body = c.createLinearGradient(0, base, 0, H);
    body.addColorStop(0, '#141d46'); body.addColorStop(0.85, '#0b1030'); body.addColorStop(1, '#05060f');
    c.fillStyle = body; c.fillRect(0, base - 2, W, H);
    c.strokeStyle = 'rgba(120,140,255,.16)'; c.lineWidth = 1;
    for (let k = 1; k < 7; k++) { c.beginPath(); c.arc(cx, cy, R - k * k * 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    for (let k = -12; k <= 12; k++) { const a = -Math.PI / 2 + k * 0.035; c.beginPath(); c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a) * (R * 0.6), cy + Math.sin(a) * (R * 0.6)); c.stroke(); }
    // light just under the rim, so the surface reads as a lit planet
    const glow = c.createLinearGradient(0, base, 0, base + 440);
    glow.addColorStop(0, 'rgba(34,211,238,.26)'); glow.addColorStop(0.4, 'rgba(124,92,255,.14)'); glow.addColorStop(1, 'rgba(124,92,255,0)');
    c.fillStyle = glow; c.fillRect(0, base - 2, W, 460);
    c.restore();
    // rim light
    c.lineWidth = 2;
    const rim = c.createLinearGradient(0, 0, W, 0);
    rim.addColorStop(0, 'rgba(34,211,238,0)'); rim.addColorStop(0.5, 'rgba(160,240,255,.95)'); rim.addColorStop(1, 'rgba(34,211,238,0)');
    c.strokeStyle = rim; c.shadowColor = 'rgba(34,211,238,.9)'; c.shadowBlur = 18;
    c.beginPath(); c.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.shadowBlur = 0;
    c.globalAlpha = 0.25; c.lineWidth = 10;
    c.beginPath(); c.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.globalAlpha = 1;
  };

  // width of the widest rendered line of text, not of its box
  const textWidth = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };

  const ease = t => 1 - Math.pow(1 - t, 4);

  const frame = (now) => {
    if (!geo) return;
    if (!t0) t0 = now;
    if (!still) rise = Math.min(1, (now - t0) / 1600);
    if (!tipReady && rise >= 1) tipReady = true;
    const c = ctx, { cols, w } = geo;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(layer, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sweep = still ? -1 : ((now - t0) / 7000) % 1.4 - 0.2; // a slow light passing left to right
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    c.lineWidth = w;
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      const delay = Math.abs(i / cols.length - 0.5) * 0.5;
      const k = ease(Math.max(0, Math.min(1, (rise - delay) / (1 - delay))));
      const h = col.h * k;
      if (h < 0.5) continue;
      const sx = Math.sin(col.ang), sy = Math.cos(col.ang);
      const x2 = col.x + sx * h, y2 = col.y - sy * h;
      const near = sweep < 0 ? 0 : Math.max(0, 1 - Math.abs(col.x / W - sweep) * 9);
      const on = active !== null && i === active;
      const g = c.createLinearGradient(col.x, col.y, x2, y2);
      g.addColorStop(0, on ? '#ffffff' : `rgba(34,211,238,${0.55 + near * 0.45})`);
      g.addColorStop(1, on ? '#ffffff' : `rgba(124,92,255,${0.5 + near * 0.5})`);
      c.strokeStyle = g;
      if (col.share && !on) {
        // stacked by product, from the rim up
        let acc = 0;
        for (let q = 0; q < col.share.length; q++) {
          const v = col.share[q]; if (!v) continue;
          const a0 = acc, a1 = acc + v; acc = a1;
          const xa = col.x + sx * h * a0, ya = col.y - sy * h * a0, xb = col.x + sx * h * a1, yb = col.y - sy * h * a1;
          c.strokeStyle = COLOURS[q];
          c.globalAlpha = 0.16 + near * 0.1; c.lineWidth = w * 4.5;
          c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke();
          c.globalAlpha = 0.85 + near * 0.15; c.lineWidth = w;
          c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke();
        }
        c.globalAlpha = 1;
        c.fillStyle = `rgba(200,250,255,${0.35 + near * 0.5})`;
        c.beginPath(); c.arc(col.x, col.y, w * 0.7, 0, 6.283); c.fill();
        continue;
      }
      // bloom: a wide faint pass under the core line (cheaper than shadowBlur every frame)
      c.globalAlpha = 0.16; c.lineWidth = w * 4.5;
      c.beginPath(); c.moveTo(col.x, col.y); c.lineTo(x2, y2); c.stroke();
      c.globalAlpha = 1; c.lineWidth = on ? w * 2.5 : w;
      c.beginPath(); c.moveTo(col.x, col.y); c.lineTo(x2, y2); c.stroke();
      // a bright point where the column meets the rim
      c.fillStyle = on ? '#fff' : `rgba(200,250,255,${0.35 + near * 0.5})`;
      c.beginPath(); c.arc(col.x, col.y, on ? 3 : w * 0.7, 0, 6.283); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    if ((!still && visible && !document.hidden)) raf = requestAnimationFrame(frame);
  };

  const restart = () => { cancelAnimationFrame(raf); if (geo) raf = requestAnimationFrame(frame); };

  // Scrubbing: pointer or arrow keys pick a day (or week on phones).
  const describe = (col) => {
    if (col.from === col.to) {
      const d = days[col.from];
      return `${fmt.format(new Date(d.d + 'T12:00:00'))} · ${d.c || 'no'} contribution${d.c === 1 ? '' : 's'}`;
    }
    const a = new Date(days[col.from].d + 'T12:00:00'), b = new Date(days[col.to].d + 'T12:00:00');
    const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
    return `Week of ${short.format(a)} – ${short.format(b)} · ${col.c} contributions`;
  };
  const tipText = (i) => {
    const col = geo.cols[i];
    const n = col.c === 0 ? 'no contributions' : `${col.c} contribution${col.c === 1 ? '' : 's'}`;
    if (col.from === col.to) return [i === busiest && active === null ? 'Busiest day' : '', `${shortDate.format(new Date(days[col.from].d + 'T12:00:00'))} · ${n}`];
    return [i === busiest && active === null ? 'Busiest week' : '', `Week of ${shortDate.format(new Date(days[col.from].d + 'T12:00:00'))} · ${n}`];
  };
  const placeTip = (i) => {
    if (!geo || !tipReady) return;
    const col = geo.cols[i];
    const x = col.x + Math.sin(col.ang) * col.h, y = col.y - Math.cos(col.ang) * col.h;
    const [label, text] = tipText(i);
    tip.innerHTML = '';
    if (label) { const b = document.createElement('b'); b.textContent = label; tip.appendChild(b); }
    tip.appendChild(document.createTextNode(text));
    const half = tip.offsetWidth / 2 + 8;
    tip.style.left = `${Math.max(half, Math.min(W - half, x))}px`;
    tip.style.top = `${Math.max(tip.offsetHeight + 12, y)}px`;
    tip.classList.add('is-on');
  };

  const select = (i) => {
    if (!geo) return;
    i = Math.max(0, Math.min(geo.cols.length - 1, i));
    active = i;
    readout.textContent = describe(geo.cols[i]);
    scrub.setAttribute('aria-valuenow', String(i));
    scrub.setAttribute('aria-valuetext', readout.textContent);
    placeTip(i);
    if (still || !visible) frame(performance.now());
  };
  const reset = () => {
    active = null;
    readout.textContent = readout.dataset.summary;
    if (geo) scrub.setAttribute('aria-valuenow', String(geo.cols.length - 1));
    scrub.setAttribute('aria-valuetext', readout.dataset.summary);
    tip.classList.remove('is-on');
    if (still) frame(performance.now());
  };
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (!geo || y > geo.base + 40 || y < 0) return reset();
    const pad = W * 0.03;
    select(Math.floor((x - pad) / (W - pad * 2) * geo.cols.length));
  };

  // Ambient only: no pointer or keyboard interaction (it made the hero feel complicated).

  let rt = 0;
  // re-lay out only when the horizon's size really changes (hovering or scrolling must never move it)
  let lastSize = '';
  const ro = new ResizeObserver(() => { const r = box.getBoundingClientRect(); const size = `${Math.round(r.width)}x${Math.round(r.height)}`; if (size === lastSize) return; lastSize = size; clearTimeout(rt); rt = setTimeout(() => { layout(); }, 60); });
  ro.observe(box);
  document.fonts && document.fonts.ready.then(() => { lastSize = ''; layout(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) restart(); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restart(); });
})();
