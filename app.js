(function () {
'use strict';

/* ---------- קבועים ---------- */
var CFG = window.APP_CONFIG || {};
var LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
var DAY_NAME = { 'א': 'ראשון', 'ב': 'שני', 'ג': 'שלישי', 'ד': 'רביעי', 'ה': 'חמישי', 'ו': 'שישי' };
var WORD2L = {};
LETTERS.forEach(function (l) { WORD2L[l] = l; WORD2L[DAY_NAME[l]] = l; WORD2L['יום ' + DAY_NAME[l]] = l; });
var MAX_H = { 'א': 6, 'ב': 6, 'ג': 6, 'ד': 5, 'ה': 6, 'ו': 4 };
var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
var WEEK_LIMIT = 2;
var CODE_STORE = 'mm-code';
var DATA_STORE = 'mm-data-v1';

/* ---------- אייקונים ---------- */
var P = {
  chevR: '<path d="M9 6l6 6-6 6"/>', chevL: '<path d="M15 6l-6 6 6 6"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10.5h17"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  chat: '<path d="M4 20l1.3-3.8A8.5 8.5 0 1 1 8.6 19L4 20z"/>',
  down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  spark: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 16v4M16.5 18h4"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V19a1 1 0 0 0 1 1h3.5v-5h3v5H17a1 1 0 0 0 1-1V9.5"/>',
  sync: '<path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3"/><path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3"/><path d="M17.5 3.5v3.3h-3.3M6.5 20.5v-3.3h3.3"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>', save: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>'; }

/* ---------- עזרים ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function norm(s) { return String(s == null ? '' : s).replace(/[״”“]/g, '"').replace(/[׳’`]/g, "'").replace(/\s+/g, ' ').trim(); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parseYmd(s) { var a = String(s).split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
function letterOf(s) { return LETTERS[parseYmd(s).getDay()] || null; }
function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
function weekRange(s) { var d = parseYmd(s); var a = new Date(d); a.setDate(d.getDate() - d.getDay()); var b = new Date(a); b.setDate(a.getDate() + 6); return [ymd(a), ymd(b)]; }
function shortDate(s) { var d = parseYmd(s); return d.getDate() + '.' + (d.getMonth() + 1); }
function longDate(s) { var d = parseYmd(s); return d.getDate() + ' ב' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function todayStr() { var t = ymd(new Date()); return parseYmd(t).getDay() === 6 ? addDays(t, 1) : t; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

function clsOf(cell) {
  var m = norm(cell).replace(/'/g, '').match(/^([א-ו])\s?(\d)/);
  return m ? m[1] + m[2] : null;
}
function isRobot(cell) { var c = norm(cell); return c === 'ר' || /\/\s*ר$/.test(c); }
function teamLabel(c) {
  if (/אנג/.test(c)) return 'צוות אנגלית';
  if (c === 'צוות מ' || c === 'צ"מ') return 'צוות מתמטיקה';
  if (c.indexOf('צוות') === 0) return c;
  var m = c.match(/^צ"\s*([א-ו])/);
  return m ? 'צוות ' + m[1] + "'" : c;
}
/* מאיזו שעה אפשר לקחת מורה. tier קטן = עדיף */
function srcInfo(cell) {
  var c = norm(cell);
  if (!c || isRobot(c) || clsOf(c)) return null;
  if (c === 'עיצוב') return null;
  var basic = { 'פ': 'פרטני', "פ'": 'פרטני', 'ש': 'שהייה', "ש'": 'שהייה', 'ע': 'עולים', "ע'": 'עולים', 'נ"כ': 'ניהול כיתה', 'רוחב': 'שעת רוחב' };
  if (basic[c]) return { tier: 1, label: basic[c], first: c === 'רוחב' }; /* מורה בשעת רוחב: אפשרות ראשונה */
  if (c.indexOf('צוות') === 0 || /^צ"/.test(c)) return { tier: 1, label: teamLabel(c) };
  if (c === 'תפקיד' || c === 'אלמז' || c === 'רכזים' || c.indexOf('מצוי') === 0) return { tier: 2, label: c.indexOf('מצוי') === 0 ? 'מצוינות' : c };
  if (c === 'שילוב') return { tier: 4, label: 'שילוב' };
  if (c === 'ניהול') return { tier: 5, label: 'ניהול', ownOnly: true };
  return null;
}

/* ---------- מצב ---------- */
var S = {
  code: '', base: null, store: null,
  T: [], byId: {}, sched: {}, aides: [], knows: {}, classes: [], rawRows: [], rawHeaders: [],
  date: todayStr(), month: todayStr().slice(0, 7), tab: 'home', syncing: false,
  draft: { absent: [], absHours: {}, trips: [], outside: [], outHours: {}, outFor: {}, assign: {} }, dirty: false,
  schedMode: 'teacher', schedPick: ''
};

/* ---------- הצפנה ---------- */
function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function decrypt(code) {
  var E = window.ENC_DATA, enc = new TextEncoder();
  return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) {
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(E.salt), iterations: E.iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }).then(function (key) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(E.iv) }, key, b64(E.ct));
  }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
}

/* ---------- אחסון במכשיר ---------- */
function loadStore() {
  try { S.store = JSON.parse(localStorage.getItem(DATA_STORE)) || null; } catch (e) { S.store = null; }
  normalizeStore();
}
function normalizeStore() {
  if (!S.store || typeof S.store !== 'object') S.store = {};
  if (!S.store.days) S.store.days = {};
  if (!S.store.outsiders) S.store.outsiders = [];
  if (!S.store.fixes) S.store.fixes = {};
  if (!S.store.edits) S.store.edits = { cells: {}, headers: {} };
  if (!S.store.edits.cells) S.store.edits.cells = {};
  if (!S.store.edits.headers) S.store.edits.headers = {};
  delete S.store.schedule;
  renameIds(S.store.days);
}
/* שמות שהשתנו במערכת: מעדכנים גם את ההיסטוריה השמורה */
var RENAMES = { 'איתיא': 'איתיאל', 'הדסה': 'הדסה אנגלית', 'שרה ו4': 'שרה איילאו ו4' };
function rn(id) { return Object.prototype.hasOwnProperty.call(RENAMES, id) ? RENAMES[id] : id; }
function renameIds(days) {
  Object.keys(days || {}).forEach(function (k) {
    var d = days[k]; if (!d || d.deleted) return;
    if (d.absent) d.absent = d.absent.map(rn);
    if (d.absHours) { var ah = {}; Object.keys(d.absHours).forEach(function (x) { ah[rn(x)] = d.absHours[x]; }); d.absHours = ah; }
    (d.subs || []).forEach(function (r) { r.absent = rn(r.absent); if (r.kind !== 'outside' && r.kind !== 'custom' && r.kind !== 'aide') r.sub = rn(r.sub); if (r.kind === 'swap' || r.kind === 'pair') r.via = rn(r.via); });
    (d.trips || []).forEach(function (t) { t.with = (t.with || []).map(rn); });
    (d.subs || []).forEach(function (r) { if (r.kind === 'teacher' && /בחירה ידנית/.test(r.source || '') && (d.outside || []).indexOf(r.sub) >= 0) r.kind = 'outside'; });
    if (d.outFor) Object.keys(d.outFor).forEach(function (n) { d.outFor[n] = rn(d.outFor[n]); });
  });
}
function liveDays() { return Object.keys(S.store.days).filter(function (d) { return !S.store.days[d].deleted; }); }

function persist() { localStorage.setItem(DATA_STORE, JSON.stringify(S.store)); }

function allSubs() {
  var out = [];
  liveDays().forEach(function (d) {
    (S.store.days[d].subs || []).forEach(function (r) { var x = clone(r); x.date = d; out.push(x); });
  });
  return out;
}

function isMale(n) { n = norm(n); var M = (window.APP_CONFIG && APP_CONFIG.MALE) || []; return /^הרב/.test(n) || M.indexOf(n) >= 0 || M.indexOf(n.split(' ')[0]) >= 0; }
/* לשון נקבה או זכר לפי המורה */
function g(id, f, m) { var t = S.byId[id]; return (t ? t.male : isMale(id)) ? m : f; }

/* נספרת כמילוי מקום רק מי שהייתה בשעה בלי הוראה ונכנסה לכיתה */
function teachingAt(id, date, h) {
  var t = S.byId[id], L = letterOf(date); if (!t || !L || !S.sched[L] || !h) return false;
  var row = S.sched[L][h - 1]; if (!row) return false;
  /* גם מורה שהתפנתה בגלל יציאה של הכיתה שלה לא נספרת: רק שעה בלי הוראה */
  return !!clsOf(row[t.i]) || norm(row[t.i]) === 'רוחב'; /* גם שעת רוחב לא נספרת */
}
function chargedTo(a, date, h) {
  if (a.kind === 'swap') return teachingAt(a.via, date || S.date, h) ? null : a.via;
  /* מורה מהצוות שנרשמה כמי שמגיעה מבחוץ (למשל שני ביום החופשי שלה): נספרת לה */
  if (a.kind === 'teacher' || a.kind === 'outside' && S.byId[a.sub]) return teachingAt(a.sub, date || S.date, h) ? null : a.sub;
  return null;
}

/* ---------- נתונים ---------- */
function ingest() {
  S.rawHeaders = S.base.headers.slice(); S.rawRows = clone(S.base.rows);
  var ed = S.store.edits;
  Object.keys(ed.headers).forEach(function (ci) { var e = ed.headers[ci]; if (e && e.v != null && S.rawHeaders[+ci] != null) S.rawHeaders[+ci] = e.v; });
  Object.keys(ed.cells).forEach(function (k) {
    var e = ed.cells[k], a = k.split('|'), r = S.rawRows[+a[0]];
    if (e && e.v != null && r) r[+a[1] + 2] = e.v;
  });
  var ext = (S.base.externals || ['חוג', 'רובוטי']).map(norm);
  S.T = []; S.byId = {};
  var nameCount = {};
  S.rawHeaders.forEach(function (h, i) {
    var id = norm(h); if (!id) return;
    var parts = id.split(' '), home = null, name = id;
    var last = parts[parts.length - 1];
    if (parts.length > 1 && clsOf(last) && last.replace(/'/g, '').length <= 3) { home = clsOf(last); name = parts.slice(0, -1).join(' '); }
    var t = { id: id, i: i, name: name, home: home, male: isMale(name), external: ext.indexOf(name) >= 0 || ext.indexOf(id) >= 0 };
    var first = name.split(' ')[0];
    nameCount[first] = (nameCount[first] || 0) + 1;
    S.T.push(t); S.byId[id] = t;
  });
  S.T.forEach(function (t) {
    t.label = t.home ? t.name + ' · ' + t.home : t.name;
    /* כשיש שתי מורות עם אותו שם פרטי ואין שם משפחה, מוסיפים את הכיתה */
    t.msgName = nameCount[t.name.split(' ')[0]] > 1 && t.name.indexOf(' ') < 0 && t.home ? t.name + ' ' + t.home : t.name;
  });
  S.sched = {};
  var cur = null;
  S.rawRows.forEach(function (r, ri) {
    var d = norm(r[0]); if (d) cur = WORD2L[d] || WORD2L[d.replace(/'/g, '')] || cur;
    var h = parseInt(norm(r[1]), 10);
    if (!cur || !h) return;
    var cells = r.slice(2).map(norm); cells.rowIndex = ri;
    (S.sched[cur] = S.sched[cur] || [])[h - 1] = cells;
  });
  var aideMap = {};
  (S.base.aides || []).forEach(function (r) {
    var name = norm(r[0]), cls = clsOf(r[1]), L = WORD2L[norm(r[2])], hrs = norm(r[3]);
    if (!name || !cls || !L) return;
    var k = name + '|' + cls;
    var a = aideMap[k] = aideMap[k] || { name: name, cls: cls, avail: {} };
    if (!hrs || /הכל|כל/.test(hrs)) a.avail[L] = 'all';
    else if (a.avail[L] !== 'all') {
      var set = a.avail[L] || (a.avail[L] = {});
      hrs.split(/[^\d]+/).forEach(function (x) { if (x) set[+x] = true; });
    }
  });
  S.aides = Object.keys(aideMap).map(function (k) { return aideMap[k]; });
  S.knows = {}; var cset = {};
  S.T.forEach(function (t) { S.knows[t.id] = {}; if (t.home) S.knows[t.id][t.home] = true; });
  LETTERS.forEach(function (L) {
    (S.sched[L] || []).forEach(function (row) {
      if (!row) return;
      S.T.forEach(function (t) { var k = clsOf(row[t.i]); if (k) { S.knows[t.id][k] = true; cset[k] = true; } });
    });
  });
  S.classes = Object.keys(cset).sort(function (a, b) { return a.localeCompare(b, 'he'); });
}

function loadDraft() {
  var day = S.store.days[S.date] || {};
  if (day.deleted) day = {};
  var assign = {};
  (day.subs || []).forEach(function (r) {
    if (r.sub) assign[r.hour + '|' + r.absent] = { sub: r.sub, kind: r.kind, source: r.source, via: r.via, viaCls: r.viaCls };
  });
  S.draft = { absent: (day.absent || []).slice(), absHours: clone(day.absHours || {}), trips: clone(day.trips || []), outside: (day.outside || []).slice(), outHours: clone(day.outHours || {}), outFor: clone(day.outFor || {}), assign: assign };
  S.dirty = false;
  /* טיוטה שלא נשמרה: חוזרים אליה */
  var dr = getDrafts()[S.date];
  if (dr && dr.draft) {
    var x = dr.draft;
    S.draft = { absent: x.absent || [], absHours: x.absHours || {}, trips: x.trips || [], outside: x.outside || [], outHours: x.outHours || {}, outFor: x.outFor || {}, assign: x.assign || {} };
    S.dirty = true;
  }
}
var DRAFTS = 'mm-drafts-v1';
function getDrafts() { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch (e) { return {}; } }
function keepDraft() {
  if (!S.draft || !S.store) return;
  var D = getDrafts();
  if (S.dirty) D[S.date] = { draft: S.draft, t: Date.now() }; else delete D[S.date];
  try { localStorage.setItem(DRAFTS, JSON.stringify(D)); } catch (e) { }
}
function dropDraft() { var D = getDrafts(); delete D[S.date]; localStorage.setItem(DRAFTS, JSON.stringify(D)); }

/* ---------- כללי השיבוץ ---------- */
/* מי לא נמצאת בבית הספר בשעה מסוימת */
function inRange(r, h) { return !r || (h >= r[0] && h <= r[1]); }
function absentAt(id, h) { return S.draft.absent.indexOf(id) >= 0 && inRange(S.draft.absHours[id], h); }
function tripOf(cls, h) { return S.draft.trips.filter(function (t) { return t.cls === cls && inRange([t.from, t.to], h); })[0] || null; }
function escortTrip(id, h) { return S.draft.trips.filter(function (t) { return (t.with || []).indexOf(id) >= 0 && inRange([t.from, t.to], h); })[0] || null; }
function isEscort(id) { return S.draft.trips.some(function (t) { return (t.with || []).indexOf(id) >= 0; }); }
function awayAt(id, h) { return absentAt(id, h) || !!escortTrip(id, h); }
function awayIds() {
  var ids = S.draft.absent.slice();
  S.draft.trips.forEach(function (t) { (t.with || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); });
  return ids;
}
function hoursTxt(r) { return r ? (r[0] === r[1] ? 'שעה ' + r[0] : 'שעות ' + r[0] + '–' + r[1]) : 'כל היום'; }

function slotsFor() {
  var L = letterOf(S.date); if (!L || !S.sched[L]) return [];
  var out = [];
  awayIds().forEach(function (id) {
    var t = S.byId[id]; if (!t) return;
    for (var h = 1; h <= MAX_H[L]; h++) {
      if (!awayAt(id, h)) continue;
      var row = S.sched[L][h - 1]; if (!row) continue;
      var cell = row[t.i], k = clsOf(cell);
      if (!k) continue; /* כל מה שאינו לימוד בכיתה לא צריך מילוי מקום */
      if (tripOf(k, h)) continue; /* הכיתה עצמה בחוץ */
      var tr = absentAt(id, h) ? null : escortTrip(id, h);
      out.push({ key: h + '|' + id, h: h, cls: k, absent: id, robot: isRobot(cell), trip: tr ? tr.cls : '' });
    }
  });
  return out.sort(function (a, b) { return a.h - b.h || a.cls.localeCompare(b.cls, 'he'); });
}

function tallies(excludeKey) {
  var wr = weekRange(S.date), mo = S.date.slice(0, 7), week = {}, month = {};
  allSubs().forEach(function (r) {
    var who = chargedTo(r, r.date, r.hour);
    if (r.date === S.date || !who) return;
    if (r.date >= wr[0] && r.date <= wr[1]) week[who] = (week[who] || 0) + 1;
    if (r.date.slice(0, 7) === mo) month[who] = (month[who] || 0) + 1;
  });
  Object.keys(S.draft.assign).forEach(function (k) {
    var who = chargedTo(S.draft.assign[k], S.date, +k.split('|')[0]); if (k === excludeKey || !who) return;
    week[who] = (week[who] || 0) + 1; month[who] = (month[who] || 0) + 1;
  });
  return { week: week, month: month };
}

function candidates(slot) {
  var L = letterOf(S.date), row = S.sched[L][slot.h - 1] || [];
  var tl = tallies(slot.key), ok = [], blocked = [];
  var used = {}, hourBusy = {};
  Object.keys(S.draft.assign).forEach(function (k) {
    if (k === slot.key) return;
    var a = S.draft.assign[k], who = chargedTo(a, S.date, +k.split('|')[0]);
    if (who) used[who] = true;
    if (+k.split('|')[0] === slot.h) whoKeys(a).forEach(function (x) { hourBusy[x] = true; });
  });

  /* ממלאות מקום מבחוץ: קודם כל */
  S.draft.outside.forEach(function (n) {
    var oh = S.draft.outHours[n];
    if (oh && (slot.h < oh[0] || slot.h > oh[1])) return; /* לא נמצאת בשעה הזו */
    var mine = S.draft.outFor[n] && S.draft.outFor[n] === slot.absent;
    var c = { id: 'out:' + n, sub: n, label: n + ' · מבחוץ', kind: 'outside', source: (mine ? 'הגיעה במקום ' + (S.byId[slot.absent] ? S.byId[slot.absent].name : slot.absent) : g(n, 'ממלאת מקום מבחוץ', 'ממלא מקום מבחוץ')) + (oh ? ' · שעות ' + oh[0] + '–' + oh[1] : ''), score: mine ? -100 : -55 };
    if (!hourBusy[whoKeys(c)[0]]) ok.push(c); /* כבר משובצת בשעה הזו: לא מציעים שוב */
  });

  S.T.forEach(function (t) {
    if (t.external || awayAt(t.id, slot.h) || isEscort(t.id) || hourBusy[t.id]) return;
    var tk = clsOf(row[t.i]), freed = !!(tk && tripOf(tk, slot.h));
    var info = freed ? { tier: 0, label: 'הכיתה ' + tk + ' ביציאה' } : srcInfo(row[t.i]);
    if (freed && t.name === CFG.ME) freed = false; /* אודליה עצמה: לא מקדימים אותה */
    if (!info) return;
    if (info.ownOnly && t.home !== slot.cls) return;
    var w = tl.week[t.id] || 0, m = tl.month[t.id] || 0, bal = w * 4 + m * 0.5;
    /* מורה שהתפנתה בגלל יציאה של הכיתה שלה משובצת תמיד קודם, גם אם כבר החליפה */
    var why = freed ? '' : used[t.id] ? g(t.id, 'כבר מחליפה היום', 'כבר מחליף היום') : w >= WEEK_LIMIT ? g(t.id, 'כבר החליפה פעמיים השבוע', 'כבר החליף פעמיים השבוע') : '';

    /* המחנכת נכנסת לכיתה שלה, והמורה המקצועית שבכיתה עוברת למילוי המקום */
    if (t.home && t.home !== slot.cls && !tripOf(t.home, slot.h)) {
      S.T.forEach(function (p) {
        if (p.id === t.id || p.external || awayAt(p.id, slot.h) || isEscort(p.id) || p.home === t.home) return;
        var pc = row[p.i];
        if (clsOf(pc) !== t.home || isRobot(pc) || hourBusy[p.id]) return;
        var pk = !!S.knows[p.id][slot.cls];
        var c = { id: 'swap:' + t.id + '>' + p.id, sub: p.id, via: t.id, viaCls: t.home, kind: 'swap', source: info.label,
          label: S.byId[p.id].name + g(p.id, ' עוברת ל', ' עובר ל') + slot.cls + ', ' + t.name + g(t.id, ' נשארת בכיתתה ', ' נשאר בכיתתו ') + t.home, knows: pk, week: w, month: m,
          score: 50 + info.tier * 10 + (pk ? 0 : 20) + bal };
        if (why) { c.reason = why; blocked.push(c); } else ok.push(c);
      });
    }
    if (info.ownOnly && t.home === slot.cls) { /* ניהול – רק לכיתה שלה */ }
    var knows = !!S.knows[t.id][slot.cls];
    var base = t.home === slot.cls ? 0 : knows ? 100 : 200;
    var d = { id: t.id, sub: t.id, label: t.label, kind: 'teacher', source: info.label, knows: knows, own: t.home === slot.cls, week: w, month: m,
      score: freed ? -40 + (knows ? 0 : 5) + bal * 0.25 : info.first ? -20 + (knows ? 0 : 2) + bal * 0.25 : base + info.tier * 10 + bal };
    if (why) { d.reason = why; blocked.push(d); } else ok.push(d);
  });

  S.aides.forEach(function (a) {
    if (a.cls !== slot.cls || hourBusy['aide:' + a.name]) return;
    var av = a.avail[L]; if (!av) return;
    if (av !== 'all' && !av[slot.h]) return;
    /* סייעת שמוגדרת "ראשונה" (תהילה בד4) היא האפשרות הראשונה בכיתה שלה */
    var first = ((CFG.AIDES_FIRST) || []).indexOf(a.name) >= 0;
    ok.push({ id: 'aide:' + a.name, sub: a.name, label: a.name + ' · סייעת', kind: 'aide', source: aideHome(a.name) === a.cls ? 'נשארת בכיתתה' : 'סייעת של ' + aideHome(a.name), knows: true, score: first ? -60 : ((CFG.AIDES_KNOWN) || []).indexOf(a.name) >= 0 ? 150 : 235 });
  });
  /* מורה מקצועית בכיתה של סייעת (לא המחנכת) עוברת לכיתה החסרה, והסייעת נשארת לבד */
  S.aides.forEach(function (a) {
    if (a.cls === slot.cls || ((CFG.AIDES_ALONE) || []).indexOf(a.name) < 0) return;
    var av = a.avail[L]; if (!av || (av !== 'all' && !av[slot.h])) return;
    if (hourBusy['aide:' + a.name] || tripOf(a.cls, slot.h)) return;
    S.T.forEach(function (p) {
      if (p.external || awayAt(p.id, slot.h) || isEscort(p.id) || hourBusy[p.id] || p.home === a.cls) return;
      var pc = row[p.i];
      if (clsOf(pc) !== a.cls) return;
      var pk = !!S.knows[p.id][slot.cls], rb = isRobot(pc) ? ' (מול רובוטיקה)' : '';
      ok.push({ id: 'aideswap:' + a.name + '>' + p.id, sub: p.id, via: a.name, viaCls: a.cls, kind: 'aideSwap', source: a.name + ' (סייעת) נשארת לבד ב' + a.cls + rb,
        label: p.name + g(p.id, ' עוברת ל', ' עובר ל') + slot.cls + ', ' + a.name + ' (סייעת) נשארת לבד ב' + a.cls + rb, knows: pk, score: 45 + (pk ? 0 : 10) });
    });
  });
  /* שתי מורות באותה כיתה באותה שעה: אחת עוברת לכיתה החסרה והשנייה נשארת. המחנכת לא יוצאת מכיתתה */
  var here = S.T.filter(function (t) { return !t.external && clsOf(row[t.i]) && !awayAt(t.id, slot.h) && !isEscort(t.id) && !hourBusy[t.id]; });
  here.forEach(function (p) {
    var k = clsOf(row[p.i]);
    if (k === slot.cls && p.id !== slot.absent) ok.push({ id: 'stay:' + p.id, sub: p.id, label: p.name + g(p.id, ' נשארת לבד ב', ' נשאר לבד ב') + k, kind: 'stay', source: g(p.id, 'כבר נמצאת בכיתה בשעה הזו', 'כבר נמצא בכיתה בשעה הזו'), knows: true, score: -90 });
    if (k === slot.cls || p.home === k || tripOf(k, slot.h)) return;
    var stay = here.filter(function (q) { return q.id !== p.id && clsOf(row[q.i]) === k; });
    var q = stay.filter(function (x) { return x.home === k; })[0] || stay[0]; if (!q) return;
    var pk = !!S.knows[p.id][slot.cls];
    ok.push({ id: 'pair:' + p.id + '>' + q.id, sub: p.id, via: q.id, viaCls: k, kind: 'pair', source: 'שתי מורות ב' + k + ', ' + q.name + g(q.id, ' נשארת', ' נשאר'),
      label: p.name + g(p.id, ' עוברת ל', ' עובר ל') + slot.cls + ', ' + q.name + g(q.id, ' נשארת לבד ב', ' נשאר לבד ב') + k, knows: pk, score: -24 + (pk ? 0 : 2) });
  });
  ok.sort(function (a, b) { return a.score - b.score; });
  return { ok: ok, blocked: blocked };
}

/* הכיתה הקבועה של הסייעת: הראשונה שרשומה לה */
function aideHome(n) { var a = S.aides.filter(function (x) { return x.name === n; })[0]; return a ? a.cls : ''; }
function whoKeys(a) {
  var k = [(a.kind === 'aide' ? 'aide:' : (a.kind === 'outside' || a.kind === 'custom') && !S.byId[a.sub] ? 'out:' : '') + a.sub];
  if (a.via) k.push((a.kind === 'aideSwap' ? 'aide:' : '') + a.via);
  return k;
}
function isManual(a) { return !!a.man || /בחירה ידנית/.test(a.source || ''); }
function openKeys() { var o = {}; slotsFor().forEach(function (s) { if (!S.draft.assign[s.key]) o[s.key] = true; }); return o; }
/* שיבוץ שנבחר ביד: אם אותה מורה כבר שובצה באותה שעה במקום אחר, היא יורדת משם ורק השעה ההיא משובצת מחדש */
function claim(slot, a) {
  var was = openKeys(), mine = whoKeys(a), moved = [];
  a.man = true; S.draft.assign[slot.key] = a;
  slotsFor().forEach(function (o) {
    var b = S.draft.assign[o.key]; if (o.key === slot.key || o.h !== slot.h || !b) return;
    if (whoKeys(b).some(function (x) { return mine.indexOf(x) >= 0; })) { delete S.draft.assign[o.key]; moved.push(o); }
  });
  delete was[slot.key];
  if (moved.length) {
    autoFill(was);
    toast(moved.map(function (o) { var n = S.draft.assign[o.key]; return 'גם ' + o.cls + ' בשעה ' + o.h + ' השתנה: ' + (n ? subLabel(n) : 'עוד לא שובץ'); }).join(' · '));
  }
  S.dirty = true;
}
function pickOf(x) { return { sub: x.sub, kind: x.kind, source: x.source, via: x.via, viaCls: x.viaCls }; }

function autoFill(skip) {
  skip = skip || {};
  /* קודם: ממלאת מקום מבחוץ מקבלת את כל השעות של המורה שבמקומה הגיעה */
  slotsFor().forEach(function (sl) {
    if (S.draft.assign[sl.key] || skip[sl.key]) return;
    var c = candidates(sl).ok.filter(function (x) { return x.kind === 'outside' && S.draft.outFor[x.sub] === sl.absent; })[0];
    if (c) S.draft.assign[sl.key] = pickOf(c);
  });
  var open = slotsFor().filter(function (s) { return !S.draft.assign[s.key] && !skip[s.key]; });
  while (open.length) {
    var best = null;
    open.forEach(function (s) {
      var c = candidates(s).ok;
      if (!best || c.length < best.c.length) best = { s: s, c: c };
    });
    if (best.c.length) S.draft.assign[best.s.key] = pickOf(best.c[0]);
    open.splice(open.indexOf(best.s), 1);
  }
}

function nameOf(id) { var t = S.byId[id]; return t ? t.label : id; }
function msgOf(id) { var t = S.byId[id]; return t ? t.msgName : id; }
function subLabel(a) {
  if (!a) return '';
  if (a.kind === 'aide') return a.sub + ' · סייעת';
  if (a.kind === 'outside') return a.sub + ' · מבחוץ';
  if (a.kind === 'custom') return a.sub;
  if (a.kind === 'swap') return nameOf(a.sub);
  return nameOf(a.sub);
}
function subNote(a) {
  if (!a) return '';
  if (a.kind === 'swap') { var v = S.byId[a.via]; return (v ? v.name : a.via) + g(a.via, ' נכנסת לכיתתה ', ' נכנס לכיתתו ') + (a.viaCls || ''); }
  if (a.kind === 'aideSwap') return a.via + ' (סייעת) נשארת לבד ב' + (a.viaCls || '');
  if (a.kind === 'pair') return (S.byId[a.via] ? S.byId[a.via].name : a.via) + g(a.via, ' נשארת לבד ב', ' נשאר לבד ב') + (a.viaCls || '');
  return a.source || '';
}

function tripLine(tr) { return '🚌 *' + tr.cls + ' ביציאה*, ' + hoursTxt([tr.from, tr.to]) + ((tr.with || []).length ? ', מלוות: ' + tr.with.map(msgOf).join(', ') : ''); }
function buildMessage() { var x = msgSections(); var out = x.trips.concat(x.parts.map(function (p) { return p.text; })); return out.length ? out.join('\n\n') + '\n\nתודה רבה 💛' : ''; }
/* הודעה נפרדת לכל מורה נעדרת */
function buildMessages() {
  var x = msgSections();
  return x.parts.map(function (p) {
    var tr = S.draft.trips.filter(function (t) { return (t.with || []).indexOf(p.id) >= 0; });
    return { id: p.id, text: tr.map(tripLine).concat([p.text]).join('\n\n') + '\n\nתודה רבה 💛' };
  });
}
/* הודעה לכל מי שנכנסת לכיתה: כל השעות שלה ביום, גם אם היא מחליפה כמה מורות */
function buildBySub() {
  var by = {}, order = [];
  function add(who, name, h, txt) {
    if (!who) return;
    if (!by[who]) { by[who] = { id: who, name: name, lines: [] }; order.push(who); }
    by[who].lines.push({ h: h, txt: txt });
  }
  slotsFor().forEach(function (s) {
    var a = S.draft.assign[s.key]; if (!a || !a.sub) return;
    var t = S.byId[s.absent], ab = t ? t.msgName : s.absent, rb = s.robot ? ' מול רובוטיקה' : '';
    if (a.kind === 'aide') { add('aide:' + a.sub, a.sub + ' (סייעת)', s.h, s.cls + (aideHome(a.sub) === s.cls ? ' בכיתתך' : '') + ' (במקום ' + ab + ')'); return; }
    if (a.kind === 'stay') { add(a.sub, msgOf(a.sub), s.h, s.cls + ' לבד בכיתה (בלי ' + ab + ')' + rb); return; }
    var out = (a.kind === 'outside' || a.kind === 'custom') && !S.byId[a.sub];
    add((out ? 'out:' : '') + a.sub, !out && S.byId[a.sub] ? msgOf(a.sub) : a.sub, s.h, s.cls + ' (במקום ' + ab + ')' + rb);
    if (a.kind === 'swap') add(a.via, msgOf(a.via), s.h, a.viaCls + ' בכיתתך (' + msgOf(a.sub) + g(a.sub, ' עוברת ל', ' עובר ל') + s.cls + ')');
    if (a.kind === 'pair') add(a.via, msgOf(a.via), s.h, a.viaCls + ' לבד בכיתה (' + msgOf(a.sub) + g(a.sub, ' עוברת ל', ' עובר ל') + s.cls + ')');
    if (a.kind === 'aideSwap') add('aide:' + a.via, a.via + ' (סייעת)', s.h, a.viaCls + ' לבד בכיתה (' + msgOf(a.sub) + g(a.sub, ' עוברת ל', ' עובר ל') + s.cls + ')');
  });
  return order.map(function (k) {
    var p = by[k];
    p.lines.sort(function (x, y) { return x.h - y.h; });
    return { id: k, label: p.name, text: '⚠️*שיבוץ ל' + p.name + '*⚠️\n' + p.lines.map(function (l) { return l.h + '. ' + l.txt; }).join('\n') + '\n\nתודה רבה 💛' };
  });
}

/* הודעה אחת לכולן, מסודרת לפי מי שמחליפה */
function buildAllBySub() {
  var end = '\n\nתודה רבה 💛', out = S.draft.trips.map(tripLine);
  buildBySub().forEach(function (m) { out.push(m.text.slice(0, -end.length)); });
  var open = slotsFor().filter(function (s) { return !S.draft.assign[s.key]; });
  if (open.length) out.push('⚠️*עוד לא שובץ*⚠️\n' + open.map(function (s) { return s.h + '. ' + s.cls + ' (במקום ' + msgOf(s.absent) + ')'; }).join('\n'));
  return out.length ? out.join('\n\n') + end : '';
}
function msgSections() {
  var slots = slotsFor(), out = [], parts = [];
  var trips = S.draft.trips.map(tripLine);
  awayIds().forEach(function (id) {
    var t = S.byId[id]; if (!t) return;
    var mine = slots.filter(function (s) { return s.absent === id; });
    if (!mine.length) return;
    var lines = ['⚠️*החלפה ל' + t.msgName + '*⚠️'];
    mine.forEach(function (s) {
      var a = S.draft.assign[s.key], txt = '______';
      if (a) {
        if (a.kind === 'aide') txt = a.sub + ' (סייעת)' + (aideHome(a.sub) === s.cls ? ' בכיתתה' : '');
        else if (a.kind === 'outside') txt = a.sub;
        else if (a.kind === 'swap') txt = msgOf(a.sub) + ', ' + msgOf(a.via) + g(a.via, ' בכיתתה', ' בכיתתו');
        else if (a.kind === 'stay') txt = msgOf(a.sub) + ' לבד בכיתה';
        else if (a.kind === 'pair') txt = msgOf(a.sub) + ', ' + msgOf(a.via) + ' לבד ב' + a.viaCls;
        else if (a.kind === 'aideSwap') txt = msgOf(a.sub) + ', ' + a.via + ' (סייעת) לבד ב' + a.viaCls;
        else txt = msgOf(a.sub);
      }
      lines.push(s.h + '. ' + s.cls + '- ' + txt + (s.robot ? ' מול רובוטיקה' : ''));
    });
    parts.push({ id: id, text: lines.join('\n') });
  });
  return { trips: trips, parts: parts };
}

function saveDay() {
  var slots = slotsFor();
  var day = {
    absent: S.draft.absent.slice(), absHours: clone(S.draft.absHours), trips: clone(S.draft.trips), outside: S.draft.outside.slice(), outHours: clone(S.draft.outHours), outFor: clone(S.draft.outFor), updatedAt: Date.now(),
    subs: slots.map(function (s) {
      var a = S.draft.assign[s.key] || {};
      return { hour: s.h, cls: s.cls, absent: s.absent, sub: a.sub || '', kind: a.kind || '', source: a.source || '', via: a.via || '', viaCls: a.viaCls || '' };
    })
  };
  if (!day.absent.length && !day.outside.length && !day.trips.length) {
    if (S.store.days[S.date]) S.store.days[S.date] = { deleted: true, updatedAt: Date.now() };
  } else S.store.days[S.date] = day;
  persist(); S.dirty = false; render(); toast('נשמר ביומן');
  syncNow(true);
}

/* ---------- ממשק כללי ---------- */
var toastTimer;
function toast(t) {
  var el = $('#toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
}
function updateSync() {
  var el = $('#sync');
  if (S.syncing) { el.className = 'sync'; el.innerHTML = '<span class="dot spin"></span>מסנכרן…'; return; }
  el.className = 'sync' + (S.dirty ? ' dirty' : '');
  el.innerHTML = '<span class="dot"></span>' + (S.dirty ? 'לא נשמר' : 'נשמר');
}

function renderShell() {
  $('#school-name').textContent = CFG.SCHOOL || '';
  var tabs = [['home', 'בית', 'home'], ['today', 'מילוי מקום', 'cal'], ['log', 'יומן', 'list'], ['sched', 'מערכת', 'grid'], ['fixes', 'תיקונים', 'chat']];
  $('#tabs').innerHTML = '<div class="tabs-inner">' + tabs.map(function (t) {
    return '<button class="tab' + (S.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '"><span class="tab-ic">' + ic(t[2]) + '</span><span>' + t[1] + '</span></button>';
  }).join('') + '</div>';
  $$('#tabs .tab').forEach(function (b) { b.onclick = function () { var n = b.getAttribute('data-tab'); goTab(n); if (n === 'fixes') syncNow(true); }; });
  $('.brand').onclick = function () { goTab('home'); };
  var sb = $('#sync-btn');
  if (sb) { sb.innerHTML = ic('sync'); sb.style.display = CFG.SYNC_URL ? '' : 'none'; sb.onclick = function () { syncNow(false); }; }
}
function goTab(t) { S.tab = t; renderShell(); render(); window.scrollTo(0, 0); }

function render() {
  keepDraft();
  updateSync();
  document.body.classList.toggle('on-home', S.tab === 'home');
  if (S.tab === 'home') renderHome();
  else if (S.tab === 'today') renderToday();
  else if (S.tab === 'log') renderLog();
  else if (S.tab === 'fixes') renderFixes();
  else renderSched();
  fixBadge();
}

/* ---------- תיקונים ---------- */
var FIX_DRAFT = 'mm-fix-draft';
var FIX_ST = { open: 'ממתין', ask: 'יש שאלה', done: 'בוצע' };
function fixAdmin() { return location.hash === '#claude'; }
function liveFixes() {
  return Object.keys(S.store.fixes).map(function (k) { return S.store.fixes[k]; }).filter(function (f) { return f && !f.deleted; })
    .sort(function (a, b) { return a.at - b.at; });
}
function saveFix(f) { f.t = Math.max(Date.now(), (f.t || 0) + 1); S.store.fixes[f.id] = f; persist(); render(); syncNow(true); }
function fixBadge() {
  var b = $('#tabs [data-tab=fixes]'); if (!b) return;
  var n = liveFixes().filter(function (f) { return f.st === 'ask'; }).length, el = $('.tab-badge', b);
  if (el) el.remove();
  if (n) { el = document.createElement('span'); el.className = 'tab-badge'; el.textContent = n; $('.tab-ic', b).appendChild(el); }
}
function fixTime(t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function fixCard(f) {
  var adm = fixAdmin(), btn = function (act, txt) { return '<button class="link-btn" data-fx="' + act + '" data-id="' + esc(f.id) + '">' + txt + '</button>'; };
  var unsent = CFG.SYNC_URL && f.t > (S.store.lastSync || 0);
  return '<div class="fix st-' + f.st + '" data-fix="' + esc(f.id) + '"><div class="fix-top"><span class="fix-st">' + FIX_ST[f.st] + '</span><span>' + fixTime(f.at) + (unsent ? ' · עוד לא נשלח' : '') + '</span></div>' +
    '<div class="fix-txt">' + esc(f.text) + '</div>' +
    (f.msgs || []).map(function (m) { return '<div class="fix-msg ' + (m.who === 'c' ? 'c' : 'u') + '"><b>' + (m.who === 'c' ? 'קלוד' : 'תשובה') + ':</b> ' + esc(m.text) + '</div>'; }).join('') +
    '<div class="fix-acts">' +
    (adm ? btn('ask', 'שאלה') + btn('done', 'סימון כבוצע') :
      f.st === 'ask' ? btn('reply', 'לענות') : f.st === 'done' ? btn('again', 'עדיין לא מסתדר') : (f.msgs || []).length ? '' : btn('edit', 'עריכה')) +
    (adm ? '' : btn('del', 'מחיקה')) + '</div></div>';
}
function renderFixes() {
  $('#actionbar').innerHTML = '';
  var old = $('#fix-new'), focus = old && document.activeElement === old, pos = focus ? old.selectionStart : 0;
  var all = liveFixes(), open = all.filter(function (f) { return f.st !== 'done'; }), done = all.filter(function (f) { return f.st === 'done'; }).reverse();
  var h = '<section class="card"><div class="sec-head"><h2>מה צריך לתקן?</h2></div>' +
    '<textarea class="msg-box" id="fix-new" dir="rtl" style="min-height:96px" placeholder="למשל: ביום שני בשעה 3 לוני בפרטני ולא בכיתה">' + esc(localStorage.getItem(FIX_DRAFT) || '') + '</textarea>' +
    '<div class="row-btns" style="margin-top:8px"><button class="btn primary" id="fix-add">הוספה לרשימה</button></div>' +
    '<p class="foot-note" style="margin:8px 0 0">כל תיקון בנפרד. אפשר גם להכתיב מהמקלדת. התיקונים לא מתבצעים מיד: כשסיימת לכתוב, עדכני את בת-אור.</p></section>';
  h += '<div class="group-label">לטיפול' + (open.length ? ' · ' + open.length : '') + '</div>' + (open.map(fixCard).join('') || '<div class="card"><div class="empty">אין תיקונים שמחכים.</div></div>');
  if (done.length) h += '<details class="fix-done"' + (S.fixDone ? ' open' : '') + '><summary class="group-label">בוצעו · ' + done.length + '</summary>' + done.map(fixCard).join('') + '</details>';
  $('#view').innerHTML = h;
  var ta = $('#fix-new');
  if (focus) { ta.focus(); ta.setSelectionRange(pos, pos); }
  ta.oninput = function () { localStorage.setItem(FIX_DRAFT, ta.value); };
  $('#fix-add').onclick = function () {
    var v = ta.value.trim(); if (!v) { ta.focus(); return; }
    localStorage.removeItem(FIX_DRAFT); ta.value = '';
    var now = Date.now();
    saveFix({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), text: v, at: now, st: 'open', msgs: [] });
    toast('נוסף לרשימה');
  };
  var dt = $('.fix-done'); if (dt) dt.ontoggle = function () { S.fixDone = dt.open; };
  $$('[data-fx]').forEach(function (b) { b.onclick = function () { fixAct(b.getAttribute('data-fx'), b.getAttribute('data-id')); }; });
}
function fixAct(act, id) {
  var f = S.store.fixes[id]; if (!f) return;
  if (act === 'del') {
    if (confirm('למחוק את התיקון הזה מהרשימה?')) saveFix({ id: f.id, at: f.at, t: f.t, deleted: true });
    return;
  }
  var T = { edit: 'עריכת התיקון', reply: 'תשובה', again: 'מה עדיין לא מסתדר?', ask: 'שאלה', done: 'מה בוצע?' };
  openSheet(T[act], act === 'edit' ? '' : f.text, '<textarea class="msg-box" id="fx-t" dir="rtl" style="min-height:110px">' + (act === 'edit' ? esc(f.text) : '') + '</textarea>',
    '<button class="btn primary" id="fx-ok">שמירה</button>', function (root) {
      $('#fx-ok', root).onclick = function () {
        var v = $('#fx-t', root).value.trim(); if (!v && act !== 'done') return;
        var n = clone(S.store.fixes[id] || f); n.msgs = n.msgs || [];
        if (act === 'edit') n.text = v;
        else if (v) n.msgs.push({ who: act === 'ask' || act === 'done' ? 'c' : 'u', text: v, at: Date.now() });
        if (act !== 'edit') n.st = act === 'ask' ? 'ask' : act === 'done' ? 'done' : 'open';
        closeSheet(); saveFix(n); toast('נשמר');
      };
      setTimeout(function () { $('#fx-t', root).focus(); }, 50);
    });
}

/* ---------- מסך הבית ---------- */
var FLOWER = '<svg class="flower" viewBox="0 0 120 160" aria-hidden="true">' +
  '<path d="M60 70 C58 100 62 125 60 158" stroke="#5E8C77" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
  '<path d="M60 118 C44 110 34 112 28 100 C42 98 54 104 60 114" fill="#8DB5A1"/>' +
  '<path d="M61 132 C76 124 88 126 94 114 C80 112 68 118 61 128" fill="#A9C9B8"/>' +
  '<g transform="translate(60 52)">' +
  [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse rx="13" ry="25" cy="-22" fill="#EFA9A0" transform="rotate(' + a + ')"/>'; }).join('') +
  [30, 90, 150, 210, 270, 330].map(function (a) { return '<ellipse rx="9" ry="17" cy="-16" fill="#F6CFC8" transform="rotate(' + a + ')"/>'; }).join('') +
  '<circle r="11" fill="#E9B95C"/><circle r="5" cx="-2" cy="-2" fill="#F3D38E"/></g></svg>';

function greeting() {
  var h = new Date().getHours();
  return h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : 'ערב טוב';
}
function lastSyncText() {
  var t = S.store.lastSync; if (!t) return 'עוד לא סונכרן';
  var m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'סונכרן עכשיו';
  if (m < 60) return 'סונכרן לפני ' + m + ' דק׳';
  var d = new Date(t); return 'סונכרן ב-' + d.getDate() + '.' + (d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function renderHome() {
  $('#actionbar').innerHTML = '';
  var t = todayStr(), L = letterOf(t), day = S.store.days[t];
  var absN = day && !day.deleted ? (day.absent || []).length : 0;
  var subs = day && !day.deleted ? day.subs || [] : [];
  var open = subs.filter(function (r) { return !r.sub; }).length;
  var sum = !L ? 'היום אין לימודים' : !absN ? 'עוד לא נרשמו היעדרויות להיום' :
    absN + (absN === 1 ? ' מורה חסרה' : ' מורות חסרות') + ' · ' + subs.length + ' שעות' + (open ? ' · ' + open + ' עוד פתוחות' : ' · הכל שובץ');
  var name = CFG.TEACHER || '';
  var h = '<section class="hero">' +
    '<div class="sky"><span class="petal p1"></span><span class="petal p2"></span><span class="petal p3"></span><span class="petal p4"></span>' + FLOWER + '</div>' +
    '<div class="hello">' + greeting() + '</div>' +
    '<h1 class="wish">שיהיה לך יום נהדר' + (name ? ', ' + esc(name) : '') + '</h1>' +
    '<div class="today-line">יום ' + (L ? DAY_NAME[L] : 'שבת') + ', ' + longDate(t) + '</div></section>';
  h += '<button class="home-main" id="h-today"><span class="hm-ic">' + ic('cal') + '</span><span class="hm-txt"><b>מילוי מקום להיום</b><span>' + esc(sum) + '</span></span><span class="chev">' + ic('chevL') + '</span></button>';
  h += '<div class="home-grid">' +
    '<button class="home-tile sand" id="h-log"><span class="ht-ic">' + ic('list') + '</span><b>יומן</b><span>היעדרויות ודיווח</span></button>' +
    '<button class="home-tile rose" id="h-sched"><span class="ht-ic">' + ic('grid') + '</span><b>מערכת</b><span>לפי מורה או כיתה</span></button></div>';
  if (CFG.SYNC_URL) {
    h += '<section class="sync-card"><div class="sc-top"><span class="sc-ic">' + ic('sync') + '</span><div><b>סנכרון בין הטלפון למחשב</b>' +
      '<span>לוחצים כאן כדי שאותם נתונים יופיעו בכל המכשירים</span></div></div>' +
      '<button class="btn primary" id="h-sync">' + ic('sync') + 'סנכרון עכשיו</button><div class="sc-note" id="h-sync-note">' + esc(lastSyncText()) + '</div></section>';
  }
  $('#view').innerHTML = h;
  $('#h-today').onclick = function () { if (S.date !== t && !S.dirty) { S.date = t; loadDraft(); } goTab('today'); };
  $('#h-log').onclick = function () { goTab('log'); };
  $('#h-sched').onclick = function () { goTab('sched'); };
  var hs = $('#h-sync'); if (hs) hs.onclick = function () { syncNow(false); };
}

/* ---------- סנכרון ---------- */
function bytesToB64(u) { var s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
function streamBytes(bytes, T) { return new Response(new Blob([bytes]).stream().pipeThrough(new T('gzip'))).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
function deriveKey(code, salt, usage) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode('sync|' + code), 'PBKDF2', false, ['deriveKey']).then(function (k) {
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 150000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, [usage]);
  });
}
function sealStore(obj) {
  var raw = new TextEncoder().encode(JSON.stringify(obj));
  var z = !!window.CompressionStream;
  var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  return (z ? streamBytes(raw, CompressionStream) : Promise.resolve(raw)).then(function (data) {
    return deriveKey(S.code, salt, 'encrypt').then(function (key) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, data); });
  }).then(function (ct) { return JSON.stringify({ v: 1, z: z ? 1 : 0, salt: bytesToB64(salt), iv: bytesToB64(iv), ct: bytesToB64(new Uint8Array(ct)) }); });
}
function openStore(text) {
  var o = JSON.parse(text);
  return deriveKey(S.code, b64(o.salt), 'decrypt').then(function (key) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(o.iv) }, key, b64(o.ct));
  }).then(function (buf) {
    var u = new Uint8Array(buf);
    return o.z ? streamBytes(u, DecompressionStream) : u;
  }).then(function (u) { return JSON.parse(new TextDecoder().decode(u)); });
}
function syncToken() {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode('mm-token|' + S.code)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  });
}
function newer(a, b) { return (a && a.t || a && a.updatedAt || 0) >= (b && b.t || b && b.updatedAt || 0) ? a : b; }
function mergeStores(L, R) {
  var out = { days: {}, outsiders: [], edits: { cells: {}, headers: {} }, fixes: {}, lastSync: L.lastSync };
  var FA = L.fixes || {}, FB = R.fixes || {};
  Object.keys(FA).concat(Object.keys(FB)).forEach(function (k) { out.fixes[k] = !FA[k] ? FB[k] : !FB[k] ? FA[k] : newer(FA[k], FB[k]); });
  var keys = {};
  Object.keys(L.days).concat(Object.keys(R.days || {})).forEach(function (d) { keys[d] = true; });
  Object.keys(keys).forEach(function (d) {
    var a = L.days[d], b = (R.days || {})[d];
    out.days[d] = !a ? b : !b ? a : ((a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b);
  });
  (L.outsiders || []).concat(R.outsiders || []).forEach(function (n) { if (out.outsiders.indexOf(n) < 0) out.outsiders.push(n); });
  ['cells', 'headers'].forEach(function (g) {
    var A = L.edits[g] || {}, Bm = (R.edits && R.edits[g]) || {};
    Object.keys(A).concat(Object.keys(Bm)).forEach(function (k) {
      var a = A[k], b = Bm[k]; out.edits[g][k] = !a ? b : !b ? a : newer(a, b);
    });
  });
  return out;
}
function syncNow(quiet) {
  if (S.syncing) { S.syncAgain = true; return Promise.resolve(); }
  if (!CFG.SYNC_URL || !navigator.onLine && quiet) return Promise.resolve();
  S.syncing = true; updateSync();
  var started = Date.now();
  var hn = $('#h-sync'); if (hn) hn.classList.add('busy');
  return fetch(CFG.SYNC_URL, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (text) {
    text = (text || '').trim();
    if (!text || text.charAt(0) !== '{') return null;
    return openStore(text).catch(function () { return null; });
  }).then(function (remote) {
    var merged = remote ? mergeStores(S.store, remote) : S.store;
    return Promise.all([sealStore({ days: merged.days, outsiders: merged.outsiders, edits: merged.edits, fixes: merged.fixes || {} }), syncToken()]).then(function (a) {
      return fetch(CFG.SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: a[1], data: a[0] }) })
        .then(function (r) { return r.text(); }).then(function (res) {
          if (/^DENIED|^ERR/.test(res)) throw new Error('denied');
          /* ממזגים שוב עם מה שבמכשיר: אולי נשמר משהו בזמן שהסנכרון רץ */
          S.store = mergeStores(S.store, merged); S.store.lastSync = started; normalizeStore(); persist(); ingest();
          if (!S.dirty) loadDraft();
        });
    });
  }).then(function () {
    S.syncing = false; render(); if (!quiet) toast('הנתונים מסונכרנים');
    if (S.syncAgain) { S.syncAgain = false; return syncNow(true); }
  }).catch(function () {
    S.syncing = false; S.syncAgain = false; render(); if (!quiet) toast('הסנכרון לא הצליח. בדקי שיש אינטרנט ונסי שוב.');
  });
}

/* ---------- מסך היום ---------- */
function renderToday() {
  var L = letterOf(S.date), isToday = S.date === ymd(new Date());
  var h = '<div class="date-bar">' +
    '<button class="date-nav" id="d-prev" aria-label="יום קודם">' + ic('chevR') + '</button>' +
    '<label class="date-pick"><div class="d1">' + (L ? 'יום ' + DAY_NAME[L] : 'שבת') + (isToday ? '<span class="today-tag">היום</span>' : '') + '</div>' +
    '<div class="d2">' + longDate(S.date) + '</div><input type="date" id="d-input" value="' + S.date + '" aria-label="בחירת תאריך"></label>' +
    '<button class="date-nav" id="d-next" aria-label="יום הבא">' + ic('chevL') + '</button></div>';

  if (!L || !S.sched[L]) {
    h += '<div class="card"><div class="empty">אין לימודים ביום הזה.</div></div>';
    $('#view').innerHTML = h; bindDate(); $('#actionbar').innerHTML = ''; return;
  }

  h += '<section class="card rose-head"><div class="sec-head"><h2>מי חסרה</h2><button class="link-btn" id="add-abs">' + ic('plus') + 'הוספה</button></div>';
  if (!S.draft.absent.length) h += '<div class="empty">אין היעדרויות. כשמישהי חסרה, לוחצים על "הוספה".</div>';
  else h += '<div class="pills">' + S.draft.absent.map(function (id) {
    return '<span class="pill"><span data-eh="' + esc(id) + '" style="cursor:pointer">' + esc(nameOf(id)) + ' · ' + hoursTxt(S.draft.absHours[id]) + '</span><button class="x" data-rm="' + esc(id) + '" aria-label="הסרה">' + ic('x') + '</button></span>';
  }).join('') + '</div>';
  if (S.draft.absent.length) h += '<div class="empty" style="font-size:13.5px;margin-top:8px">לחיצה על השם קובעת באילו שעות היא חסרה.</div>';
  h += '</section>';

  h += '<section class="card"><div class="sec-head"><h2>יציאות מבית הספר</h2><button class="link-btn" id="add-trip">' + ic('plus') + 'הוספה</button></div>';
  if (!S.draft.trips.length) h += '<div class="empty">כשכיתה יוצאת לפעילות, רושמים כאן את הכיתה, השעות והמלוות.</div>';
  S.draft.trips.forEach(function (tr, ti) {
    var free = tripFree(tr);
    h += '<div class="trip"><div class="trip-top"><button class="trip-name" data-et="' + ti + '"><span class="cls">' + esc(tr.cls) + '</span><span><b>' + hoursTxt([tr.from, tr.to]) + '</b><span>' +
      ((tr.with || []).length ? 'מלוות: ' + esc(tr.with.map(function (x) { return S.byId[x] ? S.byId[x].name : x; }).join(', ')) : 'בלי מלוות מהצוות') + '</span></span></button>' +
      '<button class="icon-btn" data-rt="' + ti + '" aria-label="מחיקת היציאה">' + ic('x') + '</button></div>' +
      (free.length ? '<div class="trip-free"><b>מתפנות בזמן היציאה:</b> ' + esc(free.join(' · ')) + '</div>' : '') + '</div>';
  });
  h += '</section>';

  var slots = slotsFor();
  S.openBefore = openKeys();
  if (S.draft.absent.length || S.draft.trips.length) {
    h += '<section class="card sand-head"><div class="sec-head"><h2>ממלאת מקום מבחוץ</h2><button class="link-btn" id="add-out">' + ic('plus') + 'הוספה</button></div>';
    if (!S.draft.outside.length) h += '<div class="empty">אם הגיעה ממלאת מקום מבחוץ, מוסיפים אותה כאן והיא תשובץ ראשונה.</div>';
    else {
      var hrs = {};
      Object.keys(S.draft.assign).forEach(function (k) { var a = S.draft.assign[k]; if (a.kind === 'outside') (hrs[a.sub] = hrs[a.sub] || []).push(k); });
      h += '<div class="pills">' + S.draft.outside.map(function (n) {
        var c = (hrs[n] || []).length, oh = S.draft.outHours[n];
        return '<span class="pill neutral"><span data-eo="' + esc(n) + '" style="cursor:pointer">' + esc(n) + (S.draft.outFor[n] ? ' · במקום ' + esc(S.byId[S.draft.outFor[n]] ? S.byId[S.draft.outFor[n]].name : S.draft.outFor[n]) : '') + (oh ? ' · שעות ' + oh[0] + '–' + oh[1] : '') + (c ? ' · שובצה ל-' + c : '') + '</span><button class="x" data-rmo="' + esc(n) + '" aria-label="הסרה">' + ic('x') + '</button></span>';
      }).join('') + '</div>';
    }
    h += '</section>';

    var done = slots.filter(function (s) { return S.draft.assign[s.key]; }).length;
    h += '<section><div class="sec-head" style="padding:0 4px"><h2>שיעורים לכיסוי</h2>' +
      (slots.length ? '<span class="meta">' + done + ' מתוך ' + slots.length + ' שובצו</span>' : '') + '</div>';
    if (!slots.length) h += '<div class="card"><div class="empty">אין שיעורים שצריך לכסות: למורות החסרות ולמלוות אין שיעורים בכיתה בשעות האלה.</div></div>';
    else {
      h += '<div class="progress"><span style="width:' + Math.round(done / slots.length * 100) + '%"></span></div>';
      var byT = {}, orderT = [];
      slots.forEach(function (s) { if (!byT[s.absent]) { byT[s.absent] = []; orderT.push(s.absent); } byT[s.absent].push(s); });
      orderT.forEach(function (id) {
        var tt = S.byId[id], tr = byT[id].filter(function (x) { return x.trip; })[0];
        h += '<div class="hour"><div class="hour-label">במקום ' + esc(tt ? tt.label : id) + (tr ? ' · מלווה את ' + esc(tr.trip) : '') + (S.draft.absHours[id] ? ' · ' + hoursTxt(S.draft.absHours[id]) : '') + '</div>';
        byT[id].sort(function (a, b) { return a.h - b.h; }).forEach(function (s) {
          var a = S.draft.assign[s.key];
          var meta = 'כיתה ' + s.cls + (s.robot ? ' · מול רובוטיקה' : '');
          if (a) meta += ' · ' + subNote(a);
          h += '<button class="slot' + (a ? '' : ' open') + '" data-slot="' + esc(s.key) + '">' +
            '<span class="cls hr"><small>שעה</small>' + s.h + '</span><span class="slot-main"><span class="sub-name">' +
            (a ? esc(subLabel(a)) + (a.kind === 'swap' ? ' <span class="tag good">החלפת כיתות</span>' : a.kind === 'aideSwap' ? ' <span class="tag good">סייעת נשארת</span>' : a.kind === 'stay' ? ' <span class="tag good">נשארת לבד</span>'.replace('נשארת', g(a.sub, 'נשארת', 'נשאר')) : a.kind === 'pair' ? ' <span class="tag good">שתי מורות בכיתה</span>' : '') : 'לבחור מחליפה') +
            '</span><span class="slot-meta">' + esc(meta) + '</span></span><span class="chev">' + ic('chevL') + '</span></button>';
        });
        h += '</div>';
      });
      if (done < slots.length) h += '<div class="row-btns"><button class="btn small" id="auto">' + ic('spark') + 'שיבוץ אוטומטי לשעות הפתוחות</button></div>';
    }
    h += '</section>';
  }
  $('#view').innerHTML = h;
  bindDate();
  $('#add-abs').onclick = openAbsentSheet;
  $('#add-trip').onclick = function () { openTripSheet(-1); };
  $$('[data-et]').forEach(function (b) { b.onclick = function () { openTripSheet(+b.getAttribute('data-et')); }; });
  $$('[data-rt]').forEach(function (b) { b.onclick = function () { var tr = S.draft.trips[+b.getAttribute('data-rt')]; if (confirm('למחוק את היציאה של ' + tr.cls + '?')) { S.draft.trips.splice(+b.getAttribute('data-rt'), 1); reassign(); render(); } }; });
  $$('[data-eh]').forEach(function (b) { b.onclick = function () { openHoursSheet(b.getAttribute('data-eh')); }; });
  var ao = $('#add-out'); if (ao) ao.onclick = function () { openOutsideSheet(); };
  $$('[data-rm]').forEach(function (b) { b.onclick = function () { toggleAbsent(b.getAttribute('data-rm')); render(); }; });
  $$('[data-eo]').forEach(function (b) { b.onclick = function () { openOutsideSheet(b.getAttribute('data-eo')); }; });
  $$('[data-rmo]').forEach(function (b) { b.onclick = function () { removeOutside(b.getAttribute('data-rmo')); render(); }; });
  $$('[data-slot]').forEach(function (b) {
    b.onclick = function () { var s = slots.filter(function (x) { return x.key === b.getAttribute('data-slot'); })[0]; if (s) openPicker(s); };
  });
  var au = $('#auto'); if (au) au.onclick = function () { autoFill(); S.dirty = true; render(); };

  var bar = '';
  if (slots.length || S.dirty) {
    bar = '<div class="actionbar-inner"><button class="btn primary" id="save-btn">' + ic('save') + (S.dirty ? 'שמירה' : 'נשמר') + '</button>' +
      (slots.length ? '<button class="btn" id="msg-btn">' + ic('chat') + 'הודעה לוואטסאפ</button>' : '') +
      (S.dirty ? '<button class="btn ghost small" id="undo-btn" title="ביטול השינויים שלא נשמרו">ביטול</button>' : '') + '</div>';
  }
  $('#actionbar').innerHTML = bar;
  var sb = $('#save-btn'); if (sb) sb.onclick = function () { if (S.dirty) saveDay(); else toast('הכל כבר שמור'); };
  var mb = $('#msg-btn'); if (mb) mb.onclick = function () { openMessage('one'); };
  var ub = $('#undo-btn'); if (ub) ub.onclick = function () {
    if (!confirm('לבטל את השינויים שלא נשמרו ולחזור למה ששמור?')) return;
    dropDraft(); loadDraft(); render(); toast('השינויים בוטלו');
  };
}

function bindDate() {
  function go(d) {
    keepDraft(); S.date = d; loadDraft(); render();
  }
  $('#d-prev').onclick = function () { var d = addDays(S.date, -1); if (parseYmd(d).getDay() === 6) d = addDays(d, -1); go(d); };
  $('#d-next').onclick = function () { var d = addDays(S.date, 1); if (parseYmd(d).getDay() === 6) d = addDays(d, 1); go(d); };
  $('#d-input').onchange = function (e) { if (e.target.value) go(e.target.value); };
}

function clearAssignmentsOf(id) {
  Object.keys(S.draft.assign).forEach(function (k) {
    var a = S.draft.assign[k];
    if (k.split('|')[1] === id || whoKeys(a).indexOf(id) >= 0) delete S.draft.assign[k];
  });
}
function toggleAbsent(id) {
  var was = openKeys();
  var i = S.draft.absent.indexOf(id);
  if (i >= 0) { S.draft.absent.splice(i, 1); delete S.draft.absHours[id]; } else S.draft.absent.push(id);
  Object.keys(was).forEach(function (k) { if (k.split('|')[1] === id) delete was[k]; });
  clearAssignmentsOf(id);
  /* מה שכבר שובץ נשאר, ושעה שהושארה פתוחה בכוונה נשארת פתוחה */
  autoFill(was); S.dirty = true;
}
function addOutside(n, from, to, forId) {
  n = norm(n); if (!n) return;
  if (forId) S.draft.outFor[n] = forId; else delete S.draft.outFor[n];
  if (from && to) S.draft.outHours[n] = [Math.min(from, to), Math.max(from, to)]; else delete S.draft.outHours[n];
  if (S.draft.outside.indexOf(n) < 0) S.draft.outside.push(n);
  if (S.store.outsiders.indexOf(n) < 0) { S.store.outsiders.push(n); persist(); }
  var day = S.store.days[S.date], saved = !!(day && !day.deleted && (day.subs || []).length), was = openKeys(), oh = S.draft.outHours[n];
  Object.keys(S.draft.assign).forEach(function (k) {
    var a = S.draft.assign[k], h = +k.split('|')[0], ab = k.split('|')[1];
    if (a.kind === 'outside' && a.sub === n) { if (oh && (h < oh[0] || h > oh[1])) delete S.draft.assign[k]; return; }
    if (isManual(a)) return;
    /* אחרי שנשמר שיבוץ נוגעים רק בשעות של המורה שבמקומה היא הגיעה. לפני ששמרו: משבצים מחדש */
    if (a.kind === 'outside' && S.draft.outFor[a.sub] === ab) return;
    if (forId ? ab === forId && (!oh || inRange(oh, h)) && !(saved && a.kind === 'outside') || !saved : !saved) delete S.draft.assign[k];
  });
  slotsFor().forEach(function (sl) {
    if (S.draft.assign[sl.key] || !was[sl.key] && !(forId && sl.absent === forId)) return;
    var c = candidates(sl).ok.filter(function (x) { return x.kind === 'outside' && x.sub === n; })[0];
    if (c) S.draft.assign[sl.key] = pickOf(c);
  });
  autoFill(was); S.dirty = true;
}
function removeOutside(n) {
  var was = openKeys();
  S.draft.outside = S.draft.outside.filter(function (x) { return x !== n; });
  delete S.draft.outHours[n]; delete S.draft.outFor[n];
  Object.keys(S.draft.assign).forEach(function (k) { var a = S.draft.assign[k]; if (a.kind === 'outside' && a.sub === n) delete S.draft.assign[k]; });
  autoFill(was); S.dirty = true;
}

/* ---------- חלוניות ---------- */
function openSheet(title, sub, body, foot, onMount) {
  var root = $('#sheet-root');
  root.innerHTML = '<div class="sheet-backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="grabber"></div>' +
    '<div class="sheet-head"><h3>' + esc(title) + '</h3><button class="icon-btn" data-close aria-label="סגירה">' + ic('x') + '</button></div>' +
    (sub ? '<div class="sheet-sub">' + sub + '</div>' : '') +
    '<div class="sheet-body">' + body + '</div>' + (foot ? '<div class="sheet-foot">' + foot + '</div>' : '') + '</div></div>';
  var bd = $('.sheet-backdrop', root);
  bd.onclick = function (e) { if (e.target === bd) closeSheet(); };
  $$('[data-close]', root).forEach(function (b) { b.onclick = closeSheet; });
  document.body.style.overflow = 'hidden';
  if (onMount) onMount(root);
}
function closeSheet() { $('#sheet-root').innerHTML = ''; document.body.style.overflow = ''; render(); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#sheet-root').innerHTML) closeSheet(); });

function openAbsentSheet() {
  var L = letterOf(S.date), rows = S.sched[L] || [];
  var working = S.T.filter(function (t) {
    if (t.external) return false;
    for (var h = 0; h < MAX_H[L]; h++) if (rows[h] && rows[h][t.i]) return true;
    return false;
  });
  function listHtml(q) {
    q = norm(q);
    var f = working.filter(function (t) { return !q || t.label.indexOf(q) >= 0; });
    var home = f.filter(function (t) { return t.home; }), other = f.filter(function (t) { return !t.home; });
    function opt(t) {
      var on = S.draft.absent.indexOf(t.id) >= 0;
      return '<button class="opt' + (on ? ' sel' : '') + '" data-t="' + esc(t.id) + '"><span class="o-main"><div class="o-name">' + esc(t.name) + '</div>' +
        (t.home ? '<div class="o-meta">' + (t.male ? 'מחנך ' : 'מחנכת ') + esc(t.home) + '</div>' : '') + '</span><span class="check">' + ic('check') + '</span></button>';
    }
    var h = '';
    if (home.length) h += '<div class="group-label">מחנכות</div>' + home.map(opt).join('');
    if (other.length) h += '<div class="group-label">מורות מקצועיות</div>' + other.map(opt).join('');
    return h || '<div class="empty" style="padding:10px">לא נמצאה מורה בשם הזה</div>';
  }
  openSheet('מי חסרה ביום ' + DAY_NAME[L] + '?', 'מופיעות רק מורות שעובדות ביום הזה',
    '<label class="search">' + ic('search') + '<input id="q" type="search" placeholder="חיפוש לפי שם" autocomplete="off"></label><div id="opts">' + listHtml('') + '</div>',
    '<button class="btn primary" data-close>סיום</button>',
    function (root) {
      function bind() {
        $$('[data-t]', root).forEach(function (b) {
          b.onclick = function () { toggleAbsent(b.getAttribute('data-t')); b.classList.toggle('sel'); };
        });
      }
      bind();
      $('#q', root).oninput = function (e) { $('#opts', root).innerHTML = listHtml(e.target.value); bind(); };
    });
}

function openOutsideSheet(editName) {
  if (typeof editName !== 'string') editName = '';
  var L = letterOf(S.date), mx = MAX_H[L] || 6;
  var prev = S.store.outsiders.filter(function (n) { return S.draft.outside.indexOf(n) < 0; });
  var oh = editName ? S.draft.outHours[editName] : null;
  var f0 = oh ? oh[0] : 1, t0 = oh ? oh[1] : mx, for0 = editName ? (S.draft.outFor[editName] || '') : (S.draft.absent.length === 1 ? S.draft.absent[0] : '');
  var forOpts = '<option value="">לא במקום מורה מסוימת</option>' + awayIds().map(function (id) { return '<option value="' + esc(id) + '"' + (id === for0 ? ' selected' : '') + '>' + esc(nameOf(id)) + '</option>'; }).join('');
  function opts(sel) { var o = ''; for (var k = 1; k <= mx; k++) o += '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + k + '</option>'; return o; }
  openSheet(editName ? 'שעות של ' + editName : 'ממלאת מקום מבחוץ', 'היא תשובץ ראשונה, רק בשעות שבהן היא נמצאת. אפשר לשנות כל שעה בנפרד.',
    '<form id="of" style="margin:0 6px 10px">' +
    '<input id="on" class="field" placeholder="שם מלא" autocomplete="off" style="width:100%;margin-bottom:10px" value="' + esc(editName || '') + '"' + (editName ? ' readonly' : '') + '>' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:600">מגיעה משעה <select id="of1" class="field" style="width:76px">' + opts(f0) + '</select> עד שעה <select id="of2" class="field" style="width:76px">' + opts(t0) + '</select></div>' +
    '<div id="ocnt" class="sheet-sub" style="padding:8px 0 0"></div>' +
    '<div style="font-weight:600;margin-top:10px">במקום מי היא מגיעה?</div><select id="ofor" class="select" style="margin:6px 0 0">' + forOpts + '</select>' +
    '<button class="btn primary" type="submit" style="width:100%;margin-top:10px">' + (editName ? 'עדכון' : 'הוספה') + '</button></form>' +
    '<div class="err" id="oerr" style="margin:0 8px"></div>' +
    (!editName && prev.length ? '<div class="group-label">הגיעו בעבר (לוחצים כדי למלא את השם)</div>' + prev.map(function (n) {
      return '<button class="opt" data-o="' + esc(n) + '"><span class="o-main"><div class="o-name">' + esc(n) + '</div></span><span class="check">' + ic('plus') + '</span></button>';
    }).join('') : ''),
    '', function (root) {
      function cnt() { var a = +$('#of1', root).value, b = +$('#of2', root).value; $('#ocnt', root).textContent = 'סה"כ ' + (Math.abs(b - a) + 1) + ' שעות (משעה ' + Math.min(a, b) + ' עד שעה ' + Math.max(a, b) + ')'; }
      cnt(); $('#of1', root).onchange = cnt; $('#of2', root).onchange = cnt;
      $('#of', root).onsubmit = function (e) {
        e.preventDefault();
        var v = norm($('#on', root).value);
        if (!v) { $('#oerr', root).textContent = 'צריך לכתוב שם'; return; }
        addOutside(v, +$('#of1', root).value, +$('#of2', root).value, $('#ofor', root).value); closeSheet();
      };
      $('#on', root).oninput = function () { $('#oerr', root).textContent = ''; };
      $$('[data-o]', root).forEach(function (b) { b.onclick = function () { $('#on', root).value = b.getAttribute('data-o'); $('#oerr', root).textContent = ''; }; });
      if (!editName) setTimeout(function () { $('#on', root).focus(); }, 50);
    });
}

/* אחרי שינוי שעות או יציאה: משבצים מחדש את מה שכבר לא מתאים */
function reassign() {
  var valid = {}, was = S.openBefore || {};
  slotsFor().forEach(function (sl) { valid[sl.key] = sl; });
  Object.keys(S.draft.assign).forEach(function (k) {
    var a = S.draft.assign[k], h = +k.split('|')[0];
    var ids = whoKeys(a);
    if (!valid[k] || ids.some(function (x) { return awayAt(x, h); }) || (!isManual(a) && ids.some(isEscort))) delete S.draft.assign[k];
  });
  autoFill(was); S.dirty = true;
}
function hourOpts(sel, mx) { var o = ''; for (var k = 1; k <= mx; k++) o += '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + k + '</option>'; return o; }
/* מי מלמדת בכיתה בזמן היציאה ומתפנה */
function tripFree(tr) {
  var L = letterOf(S.date), out = [];
  for (var h = tr.from; h <= tr.to; h++) {
    var row = (S.sched[L] || [])[h - 1]; if (!row) continue;
    var names = S.T.filter(function (t) { return !t.external && clsOf(row[t.i]) === tr.cls && (tr.with || []).indexOf(t.id) < 0 && !absentAt(t.id, h); }).map(function (t) { return t.name; });
    if (names.length) out.push('שעה ' + h + ': ' + names.join(', '));
  }
  return out;
}

function openHoursSheet(id) {
  var L = letterOf(S.date), mx = MAX_H[L] || 6, t = S.byId[id], r = S.draft.absHours[id];
  openSheet('באילו שעות ' + (t ? t.name : id) + g(id, ' חסרה?', ' חסר?'), 'רק לשעות האלה המערכת תציע מילוי מקום.',
    '<div style="margin:0 6px 10px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:600">משעה <select id="h1" class="field" style="width:76px">' + hourOpts(r ? r[0] : 1, mx) + '</select> עד שעה <select id="h2" class="field" style="width:76px">' + hourOpts(r ? r[1] : mx, mx) + '</select></div>' +
    '<button class="btn primary" id="hs" style="width:100%;margin-top:14px">שמירת השעות</button><button class="btn ghost" id="ha" style="width:100%;margin-top:10px">כל היום</button></div>',
    '', function (root) {
      $('#hs', root).onclick = function () {
        var a = +$('#h1', root).value, b = +$('#h2', root).value;
        var rr = [Math.min(a, b), Math.max(a, b)];
        if (rr[0] === 1 && rr[1] === mx) delete S.draft.absHours[id]; else S.draft.absHours[id] = rr;
        reassign(); closeSheet();
      };
      $('#ha', root).onclick = function () { delete S.draft.absHours[id]; reassign(); closeSheet(); };
    });
}

function openTripSheet(ti) {
  var L = letterOf(S.date), mx = MAX_H[L] || 6, rows = S.sched[L] || [];
  var tr = ti >= 0 ? clone(S.draft.trips[ti]) : { cls: '', from: 1, to: mx, with: [] };
  var working = S.T.filter(function (t) {
    if (t.external) return false;
    for (var h = 0; h < mx; h++) if (rows[h] && rows[h][t.i]) return true;
    return false;
  });
  var clsOpts = '<option value="">בחירת כיתה</option>' + S.classes.map(function (c) { return '<option' + (c === tr.cls ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
  function list(q) {
    q = norm(q);
    return working.filter(function (t) { return !q || t.label.indexOf(q) >= 0; }).map(function (t) {
      var on = tr.with.indexOf(t.id) >= 0;
      return '<button class="opt' + (on ? ' sel' : '') + '" data-w="' + esc(t.id) + '"><span class="o-main"><div class="o-name">' + esc(t.label) + '</div></span><span class="check">' + ic('check') + '</span></button>';
    }).join('');
  }
  openSheet(ti >= 0 ? 'עריכת יציאה' : 'כיתה יוצאת מבית הספר', 'המלוות יקבלו מילוי מקום בשאר הכיתות שלהן, ומורות הכיתה היוצאת יתפנו למילוי מקום.',
    '<div style="margin:0 6px 6px"><select id="tc" class="select">' + clsOpts + '</select>' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:600">משעה <select id="t1" class="field" style="width:76px">' + hourOpts(tr.from, mx) + '</select> עד שעה <select id="t2" class="field" style="width:76px">' + hourOpts(tr.to, mx) + '</select></div>' +
    '<div class="err" id="terr" style="margin-top:6px"></div></div>' +
    '<div class="group-label">מי מלווה? (אפשר לבחור כמה)</div><label class="search">' + ic('search') + '<input id="tq" type="search" placeholder="חיפוש לפי שם" autocomplete="off"></label><div id="tw">' + list('') + '</div>',
    '<button class="btn primary" id="tsave">שמירה</button>',
    function (root) {
      function bind() {
        $$('[data-w]', root).forEach(function (b) {
          b.onclick = function () { var id = b.getAttribute('data-w'), i = tr.with.indexOf(id); if (i >= 0) tr.with.splice(i, 1); else tr.with.push(id); b.classList.toggle('sel'); };
        });
      }
      bind();
      $('#tq', root).oninput = function (e) { $('#tw', root).innerHTML = list(e.target.value); bind(); };
      $('#tsave', root).onclick = function () {
        var c = $('#tc', root).value;
        if (!c) { $('#terr', root).textContent = 'צריך לבחור כיתה'; return; }
        var a = +$('#t1', root).value, b = +$('#t2', root).value;
        var item = { cls: c, from: Math.min(a, b), to: Math.max(a, b), with: tr.with.slice() };
        if (ti >= 0) S.draft.trips[ti] = item; else S.draft.trips.push(item);
        reassign(); closeSheet();
      };
    });
}

function openPicker(slot) {
  var c = candidates(slot), cur = S.draft.assign[slot.key], t = S.byId[slot.absent];
  function row(x, i, off) {
    var on = cur && cur.sub === x.sub && cur.kind === x.kind && (cur.via || '') === (x.via || '');
    var meta = [];
    if (x.kind === 'swap') { meta.push(S.byId[x.via].name + ': ' + x.source); if (x.knows) meta.push(S.byId[x.sub].name + g(x.sub, ' מכירה את הכיתה', ' מכיר את הכיתה')); }
    else { meta.push(x.source); if (x.kind === 'teacher' && x.own) meta.push(g(x.sub, 'הכיתה שלה', 'הכיתה שלו')); else if (x.kind === 'teacher' && x.knows) meta.push(g(x.sub, 'מכירה את הכיתה', 'מכיר את הכיתה')); }
    if ((x.kind === 'teacher' || x.kind === 'swap')) meta.push('השבוע: ' + x.week);
    if (off) meta = [x.reason];
    return '<button class="opt' + (on ? ' sel' : '') + (off ? ' off' : '') + '"' + (off ? ' data-b="' + i + '"' : ' data-i="' + i + '"') + '>' +
      (off ? '' : '<span class="rank' + (i === 0 ? ' best' : '') + '">' + (i + 1) + '</span>') +
      '<span class="o-main"><div class="o-name">' + esc(x.label) + (i === 0 && !off ? '<span class="tag good">מומלצת</span>' : '') + '</div><div class="o-meta">' + esc(meta.join(' · ')) + '</div></span>' +
      (off ? '' : '<span class="check">' + ic('check') + '</span>') + '</button>';
  }
  var body = c.ok.length ? c.ok.map(function (x, i) { return row(x, i, false); }).join('') :
    '<div class="empty" style="padding:8px 10px">אין מחליפה פנויה לפי הכללים בשעה הזו.</div>';
  if (c.blocked.length) body += '<div class="group-label">לא זמינות לפי הכללים (אפשר לבחור בכל זאת)</div>' + c.blocked.map(function (x, i) { return row(x, i, true); }).join('');
  var allNames = S.T.filter(function (x) { return !x.external; }).map(function (x) { return '<option value="' + esc(x.label) + '">'; }).join('');
  body += '<div class="group-label">שיבוץ משלך</div><form id="mf" style="display:flex;gap:8px;margin:0 6px 6px"><input id="mn" class="field" list="mlist" placeholder="כל מורה או שם אחר" autocomplete="off" style="flex:1"><datalist id="mlist">' + allNames + '</datalist><button class="btn primary small" type="submit">שיבוץ</button></form>';
  openSheet('שעה ' + slot.h + ' · כיתה ' + slot.cls,
    'במקום ' + esc(t ? t.label : slot.absent) + (slot.trip ? ' (מלווה את ' + esc(slot.trip) + ')' : '') + (slot.robot ? ' · מול רובוטיקה' : ''),
    body, cur ? '<button class="btn ghost" id="clear">ניקוי השיבוץ</button>' : '',
    function (root) {
      $$('[data-i]', root).forEach(function (b) {
        b.onclick = function () {
          claim(slot, pickOf(c.ok[+b.getAttribute('data-i')])); closeSheet();
        };
      });
      $$('[data-b]', root).forEach(function (b) {
        b.onclick = function () {
          var x = pickOf(c.blocked[+b.getAttribute('data-b')]); x.source = (x.source || '') + ' · בחירה ידנית';
          claim(slot, x); closeSheet();
        };
      });
      $('#mf', root).onsubmit = function (e) {
        e.preventDefault();
        var v = norm($('#mn', root).value); if (!v) return;
        var t2 = S.T.filter(function (x) { return x.label === v || x.id === v || x.name === v; })[0];
        /* קודם ממלאת מבחוץ שנרשמה היום, אחר כך הסייעת של הכיתה, אחר כך מורה, ואז סייעת אחרת */
        var out = S.draft.outside.indexOf(v) >= 0, ai = S.aides.some(function (x) { return x.name === v; }), own = S.aides.some(function (x) { return x.name === v && x.cls === slot.cls; });
        claim(slot, { sub: !out && !own && t2 ? t2.id : v, kind: out ? 'outside' : own ? 'aide' : t2 ? 'teacher' : ai ? 'aide' : 'custom', source: 'בחירה ידנית' }); closeSheet();
      };
      var cl = $('#clear', root); if (cl) cl.onclick = function () { delete S.draft.assign[slot.key]; S.dirty = true; closeSheet(); };
    });
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise(function (res, rej) {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } finally { document.body.removeChild(ta); }
  });
}

function openMessage(mode) {
  var allSub = mode === 'oneby';
  mode = mode === 'split' || mode === 'bysub' ? mode : 'one';
  var body = '<div class="seg"><button data-mm="one"' + (mode === 'one' ? ' class="on"' : '') + '>הכל יחד</button><button data-mm="split"' + (mode === 'split' ? ' class="on"' : '') + '>לפי מורה חסרה</button><button data-mm="bysub"' + (mode === 'bysub' ? ' class="on"' : '') + '>לפי מחליפה</button></div>';
  if (mode === 'one') body += '<div class="seg"><button data-mm="one"' + (allSub ? '' : ' class="on"') + '>מסודר לפי מי שחסרה</button><button data-mm="oneby"' + (allSub ? ' class="on"' : '') + '>מסודר לפי מי שמחליפה</button></div>';
  var msgs = mode === 'one' ? [{ id: '', text: allSub ? buildAllBySub() : buildMessage() }] : mode === 'split' ? buildMessages() : buildBySub();
  if (mode !== 'one' && !msgs.length) body += '<div class="empty">אין עדיין שיבוצים.</div>';
  body += msgs.map(function (m, i) {
    return (mode !== 'one' ? '<div class="group-label">' + esc(m.label || nameOf(m.id)) + '</div>' : '') +
      '<textarea class="msg-box" id="msg' + i + '" dir="rtl"' + (mode !== 'one' ? ' style="min-height:150px"' : '') + '>' + esc(m.text) + '</textarea>' +
      '<div class="row-btns" style="margin:8px 0 14px"><button class="btn small" data-cp="' + i + '">' + ic('copy') + 'העתקה</button><button class="btn primary small" data-wa="' + i + '">' + ic('chat') + 'שליחה בוואטסאפ</button></div>';
  }).join('');
  openSheet('הודעה לוואטסאפ', 'אפשר לערוך את הנוסח לפני השליחה', body, '',
    function (root) {
      $$('[data-mm]', root).forEach(function (b) { b.onclick = function () { openMessage(b.getAttribute('data-mm')); }; });
      $$('[data-cp]', root).forEach(function (b) { b.onclick = function () { copyText($('#msg' + b.getAttribute('data-cp'), root).value).then(function () { toast('ההודעה הועתקה'); }, function () { toast('לא הצלחתי להעתיק'); }); }; });
      $$('[data-wa]', root).forEach(function (b) { b.onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent($('#msg' + b.getAttribute('data-wa'), root).value), '_blank'); }; });
    });
}

/* ---------- יומן ---------- */
function renderLog() {
  $('#actionbar').innerHTML = '';
  var mo = S.month, y = +mo.slice(0, 4), m = +mo.slice(5, 7);
  var days = liveDays().filter(function (d) { return d.slice(0, 7) === mo; }).sort().reverse();
  var subs = allSubs().filter(function (r) { return r.date.slice(0, 7) === mo; });
  var absCount = days.reduce(function (n, d) { return n + (S.store.days[d].absent || []).length; }, 0);
  var covered = subs.filter(function (r) { return r.sub; }).length, missed = subs.length - covered;
  var h = '<div class="month-bar"><button class="date-nav" id="m-prev" aria-label="חודש קודם">' + ic('chevR') + '</button>' +
    '<div class="m">' + MONTHS[m - 1] + ' ' + y + '</div><button class="date-nav" id="m-next" aria-label="חודש הבא">' + ic('chevL') + '</button></div>';
  h += '<div class="stats"><div class="stat"><div class="n">' + absCount + '</div><div class="l">היעדרויות</div></div>' +
    '<div class="stat teal"><div class="n">' + covered + '</div><div class="l">שעות שכוסו</div></div>' +
    '<div class="stat sand"><div class="n">' + missed + '</div><div class="l">לא כוסו</div></div></div>';

  var cnt = {}, outs = {};
  subs.forEach(function (r) {
    var who = chargedTo(r, r.date, r.hour); if (who) cnt[who] = (cnt[who] || 0) + 1;
    if (r.kind === 'outside' && r.sub) { var o = outs[r.sub] = outs[r.sub] || { hours: 0, here: 0, cls: {}, days: {} }; o.hours++; o.cls[r.cls] = true; o.days[r.date] = true; }
  });
  days.forEach(function (d) {
    var oh = S.store.days[d].outHours || {};
    Object.keys(oh).forEach(function (n) { var o = outs[n] = outs[n] || { hours: 0, here: 0, cls: {}, days: {} }; o.here += oh[n][1] - oh[n][0] + 1; o.days[d] = true; });
  });
  /* כמה פעמים כל מורה החליפה בשבוע */
  if (!S.logWeek) S.logWeek = weekRange(ymd(new Date()))[0];
  var wr = weekRange(S.logWeek), wc = {}, wl = {};
  allSubs().forEach(function (r) { if (r.date < wr[0] || r.date > wr[1]) return; var who = chargedTo(r, r.date, r.hour); if (who) { wc[who] = (wc[who] || 0) + 1; (wl[who] = wl[who] || []).push(r); } });
  var wn = Object.keys(wc).sort(function (a, b) { return wc[b] - wc[a] || nameOf(a).localeCompare(nameOf(b), 'he'); });
  h += '<section class="card"><div class="sec-head"><h2>מילוי מקום בשבוע</h2></div>' +
    '<div class="month-bar" style="margin:0 0 10px"><button class="date-nav" id="w-prev" aria-label="שבוע קודם">' + ic('chevR') + '</button><div class="m" style="font-size:17px">' + shortDate(wr[0]) + ' – ' + shortDate(wr[1]) + '</div><button class="date-nav" id="w-next" aria-label="שבוע הבא">' + ic('chevL') + '</button></div>' +
    (wn.length ? wn.map(function (n) {
      var list = wl[n].sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.hour - b.hour; });
      return '<details class="wk"><summary class="log-line" style="justify-content:space-between"><span>' + esc(nameOf(n)) + '</span><span class="tag' + (wc[n] > WEEK_LIMIT ? '' : ' good') + '">' + wc[n] + (wc[n] === 1 ? ' פעם' : ' פעמים') + '</span></summary>' +
        list.map(function (r) {
          var t = S.byId[r.absent];
          return '<button class="wk-row" data-date="' + r.date + '"><span>יום ' + (DAY_NAME[letterOf(r.date)] || '') + ' ' + shortDate(r.date) + ' · שעה ' + r.hour + ' · ' + esc(r.cls) + ' <span style="color:var(--faint)">(במקום ' + esc(t ? t.name : r.absent) + ')</span></span><span class="wk-fix">לתיקון ‹</span></button>';
        }).join('') + '</details>';
    }).join('') : '<div class="empty">אף מורה לא החליפה בשבוע הזה.</div>') +
    '<div class="empty" style="font-size:13px;margin-top:6px">לחיצה על שם מראה מתי היא נכנסה, ולחיצה על שורה פותחת את היום לתיקון. נספרת רק מורה שהייתה בשעה בלי הוראה (פרטני, שהייה וכדומה). מורה שעברה מכיתה לכיתה, או שהתפנתה בגלל יציאה, לא נספרת.</div></section>';
  var names = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
  if (names.length) {
    var mx = cnt[names[0]];
    h += '<section class="card"><div class="sec-head"><h2>מי החליפה החודש</h2></div>' + names.map(function (n) {
      return '<div class="bar-row"><span class="nm">' + esc(nameOf(n)) + '</span><span class="track"><span style="width:' + Math.round(cnt[n] / mx * 100) + '%"></span></span><span class="ct">' + cnt[n] + '</span></div>';
    }).join('') + '</section>';
  }
  var on = Object.keys(outs);
  if (on.length) {
    h += '<section class="card"><div class="sec-head"><h2>ממלאות מקום מבחוץ</h2></div>' + on.map(function (n) {
      var o = outs[n];
      return '<div class="log-line" style="justify-content:space-between"><span><b style="font-weight:600">' + esc(n) + '</b> · ' + esc(Object.keys(o.cls).join(', ')) + '</span><span style="color:var(--muted)">' + (o.here ? 'נוכחות ' + o.here + ' שעות · ' : '') + 'מילוי ' + o.hours + ' שעות · ' + Object.keys(o.days).length + ' ימים</span></div>';
    }).join('') + '</section>';
  }
  if (!days.length) h += '<div class="card"><div class="empty">לא נרשמו מילויי מקום בחודש הזה.</div></div>';
  days.forEach(function (d) {
    var day = S.store.days[d];
    var who = (day.absent || []).map(nameOf);
    var rows = (day.subs || []).slice().sort(function (a, b) { return a.hour - b.hour; });
    h += '<button class="day-card" data-date="' + d + '"><div class="dh"><b>יום ' + (DAY_NAME[letterOf(d)] || '') + ' ' + shortDate(d) + '</b><span>' + rows.length + ' שעות</span></div>' +
      (who.length ? '<div class="who">חסרו: ' + esc(who.join(', ')) + '</div>' : '') +
      ((day.trips || []).length ? '<div class="who" style="color:var(--teal-text)">יציאות: ' + esc(day.trips.map(function (tr) { return tr.cls + ' ' + hoursTxt([tr.from, tr.to]); }).join(', ')) + '</div>' : '') +
      rows.map(function (r) {
        var t = S.byId[r.absent];
        var s = !r.sub ? 'לא כוסה' : r.kind === 'swap' ? (S.byId[r.via] ? S.byId[r.via].name : r.via) + g(r.via, ' נכנסה לכיתתה ', ' נכנס לכיתתו ') + r.viaCls + ' · ' + (S.byId[r.sub] ? S.byId[r.sub].name : r.sub) + g(r.sub, ' עברה לכאן', ' עבר לכאן') + ' (לא נספר)' :
          r.kind === 'stay' ? (S.byId[r.sub] ? S.byId[r.sub].name : r.sub) + g(r.sub, ' נשארה לבד בכיתה', ' נשאר לבד בכיתה') + ' (לא נספר)' :
          r.kind === 'pair' ? (S.byId[r.sub] ? S.byId[r.sub].name : r.sub) + g(r.sub, ' עברה לכיתה', ' עבר לכיתה') + ' (לא נספר), ' + subNote(r) :
          r.kind === 'aideSwap' ? (S.byId[r.sub] ? S.byId[r.sub].name : r.sub) + g(r.sub, ' עברה לכיתה', ' עבר לכיתה') + ' (לא נספר), ' + r.via + ' (סייעת) לבד ב' + r.viaCls : subLabel(r);
        return '<div class="log-line' + (r.sub ? '' : ' miss') + '"><span class="h">שעה ' + r.hour + '</span><span>' + esc(r.cls) + ' · ' + esc(s) + ' <span style="color:var(--faint)">(במקום ' + esc(t ? t.name : r.absent) + ')</span></span></div>';
      }).join('') + '</button>';
  });
  h += '<div class="row-btns"><button class="btn" id="csv">' + ic('down') + 'הורדה לאקסל</button></div>';
  $('#view').innerHTML = h;
  function shift(n) { var d = new Date(y, m - 1 + n, 1); S.month = d.getFullYear() + '-' + pad(d.getMonth() + 1); renderLog(); }
  $('#m-prev').onclick = function () { shift(-1); };
  $('#w-prev').onclick = function () { S.logWeek = addDays(S.logWeek, -7); renderLog(); };
  $('#w-next').onclick = function () { S.logWeek = addDays(S.logWeek, 7); renderLog(); };
  $('#m-next').onclick = function () { shift(1); };
  $$('[data-date]').forEach(function (b) {
    b.onclick = function () {
      keepDraft();
      S.date = b.getAttribute('data-date'); loadDraft(); S.tab = 'today'; renderShell(); render(); window.scrollTo(0, 0);
    };
  });
  $('#csv').onclick = function () { exportCsv(mo); };
}

function downloadFile(name, text, type) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type }));
  a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function exportCsv(mo) {
  var kinds = { teacher: 'מורה', swap: 'החלפת כיתות', aide: 'סייעת', outside: 'מבחוץ', custom: 'ידני', aideSwap: 'סייעת נשארת לבד', pair: 'שתי מורות בכיתה', stay: 'נשארת לבד בכיתה' };
  var rows = [['תאריך', 'יום', 'שעה', 'כיתה', 'מורה חסרה', 'מי נכנסה לכיתה', 'סוג', 'מאיזו שעה', 'הערה', 'נספר כמילוי מקום ל']];
  allSubs().filter(function (r) { return r.date.slice(0, 7) === mo; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.hour - b.hour; })
    .forEach(function (r) {
      var who = chargedTo(r, r.date, r.hour);
      rows.push([r.date.split('-').reverse().join('/'), DAY_NAME[letterOf(r.date)] || '', r.hour, r.cls, r.absent, r.sub || 'לא כוסה', kinds[r.kind] || '', r.source,
        r.kind === 'swap' ? subNote(r) : r.kind === 'aideSwap' || r.kind === 'pair' ? subNote(r) : '', who ? nameOf(who) : '']);
    });
  rows.push([]); rows.push(['היעדרויות']); rows.push(['תאריך', 'יום', 'מורה']);
  liveDays().filter(function (d) { return d.slice(0, 7) === mo; }).sort().forEach(function (d) {
    (S.store.days[d].absent || []).forEach(function (t) { rows.push([d.split('-').reverse().join('/'), DAY_NAME[letterOf(d)] || '', t]); });
  });
  var csv = '﻿' + rows.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
  downloadFile('מילוי מקום ' + mo + '.csv', csv, 'text/csv;charset=utf-8');
}

/* ---------- מערכת ---------- */
function setCell(L, h, ti, val) {
  var row = S.sched[L][h - 1]; if (!row) return;
  S.store.edits.cells[row.rowIndex + '|' + ti] = { v: norm(val), t: Date.now() };
  persist(); ingest(); syncNow(true);
}

function renameTeacher(t, newName) {
  newName = norm(newName); if (!newName || newName === t.id) return;
  S.store.edits.headers[t.i] = { v: newName, t: Date.now() };
  persist(); ingest(); S.schedPick = newName; syncNow(true);
}

function editCell(L, hr, t, done) {
  if (!t) return;
  var cur = ((S.sched[L] || [])[hr - 1] || [])[t.i] || '';
  openSheet(t.label + ' · יום ' + DAY_NAME[L] + ' שעה ' + hr, 'כיתה (למשל א1), פ, ש, ע, נ"כ, צ"ב, שילוב, תפקיד… משבצת ריקה = לא בבית הספר',
    '<form id="cf" style="margin:0 6px"><input id="cv" class="field" value="' + esc(cur) + '" autocomplete="off" style="width:100%"></form>' +
    '<div class="row-btns" style="margin:10px 6px 0;flex-wrap:wrap">' + ['פ', 'ש', 'תפקיד', 'שילוב', ''].map(function (q) { return '<button class="btn small" type="button" data-q="' + q + '">' + (q || 'ריקה') + '</button>'; }).join('') + '</div>',
    '<button class="btn primary" id="cs">שמירה</button>', function (root) {
      function go() { setCell(L, hr, t.i, $('#cv', root).value); toast('המערכת עודכנה'); closeSheet(); if (done) done(); }
      $('#cs', root).onclick = go; $('#cf', root).onsubmit = function (e) { e.preventDefault(); go(); };
      $$('[data-q]', root).forEach(function (b) { b.onclick = function () { $('#cv', root).value = b.getAttribute('data-q'); go(); }; });
      setTimeout(function () { $('#cv', root).select(); }, 50);
    });
}

function bindWhere() { var b = $('#where'); if (b) b.onclick = openWhere; var f = $('#free'); if (f) f.onclick = openFree; }

/* ---------- מתי כמה מורות פנויות יחד ---------- */
/* לכל יום ושעה: מי פנויה (בבית הספר ולא בכיתה), מי מלמדת ומי יכולה להחליף אותה, ומי לא בבית הספר. לפי המערכת הקבועה */
function freeSlots(ids) {
  var keep = { date: S.date, draft: S.draft }, out = [];
  /* שבוע רחוק בלי נתונים, כדי שהיעדרויות והחלפות שמורות לא ישפיעו */
  var sunday = weekRange(addDays(ymd(new Date()), 3650))[0];
  try {
    LETTERS.forEach(function (L, li) {
      for (var h = 1; h <= MAX_H[L]; h++) {
        var row = (S.sched[L] || [])[h - 1]; if (!row) continue;
        var r = { L: L, h: h, free: [], teach: [], out: [], cover: {} };
        ids.forEach(function (id) { var v = row[S.byId[id].i]; (!v ? r.out : clsOf(v) || isRobot(v) ? r.teach : r.free).push(id); });
        if (r.teach.length) {
          S.date = addDays(sunday, li);
          var hrs = {}; ids.forEach(function (id) { hrs[id] = [h, h]; });
          /* כל מי שנבחרה תפוסה בפגישה, ולכן לא מוצעת כמחליפה */
          S.draft = { absent: ids.slice(), absHours: hrs, trips: [], outside: [], outHours: {}, outFor: {}, assign: {} };
          autoFill();
          r.teach.forEach(function (id) { var a = S.draft.assign[h + '|' + id]; if (a) r.cover[id] = a; });
        }
        r.open = r.teach.filter(function (id) { return !r.cover[id]; }).length;
        out.push(r);
      }
    });
  } finally { S.date = keep.date; S.draft = keep.draft; }
  return out;
}
function openFree() {
  var ids = S.freeIds = (S.freeIds || []).filter(function (id) { return S.byId[id]; });
  var names = S.T.filter(function (t) { return !t.external; });
  function nm(id) { return S.byId[id].name; }
  function card(r) {
    var row = S.sched[r.L][r.h - 1], ln = [];
    if (r.free.length) ln.push('<div><b>' + (r.free.length > 1 ? 'פנויות' : g(r.free[0], 'פנויה', 'פנוי')) + ':</b> ' + esc(r.free.map(function (id) { return nm(id) + ' (' + cellText(row[S.byId[id].i]) + ')'; }).join(', ')) + '</div>');
    r.teach.forEach(function (id) {
      var a = r.cover[id], n = a ? subNote(a) : '';
      ln.push('<div><b>' + esc(nm(id)) + '</b> ' + esc(cellText(row[S.byId[id].i])) + ' · ' + (a ? 'אפשר להחליף: ' + esc(subLabel(a) + (n ? ' (' + n + ')' : '')) : '<span class="no">אין מחליפה פנויה</span>') + '</div>');
    });
    if (r.out.length) ln.push('<div class="no">לא בבית הספר: ' + esc(r.out.map(nm).join(', ')) + '</div>');
    return '<div class="free-slot"><div class="fs-top">יום ' + DAY_NAME[r.L] + ' · שעה ' + r.h + '<span class="tag' + (r.free.length === ids.length ? ' good' : '') + '">' + r.free.length + ' מתוך ' + ids.length + ' פנויות</span></div>' + ln.join('') + '</div>';
  }
  function results() {
    if (ids.length < 2) return '<div class="empty" style="padding:8px 10px">בוחרים לפחות שתי מורות.</div>';
    var all = freeSlots(ids), n = ids.length;
    var by = function (a, b) { return b.free.length - a.free.length || a.out.length - b.out.length || a.open - b.open; };
    var full = all.filter(function (r) { return r.free.length === n; });
    var sub = all.filter(function (r) { return r.free.length < n && !r.out.length && !r.open; }).sort(by);
    var part = all.filter(function (r) { return r.free.length && (r.out.length || r.open); }).sort(by);
    function sec(title, list, none, max) {
      return '<div class="group-label">' + title + (list.length ? ' · ' + list.length : '') + '</div>' + (list.length ? list.slice(0, max).map(card).join('') +
        (list.length > max ? '<details class="fix-done"><summary class="link-btn">עוד ' + (list.length - max) + '</summary>' + list.slice(max).map(card).join('') + '</details>' : '') : '<div class="empty" style="padding:4px 10px">' + none + '</div>');
    }
    return sec('כולן פנויות יחד', full, 'אין שעה שבה כולן פנויות בלי החלפה.', 40) +
      sec('כולן יכולות, עם מחליפה למי שמלמדת', sub, 'אין שעה כזו.', 5) + sec('רק חלק מהן פנויות', part, 'אין שעה כזו.', 5) +
      '<p class="foot-note">לפי המערכת הקבועה, בלי היעדרויות של יום מסוים. "פנויה" היא מורה שנמצאת בבית הספר ולא בכיתה.</p>';
  }
  openSheet('מתי פנויות יחד?', 'מוסיפים את השמות, והשעות המתאימות מופיעות למטה',
    '<div style="margin:0 6px"><form id="ff" style="display:flex;gap:8px;margin-bottom:10px"><input id="fn" class="field" list="fl" placeholder="שם המורה" autocomplete="off" style="flex:1;min-width:0"><button class="btn primary small" type="submit">הוספה</button></form>' +
    '<datalist id="fl">' + names.map(function (t) { return '<option value="' + esc(t.label) + '">'; }).join('') + '</datalist><div class="err" id="fe"></div><div class="pills" id="fp"></div><div id="fr"></div></div>', '', function (root) {
      function show() {
        $('#fp', root).innerHTML = ids.map(function (id) { return '<span class="pill neutral">' + esc(nameOf(id)) + '<button class="x" type="button" data-fr="' + esc(id) + '" aria-label="הסרה">' + ic('x') + '</button></span>'; }).join('');
        $('#fr', root).innerHTML = results();
        $$('[data-fr]', root).forEach(function (b) { b.onclick = function () { ids.splice(ids.indexOf(b.getAttribute('data-fr')), 1); show(); }; });
      }
      function add(exact) {
        var inp = $('#fn', root), q = norm(inp.value), er = $('#fe', root); if (!q) return;
        var hit = names.filter(function (x) { return x.label === q || (!exact && x.id === q); });
        if (!hit.length && !exact) hit = names.filter(function (x) { return x.name === q; });
        if (!hit.length && !exact) hit = names.filter(function (x) { return x.label.indexOf(q) >= 0; });
        if (exact && (hit.length !== 1 || names.some(function (x) { return x !== hit[0] && x.label.indexOf(q) === 0; }))) return;
        if (!hit.length) { er.textContent = 'לא מצאתי מורה בשם הזה.'; return; }
        if (hit.length > 1) { er.textContent = 'יש כמה שמות דומים: ' + hit.map(function (x) { return x.label; }).join(', ') + '. כתבי שם מלא.'; return; }
        er.textContent = ''; inp.value = '';
        if (ids.indexOf(hit[0].id) < 0) ids.push(hit[0].id);
        show();
      }
      $('#ff', root).onsubmit = function (e) { e.preventDefault(); add(false); };
      /* בחירה מהרשימה מוסיפה מיד */
      $('#fn', root).oninput = function (e) { $('#fe', root).textContent = ''; if (e.inputType === 'insertReplacementText' || !e.inputType) add(true); };
      show();
      setTimeout(function () { $('#fn', root).focus(); }, 50);
    });
}
function cellText(v) {
  v = norm(v);
  if (!v) return 'לא בבית הספר';
  if (clsOf(v)) return 'בכיתה ' + clsOf(v) + (isRobot(v) ? ' (מול רובוטיקה)' : '');
  var i = srcInfo(v); return i ? i.label : v;
}
function openWhere() {
  var L0 = letterOf(S.date) || 'א'; if (!S.sched[L0]) L0 = 'א';
  var names = S.T.filter(function (t) { return !t.external; });
  openSheet('איפה נמצאת מורה?', 'כותבים שם, בוחרים יום ושעה',
    '<div style="margin:0 6px"><input id="wn" class="field" list="wl" placeholder="שם המורה" autocomplete="off" style="width:100%;margin-bottom:8px"><datalist id="wl">' + names.map(function (t) { return '<option value="' + esc(t.label) + '">'; }).join('') + '</datalist>' +
    '<div style="display:flex;gap:8px"><select id="wd" class="select" style="flex:1">' + LETTERS.map(function (x) { return '<option value="' + x + '"' + (x === L0 ? ' selected' : '') + '>יום ' + DAY_NAME[x] + '</option>'; }).join('') + '</select>' +
    '<select id="wh" class="select" style="flex:1"><option value="0">כל היום</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '">שעה ' + n + '</option>'; }).join('') + '</select></div>' +
    '<div id="wr" class="where-res"></div></div>', '', function (root) {
      function show() {
        var q = $('#wn', root).value.trim(), L = $('#wd', root).value, hr = +$('#wh', root).value, out = $('#wr', root);
        if (!q) { out.innerHTML = ''; return; }
        var t = names.filter(function (x) { return x.label === q; })[0] || names.filter(function (x) { return x.label.indexOf(q) === 0; })[0] || names.filter(function (x) { return x.label.indexOf(q) >= 0; })[0];
        if (!t) { out.innerHTML = '<div class="empty">לא מצאתי מורה בשם הזה.</div>'; return; }
        var rows = S.sched[L] || [], mx = MAX_H[L], hrs = hr ? [hr] : [];
        if (!hr) for (var k = 1; k <= mx; k++) hrs.push(k);
        out.innerHTML = '<div class="group-label">' + esc(t.label) + ' · יום ' + DAY_NAME[L] + '</div>' + hrs.map(function (k) {
          var v = k > mx ? '' : (rows[k - 1] || [])[t.i] || '';
          return '<div class="log-line' + (hr ? ' big' : '') + '"><span class="h">שעה ' + k + '</span><span>' + esc(k > mx ? 'אין שעה כזו ביום הזה' : cellText(v)) + '</span></div>';
        }).join('');
      }
      ['wn', 'wd', 'wh'].forEach(function (id) { $('#' + id, root).oninput = show; $('#' + id, root).onchange = show; });
      setTimeout(function () { $('#wn', root).focus(); }, 50);
    });
}

function hasEdits() {
  var e = S.store.edits;
  return ['cells', 'headers'].some(function (g) { return Object.keys(e[g]).some(function (k) { return e[g][k] && e[g][k].v != null; }); });
}
/* כל המערכת כדף אחד: לכל יום, כל המורות וכל השעות */
function renderFullSched(h) {
  var L = S.fullDay || letterOf(S.date) || 'א'; if (!S.sched[L]) L = 'א';
  h += '<div class="seg days">' + LETTERS.map(function (x) { return '<button data-fd="' + x + '"' + (x === L ? ' class="on"' : '') + '>' + DAY_NAME[x] + '</button>'; }).join('') + '</div>';
  var rows = S.sched[L] || [], mx = MAX_H[L];
  var ts = S.T.filter(function (t) { return rows.slice(0, mx).some(function (r) { return (r[t.i] || '') !== ''; }); });
  h += '<div class="search-row">' + ic('search') + '<input type="search" class="field" id="psearch" placeholder="חיפוש לפי שם…" autocomplete="off" value="' + esc(S.schedQ || '') + '"></div>';
  h += '<div class="grid-wrap full"><table class="grid fullg"><thead><tr><th class="hh">שעה</th>' +
    ts.map(function (t) { return '<th data-col="' + esc(t.name === 'רובוטי' ? 'רובוטיקה' : t.label) + '">' + esc(t.name === 'רובוטי' ? 'רובוטיקה' : t.name) + (t.home ? '<small>' + esc(t.home) + '</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
  for (var hr = 1; hr <= mx; hr++) {
    h += '<tr><td class="nm">' + hr + '</td>' + ts.map(function (t) {
      var v = (rows[hr - 1] || [])[t.i] || '';
      return '<td class="' + (clsOf(v) ? (clsOf(v) === t.home ? 'c own' : 'c') : 'f') + ' editable" data-fc="' + esc(t.id) + '|' + hr + '">' + esc(v) + '</td>';
    }).join('') + '</tr>';
  }
  h += '</tbody></table></div>';
  h += '<p class="foot-note">יום ' + DAY_NAME[L] + ' · ' + ts.filter(function (t) { return !t.external; }).length + ' מורות, וגם חוג ורובוטיקה. אפשר להגדיל באצבעות ולגלול לצדדים. לחיצה על משבצת משנה אותה.</p>';
  $('#view').innerHTML = h;
  $$('[data-mode]').forEach(function (b) { b.onclick = function () { S.schedMode = b.getAttribute('data-mode'); S.schedPick = ''; renderSched(); }; });
  $$('[data-fd]').forEach(function (b) { b.onclick = function () { S.fullDay = b.getAttribute('data-fd'); renderSched(); }; });
  $$('[data-fc]').forEach(function (td) {
    td.onclick = function () { var p = td.getAttribute('data-fc').split('|'); editCell(L, +p[1], S.byId[p[0]], function () { renderSched(); }); };
  });
  var ps = $('#psearch');
  ps.oninput = function () {
    S.schedQ = ps.value; var q = ps.value.trim();
    var hide = $$('.fullg thead th').map(function (th, i) { return i > 0 && q && (th.getAttribute('data-col') || '').indexOf(q) < 0; });
    $$('.fullg tr').forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (c, i) { c.style.display = hide[i] ? 'none' : ''; }); });
  };
  if (S.schedQ) ps.oninput();
}

function renderSched() {
  $('#actionbar').innerHTML = '';
  var list = S.schedMode !== 'class' ? S.T.filter(function (t) { return !t.external; }).map(function (t) { return [t.id, t.label]; }) : S.classes.map(function (c) { return [c, 'כיתה ' + c]; });
  if (!S.schedPick || !list.some(function (x) { return x[0] === S.schedPick; })) S.schedPick = list.length ? list[0][0] : '';
  var tm = S.schedMode === 'teacher';
  var h = '<div class="seg"><button data-mode="teacher" class="' + (tm ? 'on' : '') + '">לפי מורה</button><button data-mode="class" class="' + (S.schedMode === 'class' ? 'on' : '') + '">לפי כיתה</button><button data-mode="all" class="' + (S.schedMode === 'all' ? 'on' : '') + '">כל המערכת</button></div>';
  h = '<div class="row-btns" style="justify-content:center;flex-wrap:wrap;margin:0 0 10px"><button class="btn small" id="where">' + ic('search') + 'איפה נמצאת מורה בשעה מסוימת?</button><button class="btn small" id="free">' + ic('user') + 'מתי כמה מורות פנויות יחד?</button></div>' + h;
  if (S.schedMode === 'all') { renderFullSched(h); bindWhere(); return; }
  if (S.schedMode !== 'class') h += '<div class="search-row">' + ic('search') + '<input type="search" class="field" id="psearch" placeholder="חיפוש לפי שם…" autocomplete="off" value="' + esc(S.schedQ || '') + '"></div>';
  h += '<select class="select" id="pick" aria-label="בחירה">' + list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === S.schedPick ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
  h += '<div class="grid-wrap"><table class="grid"><thead><tr><th></th>' + LETTERS.map(function (L) { return '<th>' + DAY_NAME[L] + '</th>'; }).join('') + '</tr></thead><tbody>';
  for (var hr = 1; hr <= 6; hr++) {
    h += '<tr><td class="h">' + hr + '</td>';
    LETTERS.forEach(function (L) {
      if (hr > MAX_H[L]) { h += '<td class="x"></td>'; return; }
      var row = (S.sched[L] || [])[hr - 1] || [];
      if (tm) {
        var t = S.byId[S.schedPick], v = t ? row[t.i] || '' : '';
        h += '<td class="' + (clsOf(v) ? 'c' : 'f') + ' editable" data-cell="' + L + '|' + hr + '">' + esc(v) + '</td>';
      } else {
        var who = S.T.filter(function (t) { return clsOf(row[t.i]) === S.schedPick; }).map(function (t) { return t.name; });
        h += '<td class="c" style="font-weight:500;font-size:13px">' + esc(who.join(', ')) + '</td>';
      }
    });
    h += '</tr>';
  }
  h += '</tbody></table></div>';
  if (tm) h += '<p class="foot-note">לחיצה על משבצת משנה אותה (שינוי קבוע במערכת).</p><div class="row-btns" style="justify-content:center"><button class="btn small" id="rename">' + ic('edit') + 'שינוי שם המורה</button></div>';

  h += '<section class="card" style="margin-top:22px"><div class="sec-head"><h2>גיבוי</h2></div><div class="empty" style="margin-bottom:6px">כל הנתונים נשמרים במכשיר הזה. כדאי להוריד גיבוי מדי פעם, ואפשר גם להעביר אותו למכשיר אחר.</div>' +
    '<div class="row-btns"><button class="btn small" id="bk-out">' + ic('down') + 'הורדת גיבוי</button><label class="btn small" style="cursor:pointer">' + ic('up') + 'טעינת גיבוי<input type="file" id="bk-in" accept=".json,application/json" hidden></label></div>' +
    (hasEdits() ? '<div class="row-btns"><button class="link-btn" id="reset-sched">חזרה למערכת המקורית</button></div>' : '') + '</section>';
  $('#view').innerHTML = h;
  $$('[data-mode]').forEach(function (b) { b.onclick = function () { S.schedMode = b.getAttribute('data-mode'); S.schedPick = ''; renderSched(); }; });
  $('#pick').onchange = function (e) { S.schedPick = e.target.value; S.schedQ = ''; renderSched(); };
  var ps = $('#psearch');
  if (ps) ps.oninput = function () {
    var q = ps.value.trim(); S.schedQ = ps.value;
    if (!q) return;
    var hit = list.filter(function (x) { return x[1].indexOf(q) === 0; })[0] || list.filter(function (x) { return x[1].indexOf(q) >= 0; })[0];
    if (!hit || hit[0] === S.schedPick) return;
    S.schedPick = hit[0]; renderSched();
    var n = $('#psearch'); n.focus(); n.setSelectionRange(n.value.length, n.value.length);
  };
  $$('[data-cell]').forEach(function (td) {
    td.onclick = function () {
      var p = td.getAttribute('data-cell').split('|'), t = S.byId[S.schedPick]; if (!t) return;
      editCell(p[0], +p[1], t, function () { renderSched(); });
    };
  });
  bindWhere();
  var rn = $('#rename'); if (rn) rn.onclick = function () {
    var t = S.byId[S.schedPick]; if (!t) return;
    openSheet('שינוי שם', 'שם מלא, ובסוף כיתת החינוך אם יש (למשל: שרה כהן ו4)',
      '<form id="rf" style="margin:0 6px"><input id="rv" class="field" value="' + esc(t.id) + '" autocomplete="off" style="width:100%"></form>',
      '<button class="btn primary" id="rs">שמירה</button>', function (root) {
        function go() { renameTeacher(t, $('#rv', root).value); toast('השם עודכן'); closeSheet(); }
        $('#rs', root).onclick = go; $('#rf', root).onsubmit = function (e) { e.preventDefault(); go(); };
      });
  };
  $('#bk-out').onclick = function () { downloadFile('גיבוי מילוי מקום ' + ymd(new Date()) + '.json', JSON.stringify(S.store), 'application/json'); };
  $('#bk-in').onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || typeof d !== 'object' || !d.days) throw new Error();
        if (!confirm('לטעון את הגיבוי? הנתונים שבמכשיר יוחלפו בנתוני הגיבוי.')) return;
        S.store = d; normalizeStore();
        persist(); ingest(); loadDraft(); toast('הגיבוי נטען'); render();
      } catch (err) { toast('הקובץ הזה הוא לא גיבוי תקין'); }
    };
    r.readAsText(f);
  };
  var rs = $('#reset-sched'); if (rs) rs.onclick = function () {
    if (!confirm('לבטל את כל השינויים שנעשו במערכת ובשמות ולחזור למערכת המקורית?')) return;
    var now = Date.now();
    ['cells', 'headers'].forEach(function (g) { Object.keys(S.store.edits[g]).forEach(function (k) { S.store.edits[g][k] = { v: null, t: now }; }); });
    persist(); ingest(); S.schedPick = ''; renderSched(); syncNow(true);
  };
}

/* ---------- כניסה ---------- */
function renderLogin(err) {
  $('#tabs').innerHTML = ''; $('#actionbar').innerHTML = ''; $('#sync').innerHTML = '';
  $('#view').innerHTML = '<form class="login" id="login"><img src="icons/icon-192.png" alt=""><h1>מילוי מקום</h1><p>' + esc(CFG.SCHOOL || '') + '</p>' +
    '<input id="code" inputmode="numeric" autocomplete="off" placeholder="קוד כניסה" aria-label="קוד כניסה"><div class="err">' + esc(err || '') + '</div>' +
    '<button class="btn primary" type="submit">כניסה</button></form>';
  $('#login').onsubmit = function (e) {
    e.preventDefault();
    var v = norm($('#code').value);
    if (!v) { $('.err').textContent = 'צריך להקליד קוד'; return; }
    openApp(v, true);
  };
  $('#code').oninput = function () { $('.err').textContent = ''; };
}

function openApp(code, fromLogin) {
  decrypt(code).then(function (base) {
    S.code = code; S.base = base; localStorage.setItem(CODE_STORE, code);
    loadStore(); ingest(); loadDraft(); renderShell(); render(); syncNow(true);
  }).catch(function () {
    localStorage.removeItem(CODE_STORE);
    renderLogin(fromLogin ? 'הקוד לא נכון. נסי שוב.' : '');
  });
}

/* ---------- הפעלה ---------- */
window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
var saved = localStorage.getItem(CODE_STORE);
if (!window.ENC_DATA) $('#view').innerHTML = '<div class="login"><h1>חסר קובץ נתונים</h1></div>';
else if (saved) openApp(saved, false); else renderLogin();
})();
