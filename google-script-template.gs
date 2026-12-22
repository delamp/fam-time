/**
 * Fam Time: saves votes and plans to this Google Sheet.
 * Nothing secret is in this file. The family code and passcode are kept in this
 * script's own private settings (Project Settings > Script Properties).
 * @OnlyCurrentDoc
 */
var APP_URL = 'https://delamp.github.io/fam-time/';
var ZONE = 'America/New_York';
/*PRIVATE: names, house names and drive times go here, only in the Google script*/
var HOUSES = [];
var PEOPLE = [];
var DRIVES = {};
var TABS = {
  Rounds: ['id', 'created', 'status', 'deadline', 'options', 'dates', 'note', 'host', 'result'],
  Votes: ['round', 'person', 'favorite', 'dates', 'note', 'device', 'updated']
};
var SESSION_DAYS = 60;

// ---------- Menu in the Google Sheet ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Fam Time')
    .addItem('Set up or reset my passcode', 'showSetupLink')
    .addItem('Show the family link', 'showFamilyLink').addToUi();
}
function showSetupLink() {
  var key = random_(24);
  props_().setProperty('setup', JSON.stringify({ hash: sha_(key), until: Date.now() + 3600000 }));
  dialog_('Your private setup link', APP_URL + '#setup=' + key, 'Only for you. It works once and expires in an hour.');
}
function showFamilyLink() {
  dialog_('Family link', APP_URL + '#k=' + familyCode_(), 'Text this to the family.');
}
function dialog_(title, link, note) {
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(
    '<div style="font:16px Arial"><p>' + note + '</p><p><a target="_blank" href="' + link + '">Open the link</a></p>' +
    '<textarea readonly rows="4" style="width:100%;font-size:14px" onfocus="this.select()">' + link + '</textarea></div>').setWidth(440).setHeight(240), title);
}

// ---------- Web app ----------
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.cal) return ContentService.createTextOutput(calendar_(p)).setMimeType(ContentService.MimeType.ICAL);
  return ContentService.createTextOutput('Fam Time is running.');
}
function doPost(e) {
  var out;
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > 20000) throw oops_('That’s too long.');
    out = { ok: true, data: handle_(JSON.parse(raw)) };
  } catch (err) {
    if (!err.friendly) console.error(err && err.stack || err);
    out = { ok: false, error: err.friendly ? err.message : 'Something went wrong. Try again.', code: err.code || '' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function handle_(b) {
  if (b.action === 'state') { needCode_(b.code); return familyState_(); }
  if (b.action === 'login') { return login_(b.pass); }
  if (b.action !== 'vote' && b.action !== 'setup') {
    needAdmin_(b.t);
    if (b.action === 'admin') return adminState_();
  }
  // One change at a time, so two people voting at once can't overwrite each other.
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw oops_('It’s busy right now. Try again.');
  try { return change_(b); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

function change_(b) {
  var r;
  switch (b.action) {
    case 'vote':
      needCode_(b.code);
      r = round_(b.roundId);
      if (r.status !== 'open') throw oops_('Voting has closed.', 'closed');
      var v = cleanVote_(r, b), device = text_(b.device, 60);
      var old = votes_(r.id).filter(function (x) { return x.person === v.person; })[0];
      if (old && old.device !== device && b.replace !== true) throw oops_(v.person + ' already voted from another phone.', 'already');
      saveVote_(r.id, v, device);
      return familyState_();
    case 'setup':
      var s = JSON.parse(props_().getProperty('setup') || 'null');
      if (!s || s.until < Date.now() || s.hash !== sha_(text_(b.key, 60))) throw oops_('That setup link was already used or has expired. Get a new one from the Fam Time menu in your Google Sheet.', 'used');
      setPass_(b.pass);
      props_().deleteProperty('setup');
      props_().deleteProperty('sessions');
      return withToken_();
    case 'logout': endSession_(b.t); return { done: true };
    case 'create':
      var now = rounds_()[0];
      if (now && now.status !== 'posted') throw oops_('Finish or delete the current vote first.');
      var options = unique_(list_(b.options).map(function (x) { return text_(x, 90); })).filter(function (x) { return /^[a-z]{3,12}$/.test(x) || (/^custom:/.test(x) && x.length > 8); });
      var dates = unique_(list_(b.dates).filter(isDate_)).sort();
      if (options.length < 2 || options.length > 6) throw oops_('Pick 2 to 6 outings.');
      if (dates.length < 1 || dates.length > 8) throw oops_('Add 1 to 8 dates.');
      if (!isDate_(b.deadline) || b.deadline < today_()) throw oops_('Pick a voting deadline that hasn’t passed.');
      if (dates[0] < b.deadline) throw oops_('Voting should end before the first date.');
      append_('Rounds', [Utilities.getUuid(), String(Date.now()), 'open', b.deadline, JSON.stringify(options), JSON.stringify(dates), text_(b.note, 400), HOUSES.indexOf(b.host) >= 0 ? b.host : '', '']);
      break;
    case 'close': r = round_(b.roundId); if (r.status === 'open') setRound_(r, { status: 'closed' }); break;
    case 'reopen':
      r = round_(b.roundId);
      if (!isDate_(b.deadline) || b.deadline < today_()) throw oops_('Pick a new deadline that hasn’t passed.');
      setRound_(r, { status: 'open', deadline: b.deadline, result: '' });
      break;
    case 'delete':
      r = round_(b.roundId);
      removeRows_('Votes', function (x) { return x.round === r.id; });
      removeRows_('Rounds', function (x) { return x.id === r.id; });
      break;
    case 'enter':
      r = round_(b.roundId);
      if (r.status === 'posted') throw oops_('The result is already posted.');
      saveVote_(r.id, cleanVote_(r, b), 'admin');
      break;
    case 'unvote': removeRows_('Votes', function (x) { return x.round === b.roundId && x.person === b.person; }); break;
    case 'post':
      r = round_(b.roundId);
      var option = text_(b.option, 120);
      if (r.options.indexOf(option) < 0) throw oops_('Pick the outing.');
      if (r.dates.indexOf(b.date) < 0) throw oops_('Pick the date.');
      if (!/^\d\d:\d\d$/.test(b.time || '')) throw oops_('Set the meeting time.');
      setRound_(r, { status: 'posted', result: JSON.stringify({
        option: option, date: b.date, time: b.time, dinner: text_(b.dinner, 90), note: text_(b.note, 400),
        going: votes_(r.id).filter(function (x) { return x.dates.indexOf(b.date) >= 0; }).map(function (x) { return x.person; })
      }) });
      break;
    case 'newcode': props_().setProperty('code', random_(12)); break;
    case 'passcode':
      if (!passOk_(b.old)) throw oops_('Your current passcode isn’t right.');
      setPass_(b.pass);
      props_().deleteProperty('sessions');
      return withToken_();
    default: throw oops_('Something went wrong. Try again.');
  }
  return adminState_();
}

// ---------- What each page gets ----------
function familyState_() {
  var all = rounds_(), r = all[0] || null;
  return {
    houses: HOUSES, people: PEOPLE, drives: DRIVES,
    round: r,
    voted: r ? votes_(r.id).map(function (v) { return v.person; }) : [],
    past: all.slice(1).filter(function (x) { return x.status === 'posted' && x.result; }).map(function (x) { return x.result; })
  };
}
function adminState_() {
  var all = rounds_(), r = all[0] || null;
  return {
    houses: HOUSES, people: PEOPLE, drives: DRIVES,
    round: r,
    votes: r ? votes_(r.id).map(function (v) { return { person: v.person, favorite: v.favorite, dates: v.dates, note: v.note, updatedAt: v.updatedAt }; }) : [],
    past: all.slice(1).filter(function (x) { return x.result; }).map(function (x) { return { id: x.id, result: x.result }; }),
    code: familyCode_()
  };
}

// ---------- Sheet ----------
function tab_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), t = ss.getSheetByName(name);
  if (!t) {
    t = ss.insertSheet(name);
    t.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
    t.setFrozenRows(1);
  }
  return t;
}
function rows_(name) {
  var t = tab_(name), last = t.getLastRow(), cols = TABS[name];
  if (last < 2) return [];
  return t.getRange(2, 1, last - 1, cols.length).getDisplayValues().map(function (r, i) {
    var o = { _row: i + 2 };
    cols.forEach(function (c, j) { o[c] = r[j]; });
    return o;
  }).filter(function (o) { return o[cols[0]]; });
}
// Keeps everything as plain text, so Sheets never turns a note into a formula or a date into a number.
function put_(t, row, col, values) {
  t.getRange(row, col, 1, values.length).setNumberFormat('@').setValues([values.map(function (v) { v = String(v); return /^[=+\-@']/.test(v) ? "'" + v : v; })]);
}
function append_(name, values) { var t = tab_(name); put_(t, t.getLastRow() + 1, 1, values); }
function removeRows_(name, test) {
  var t = tab_(name);
  rows_(name).filter(test).reverse().forEach(function (o) { t.deleteRow(o._row); });
}
function rounds_() {
  return rows_('Rounds').map(function (o) {
    return {
      id: o.id, note: o.note, host: o.host, deadline: o.deadline, options: JSON.parse(o.options), dates: JSON.parse(o.dates),
      result: o.result ? JSON.parse(o.result) : null, createdAt: Number(o.created), row: o._row,
      status: o.status === 'open' && o.deadline < today_() ? 'closed' : o.status
    };
  }).sort(function (a, b) { return b.createdAt - a.createdAt; });
}
function round_(id) {
  var r = rounds_().filter(function (x) { return x.id === id; })[0];
  if (!r) throw oops_('That vote is no longer here. Refresh the page.');
  return r;
}
function setRound_(r, change) {
  var t = tab_('Rounds');
  Object.keys(change).forEach(function (k) { put_(t, r.row, TABS.Rounds.indexOf(k) + 1, [change[k]]); });
}
function votes_(id) {
  return rows_('Votes').filter(function (o) { return o.round === id; }).map(function (o) {
    return { person: o.person, favorite: o.favorite, dates: JSON.parse(o.dates), note: o.note, device: o.device, updatedAt: Number(o.updated), row: o._row };
  });
}
function saveVote_(id, v, device) {
  var old = votes_(id).filter(function (x) { return x.person === v.person; })[0];
  var row = [id, v.person, v.favorite, JSON.stringify(v.dates), v.note, device, String(Date.now())];
  if (old) put_(tab_('Votes'), old.row, 1, row); else append_('Votes', row);
}
function cleanVote_(r, b) {
  var favorite = text_(b.favorite, 120), dates = list_(b.dates);
  if (!PEOPLE.some(function (l) { return l.indexOf(b.person) >= 0; })) throw oops_('Pick your name.');
  if (r.options.indexOf(favorite) < 0) throw oops_('Pick a favorite.');
  return { person: b.person, favorite: favorite, dates: r.dates.filter(function (d) { return dates.indexOf(d) >= 0; }), note: text_(b.note, 280) };
}

// ---------- Who's allowed ----------
function props_() { return PropertiesService.getScriptProperties(); }
function familyCode_() {
  var c = props_().getProperty('code');
  if (!c) { c = random_(12); props_().setProperty('code', c); }
  return c;
}
function needCode_(code) {
  if (text_(code, 40).toLowerCase() !== familyCode_()) throw oops_('That family link isn’t right. Ask for a new one.', 'bad_code');
}
function setPass_(pass) {
  if (typeof pass !== 'string' || pass.length < 6 || pass.length > 100) throw oops_('Use at least 6 characters.');
  var salt = random_(24);
  props_().setProperty('pass', salt + ':' + stretch_(pass, salt));
}
function passOk_(pass) {
  var s = (props_().getProperty('pass') || '').split(':');
  return s.length === 2 && stretch_(typeof pass === 'string' ? pass.slice(0, 100) : '', s[0]) === s[1];
}
function login_(pass) {
  if (!props_().getProperty('pass')) throw oops_('Choose a passcode first, from the Fam Time menu in your Google Sheet.');
  var c = CacheService.getScriptCache(), n = Number(c.get('misses') || 0);
  if (n >= 10) throw oops_('Too many tries. Wait 15 minutes, then try again.');
  if (!passOk_(pass)) { c.put('misses', String(n + 1), 900); throw oops_('That passcode isn’t right.'); }
  c.remove('misses');
  return withToken_();
}
function sessions_() {
  var all = JSON.parse(props_().getProperty('sessions') || '{}'), now = Date.now();
  Object.keys(all).forEach(function (k) { if (all[k] < now) delete all[k]; });
  return all;
}
function withToken_() {
  var t = random_(40), all = sessions_(), keys = Object.keys(all).sort(function (a, b) { return all[a] - all[b]; });
  while (keys.length > 9) delete all[keys.shift()];
  all[sha_(t)] = Date.now() + SESSION_DAYS * 86400000;
  props_().setProperty('sessions', JSON.stringify(all));
  var s = adminState_();
  s.token = t;
  return s;
}
function needAdmin_(t) { if (!t || !sessions_()[sha_(text_(t, 60))]) throw oops_('Sign in to manage votes.', 'signin'); }
function endSession_(t) { var all = sessions_(); delete all[sha_(text_(t, 60))]; props_().setProperty('sessions', JSON.stringify(all)); }

// ---------- Small helpers ----------
function oops_(message, code) { var e = new Error(message); e.friendly = true; e.code = code || ''; return e; }
function text_(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
function list_(v) { return Array.isArray(v) ? v : []; }
function unique_(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
function isDate_(v) { return typeof v === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v); }
function today_() { return Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd'); }
function hex_(bytes) { return bytes.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function stretch_(pass, salt) { var h = salt; for (var i = 0; i < 300; i++) h = hex_(Utilities.computeHmacSha256Signature(h, pass)); return h; }
function random_(n) {
  var abc = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
  while (out.length < n) {
    var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
    for (var i = 0; i < bytes.length && out.length < n; i++) { var v = bytes[i] & 255; if (v < 248) out += abc[v % 31]; }
  }
  return out;
}
// A calendar file made only from what the page already shows.
function calendar_(p) {
  var esc = function (s) { return String(s || '').slice(0, 200).replace(/[\\;,]/g, '\\$&').replace(/[\r\n]+/g, ' '); };
  if (!isDate_(p.d) || !/^\d\d:\d\d$/.test(p.t || '')) return 'Not found';
  var day = p.d.replace(/-/g, ''), h = ('0' + Math.min(Number(p.t.slice(0, 2)) + 3, 23)).slice(-2);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cook Fam Time//EN', 'BEGIN:VEVENT', 'UID:' + sha_(p.d + p.n).slice(0, 20) + '@fam-time',
    'DTSTAMP:' + Utilities.formatDate(new Date(), 'UTC', "yyyyMMdd'T'HHmmss'Z'"),
    'DTSTART;TZID=America/New_York:' + day + 'T' + p.t.replace(':', '') + '00', 'DTEND;TZID=America/New_York:' + day + 'T' + h + p.t.slice(3) + '00',
    'SUMMARY:' + esc('Fam Time: ' + (p.n || '')), 'LOCATION:' + esc(p.l), 'DESCRIPTION:' + esc(p.e ? 'Food after: ' + p.e : ''),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Fam Time is tomorrow', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
