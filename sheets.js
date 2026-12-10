// The archive's pages as panels over the paused stack: about, classlist, a person, a memory, a publication.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const key = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const pad = n => String(n).padStart(2, '0');
const size = b => b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;

export function sheets({ manifest, content, jump, box, send, onOpen, onClose }){
  const el = document.getElementById('sheet'), col = el.querySelector('.col');
  const looks = manifest.looks, alias = content.alias || {}, P = content.pubs;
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
  const count = p => p.looks.length + p.prints.length + p.scent.length + p.quotes.length;
  const years = p => [...p.years].sort((a, b) => a - b).join(', ');
  const byYear = () => {
    const m = new Map();
    for (const [k, p] of people) for (const y of p.years) { if (!m.has(y)) m.set(y, []); m.get(y).push([k, p]); }
    return [...m].sort((a, b) => a[0] - b[0]).map(([y, l]) => [y, l.sort((a, b) => a[1].name.localeCompare(b[1].name))]);
  };

  let open = false, hideTimer = 0;
  const mem = new Map();
  function show(html, cls = ''){
    clearTimeout(hideTimer); el.onscroll = null;
    const was = open && !el.hidden;
    col.innerHTML = html; el.classList.toggle('reader', cls === 'reader'); el.classList.toggle('form', cls === 'form'); el.scrollTop = 0; col.scrollTop = 0;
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
  // empty space closes; anything with content in it stays, and the form only closes on its X
  el.addEventListener('click', e => { if ((e.target === el || e.target === col) && !el.classList.contains('form')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
  col.addEventListener('click', e => {
    const t = e.target.closest('[data-do]'); if (!t) return;
    const [what, a, b] = t.dataset.do.split('|');
    if (what === 'person') openPerson(a);
    else if (what === 'read') openReader(a, +b);
    else if (what === 'jump'){ close(); jump(+a); }
    else if (what === 'classlist') openClasslist();
    else if (what === 'memory') openMemory(a);
    else if (what === 'close') close();
  });

  // a thumbnail cropped to the figure (or print) inside its tall frame
  const crop = (i, h) => {
    const src = `looks/${pad(i)}.webp`, b = box(i);
    if (!b) return `<img src="${src}" style="height:${h}px" alt="">`;
    const p = 0.015, x0 = Math.max(0, b[0] - p), y0 = Math.max(0, b[1] - p), x1 = Math.min(1, b[2] + p), y1 = Math.min(1, b[3] + p);
    const ih = h / (y1 - y0), iw = ih * 720 / 1296;
    return `<span class="crop" style="width:${Math.round(iw * (x1 - x0))}px;height:${h}px"><img src="${src}" alt="" style="width:${iw}px;height:${ih}px;margin-left:${-x0 * iw}px;margin-top:${-y0 * ih}px"></span>`;
  };
  const title = id => esc(P[id].title.toUpperCase());
  const ref = (id, n, extra) => `<span class="m ref">${title(id)}${extra ? `, ${esc(extra)}` : ''} → P. ${pad(n)}</span>`;
  const head = (h, right = '') => `<div class="top"><div class="hd"><h1>${h}</h1>${right ? `<span class="m">${right}</span>` : ''}</div></div>`;

  function openAbout(){
    const names = byYear().reduce((s, [, l]) => s + l.length, 0);
    show(`${head('ABOUT')}<p class="tx">${esc(content.about)}</p>
      <nav>${Object.keys(P).map(id => `<button class="ix" data-do="read|${id}|1"><span>${title(id)}</span><span class="m">${P[id].pages} PAGES</span></button>`).join('')}
      <button class="ix" data-do="classlist"><span>CLASSLIST</span><span class="m">${names} NAMES</span></button>
      <button class="ix" data-do="memory"><span>SUBMIT A MEMORY</span><span class="m">[+]</span></button></nav>`);
  }

  function openClasslist(){
    const Y = byYear();
    show(`${head('CLASSLIST', Y.reduce((s, [, l]) => s + l.length, 0))}`
      .replace('</div></div>', '</div><div class="search"><input id="q" placeholder="search a name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div></div>')
      + Y.map(([y, l]) => `<section class="yr"><span class="m"><b>${y}</b>${l.length}</span><div class="names">${l.map(([k, p]) =>
        `<button data-k="${k}" data-do="person|${k}"${count(p) ? ' class="on"' : ''}><span>${esc(p.name)}</span>${count(p) ? `<span class="m">${count(p)}</span>` : ''}</button>`).join('')}</div></section>`).join(''));
    const q = col.querySelector('#q');
    q.oninput = () => {
      const s = key(q.value);
      col.querySelectorAll('.names button').forEach(b => { b.hidden = !!s && !b.dataset.k.includes(s); });
      col.querySelectorAll('.yr').forEach(sec => { sec.hidden = ![...sec.querySelectorAll('.names button')].some(b => !b.hidden); });
    };
  }

  function openPerson(k){
    const p = people.get(k); if (!p) return;
    const post = p.looks.map(i => looks[i]).find(l => l.post)?.post;
    const rows = [
      ...p.scent.map(s => `<div class="row" role="button" tabindex="0" data-do="read|sensory-archive|${s.page}"><span class="m">SCENT</span>
        <span><span class="q">‘${esc(s.note).replace(/\n/g, '<br>')}’</span><span class="d">${esc(s.desc)}</span>${ref('sensory-archive', s.page, s.show)}</span></div>`),
      ...p.quotes.map(i => `<div class="row" role="button" tabindex="0" data-do="read|collective-memory|${looks[i].page}"><span class="m">QUOTE</span>
        <span><span class="q">‘${esc(looks[i].quote)}’</span>${ref('collective-memory', looks[i].page)}</span></div>`),
      ...(mem.get(k) || []).map(m => `<div class="row"><span class="m">MEMORY</span><span>${m.text ? `<span class="q">‘${esc(m.text).replace(/\n/g, '<br>')}’</span>` : ''}
        ${m.by ? `<span class="d">– ${esc(m.by)}</span>` : ''}${m.files?.length ? `<span class="mf">${m.files.map(f =>
        `<a href="${esc(f.href)}" target="_blank" rel="noopener"><img src="${esc(f.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">${f.video ? '<span class="m">▶&#xFE0E;</span>' : ''}</a>`).join('')}</span>` : ''}</span></div>`),
      p.prints.length ? `<div class="row"><span class="m">PRINTS</span><span class="prints">${p.prints.map(i =>
        `<button data-do="read|collective-memory|${looks[i].page}">${crop(i, 92)}<span class="m">→ P. ${pad(looks[i].page)}</span></button>`).join('')}</span></div>` : ''];
    show(`${head(esc(p.name.toUpperCase()), years(p))}
      ${p.looks.length ? `<div class="strip">${p.looks.map((i, j) => `<button class="cell" data-do="jump|${i}"><span class="m">${pad(j + 1)}</span>${crop(i, 168)}</button>`).join('')}</div>` : ''}
      ${rows.join('')}
      <div class="acts"><button class="btn" data-do="memory|${k}">SUBMIT A MEMORY</button>${post ? `<a class="btn alt" href="${esc(post)}" target="_blank" rel="noopener">INSTAGRAM ↗&#xFE0E;</a>` : ''}</div>`);
  }

  const fhead = `<div class="fh"><h1>SUBMIT A MEMORY</h1><button type="button" class="x" data-do="close" aria-label="close"></button></div>`;
  function openMemory(k){
    show(`<form id="sf" class="fs" novalidate>${fhead}<div class="fb">
      <div class="row"><span class="m">FOR</span><div><input id="who" placeholder="start typing a name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
        <div class="pick" role="button" tabindex="0" hidden></div><div class="sug"></div></div></div>
      <div class="row"><span class="m">MEMORY</span><textarea class="write" name="text" rows="5" placeholder="a memory"></textarea></div>
      <div class="row"><span class="m">PHOTOS</span><div><label class="file"><input type="file" name="files" multiple accept="image/*,video/*" hidden><span class="m">[+]</span><span>add photos or video</span></label><div class="files"></div></div></div>
      <div class="row"><span class="m">FROM</span><input name="contributor" placeholder="your name (optional)" autocomplete="name"></div>
      <label class="row chk"><span class="m box">[ ]</span><span><input type="checkbox" name="ok" hidden>I have the right to share this, and agree it can be published after review.</span></label></div>
      <div class="send"><p class="m msg">${send ? '' : 'submissions are not open yet'}</p><button class="btn" disabled>SEND MEMORY</button></div></form>`, 'form');
    const f = col.querySelector('#sf'), who = f.querySelector('#who'), pick = f.querySelector('.pick'), sug = f.querySelector('.sug');
    const ta = f.querySelector('.write'), file = f.querySelector('input[type=file]'), ok = f.querySelector('input[type=checkbox]');
    const btn = f.querySelector('.btn'), msg = f.querySelector('.msg');
    let chosen = null;
    const ready = () => { btn.disabled = !send || !ok.checked; };
    const choose = kk => {
      chosen = kk; sug.innerHTML = '';
      const p = kk && people.get(kk);
      who.hidden = !!p; pick.hidden = !p;
      pick.innerHTML = p ? `<span>${esc(p.name)}</span><span class="m">${years(p)} [×]</span>` : '';
      if (!p){ who.value = ''; who.focus(); }
    };
    if (k && people.has(k)) choose(k);
    who.oninput = () => {
      const s = key(who.value);
      sug.innerHTML = s.length < 2 ? '' : [...people].filter(([kk]) => kk.includes(s)).slice(0, 6)
        .map(([kk, p]) => `<button type="button" data-pick="${kk}"><span>${esc(p.name)}</span><span class="m">${years(p)}</span></button>`).join('');
    };
    sug.onclick = e => { const b = e.target.closest('[data-pick]'); if (b) choose(b.dataset.pick); };
    pick.onclick = () => choose(null);
    // the writing area grows with what's written instead of scrolling inside itself
    ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    file.onchange = () => {
      f.querySelector('.files').innerHTML = [...file.files].map(x => `<span class="m"><span>${esc(x.name)}</span><span>${size(x.size)}</span></span>`).join('');
    };
    ok.onchange = () => { f.querySelector('.box').textContent = ok.checked ? '[●]' : '[ ]'; ready(); };
    f.onsubmit = async e => {
      e.preventDefault();
      if (!send) return;
      if (!ta.value.trim() && !file.files.length) return msg.textContent = 'add a memory or a file';
      if (!chosen) return msg.textContent = 'choose a name from the list';
      const fd = new FormData(f); fd.set('person', chosen); fd.set('name', people.get(chosen).name);
      btn.disabled = true; msg.textContent = '';
      try {
        await send(fd);
        show(`<div class="fs">${fhead}<div class="fb"><p class="tx">received. it will appear once reviewed.</p></div></div>`, 'form');
      } catch (err) { msg.textContent = err.say || 'could not send. try again.'; ready(); }
    };
  }

  // names the archive knows become links to their person panel
  const named = [...people.values()].sort((a, b) => b.name.length - a.name.length);
  const link = t => {
    let h = esc(t);
    for (const p of named) if (t.includes(p.name)) h = h.split(esc(p.name)).join(`<button class="nm" data-do="person|${pk(p.name)}">${esc(p.name)}</button>`);
    return h;
  };
  const photo = p => `<figure><img src="${esc(p.src)}" width="${p.w}" height="${p.h}" alt="" loading="lazy">${p.credit ? `<figcaption class="m">${link(p.credit)}</figcaption>` : ''}</figure>`;
  const br = t => esc(t).replace(/\n/g, '<br>');
  // a sensory archive entry: the diary if there is one, then its perfume
  const scent = (e, j) => `<section class="en sa${e.diary ? '' : ' pull'}" id="pg${j + 1}"><div class="eh m"><span>${pad(j + 1)}</span><span>${esc(e.head || e.show)}</span></div>
    ${e.diary ? `<div class="dy">${e.diary.map(t => `<p>${esc(t)}</p>`).join('')}<p class="by">– ${link(e.by)}</p></div>` : ''}
    <div class="pf"><p class="m">PERFUME</p>${e.quotes.map(q => `<p class="eq">${br(q)}</p>`).join('')}
      ${e.cite ? `<p class="by">${link(e.cite)}</p>` : ''}${e.notes.map(t => `<p class="nt">${esc(t)}</p>`).join('')}</div></section>`;
  const entry = (e, j) => e.notes ? scent(e, j) : `<section class="en${e.photos ? '' : ' pull'}" id="pg${j + 1}"><div class="eh m"><span>${pad(j + 1)}</span><span>${esc(e.year || '')}</span></div>
    ${e.quote ? `<p class="eq">${esc(e.quote)}</p><p class="by">– ${link(e.by)}</p>` : ''}
    ${e.photos ? `<div class="ph${e.photos.length < 2 ? '' : e.photos.every(p => p.w < 700) ? ' pair' : ' two'}">${e.photos.map(photo).join('')}</div>${e.credit ? `<p class="m cr">${link(e.credit)}</p>` : ''}` : ''}</section>`;

  function openReader(pub, n = 1){
    const R = P[pub], E = R.entries, total = E ? E.length : R.pages;
    // every page reserves its size, so opening at a page lands there before the images arrive
    const scans = () => `<div class="pages${pub === 'sketch-archive' ? ' flip' : ''}">${Array.from({ length: R.pages }, (_, j) => `<figure class="pg" id="pg${j + 1}"><span class="m">P. ${pad(j + 1)}</span>
      <img src="pub/${pub}/${pad(j + 1)}.jpg" width="${R.w}" height="${R.h}" alt="${esc(R.title)}, page ${j + 1}" ${Math.abs(j + 1 - n) > 1 ? 'loading="lazy"' : ''}></figure>`).join('')}</div>`;
    show(`<div class="rbar"><h1>${title(pub)}</h1><span class="m"><b class="pn">${pad(n)}</b> / ${pad(total)}</span></div>${R.intro ? `<p class="tx ri">${esc(R.intro)}</p>` : ''}${E ? E.map(entry).join('') : scans()}`, 'reader');
    const pn = col.querySelector('.pn');
    // the count is the entry crossing a line a quarter down, or the last one once the end is reached
    const secs = [...col.querySelectorAll('[id^=pg]')];
    el.onscroll = () => {
      let k = 1; const y = innerHeight * .25;
      for (const g of secs) if (g.getBoundingClientRect().top <= y) k = +g.id.slice(2);
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) k = secs.length;
      pn.textContent = pad(k);
    };
    if (n > 1) requestAnimationFrame(() => col.querySelector(`#pg${n}`).scrollIntoView({ block: 'start' }));
  }

  // approved memories from the sheet, newest first under each person
  const memories = list => { mem.clear(); for (const m of list.slice().sort((a, b) => b.time - a.time)) if (people.has(m.person)) { if (!mem.has(m.person)) mem.set(m.person, []); mem.get(m.person).push(m); } };
  return { openAbout, openClasslist, openPerson, openMemory, openReader, close, memories, people, pk, isOpen: () => open };
}
