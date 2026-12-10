// The archive's pages as frosted sheets over the paused stack: about, classlist, a person, a memory, a publication.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const key = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

export function sheets({ manifest, content, jump, box, onOpen, onClose }){
  const el = document.getElementById('sheet'), col = el.querySelector('.col');
  const looks = manifest.looks, alias = content.alias || {};
  const pk = n => key(alias[n] || n);
  // everyone the archive knows: class lists, looks, photographers, diarists
  const people = new Map();
  const person = (name, year) => {
    const k = pk(name);
    if (!people.has(k)) people.set(k, { name, years: new Set(), looks: [], prints: [], scent: [], quotes: [] });
    const p = people.get(k); if (year) p.years.add(year); return p;
  };
  content.classes.forEach(c => c.names.forEach(n => person(n, c.year)));
  looks.forEach((l, i) => {
    if (l.skip) return;
    if (!l.kind && l.name) person(l.name, l.year).looks.push(i);
    if (l.kind === 'print'){
      (l.people || []).forEach(n => person(n, l.year).prints.push(i));
      if (l.quote) person(l.by).quotes.push(i);
    }
  });
  content.scent.forEach(s => person(s.by, s.year).scent.push(s));
  const rich = p => p.looks.length || p.prints.length || p.scent.length || p.quotes.length;

  let open = false;
  let hideTimer = 0;
  function show(html, cls = ''){
    clearTimeout(hideTimer);
    const was = open && !el.hidden;
    col.innerHTML = html; el.classList.toggle('reader', cls === 'reader'); el.scrollTop = 0; col.scrollTop = 0;
    if (was) col.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    else { el.hidden = false; el.offsetWidth; el.classList.add('in'); }
    if (!open){ open = true; onOpen(); }
  }
  // fade the panel out, then let the stack move again
  function close(){
    if (!open) return;
    open = false; el.classList.remove('in'); onClose();
    hideTimer = setTimeout(() => { el.hidden = true; col.innerHTML = ''; }, 320);
  }
  // empty space closes; anything with content in it stays
  el.addEventListener('click', e => { if (e.target === el || e.target === col || e.target.classList.contains('pages')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
  col.addEventListener('click', e => {
    const t = e.target.closest('[data-do]'); if (!t) return;
    const [what, a, b] = t.dataset.do.split('|');
    if (what === 'person') openPerson(a);
    else if (what === 'read') openReader(a, +b);
    else if (what === 'jump'){ close(); jump(+a); }
    else if (what === 'classlist') openClasslist();
    else if (what === 'memory') openMemory(a);
  });

  // a thumbnail cropped to the figure (or print) inside its tall frame
  const crop = (i, h) => {
    const src = `looks/${String(i).padStart(2, '0')}.webp`, b = box(i);
    if (!b) return `<img src="${src}" style="height:${h}px" alt="">`;
    const p = 0.015, x0 = Math.max(0, b[0] - p), y0 = Math.max(0, b[1] - p), x1 = Math.min(1, b[2] + p), y1 = Math.min(1, b[3] + p);
    const ih = h / (y1 - y0), iw = ih * 720 / 1296;
    return `<span class="crop" style="width:${Math.round(iw * (x1 - x0))}px;height:${h}px"><img src="${src}" alt="" style="width:${iw}px;height:${ih}px;margin-left:${-x0 * iw}px;margin-top:${-y0 * ih}px"></span>`;
  };
  const thumb = i => `<button class="th" data-do="jump|${i}">${crop(i, 170)}</button>`;
  const page = (pub, n) => `pub/${pub}/${String(n).padStart(2, '0')}.jpg`;

  function openAbout(){
    const P = content.pubs;
    show(`<p class="tx">${esc(content.about)}</p>
      <nav>${Object.keys(P).map(id => `<button data-do="read|${id}|1">${esc(P[id].title.toLowerCase())}</button>`).join('')}
      <button data-do="classlist">classlist</button><button data-do="memory">memory submission</button></nav>`);
  }

  function openClasslist(){
    const byYear = new Map();
    for (const [k, p] of people) for (const y of p.years) { if (!byYear.has(y)) byYear.set(y, []); byYear.get(y).push([k, p]); }
    const years = [...byYear.keys()].sort((a, b) => a - b);
    show(`<div class="bar"><input id="q" class="field" placeholder="search a name" autocomplete="off" spellcheck="false"></div>
      ${years.map(y => `<section data-y="${y}"><h2>${y}</h2><ul>${byYear.get(y).sort((a, b) => a[1].name.localeCompare(b[1].name))
        .map(([k, p]) => `<li data-k="${k}"><button data-do="person|${k}" class="${rich(p) ? 'on' : ''}">${esc(p.name)}</button></li>`).join('')}</ul></section>`).join('')}`);
    const q = col.querySelector('#q');
    q.oninput = () => {
      const s = key(q.value);
      col.querySelectorAll('li').forEach(li => { li.hidden = !!s && !li.dataset.k.includes(s); });
      col.querySelectorAll('section').forEach(sec => { sec.hidden = ![...sec.querySelectorAll('li')].some(li => !li.hidden); });
    };
  }

  function openPerson(k){
    const p = people.get(k); if (!p) return;
    const yrs = [...p.years].sort();
    const l0 = p.looks.map(i => looks[i]).find(l => l.post);
    show(`<h1>${esc(p.name)}</h1>${yrs.length ? `<p class="meta">white show ${yrs.join(', ')}</p>` : ''}
      ${p.looks.length ? `<div class="grid">${p.looks.map(thumb).join('')}</div>` : ''}
      ${p.prints.length ? `<div class="grid prints">${p.prints.map(i => `<button class="th" data-do="read|collective-memory|${looks[i].page}">${crop(i, 120)}</button>`).join('')}</div>` : ''}
      ${p.scent.map(s => `<button class="note" data-do="read|sensory-archive|${s.page}"><span class="k">${esc(content.pubs['sensory-archive'].title)}, ${esc(s.show)}</span>
        <span class="q">‘${esc(s.note).replace(/\n/g, '<br>')}’</span><span>${esc(s.desc)}</span></button>`).join('')}
      ${p.quotes.map(i => `<button class="note" data-do="read|collective-memory|${looks[i].page}"><span class="k">${esc(content.pubs['collective-memory'].title)}</span>
        <span class="q">‘${esc(looks[i].quote)}’</span></button>`).join('')}
      <nav><button class="go" data-do="memory|${k}">contribute a memory</button>${l0 ? `<a href="${esc(l0.post)}" target="_blank" rel="noopener">instagram</a>` : ''}</nav>`);
  }

  function openMemory(k){
    const p = k && people.get(k), yrs = p ? [...p.years].sort().join(', ') : '';
    show(`<form id="sf" class="mem"><h1>SUBMIT A MEMORY</h1>
      <p class="meta"${p ? '' : ' hidden'}>${p ? `for ${esc(p.name)}${yrs ? `, white show ${yrs}` : ''}` : ''}</p>
      ${p ? '' : `<input id="who" placeholder="whose folder? start typing a name" autocomplete="off" spellcheck="false"><div id="sug"></div>`}
      <textarea class="write" rows="6" placeholder="a memory"></textarea>
      <div class="mfoot">
        <label class="file"><input type="file" multiple accept="image/*,video/*" hidden><span>add photos or video</span></label>
        <input placeholder="your name (optional)" autocomplete="name">
        <input type="email" placeholder="email (optional, never shown)" autocomplete="email">
        <label class="chk"><input type="checkbox" hidden><i></i><span>I have the right to share this, and agree it can be published after review.</span></label>
        <div class="send"><p class="quiet">submissions are not open yet</p><button class="btn" disabled>send memory</button></div>
      </div></form>`);
    // the writing area grows with what's written instead of scrolling inside itself
    const ta = col.querySelector('.write');
    ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    const who = col.querySelector('#who');
    if (who) who.oninput = () => {
      const s = key(who.value);
      col.querySelector('#sug').innerHTML = s.length < 2 ? '' : [...people].filter(([kk]) => kk.includes(s)).slice(0, 6)
        .map(([kk, pp]) => `<button type="button" data-pick="${kk}">${esc(pp.name)}</button>`).join('');
    };
    // picking a name keeps whatever was already typed
    col.querySelector('#sug')?.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]'); if (!b) return;
      who.value = people.get(b.dataset.pick).name; who.dataset.k = b.dataset.pick; col.querySelector('#sug').innerHTML = '';
      const pp = people.get(b.dataset.pick), y = [...pp.years].sort().join(', ');
      const m = col.querySelector('.meta'); m.textContent = `for ${pp.name}${y ? `, white show ${y}` : ''}`; m.hidden = false; who.hidden = true;
      m.onclick = () => { m.hidden = true; who.hidden = false; who.value = ''; delete who.dataset.k; who.focus(); };
    });
    const f = col.querySelector('input[type=file]');
    f.onchange = () => { f.nextElementSibling.textContent = f.files.length ? `${f.files.length} file${f.files.length > 1 ? 's' : ''}` : 'add photos or video'; };
    col.querySelector('#sf').onsubmit = e => e.preventDefault();
  }

  function openReader(pub, n = 1){
    const P = content.pubs[pub];
    // every page reserves its size, so opening at a page lands there before the images arrive
    show(`<div class="pages${pub === 'sketch-archive' ? ' flip' : ''}">${Array.from({ length: P.pages }, (_, j) => `<img id="pg${j + 1}" src="${page(pub, j + 1)}" width="${P.w}" height="${P.h}" alt="${esc(P.title)}, page ${j + 1}" ${Math.abs(j + 1 - n) > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>`, 'reader');
    if (n > 1) requestAnimationFrame(() => col.querySelector(`#pg${n}`).scrollIntoView({ block: 'start' }));
  }

  return { openAbout, openClasslist, openPerson, openMemory, openReader, close, people, pk, isOpen: () => open };
}
