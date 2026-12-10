/* Home: pile of name cards in 3D. Scroll / drag up / pinch = go deeper. Drag sideways = pan. */
const Pile = (() => {
  const H = document.getElementById('home'), cv = document.getElementById('pile'), c = cv.getContext('2d'), pubsEl = document.getElementById('pubs');
  const TMAX = 4200, F = 500, FONT = 'Helvetica,Arial,sans-serif', RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SHADE = ['#fff', '#efefef', '#dcdcdc'];            // one subtle tone per year
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let vw, vh, t = 0, tt = 0, pan = 0, pt = 0, t0 = 0, on = false, started = false, mv = 0, hits = [], seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const yrs = [...new Set(PEOPLE.map(p => p.year))].sort();
  const eggs = [{ inv: 2019, nx: -.55, ny: .25, z: 1500, dl: 1.9 }, { inv: 2021, nx: .6, ny: -.3, z: 3100, dl: 2.1 }].map(e => ({ ...e, p: { inv: e.inv, name: 'invitation', year: e.inv }, w: 0, sh: '#fff' }));
  const items = PEOPLE.map(p => ({ p, nx: (rnd() * 2 - 1) * 1.3, ny: (rnd() * 2 - 1) * .8, z: rnd() * (TMAX + 700), dl: rnd() * 1.6, w: 0, sh: SHADE[yrs.indexOf(p.year)] || '#fff' })).concat(eggs).sort((a, b) => b.z - a.z);
  const btns = PUBS.map(p => {
    const b = document.createElement('button');
    const R = p.h / p.w, sc = Paper.scrap(p.id, R), [x0, y0, x1, y1] = sc.b;   // a torn scrap of the cover page
    b.innerHTML = `<span class="frag" style="aspect-ratio:${(x1 - x0).toFixed(4)}/${(y1 - y0).toFixed(4)}"><i style='${Paper.css(sc, R, coverSrc(p))}'></i></span>`;   // paper only, no label on the home page
    b.setAttribute('aria-label', p.title + ', publication');
    b.onclick = () => { if (mv <= 6) go('#/assemble/' + p.id); };
    pubsEl.appendChild(b); return b;
  });
  const bounce = x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight;
    cv.width = vw * d; cv.height = vh * d; c.setTransform(d, 0, 0, d, 0, 0);
    c.font = '10px ' + FONT; items.forEach(i => i.w = c.measureText(i.p.name).width / 10);
  }
  function frame() {
    if (!on) return; requestAnimationFrame(frame);
    t += (tt - t) * .12; pan += (pt - pan) * .15;
    const now = performance.now() / 1000 - t0, cz = -150 + t, fs = Math.max(13, Math.min(22, vw / 26));
    c.clearRect(0, 0, vw, vh); hits = []; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const i of items) {
      const d = i.z - cz; if (d < 70 || d > 4200) continue;
      const f = RM ? 1 : clamp((now - i.dl) / 1.4, 0, 1); if (f <= 0) continue;
      const sc = F / d, off = -(1 - bounce(f)) * vh * 1.4;
      const x = vw / 2 + (i.nx * vw / 2 - pan) * sc, y = vh / 2 + (i.ny * vh / 2 + off) * sc, fz = fs * sc, eg = i.p.inv, w = eg ? fz * 7 : i.w * fz * .5 + fz * .7, h = eg ? fz * 4.4 : fz * 1.15;
      if (x + w / 2 < 0 || x - w / 2 > vw || y + h / 2 < 0 || y - h / 2 > vh) continue;
      c.globalAlpha = Math.min(1, (d - 70) / 160) * Math.min(1, .25 + f);
      if (eg) {   // invitation: small tilted white rectangle, thin grey border
        c.save(); c.translate(x, y); c.rotate(-.157); c.fillStyle = '#fff'; c.fillRect(-w / 2, -h / 2, w, h);
        c.strokeStyle = '#999'; c.lineWidth = 1; c.strokeRect(-w / 2, -h / 2, w, h);
        if (fz > 5) { c.fillStyle = '#111'; c.textAlign = 'left'; c.font = fz * 1.1 + 'px Times New Roman,serif'; c.fillText('invitation', -w / 2 + fz * .6, -h / 2 + fz * 1.3); c.font = fz * .8 + 'px ' + FONT; c.fillText(eg, -w / 2 + fz * .6, -h / 2 + fz * 2.9); }
        c.restore(); c.textAlign = 'center'; hits.push([x - w / 2, y - h / 2, w, h, i.p]); continue;
      }
      if (fz > 10) {
        c.fillStyle = '#111'; c.font = fz * .5 + 'px ' + FONT; c.fillText(i.p.name, x, y - fz * .12);
        if (fz > 18) { c.globalAlpha *= .5; c.font = fz * .2 + 'px ' + FONT; c.fillText(i.p.year, x, y + fz * .35); }
      }
      hits.push([x - w / 2, y - h / 2, w, h, i.p]);
    }
    c.globalAlpha = 1;
    // publications: centered column, moves with scroll
    const n = btns.length, gap = Math.min(vh * .34, 260), s = t / TMAX;
    btns.forEach((b, k) => {
      const o = k - s * (n - 1), a = Math.abs(o);
      b.style.transform = `translate(-50%,calc(-50% + ${o * gap}px))`;
      b.style.opacity = Math.max(0, 1 - a * .55);
      b.style.pointerEvents = a < .75 ? 'auto' : 'none';
    });
  }

  const ptr = new Map(); let pd = 0;
  const dist = () => { if (ptr.size < 2) return 0; const [a, b] = [...ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const at = (x, y) => { for (let k = hits.length - 1; k >= 0; k--) { const h = hits[k]; if (x >= h[0] && x <= h[0] + h[2] && y >= h[1] && y <= h[1] + h[3]) return h[4]; } };
  H.addEventListener('wheel', e => { e.preventDefault(); tt = clamp(tt + e.deltaY * 1.2, 0, TMAX); }, { passive: false });
  H.addEventListener('pointerdown', e => { if (e.target.closest('header')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; pd = dist(); });
  addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (!p) { if (on && !ptr.size) cv.style.cursor = at(e.clientX, e.clientY) ? 'pointer' : 'default'; return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; mv += Math.abs(dx) + Math.abs(dy);
    if (ptr.size > 1) { const d = dist(); tt = clamp(tt + (d - pd) * 5, 0, TMAX); pd = d; }
    else { tt = clamp(tt - dy * 2.2, 0, TMAX); pt = clamp(pt - dx * 1.2, -vw * .7, vw * .7); }
  });
  addEventListener('pointerup', e => {
    if (!ptr.delete(e.pointerId)) return;
    if (!ptr.size && mv <= 6 && e.target === cv) { const p = at(e.clientX, e.clientY); if (p) go(p.inv ? '#/invitation/' + p.inv : '#/folder/' + p.id); }
  });
  addEventListener('pointercancel', e => ptr.delete(e.pointerId));
  addEventListener('keydown', e => { if (!on) return; if (e.key === 'ArrowDown' || e.key === ' ') tt = clamp(tt + 300, 0, TMAX); if (e.key === 'ArrowUp') tt = clamp(tt - 300, 0, TMAX); });
  addEventListener('resize', size); size();

  return {
    start() { if (on) return; on = true; if (!started) { started = true; t0 = performance.now() / 1000; } requestAnimationFrame(frame); },
    stop() { on = false; },
    reset() { tt = t = 0; pt = pan = 0; t0 = performance.now() / 1000; }   // replays the fall
  };
})();
