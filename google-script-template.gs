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
// Little ones who don't vote. They're free whenever everyone in "with" is. Example: { name: 'Junior', face: 'h9', with: ['Mom', 'Dad'] }
var KIDS = [];
// Birthdays and anniversaries, the same every year. Example: { day: '07-04', kind: 'birthday', who: ['Dad'] }
var SPECIAL = [];
var FIRST = null;
var TABS = {
  Rounds: ['id', 'created', 'month', 'stage', 'closed', 'deadline', 'dates', 'date', 'options', 'note', 'result', 'treat'],
  Dates: ['round', 'person', 'dates', 'note', 'device', 'updated', 'favorite'],
  Votes: ['round', 'person', 'favorite', 'canbook', 'note', 'device', 'updated'],
  Free: ['person', 'month', 'days', 'updated']
};
var SESSION_DAYS = 60;

// ---------- Menu in the Google Sheet ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Fam Time')
    .addItem('Set up or reset my passcode', 'showSetupLink')
    .addItem('Show everyone’s links', 'showLinks').addToUi();
}
function showSetupLink() {
  var key = random_(24);
  props_().setProperty('setup', JSON.stringify({ hash: sha_(key), until: Date.now() + 3600000 }));
  dialog_('Your private setup link', APP_URL + '#setup=' + key, 'Only for you. It works once and expires in an hour.');
}
function showLinks() {
  var c = codes_();
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput('<div style="font:16px Arial"><p>Each link knows who it belongs to, so send each person only their own.</p>' +
    Object.keys(c).map(function (p) { return '<p><b>' + p + '</b><br><input readonly style="width:100%;font-size:14px" onfocus="this.select()" value="' + APP_URL + '#' + c[p] + '"></p>'; }).join('') + '</div>').setWidth(460).setHeight(480), 'Everyone’s links');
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
  var pretend = JSON.parse(props_().getProperty('tester') || 'null');
  if (pretend && b.code && text_(b.code, 60).toLowerCase() === pretend.code) return test_(pretend, b);
  if (b.action === 'state') { var p = who_(b.code); seen_(p, b.app === true); return familyState_(p); }
  if (b.action === 'login') { return login_(b.pass); }
  if (b.action !== 'dates' && b.action !== 'vote' && b.action !== 'free' && b.action !== 'face' && b.action !== 'setup') {
    needAdmin_(b.t);
    if (b.action === 'admin') return adminState_();
  }
  // One change at a time, so two people voting at once can't overwrite each other.
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw oops_('It’s busy right now. Try again.', 'busy');
  try {
    // If a reply got lost and the phone sent the same change again, don't do it twice.
    var rid = text_(b.rid, 40), cache = CacheService.getScriptCache();
    if (rid && cache.get('done-' + b.action + '-' + rid)) return again_(b);
    var out = change_(b);
    if (rid) cache.put('done-' + b.action + '-' + rid, '1', 900);
    return out;
  } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

function again_(b) {
  if (b.action === 'dates' || b.action === 'vote' || b.action === 'free' || b.action === 'face') return familyState_(who_(b.code));
  return b.action === 'setup' || b.action === 'passcode' ? withToken_() : adminState_();
}
function change_(b) {
  var r;
  switch (b.action) {
    // Each month goes: find the date, vote on the outing, get it booked.
    case 'dates':
    case 'vote':
      var me = who_(b.code);
      r = round_(b.roundId);
      if (r.stage !== b.action || !r.open) throw oops_(b.action === 'dates' ? 'We’re done picking dates.' : 'Voting has closed.', 'closed');
      // The link says who this is, whatever the page sends.
      b.person = me;
      save_(r, clean_(r, b), 'own link');
      return familyState_(me);
    case 'free':
      var who = who_(b.code);
      if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(b.month || '') || b.month < today_().slice(0, 7)) throw oops_('Pick a month that hasn’t passed.');
      var last = new Date(Number(b.month.slice(0, 4)), Number(b.month.slice(5)), 0).getDate();
      var days = unique_(list_(b.days).filter(function (x) { return Math.floor(x) === x && x >= 1 && x <= last; })).sort(function (x, y) { return x - y; });
      var row = rows_('Free').filter(function (o) { return o.person === who && o.month === b.month; })[0], vals = [who, b.month, JSON.stringify(days), Date.now()];
      if (row) put_(tab_('Free'), row._row, 1, vals); else append_('Free', vals);
      return familyState_(who);
    case 'face':
      var mine = who_(b.code), worn = faces_(), want = text_(b.face, 12);
      if (!isFace_(want) || (style_().hidden.indexOf(bare_(want)) >= 0 && bare_(worn[mine]) !== bare_(want))) throw oops_('That icon isn’t on the list anymore. Pick another one.');
      Object.keys(worn).forEach(function (p) { if (p !== mine && bare_(worn[p]) === bare_(want)) throw oops_(p + ' has that one. Pick another one.'); });
      worn[mine] = want;
      props_().setProperty('faces', JSON.stringify(worn));
      return familyState_(mine);
    case 'setface':
      var wear = faces_(), id = text_(b.face, 12);
      if (!known_(b.person) || !isFace_(id)) throw oops_('Pick an icon.');
      // If someone else has it, the two of them trade.
      Object.keys(wear).forEach(function (p) { if (p !== b.person && bare_(wear[p]) === bare_(id)) wear[p] = wear[b.person]; });
      wear[b.person] = id;
      props_().setProperty('faces', JSON.stringify(wear));
      break;
    case 'look':
      if (['auto', 'base', 'christmas', 'winter'].indexOf(b.season) < 0) throw oops_('Pick the hats.');
      props_().setProperty('style', JSON.stringify({ season: b.season, hidden: unique_(list_(b.hidden).filter(function (x) { return /^[ah][1-9]\d?$/.test(x); })) }));
      break;
    case 'setup':
      var s = JSON.parse(props_().getProperty('setup') || 'null');
      if (!s || s.until < Date.now() || s.hash !== sha_(text_(b.key, 60))) throw oops_('That setup link was already used or has expired. Get a new one from the Fam Time menu in your Google Sheet.', 'used');
      setPass_(b.pass);
      props_().deleteProperty('setup');
      props_().deleteProperty('sessions');
      return withToken_();
    case 'logout': endSession_(b.t); return { done: true };
    case 'create':
      if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(b.month || '')) throw oops_('Pick the month.');
      var dates = unique_(list_(b.dates).filter(isDate_)).sort();
      if (!dates.length) throw oops_('Add at least one day.');
      deadline_(b.deadline, dates[0]);
      // One outing means it's already decided. Three or more means they rank places while they pick days. None means days first, places later.
      var known = options_(b.pick ? [b.pick] : b.options);
      if (known.length === 2) throw oops_('Pick at least 3 places, or just one.');
      append_('Rounds', [Utilities.getUuid(), String(Date.now()), b.month, 'dates', '', b.deadline, JSON.stringify(dates), '', JSON.stringify(known), text_(b.note, 400), '', known.length === 1 ? text_(b.treat, 60) : '']);
      break;
    case 'treat':
      // Someone is paying for everybody. Shown on the outing right away. Empty takes it off.
      r = round_(b.roundId);
      if (r.options.length !== 1 && r.stage !== 'posted') throw oops_('Pick the outing first.');
      put_(tab_('Rounds'), 1, TABS.Rounds.indexOf('treat') + 1, ['treat']);
      var change = { treat: text_(b.treat, 60) };
      if (r.result) { r.result.treat = change.treat; change.result = JSON.stringify(r.result); }
      setRound_(r, change);
      break;
    case 'setdates':
      // Add or remove days while we're still finding one. Answers stay, minus any day that's gone.
      r = round_(b.roundId);
      if (r.stage !== 'dates') throw oops_('The date is already set.');
      var next = unique_(list_(b.dates).filter(isDate_)).sort();
      if (!next.length) throw oops_('Add at least one day.');
      var move = { dates: JSON.stringify(next) };
      if (r.deadline > next[0]) { deadline_(next[0]); move.deadline = next[0]; }
      setRound_(r, move);
      answers_(r, 'Dates').forEach(function (v) {
        var had = v.dates || [], keep = had.filter(function (x) { return next.indexOf(x) >= 0; });
        if (keep.length === had.length) return;
        // If every day they picked is gone, ask them again.
        if (keep.length) put_(tab_('Dates'), v._row, TABS.Dates.indexOf('dates') + 1, [JSON.stringify(keep)]);
      });
      removeRows_('Dates', function (x) { return x.round === r.id && x.dates && JSON.parse(x.dates).length > 0 && !JSON.parse(x.dates).some(function (y) { return next.indexOf(y) >= 0; }); });
      break;
    case 'setdate':
      r = round_(b.roundId);
      if (r.stage !== 'dates') throw oops_('The date is already set.');
      if (r.dates.indexOf(b.date) < 0) throw oops_('Pick the date.');
      var options = options_(b.options);
      if (options.length < 2) throw oops_('Pick at least 2 outings.');
      deadline_(b.deadline, b.date);
      setRound_(r, { stage: 'vote', closed: '', date: b.date, options: JSON.stringify(options), deadline: b.deadline, note: text_(b.note, 400) });
      break;
    case 'tester':
      // A new test link, with nothing answered. The old one stops working. Send off: true to just remove it.
      if (b.off === true) props_().deleteProperty('tester');
      else props_().setProperty('tester', JSON.stringify({ code: code_('tester'), free: {} }));
      break;
    case 'skip': r = round_(b.roundId); if (r.stage === 'dates') setRound_(r, { stage: 'skipped', closed: 'yes' }); break;
    case 'close': r = round_(b.roundId); if (r.open) setRound_(r, { closed: 'yes' }); break;
    case 'reopen':
      r = round_(b.roundId);
      var only = daysFirst_(r);
      deadline_(b.deadline, r.stage === 'dates' || r.stage === 'skipped' || only ? '' : r.date);
      setRound_(r, { stage: r.stage === 'posted' ? (only ? 'dates' : 'vote') : r.stage === 'skipped' ? 'dates' : r.stage, closed: '', deadline: b.deadline, result: '' });
      break;
    case 'backtodates':
      r = round_(b.roundId);
      if (r.stage !== 'vote') throw oops_('That vote is no longer here. Refresh the page.');
      deadline_(b.deadline, '');
      removeRows_('Votes', function (x) { return x.round === r.id; });
      setRound_(r, { stage: 'dates', closed: '', deadline: b.deadline, date: '', options: '[]' });
      break;
    case 'delete':
      r = round_(b.roundId);
      ['Dates', 'Votes', 'Rounds'].forEach(function (n) { removeRows_(n, function (x) { return (n === 'Rounds' ? x.id : x.round) === r.id; }); });
      break;
    case 'enter':
      r = round_(b.roundId);
      if (r.stage !== 'dates' && r.stage !== 'vote') throw oops_('The plan is already posted.');
      save_(r, clean_(r, b), 'admin');
      break;
    case 'unvote': r = round_(b.roundId); removeRows_(tabFor_(r), function (x) { return x.round === r.id && x.person === b.person; }); break;
    case 'post':
      r = round_(b.roundId);
      var one = r.stage === 'dates' && r.options.length > 0;
      if (r.stage !== 'vote' && !one) throw oops_('Set the date first.');
      if (one && r.dates.indexOf(b.date) < 0) throw oops_('Pick the date.');
      var day = one ? b.date : r.date;
      var option = text_(b.option, 120);
      if (r.options.indexOf(option) < 0) throw oops_('Pick the outing.');
      if (!/^\d\d:\d\d$/.test(b.time || '')) throw oops_('Set the meeting time.');
      setRound_(r, { stage: 'posted', closed: 'yes', date: day, result: JSON.stringify({
        option: option, date: day, time: b.time, dinner: text_(b.dinner, 90), note: text_(b.note, 400),
        booker: known_(b.booker) ? b.booker : '', treat: text_(b.treat, 60), from: r.stage
      }) });
      break;
    case 'newcode':
      if (!known_(b.person)) throw oops_('Pick the person.');
      var all = codes_(); all[b.person] = code_(b.person);
      props_().setProperty('codes', JSON.stringify(all));
      props_().deleteProperty('seen-' + b.person);
      break;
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
/** Everything still ahead, soonest first. Finished outings move to "where we've been". */
function ahead_(all) {
  var now = today_(), when = function (r) { return r.result ? r.result.date : r.date || r.dates[0] || r.month; };
  return all.filter(function (r) { return r.stage === 'posted' ? !!r.result && r.result.date >= now : r.stage === 'skipped' ? r.month >= now.slice(0, 7) : true; })
    .sort(function (a, b) { return when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : a.createdAt - b.createdAt; });
}
function been_(all) { return all.filter(function (x) { return x.stage === 'posted' && x.result && x.result.date < today_(); }).map(function (x) { return x.result; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
/** One outing as one person sees it. Everyone's rankings show only once they've answered, so nobody gets swayed. */
function event_(r, me, got) {
  var mine = got.filter(function (v) { return v.person === me; })[0];
  return { round: r, voted: got.map(function (v) { return v.person; }), mine: mine ? show_(mine) : null,
    standing: mine || !r.open ? got.map(function (v) { return { person: v.person, picks: picks_(v.favorite), dates: v.dates || [] }; }) : [] };
}
function allFaces_() { var f = faces_(); KIDS.forEach(function (k) { f[k.name] = k.face; }); return f; }
function familyState_(me, extra) {
  var all = rounds_(), tabs = { Dates: rows_('Dates'), Votes: rows_('Votes') };
  return {
    houses: HOUSES, people: PEOPLE, drives: DRIVES, faces: allFaces_(), kids: KIDS, special: SPECIAL, style: style_(), me: me,
    events: ahead_(all).map(function (r) {
      var mine = extra && extra[r.id] && extra[r.id].stage === r.stage ? [extra[r.id]] : [];
      return event_(r, me, answers_(r, '', tabs[tabFor_(r)]).concat(mine));
    }),
    past: been_(all),
    free: free_()
  };
}
/** A pretend family member for trying the app. What they do is kept here, never in the Sheet, so nobody else sees or counts it. */
function test_(t, b) {
  var me = 'Tester', r;
  if (b.action === 'dates' || b.action === 'vote') {
    r = round_(b.roundId);
    if (r.stage !== b.action || !r.open) throw oops_(b.action === 'dates' ? 'We’re done picking dates.' : 'Voting has closed.', 'closed');
    b.person = PEOPLE[0][0];
    var v = clean_(r, b);
    v.person = me; v.round = r.id; v.stage = r.stage; v.updated = Date.now();
    t.answers = t.answers || {}; t.answers[r.id] = v;
  } else if (b.action === 'free') {
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(b.month || '')) throw oops_('Pick a month that hasn’t passed.');
    t.free[b.month] = unique_(list_(b.days).filter(function (x) { return Math.floor(x) === x && x >= 1 && x <= 31; }));
  } else if (b.action === 'face') {
    if (!isFace_(b.face)) throw oops_('Pick an icon.');
    t.face = b.face;
  } else if (b.action !== 'state') throw oops_('Something went wrong. Try again.');
  if (b.action !== 'state') props_().setProperty('tester', JSON.stringify(t));
  var kept = {};
  Object.keys(t.answers || {}).forEach(function (id) { var a = t.answers[id]; kept[id] = { person: me, stage: a.stage, favorite: a.favorite, dates: a.dates ? JSON.parse(a.dates) : [], note: a.note, updated: a.updated }; });
  var s = familyState_(me, kept);
  s.people = PEOPLE.map(function (l, i) { return i ? l : l.concat([me]); });
  s.faces[me] = t.face || 'a2';
  Object.keys(t.free).forEach(function (m) { if (m >= today_().slice(0, 7)) s.free.push({ person: me, month: m, days: t.free[m] }); });
  return s;
}
function picks_(s) { return !s ? [] : s.charAt(0) === '[' ? JSON.parse(s) : [s]; }
function show_(v) { return { person: v.person, picks: picks_(v.favorite), dates: v.dates || [], note: v.note, at: Number(v.updated) }; }
/** Days people marked free, from this month on. Everyone in the family sees these. */
function free_() {
  var now = today_().slice(0, 7);
  return rows_('Free').filter(function (o) { return o.month >= now; }).map(function (o) { return { person: o.person, month: o.month, days: JSON.parse(o.days) }; });
}
function adminState_() {
  var all = rounds_(), codes = codes_(), props = props_().getProperties(), d = rows_('Dates'), v = rows_('Votes');
  return {
    houses: HOUSES, people: PEOPLE, drives: DRIVES, faces: allFaces_(), kids: KIDS, special: SPECIAL, style: style_(),
    first: all.length ? null : FIRST,
    events: ahead_(all).map(function (r) { return { round: r, answers: answers_(r, 'Dates', d).map(show_), votes: answers_(r, 'Votes', v).map(show_) }; }),
    past: been_(all),
    free: free_(),
    tester: (JSON.parse(props.tester || 'null') || {}).code || '',
    links: Object.keys(codes).map(function (p) { var s = JSON.parse(props['seen-' + p] || '{}'); return { person: p, code: codes[p], at: s.at || 0, app: s.app === true }; })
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
      id: o.id, month: o.month, stage: o.stage, note: o.note, deadline: o.deadline, dates: JSON.parse(o.dates), date: o.date, options: JSON.parse(o.options),
      result: o.result ? JSON.parse(o.result) : null, createdAt: Number(o.created), row: o._row, treat: o.treat || '',
      open: (o.stage === 'dates' || o.stage === 'vote') && !o.closed && o.deadline >= today_()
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
/** True when the days and the place were settled in one go, so there was no separate vote. */
function daysFirst_(r) { return r.options.length === 1 || (!!r.result && r.result.from === 'dates'); }
function tabFor_(r) { return r.stage === 'dates' || r.stage === 'skipped' || (r.stage === 'posted' && daysFirst_(r)) ? 'Dates' : 'Votes'; }
function answers_(r, name, rows) {
  return (rows || rows_(name || tabFor_(r))).filter(function (o) { return o.round === r.id; }).map(function (o) { if (o.dates) o.dates = JSON.parse(o.dates); return o; });
}
function save_(r, v, device) {
  var name = tabFor_(r), old = answers_(r).filter(function (x) { return x.person === v.person; })[0];
  v.round = r.id; v.device = device; v.updated = Date.now();
  var row = TABS[name].map(function (c) { return v[c]; });
  if (old) put_(tab_(name), old._row, 1, row); else append_(name, row);
}
function options_(l) { return unique_(list_(l).map(function (x) { return text_(x, 90); })).filter(function (x) { return /^[a-z]{3,12}$/.test(x) || (/^custom:/.test(x) && x.length > 8); }); }
/** Who wears which icon. Everyone starts with their own animal. */
function faces_() {
  var saved = JSON.parse(props_().getProperty('faces') || '{}'), out = {}, n = 0;
  PEOPLE.forEach(function (l) { l.forEach(function (p) { n++; out[p] = saved[p] || 'a' + n; }); });
  return out;
}
// An icon is like h3, or h3c to keep one look all year: b everyday, c Christmas, w winter.
// What they've put on comes after a dash: hat, glasses, earrings, facial hair. h3-B0C0 is a ball cap and gold hoops.
function isFace_(x) { return typeof x === 'string' && /^[ah][1-9]\d?[bcw]?([A-G]|-[0A-K][0A-H][0A-S][0A-I])?$/.test(x); }
function bare_(x) { return String(x || '').replace(/[bcw]?([A-G]|-\w{4})?$/, ''); }
function style_() { return JSON.parse(props_().getProperty('style') || '{"season":"auto","hidden":[]}'); }
function known_(person) { return PEOPLE.some(function (l) { return l.indexOf(person) >= 0; }); }
function clean_(r, b) {
  if (!known_(b.person)) throw oops_('Pick your name.');
  var v = { person: b.person, note: text_(b.note, 280) };
  if (r.stage === 'dates') { // The order is the ranking: favorite day first.
    var can = unique_(list_(b.dates)).filter(function (x) { return r.dates.indexOf(x) >= 0; });
    v.dates = JSON.stringify(can); v.favorite = '';
    if (r.options.length > 1) {
      var top = unique_(list_(b.picks)).filter(function (x) { return r.options.indexOf(x) >= 0; }).slice(0, 3);
      if (can.length && !top.length) throw oops_('Pick your favorite places too.');
      v.favorite = top.length ? JSON.stringify(top) : '';
    }
    return v; }
  // Up to three outings, first choice first.
  var picks = unique_(list_(b.picks)).filter(function (x) { return r.options.indexOf(x) >= 0; }).slice(0, 3);
  if (!picks.length) throw oops_('Pick a favorite.');
  v.favorite = JSON.stringify(picks); v.canbook = '';
  return v;
}
function deadline_(d, before) {
  if (!isDate_(d) || d < today_()) throw oops_('Pick a deadline that hasn’t passed.');
  if (before && d > before) throw oops_('The deadline should come before the outing.');
}

// ---------- Who's allowed ----------
function props_() { return PropertiesService.getScriptProperties(); }
// Everyone has their own link. The code in it says who they are.
function code_(person) { return person.toLowerCase().replace(/[^a-z]/g, '') + '-' + random_(8); }
function codes_() {
  var old = JSON.parse(props_().getProperty('codes') || '{}'), out = {}, fresh = false;
  PEOPLE.forEach(function (l) { l.forEach(function (p) { if (!old[p]) fresh = true; out[p] = old[p] || code_(p); }); });
  if (fresh) props_().setProperty('codes', JSON.stringify(out));
  return out;
}
function who_(code) {
  var c = text_(code, 60).toLowerCase(), all = codes_(), p = Object.keys(all).filter(function (x) { return all[x] === c; })[0];
  if (!p) throw oops_('That link isn’t right, or it was replaced. Ask for a new one.', 'bad_code');
  return p;
}
function seen_(p, app) {
  var k = 'seen-' + p, s = JSON.parse(props_().getProperty(k) || '{}'), now = Date.now();
  if (s.at > now - 600000 && (s.app || !app)) return;
  props_().setProperty(k, JSON.stringify({ at: now, app: s.app === true || app }));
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
