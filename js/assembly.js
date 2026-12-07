/* Paper fragments.
   Paper: seeded torn-edge geometry, so a publication always tears the same way. Coordinates are in page units:
   x 0..1 across the width, y 0..R down the height (R = height / width).
   Assembly: the view where the cover page, torn into four pieces, is put back together; completing it opens the reader. */
const Paper = (() => {
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const seed = str => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // a torn line from a to b: small wandering offsets perpendicular to the line, with the odd sharper notch
  function tear(r, ax, ay, bx, by, amp = .012) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, n = Math.max(6, Math.round(L / .022));
    const pts = [[ax, ay]]; let d = 0;
    for (let k = 1; k < n; k++) {
      const t = (k + (r() - .5) * .6) / n; d = d * .55 + (r() - .5) * amp;
      const j = d + (r() < .18 ? (r() - .5) * amp * 1.6 : 0);
      pts.push([ax + dx * t + nx * j, ay + dy * t + ny * j]);
    }
    pts.push([bx, by]); return pts;
  }
  const near = (H, x) => { let b = 1; H.forEach((p, k) => { if (k && k < H.length - 1 && Math.abs(p[0] - x) < Math.abs(H[b][0] - x)) b = k; }); return b; };
  const shape = (pts, R) => {
    pts = pts.map(([x, y]) => [clamp(x, 0, 1), clamp(y, 0, R)]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { pts, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  };

  // four pieces: one horizontal tear across the page, a separate vertical tear above and below it
  function pieces(id, R) {
    const r = rng(seed(id));
    const H = tear(r, 0, R * (.4 + r() * .2), 1, R * (.4 + r() * .2), .012 * Math.min(1, R * 1.4));
    const kT = near(H, .38 + r() * .24), kB = near(H, .38 + r() * .24);
    const VT = tear(r, .38 + r() * .24, 0, H[kT][0], H[kT][1]), VB = tear(r, H[kB][0], H[kB][1], .38 + r() * .24, R);
    return [
      [[0, 0], ...VT, ...H.slice(0, kT).reverse()],                          // top left
      [[1, 0], ...H.slice(kT).reverse(), ...VT.slice().reverse()],            // top right
      [...H.slice(0, kB + 1), ...VB, [0, R]],                                 // bottom left
      [...H.slice(kB), [1, R], ...VB.slice().reverse()]                       // bottom right
    ].map(p => shape(p, R));
  }

  // a single loose fragment torn out of the middle of the page (home object)
  function scrap(id, R) {
    const r = rng(seed(id + '/scrap')), h = Math.min(R * .5, .66), x0 = .08 + r() * .04, x1 = .92 - r() * .04, y0 = (R - h) / 2 + (r() - .5) * R * .1, y1 = y0 + h, a = .018;
    const T = tear(r, x0, y0, x1, y0, a), Rt = tear(r, x1, y0, x1, y1, a), B = tear(r, x1, y1, x0, y1, a), L = tear(r, x0, y1, x0, y0, a);
    return shape([...T, ...Rt.slice(1), ...B.slice(1), ...L.slice(1, -1)], R);
  }

  // CSS that shows exactly this piece of the page image inside a box with the piece's bounding-box proportions
  function css(s, R, src) {
    const [x0, y0, x1, y1] = s.b, bw = x1 - x0, bh = y1 - y0, pc = v => (v * 100).toFixed(3) + '%';
    return `background-image:url("${src}");background-size:${pc(1 / bw)} auto;` +
      `background-position:${bw < 1 ? pc(x0 / (1 - bw)) : '0'} ${bh < R ? pc(y0 / (R - bh)) : '0'};` +
      `clip-path:polygon(${s.pts.map(([x, y]) => pc((x - x0) / bw) + ' ' + pc((y - y0) / bh)).join(',')})`;
  }
  return { pieces, scrap, css };
})();

const Assembly = (() => {
  const view = document.getElementById('assemble'), stage = document.getElementById('asm-stage'), frame = document.getElementById('asm-frame');
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let P, R, parts = [], tw = 0, z = 1, drag = null, done = false, timer = 0, sw = 0, sh = 0;
  const openPub = () => { if (P && location.hash === '#/assemble/' + P.id) location.replace('#/pub/' + P.id); };
  document.getElementById('asm-open').onclick = openPub;

  function open(p) {
    clearTimeout(timer); done = false; drag = null; P = p; R = p.h / p.w;
    view.classList.remove('done', 'leaving'); view.classList.add('loading');
    document.getElementById('asm-title').textContent = p.title;
    stage.querySelectorAll('.piece').forEach(e => e.remove());
    const src = coverSrc(p), im = new Image(); im.src = src;
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { if (P === p) view.classList.remove('loading'); });
    parts = Paper.pieces(p.id, R).map((s, k) => {
      const el = document.createElement('div'), i = document.createElement('i');
      el.className = 'piece'; i.style.cssText = Paper.css(s, R, src); el.appendChild(i); stage.appendChild(el);
      const q = { el, s, k, placed: false, fx: null, fy: null };
      i.addEventListener('pointerdown', e => down(e, q));
      return q;
    });
    layout(true);
  }

  // target page sits in the middle; pieces start in the opposite corners of the stage (no rotation)
  function layout(scatter) {
    sw = stage.clientWidth; sh = stage.clientHeight;
    tw = Math.min(sw * .74, sh * .58 / R, 760); const th = tw * R, tx = (sw - tw) / 2, ty = (sh - th) / 2;
    Object.assign(frame.style, { left: tx + 'px', top: ty + 'px', width: tw + 'px', height: th + 'px' });
    const r = () => Math.random();
    parts.forEach(q => {
      const [x0, y0, x1, y1] = q.s.b;
      q.w = (x1 - x0) * tw; q.h = (y1 - y0) * tw; q.cx = tx + x0 * tw; q.cy = ty + y0 * tw;
      q.el.style.width = q.w + 'px'; q.el.style.height = q.h + 'px';
      if (q.placed) { q.x = q.cx; q.y = q.cy; }
      else if (scatter || q.fx === null) {                                  // top-left piece goes bottom-right, etc.
        const right = !(q.k % 2), bottom = q.k < 2, m = 6;
        q.x = right ? sw - q.w - m - r() * sw * .06 : m + r() * sw * .06;
        q.y = bottom ? sh - q.h - m - r() * sh * .05 : m + r() * sh * .05;
      } else { q.x = q.fx * sw; q.y = q.fy * sh; }
      put(q);
    });
  }
  function put(q) {
    if (!q.placed) { q.x = clamp(q.x, 0, Math.max(0, sw - q.w)); q.y = clamp(q.y, 0, Math.max(0, sh - q.h)); q.fx = q.x / sw; q.fy = q.y / sh; }
    q.el.style.transform = `translate(${q.x}px,${q.y}px)`;
  }

  function down(e, q) {
    if (done || q.placed || drag) return;
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    drag = { q, id: e.pointerId, ox: e.clientX - q.x, oy: e.clientY - q.y };
    q.el.style.zIndex = ++z; q.el.classList.add('lift');
  }
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault(); const q = drag.q; q.x = e.clientX - drag.ox; q.y = e.clientY - drag.oy; put(q);
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const q = drag.q; drag = null; q.el.classList.remove('lift');
    if (Math.hypot(q.x - q.cx, q.y - q.cy) < Math.max(26, tw * .09)) {        // close enough: snap and lock
      q.placed = true; q.x = q.cx; q.y = q.cy; q.el.style.zIndex = 0; q.el.classList.add('placed'); put(q);
      if (parts.every(p => p.placed)) finish();
    }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  function finish() {
    done = true; view.classList.add('done');
    timer = setTimeout(() => { view.classList.add('leaving'); timer = setTimeout(openPub, RM ? 0 : 420); }, RM ? 500 : 1300);
  }
  addEventListener('resize', () => { if (view.classList.contains('on')) layout(false); });
  return { open, stop() { clearTimeout(timer); drag = null; } };
})();
