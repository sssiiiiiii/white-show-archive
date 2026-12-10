// Submitted memories live in a Google Sheet behind an Apps Script web app (submissions/Code.gs).
const MAX = 25e6;

// shrink big photos before they travel; videos and small images go as they are
async function pack(f){
  let blob = f, name = f.name;
  if (/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) && f.size > 1.5e6) try {
    const bmp = await createImageBitmap(f), s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    name = name.replace(/\.\w+$/, '') + '.jpg';
  } catch { blob = f; name = f.name; }
  const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  return { name, type: blob.type || f.type || 'application/octet-stream', size: blob.size, data };
}

export function sender(url){
  return async fd => {
    const files = await Promise.all(fd.getAll('files').filter(f => f.size).map(pack));
    if (files.reduce((n, f) => n + f.size, 0) > MAX) throw Object.assign(new Error('too large'), { say: 'files are over 25 MB together' });
    // a plain-text body keeps the request simple enough that Apps Script answers it without a preflight
    const r = await fetch(url, { method: 'POST', body: JSON.stringify({
      person: fd.get('person'), name: fd.get('name'), text: fd.get('text') || '',
      contributor: fd.get('contributor') || '', email: fd.get('email') || '',
      files: files.map(({ name, type, data }) => ({ name, type, data })),
    }) });
    if (!(await r.json()).ok) throw new Error('rejected');
  };
}

export const load = url => fetch(url).then(r => r.json()).catch(() => []);
