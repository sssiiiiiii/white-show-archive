/* Pages follow the sitemap: landing > home > about | classlist > lookup > folder > memory submission | publications */
const $ = s => document.querySelector(s);
let nav = 0;
const go = h => { nav++; location.hash = h; };
const back = d => nav > 0 ? (nav--, history.back()) : (location.hash = d);
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'), b = e.target.closest('[data-back]');
  if (g) go(g.dataset.go); else if (b) back(b.dataset.back);
});

const lv = $('#lv');
if (CONFIG.landingVideo) lv.src = CONFIG.landingVideo; else lv.hidden = true;
$('#enter').onclick = () => go('#/home');
$('#reset').onclick = () => Pile.reset();
$('#hide').onclick = e => { const h = document.body.classList.toggle('pubs-hidden'); e.target.textContent = h ? 'show publications' : 'hide publications'; };

let cur = '';
const show = id => {
  cur = id;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === id));
  Pile[id === 'home' ? 'start' : 'stop']();
  if (CONFIG.landingVideo) id === 'landing' ? lv.play().catch(() => {}) : lv.pause();
};

// classlist (name index)
$('#cl').innerHTML = [...new Set(PEOPLE.map(p => p.year))].map(y =>
  `<h2>${y}</h2><ul>${PEOPLE.filter(p => p.year === y).map(p => `<li><button data-go="#/folder/${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`).join('');

// lookup
function find(q) {
  q = q.trim().toLowerCase();
  $('#res').innerHTML = q ? (PEOPLE.filter(p => p.name.toLowerCase().includes(q)).slice(0, 60)
    .map(p => `<li><button data-go="#/folder/${p.id}">${esc(p.name)}<span>${p.year}</span></button></li>`).join('') || '<li class="quiet">no match</li>') : '';
}
$('#q').oninput = e => find(e.target.value);

// invitation pages (easter eggs): dialog over the current page; closing returns to it unchanged
const egg = y => `<button class="egg" data-go="#/invitation/${y}" aria-label="invitation ${y}">invitation<small>${y}</small></button>`;
$('#cl').insertAdjacentHTML('afterend', egg(2020));
$('#res').insertAdjacentHTML('afterend', egg(2019));
const inv = $('#inv');
const closeInv = () => { if (inv.open) inv.close(); back('#/' + (cur || 'home')); };
$('#iclose').onclick = closeInv;
inv.addEventListener('cancel', e => { e.preventDefault(); closeInv(); });
function openInv(id) {
  Pile.stop();
  $('#ib').innerHTML = `<p class="kicker">Invitation / demo object</p><h2 id="ititle">An invitation, ${id}</h2><div class="object-stage" id="object-stage"><div class="invitation-model" id="model"><div class="face"><span>the white show<br>${id}</span><small>invitation placeholder</small></div><div class="face back"><span>${id}</span><small>reverse / scan pending</small></div></div></div><div class="object-controls"><button id="flat">Flat view</button><button id="object">Object view</button><button id="flip">Turn over</button></div><p class="muted" style="text-align:center">Drag to rotate in object view.</p><dl class="details"><dt>Demo year</dt><dd>${id}</dd><dt>Original object</dt><dd>Not supplied</dd></dl><p class="status-note">This is a rotatable paper placeholder, not a scan or reconstruction of a historical invitation. Its year demonstrates the object label and awaits confirmation from the original.</p>`;
  if (!inv.open) inv.showModal();
  inv.scrollTop = 0; $('#iclose').focus();
  let rx = -12, ry = -20, flat = false, point = null;
  const model = $('#model'), area = $('#object-stage'), draw = () => model.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  $('#flat').onclick = () => { flat = true; rx = 0; ry = 0; draw(); };
  $('#object').onclick = () => { flat = false; rx = -12; ry = -20; draw(); };
  $('#flip').onclick = () => { ry += 180; draw(); };
  area.onpointerdown = e => { point = { x: e.clientX, y: e.clientY }; area.setPointerCapture(e.pointerId); };
  area.onpointermove = e => { if (!point || flat) return; ry += (e.clientX - point.x) * .7; rx = Math.max(-70, Math.min(70, rx - (e.clientY - point.y) * .5)); point = { x: e.clientX, y: e.clientY }; draw(); };
  area.onpointerup = area.onpointercancel = () => point = null;
}

// individual folder
function folder(p) {
  const items = CONTRIBUTIONS.filter(c => c.personId === p.id);
  $('#fo').innerHTML = `<h1>${esc(p.name)}</h1><p class="meta">white show ${p.year}</p>` +
    (items.length ? `<div class="grid">${items.map(c => c.type === 'image' ? `<img loading="lazy" src="${esc(c.src)}" alt="${esc(c.credit || '')}">` : `<p class="tx">${esc(c.text)}</p>`).join('')}</div>` : '<p class="quiet">no memories published yet</p>') +
    `<button class="btn" data-go="#/submit/${p.id}">contribute a memory</button>`;
  $('#fo').querySelectorAll('.grid img').forEach(i => i.onclick = () => i.classList.toggle('on'));
}

// memory submission
function submit(p) {
  const off = !CONFIG.submitEndpoint;
  $('#su').innerHTML = `<h1>memory submission</h1><form id="sf">` +
    (p ? `<p class="meta">for ${esc(p.name)}, white show ${p.year}</p><input type="hidden" name="person" value="${p.id}">`
      : `<input name="who" list="dl" placeholder="whose folder? start typing a name" required><datalist id="dl">${PEOPLE.map(x => `<option value="${esc(x.name)} (${x.year})">`).join('')}</datalist>`) +
    `<textarea name="text" rows="6" placeholder="a memory"></textarea>
    <input type="file" name="files" multiple accept="image/*,video/*">
    <input name="contributor" placeholder="your name (optional)">
    <input type="email" name="email" placeholder="email (optional, never shown)">
    <label class="chk"><input type="checkbox" name="ok" required> I have the right to share this, and agree it can be published after review.</label>
    <button class="btn" ${off ? 'disabled' : ''}>send memory</button>
    <p id="msg" class="quiet">${off ? 'submissions are not open yet' : ''}</p></form>${egg(2021)}`;
  $('#sf').onsubmit = async e => {
    e.preventDefault(); const f = e.target, fd = new FormData(f), m = $('#msg');
    if (!fd.get('text').trim() && !f.elements.files.files.length) return m.textContent = 'add a memory or a file';
    if (!fd.get('person')) { const x = PEOPLE.find(q => `${q.name} (${q.year})` === fd.get('who')); if (!x) return m.textContent = 'choose a name from the list'; fd.set('person', x.id); }
    try { const r = await fetch(CONFIG.submitEndpoint, { method: 'POST', body: fd }); if (!r.ok) throw 0; f.reset(); m.textContent = 'received. it will appear once reviewed.'; }
    catch { m.textContent = 'could not send. try again.'; }
  };
}

// publication reader
const sec = s => s.t === 'text' ? `<p class="tx">${esc(s.text)}</p>`
  : s.t === 'row' ? `<div class="row">${s.images.map(i => `<img loading="lazy" src="${esc(i)}" alt="">`).join('')}</div>`
  : `<figure><img loading="lazy" src="${esc(s.src)}" alt="${esc(s.alt || '')}">${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
function pub(p) {
  $('#pb').innerHTML = `<h1>${esc(p.title)}</h1><p class="meta">${esc(p.sub || '')}</p>` + (p.sections.length ? p.sections.map(sec).join('') : '<p class="quiet">material to come</p>') + (p.id === 'hands' ? egg(2020) : '');
}

function route() {
  const [, v, a] = (location.hash || '#/landing').split('/');
  const P = PUBS.find(x => x.id === a);
  if (v !== 'invitation' && inv.open) inv.close();
  if (v === 'invitation' && ['2019', '2020', '2021'].includes(a)) { if (!cur) show('home'); openInv(a); return; }
  if (v === 'home') show('home');
  else if (v === 'about') show('about');
  else if (v === 'classlist') show('classlist');
  else if (v === 'lookup') { show('lookup'); $('#q').value = ''; find(''); $('#q').focus(); }
  else if (v === 'folder' && BY[a]) { folder(BY[a]); show('folder'); }
  else if (v === 'submit') { submit(BY[a]); show('submit'); }
  else if (v === 'pub' && P) { if (P.href) location.href = P.href; else { pub(P); show('pub'); } }
  else show('landing');
}
addEventListener('hashchange', route);
route();
