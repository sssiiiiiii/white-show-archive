// Paste into the submissions sheet's Extensions > Apps Script, run setup once, then deploy as a web app.
const HEAD = ['time', 'id', 'person', 'name', 'memory', 'contributor', 'email', 'files', 'approved'];
const MAX = 25 * 1024 * 1024;

function setup() {
  const sh = sheet();
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('folder')) props.setProperty('folder', DriveApp.createFolder('Reset submissions').getId());
  MailApp.getRemainingDailyQuota(); // asks for the mail permission now rather than on the first memory
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const files = (d.files || []).slice(0, 10);
    if (!/^[a-z]{1,80}$/.test(d.person || '') || !(String(d.text || '').trim() || files.length)) return out({ ok: false });
    const id = Utilities.getUuid().slice(0, 8);
    const folder = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('folder'));
    let bytes = 0;
    const links = files.map((f, i) => {
      const b = Utilities.base64Decode(f.data);
      bytes += b.length;
      if (bytes > MAX) throw new Error('too large');
      const file = folder.createFile(Utilities.newBlob(b, f.type, `${id}-${i + 1}-${clip(f.name, 80)}`));
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return file.getUrl();
    });
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    const sh = sheet(), r = sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, 8).setValues([[new Date(), id, d.person, cell(d.name, 120), cell(d.text, 5000), cell(d.contributor, 120), cell(d.email, 200), links.join('\n')]]);
    sh.getRange(r, 9).insertCheckboxes();
    lock.releaseLock();
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `New memory for ${clip(d.name, 120)}`,
      `${clip(d.text, 5000)}\n\n${links.join('\n')}\n\nTick "approved" to publish it:\n${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err.message || err) });
  }
}

// approved memories only; never the email column
function doGet() {
  const cache = CacheService.getScriptCache(), hit = cache.get('approved');
  if (hit) return text(hit);
  const rows = sheet().getDataRange().getValues().slice(1).filter(r => r[8] === true);
  const json = JSON.stringify(rows.map(r => ({
    person: r[2], text: r[4], by: r[5], time: new Date(r[0]).getTime(),
    files: String(r[7]).split('\n').map(u => (u.match(/\/d\/([\w-]+)/) || [])[1]).filter(Boolean).map(media),
  })));
  cache.put('approved', json, 21600);
  return text(json);
}

// ticking or unticking "approved" shows on the site straight away
function onEdit() {
  CacheService.getScriptCache().remove('approved');
}

function media(id) {
  let video = false;
  try { video = DriveApp.getFileById(id).getMimeType().startsWith('video/'); } catch (e) {}
  return { src: `https://drive.google.com/thumbnail?id=${id}&sz=w1600`, href: `https://drive.google.com/file/d/${id}/view`, video };
}

const sheet = () => SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
const clip = (s, n) => String(s || '').slice(0, n);
// a leading = + - @ would make the sheet treat what someone typed as a formula
const cell = (s, n) => { const v = clip(s, n); return /^[=+\-@]/.test(v) ? `'${v}` : v; };
const out = o => text(JSON.stringify(o));
const text = s => ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
