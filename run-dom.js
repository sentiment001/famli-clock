/* Renders the real page in jsdom at several dates and asserts that the required
   outputs are actually on screen. Catches the class of bug the fixtures cannot:
   a correct engine wired to a broken page. */
'use strict';
var fs = require('fs');
var path = require('path');
var { JSDOM } = require('jsdom');

var HTML = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
var pass = 0, fail = 0, out = [];

function check(label, cond, extra) {
  if (cond) { pass++; out.push('PASS  ' + label); }
  else { fail++; out.push('FAIL  ' + label + (extra ? '   ' + extra : '')); }
}

/* The engine is inline in index.html, so jsdom runs the real page as shipped. */
var HTML_INLINED = HTML;

function load(query) {
  var errors = [];
  var dom = new JSDOM(HTML_INLINED, {
    url: 'https://famliclock.com/' + (query || ''),
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: new (require('jsdom').VirtualConsole)()
      .on('jsdomError', function (e) { errors.push(e.message); })
      .on('error', function (m) { errors.push(m); })
  });
  var w = dom.window;
  w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.__errors = errors;
  return w;
}

function fill(w, vals) {
  var d = w.document;
  d.getElementById('md').value = vals.md;
  d.getElementById('ein').value = vals.ein;
  d.getElementById('pay').value = vals.pay;
  d.getElementById('freq').value = vals.freq || 'biweekly';
  d.getElementById('priv').checked = !!vals.priv;
  d.getElementById('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  return d.getElementById('out').textContent;
}

/* ---- 1. each phase renders its own lead ---- */
out.push('--- phase-specific lead output ---');
[
  ['2026-08-29', 'P1', 'Declaration of Intent', true],
  ['2026-10-20', 'P2', 'Where are you already', true],
  ['2026-12-01', 'P3', 'writing', false],
  ['2027-02-15', 'P4', 'quarterly report', false],
  ['2027-06-01', 'P5', 'quarterly', false]
].forEach(function (t) {
  var w = load('?d=' + t[0]);
  var txt = fill(w, { md: 25, ein: 25, pay: 1750000, priv: t[3] });
  check(t[1] + ' (' + t[0] + ') lead mentions "' + t[2] + '"', txt.indexOf(t[2]) !== -1);
  check(t[1] + ' phase rail shows the right phase',
    w.document.getElementById('phaseline').textContent.indexOf(
      ['DOI runway', 'DOI compressed', 'Notice and withholding', 'Contributions live', 'Steady state'][+t[1][1] - 1]) !== -1);
});

/* ---- 2. the money that must always be on screen ---- */
out.push('--- required result blocks ---');
var w1 = load('?d=2026-08-29');
var t1 = fill(w1, { md: 40, ein: 40, pay: 8400000 });
/* The cap-dependent expectations are arithmetic on the engine's own CONFIG, so the
   October cap change needs no edit here. 40 employees at $210,000 average are all
   clipped to the cap: annual = 40 x cap x 0.9% = 36 x cap in cents, employer half
   is 18 x cap. Q1 and the per-period figure are quoted from Q1, where the
   year-to-date wages ($52,500 a head) sit under any plausible cap, so those two
   stay literal. */
var CAPC = w1.FAMLI.CONFIG.wage_cap;
var CAP0 = '$' + String(CAPC).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
var mny = w1.FAMLI.money;
[
  ['annual total', mny(36 * CAPC)], ['employer withhold', mny(18 * CAPC)],
  ['Q1 payment', '$18,900.00'], ['per period', '$2,907.69'],
  ['payment due date', '30 Apr 2027'], ['safe notice date', '1 Dec 2026'],
  ['withhold vs absorb', 'If you absorb'], ['cost of never withholding', 'deemed to have chosen to pay'],
  ['registration open now', 'Registration is open now'],
  ['not flat warning', 'does not hold all year'],
  ['wage cap disclosure D1', CAP0],
  ['date list', 'Your dates']
].forEach(function (p) { check(p[0] + ' present (' + p[1] + ')', t1.indexOf(p[1]) !== -1); });

/* ---- 2b. wage cap wording is built from CONFIG, never typed ---- */
out.push('--- wage cap wording guards ---');
var capY = w1.FAMLI.CONFIG.wage_cap_year;
check('source carries no formatted cap literal ' + CAP0,
  HTML.indexOf(CAP0) === -1);
var rawCapHits = HTML.split(String(CAPC)).length - 1;
check('the raw cap figure appears exactly once in the source, on the CONFIG line',
  rawCapHits === 1 && /wage_cap:\s*\d+,/.test(HTML), 'hits=' + rawCapHits);
// Tightened 14 October 2026: CONSENT_TEXT no longer names a year (CONSENT-v1.1), so the
// source may carry no hard-coded "<year> Social Security" at all.
check('source has no hard-coded "<year> Social Security" anywhere, CONSENT_TEXT included',
  (HTML.match(/\b20\d\d Social Security/g) || []).length === 0);
check('source has no hard-coded "SSA confirms/publishes the <year>"',
  !/SSA (confirms|publishes) the 20\d\d/.test(HTML));
/* Rendered text, with the versioned consent label removed because it is frozen
   at the year people agreed to and is not built from CONFIG. */
var body1 = w1.document.body.textContent;
var consentLabel = w1.document.querySelector('label[for=capOk]');
if (consentLabel) body1 = body1.split(consentLabel.textContent).join('');
/* "SSA confirms the 2027 Social Security wage cap" names next year on purpose, so
   those phrases are checked first and removed before the current-year check. */
var nextRe = /SSA (confirms|publishes) the (20\d\d)( Social Security)?/g;
var nextHits = body1.match(nextRe) || [];
check('every rendered "SSA confirms/publishes the <year>" names wage_cap_year + 1',
  w1.FAMLI.CONFIG.wage_cap_confirmed
    ? nextHits.length === 0
    : nextHits.length >= 3 && nextHits.every(function (s) { return /20\d\d/.exec(s)[0] === String(capY + 1); }),
  nextHits.join(' | '));
var body1b = body1.replace(nextRe, '');
var yearHits = body1b.match(/(20\d\d) Social Security (wage cap|taxable)/g) || [];
check('every rendered "<year> Social Security" phrase names wage_cap_year ' + capY,
  yearHits.length >= 3 && yearHits.every(function (s) { return s.indexOf(String(capY)) === 0; }),
  yearHits.join(' | '));
check('rendered cap figure matches CONFIG', body1.indexOf(CAP0) !== -1);

/* ---- 2d. rate ceiling and penalties: one line each, text only, no arithmetic ---- */
out.push('--- rate ceiling and penalties ---');
check('rate ceiling line is on the What it costs card with its statute link',
  t1.indexOf('caps it at 1.2% of wages') !== -1 &&
  [].some.call(w1.document.querySelectorAll('#out .src a'), function (a) { return /8\.3-601/.test(a.href); }));
/* The late payment line sits on the Q1 row of the date list, not on the First
   payment card: measured in Chromium, that card ends 11.1mm above the running
   footer on sheet 3 and a second note there collided with it. */
var q1Row = [].filter.call(w1.document.querySelectorAll('#out .dates li'), function (li) {
  return li.textContent.indexOf('First report and payment') !== -1; })[0];
check('late payment interest line is on the Q1 row of the date list',
  !!q1Row && q1Row.textContent.indexOf('1.5% a month or part of a month') !== -1);
check('penalty and audit line is on the same row and the card links LE 8.3-903',
  !!q1Row && q1Row.textContent.indexOf('up to twice the contributions') !== -1 &&
  [].some.call(w1.document.querySelectorAll('#out .src a'), function (a) { return /8\.3-903/.test(a.href); }));
check('First payment card carries no second note, so sheet 3 keeps its footer clearance',
  (function () { var c = [].filter.call(w1.document.querySelectorAll('#out .card'), function (x) {
    return /First payment/.test(x.querySelector('h2').textContent); })[0];
    return !!c && c.querySelectorAll('p.note').length === 1; })());
check('no penalty figure is computed from the inputs',
  !/(interest|penalty)[^.]{0,80}\$\d/.test(t1));

/* ---- 2c. the recurring notices row: a display row, never a deadline ---- */
out.push('--- recurring notices row ---');
var ongoingLi = w1.document.querySelector('#out .dates li.ongoing');
check('recurring notices row renders in the date list', !!ongoingLi);
check('its date cell reads Ongoing, not Now or a date',
  !!ongoingLi && ongoingLi.querySelector('.dt').textContent === 'Ongoing');
check('its remaining cell reads recurring, not a day count',
  !!ongoingLi && ongoingLi.querySelector('.rm').textContent === 'recurring');
check('it is never marked next or gone',
  !!ongoingLi && !ongoingLi.classList.contains('next') && !ongoingLi.classList.contains('gone'));
check('it names the four triggers with their sources',
  !!ongoingLi && ['At hire', 'once a year', '5 business days', '30 days before a change', 'takes effect',
                  'LE 8.3-801(a)', 'LE 8.3-801(b)(1)', 'COMAR 09.42.04.08A(1)(d)']
    .every(function (s) { return ongoingLi.textContent.indexOf(s) !== -1; }));
check('the next deadline is still a dated row (1 Dec 2026 notice), unaffected by the undated row',
  (function () { var n = w1.document.querySelector('#out .dates li.next');
    return !!n && n.textContent.indexOf('1 Dec 2026') !== -1 && n.textContent.indexOf('Written notice to employees') !== -1; })());
check('cover "Your next deadline" is the dated row, not the undated one',
  (function () { var c = w1.document.querySelector('.cover'); if (!c) return false;
    var tx = c.textContent; var i = tx.indexOf('Your next deadline');
    return i !== -1 && tx.slice(i, i + 60).indexOf('1 Dec 2026') !== -1; })());

/* ---- 3. flags ---- */
out.push('--- flags ---');
var w2 = load('?d=2026-08-29');
var t2 = fill(w2, { md: 3, ein: 403, pay: 300000 });
check('small in MD but not under EIN flag', t2.indexOf('small in Maryland but not small under your EIN') !== -1);
var w3 = load('?d=2026-08-29');
var t3 = fill(w3, { md: 10, ein: 12, pay: 700000, freq: 'monthly' });
check('out of state reporting trap flag', t3.indexOf('bill doubles') !== -1);
check('trap quotes the right number ($3,150.00)', t3.indexOf('$3,150.00') !== -1);

/* ---- 4. out of scope ---- */
out.push('--- out of scope branches ---');
var w4 = load('?d=2026-08-29');
var t4 = fill(w4, { md: 0, ein: 60, pay: 0 });
check('zero Maryland employees is out of scope', t4.indexOf('No Maryland employees') !== -1);
check('no cost shown when out of scope', t4.indexOf('What it costs') === -1);
var w5 = load('?d=2026-08-29');
w5.document.getElementById('ein').value = '1';
w5.document.getElementById('ein').dispatchEvent(new w5.Event('input', { bubbles: true }));
check('sole owner question appears only when EIN is 1',
  !w5.document.getElementById('soleWrap').classList.contains('hidden'));
w5.document.getElementById('sole').checked = true;
var t5 = fill(w5, { md: 1, ein: 1, pay: 120000, freq: 'monthly' });
check('sole owner is out of scope with the COMAR cite', t5.indexOf('09.42.01.01B(21)(b)') !== -1);

/* ---- 5. refinements ---- */
out.push('--- refinements ---');
var w6 = load('?d=2026-08-29');
fill(w6, { md: 10, ein: 10, pay: 2500000, freq: 'monthly' });
var d6 = w6.document;
check('R1 copy explains what the field is', d6.getElementById('out').textContent.indexOf('assumes your Maryland salaries are broadly similar') !== -1);
check('R2 copy explains what the field is', d6.getElementById('out').textContent.indexOf('one full pay period before you start withholding') !== -1);
d6.getElementById('hc').value = '1';
d6.getElementById('hw').value = '1600000';
d6.getElementById('applyRef').click();
var t6 = d6.getElementById('out').textContent;
/* One earner clipped to the cap plus nine sharing $900,000: base = cap + 900,000. */
var refinedBase = w6.FAMLI.money((w6.FAMLI.CONFIG.wage_cap + 900000) * 100);
check('R1 recomputes to the refined base ' + refinedBase, t6.indexOf(refinedBase) !== -1);
check('R1 says by how much it moved', t6.indexOf('lower') !== -1 && t6.indexOf('Updated.') !== -1);

var w7 = load('?d=2026-08-29');
fill(w7, { md: 10, ein: 10, pay: 900000, freq: 'monthly' });
var d7 = w7.document;
d7.getElementById('hc').value = '3';
d7.getElementById('hw').value = '200000';
d7.getElementById('applyRef').click();
var t7 = d7.getElementById('out').textContent;
check('contradictory R1 falls back and says so', t7.indexOf('do not fit together') !== -1);
check('contradictory R1 still shows the default answer $4,050.00', t7.indexOf('$4,050.00') !== -1);

var w8 = load('?d=2026-08-29');
fill(w8, { md: 30, ein: 30, pay: 2100000 });
var d8 = w8.document;
d8.getElementById('fp').value = '2027-01-08';
d8.getElementById('applyRef').click();
var t8 = d8.getElementById('out').textContent;
check('R2 replaces the default with Thu 24 Dec 2026', t8.indexOf('24 Dec 2026') !== -1);
check('R2 says which date it is showing', t8.indexOf('Your date.') !== -1);

/* ---- 6. DOI progress branch ---- */
out.push('--- DOI progress branch (P2) ---');
var w9 = load('?d=2026-10-20');
fill(w9, { md: 25, ein: 25, pay: 1750000, priv: true });
var d9 = w9.document;
check('cold start in P2 reads only_if_everything_goes_right',
  d9.getElementById('out').textContent.indexOf('Only if everything goes right') !== -1);
var sel = d9.getElementById('dp');
sel.value = 'agent_booked';
sel.dispatchEvent(new w9.Event('change', { bubbles: true }));
var t9 = d9.getElementById('out').textContent;
check('agent booked moves the verdict to Tight', t9.indexOf('Tight') !== -1);
check('DOI range is shown, not a point estimate', t9.indexOf('business days, typically') !== -1);
check('escrow reality stated', t9.indexOf('does not save you money in 2027') !== -1);

/* ---- 6b. DOI decision dates (COMAR 09.42.03.10A(2), 15 business days) ---- */
out.push('--- DOI decision dates ---');
check('pace table carries a Decision by column',
  !!d9.querySelector('#out table.pace th') &&
  [].some.call(d9.querySelectorAll('#out table.pace th'), function (th) { return th.textContent === 'Decision by'; }));
check('deadline-day submission decides by Tue 8 Dec 2026', t9.indexOf('8 Dec 2026') !== -1);
/* The decision sentences live on the Declaration row of the date list, not on the
   DOI card: measured in Chromium, that card reaches 240.9mm of a 245.4mm sheet for
   a small employer starting cold, and a paragraph there split it across two sheets. */
var doiRow = [].filter.call(d9.querySelectorAll('#out .dates li'), function (li) {
  return li.textContent.indexOf('Submit your Declaration of Intent') !== -1; })[0];
check('decision sentences sit on the Declaration row of the date list',
  !!doiRow && doiRow.textContent.indexOf('business days to decide') !== -1);
check('DOI card itself carries no decision paragraph, so it keeps its sheet',
  (function () { var c = [].filter.call(d9.querySelectorAll('#out .card'), function (x) {
    return /Private plan/.test(x.querySelector('h2').textContent); })[0];
    return !!c && c.textContent.indexOf('business days to decide') === -1; })());
check('decision text names the notice date it lands after (1 Dec 2026)',
  !!doiRow && doiRow.textContent.indexOf('after your notice date of Tue 1 Dec 2026') !== -1);
check('submit-by date for an answer before the notice is Wed 4 Nov 2026',
  !!doiRow && doiRow.textContent.indexOf('submit by Wed 4 Nov 2026') !== -1);
check('next-quarter effect is stated with its COMAR cite',
  !!doiRow && doiRow.textContent.indexOf('still starts 1 January 2027') !== -1 && doiRow.textContent.indexOf('COMAR 09.42.03.10A(3)') !== -1);
/* Print safety: the date list is the one card that can fill a sheet, and the running
   footer is fixed to the bottom of the content box. It may break between rows, and on
   a private plan report it starts its own sheet. Measured in Chromium, floor 11.1mm. */
check('date list card may break between rows in print',
  /\.card\.datescard\{break-inside:auto/.test(HTML));
check('date list starts its own sheet only on a private plan report',
  /\.card\.datescard\.startsheet\{break-before:page/.test(HTML) &&
  d9.querySelector('#out .datescard').classList.contains('startsheet') &&
  !w1.document.querySelector('#out .datescard').classList.contains('startsheet'));
check('date list links the DOI decision regulation',
  [].some.call(d9.querySelectorAll('#out .datescard .src a'), function (a) { return a.textContent === 'COMAR 09.42.03.10'; }));
check('agent booked pace row shows its own decision date (fast: Fri 13 Nov 2026)',
  (function () { var rows = d9.querySelectorAll('#out table.pace tbody tr');
    var fast = [].filter.call(rows, function (r) { return r.firstChild.textContent === 'fast'; })[0];
    return !!fast && fast.textContent.indexOf('13 Nov 2026') !== -1; })());
/* The submit-by date moves with the exact-notice refinement. First pay 8 Jan 2027,
   biweekly, puts the notice at 24 Dec 2026, after the 8 Dec decision, so the
   paragraph flips to "before your notice date" and offers no submit-by date. */
var w9b = load('?d=2026-10-20&md=25&ein=25&pay=1750000&freq=biweekly&pp=1&fp=2027-01-08');
var t9b = w9b.document.getElementById('out').textContent;
check('with R2 set, the decision lands before the notice date (24 Dec 2026)',
  t9b.indexOf('before your notice date of Thu 24 Dec 2026') !== -1 && t9b.indexOf('submit by Wed 4 Nov 2026') === -1);
/* Read after 4 Nov, the page says the date has passed rather than advising a past date. */
var w9c = load('?d=2026-11-10&md=25&ein=25&pay=1750000&freq=biweekly&pp=1&dp=agent_booked');
var t9c = w9c.document.getElementById('out').textContent;
check('after 4 Nov the page says the submit-by date has passed',
  t9c.indexOf('Wed 4 Nov 2026, has passed') !== -1);
/* Closed window: no decision paragraph, nothing to count. */
var w9d = load('?d=2026-11-20&md=25&ein=25&pay=1750000&freq=biweekly&pp=1');
check('closed window shows no decision clock',
  w9d.document.getElementById('out').textContent.indexOf('business days to decide') === -1);

/* ---- 7. shareable URL round trip ---- */
out.push('--- shareable URL ---');
var w10 = load('?d=2026-08-29');
fill(w10, { md: 25, ein: 25, pay: 1750000, priv: true });
var url = w10.location.search;
check('URL carries the inputs', /md=25/.test(url) && /ein=25/.test(url) && /pay=1750000/.test(url) && /pp=1/.test(url), url);
var w11 = load(url);
check('reloading the URL reproduces the result',
  w11.document.getElementById('out').textContent.indexOf('$15,750.00') !== -1);

/* ---- 8. no browser storage was touched ---- */
out.push('--- storage ---');
var w12 = load('?d=2026-08-29');
var touched = false;
['localStorage', 'sessionStorage'].forEach(function (k) {
  try { if (w12[k] && w12[k].length > 0) touched = true; } catch (e) {}
});
fill(w12, { md: 8, ein: 8, pay: 480000 });
['localStorage', 'sessionStorage'].forEach(function (k) {
  try { if (w12[k] && w12[k].length > 0) touched = true; } catch (e) {}
});
check('nothing written to localStorage or sessionStorage', !touched);
check('no cookies set', w12.document.cookie === '');

/* ---- 9. disclosures are inline and attached, not a site footer ---- */
out.push('--- disclosure component ---');
var w13 = load('?d=2026-08-29');
fill(w13, { md: 48, ein: 48, pay: 3840000, freq: 'monthly', priv: true });
var discs = w13.document.querySelectorAll('#out details.disc');
check('disclosures render inside result blocks', discs.length >= 3, 'found ' + discs.length);
check('no disclosure sits in the page footer',
  w13.document.querySelectorAll('footer details.disc').length === 0);
check('D3 DOI reasoning is visible not hidden',
  w13.document.getElementById('out').textContent.indexOf('open enrolment season') !== -1);
check('cannot self insure at 48 MD employees',
  w13.document.getElementById('out').textContent.indexOf('cannot self insure') !== -1);

/* ---- 10. every result number has a source link ---- */
out.push('--- sources ---');
var links = w13.document.querySelectorAll('#out .src a');
check('source links present on results', links.length >= 6, 'found ' + links.length);
var bad = [];
links.forEach(function (a) { if (!/^https:\/\//.test(a.href)) bad.push(a.href); });
check('all source links are absolute https', bad.length === 0, bad.join(','));

/* ---- 11. validation ---- */
out.push('--- validation ---');
var w14 = load('?d=2026-08-29');
fill(w14, { md: 10, ein: 4, pay: 500000 });
check('EIN below MD headcount is blocked with a message',
  !w14.document.getElementById('err').classList.contains('hidden'));
var w15 = load('?d=2026-08-29');
var t15 = fill(w15, { md: 5, ein: 5, pay: 0 });
check('zero payroll says so rather than showing $0.00 as an answer',
  t15.indexOf('cannot cost this yet') !== -1);

/* ---- 12. email capture: consented, optional, never gating ---- */
out.push('--- email capture ---');
var w16 = load('?d=2026-08-29');
check('no email input before a result is produced',
  w16.document.querySelectorAll('input[type=email]').length === 0);
fill(w16, { md: 8, ein: 8, pay: 480000 });
var capEmail = w16.document.getElementById('capEmail');
var capOk = w16.document.getElementById('capOk');
check('email input appears with the result', !!capEmail);
check('consent box is present', !!capOk);
check('consent box is unchecked by default', capOk && capOk.checked === false);
check('email field is not required', capEmail && !capEmail.required);
check('honeypot field is present', !!w16.document.getElementById('capHp'));
check('results render in full with no email given',
  w16.document.body.textContent.indexOf('Full year 2027') !== -1);
check('capture sits after the results, not before them',
  (w16.document.querySelector('.lead').compareDocumentPosition(
     w16.document.querySelector('.cap')) & 4) !== 0);
check('no form element posts anywhere',
  w16.document.querySelectorAll('form[action]').length === 0);
check('the capture card states exactly what is transmitted',
  w16.document.body.textContent.indexOf('We store your email address and the figures you entered above') !== -1);
check('the earlier storage note matches what the capture actually sends',
  w16.document.body.textContent.indexOf('your figures come with your email') !== -1);

/* ---- 13. the page must be self-contained: this is the bug Mash hit ---- */
out.push('--- self-contained page (regression guard) ---');
var w17 = load('?d=2026-08-29');
var localScripts = [].filter.call(w17.document.querySelectorAll('script[src]'), function (s) {
  return !/^https?:\/\//.test(s.getAttribute('src'));
});
check('no script depends on a sibling file', localScripts.length === 0,
  localScripts.map(function (s) { return s.getAttribute('src'); }).join(','));
check('engine is defined after load', typeof w17.FAMLI === 'object' && !!w17.FAMLI.CONFIG);
check('no uncaught errors on load', w17.__errors.length === 0, w17.__errors.join(' | '));
check('the load-failure guard did not fire',
  w17.document.getElementById('form').textContent.indexOf('did not load properly') === -1);
var t17 = fill(w17, { md: 8, ein: 8, pay: 480000 });
check('no uncaught errors after a run', w17.__errors.length === 0, w17.__errors.join(' | '));

/* ---- 14. build pack: "what this tool does not do", above the CTA ---- */
out.push('--- what this tool does not do ---');
var lim = w17.document.querySelector('.limits');
check('section exists', !!lim);
check('it sits above the CTA block',
  lim && (lim.compareDocumentPosition(w17.document.querySelector('.cta')) & 4) !== 0);
['It estimates', 'not a filing', 'private plan approved', 'looks wrong'].forEach(function (p) {
  check('covers "' + p + '"', lim && lim.textContent.indexOf(p) !== -1);
});

/* ---- 15. print report furniture ---- */
out.push('--- print report ---');
var w20 = load('?d=2026-08-29');
fill(w20, { md: 40, ein: 40, pay: 3200000 });
var ph = w20.document.querySelector('.printhead');
var pf = w20.document.querySelector('.printfoot');
var pt = w20.document.querySelector('.printtitle');
check('running header exists', !!ph);
check('running footer exists', !!pf);
check('header carries the 02Launch credential',
  ph && ph.textContent.indexOf('ex-Google Engineers at 02Launch.com') !== -1);
check('credential domain is emphasised for colour',
  ph && ph.querySelector('b') && ph.querySelector('b').textContent === '02Launch.com');
check('report title block is built from the result', !!pt);
check('title block restates the employee count',
  pt && pt.textContent.indexOf('40') !== -1);
check('title block restates the payroll',
  pt && pt.textContent.indexOf('$3,200,000.00') !== -1);
check('title block names the size band',
  pt && pt.textContent.indexOf('Standard, 15 or more') !== -1);
check('title block sits above the lead answer',
  (pt.compareDocumentPosition(w20.document.querySelector('.lead')) & 4) !== 0);
check('report furniture is hidden on screen',
  w20.getComputedStyle(ph).display === 'none' &&
  w20.getComputedStyle(pt).display === 'none');


/* ---- 16. cover and closing pages ---- */
out.push('--- report cover and closing ---');
var w21 = load('?d=2026-08-29');
var bz = w21.document.getElementById('biz');
check('business name field exists and is optional', !!bz && !bz.required);
bz.value = 'Chesapeake Mills LLC';
fill(w21, { md: 40, ein: 40, pay: 3200000 });
var cov = w21.document.querySelector('.cover');
var clo = w21.document.querySelector('.closing');
check('cover page is generated', !!cov);
check('closing page is generated', !!clo);
check('cover is the first thing in the report',
  w21.document.querySelector('#out').firstElementChild === cov);
check('closing sits after the results', (cov.compareDocumentPosition(clo) & 4) !== 0);
check('cover names the business', cov.textContent.indexOf('Chesapeake Mills LLC') !== -1);
check('cover carries the credential', cov.textContent.indexOf('ex-Google Engineers at 02Launch.com') !== -1);
check('cover leads with the annual total', cov.textContent.indexOf('$28,800.00') !== -1);
/* The closing page now mirrors the FL register: provenance, then the named
   offer, then who we are. The three "what we do not do" limits moved behind the
   TRUST_STRIP flag in closingHTML and are off by default, so they are no longer
   asserted here. */
check('closing states how the report was produced',
  clo.textContent.indexOf('How this report was produced') !== -1 &&
  clo.textContent.indexOf('No model, no judgement') !== -1);
check('closing declares the one assumption and calls the figure a ceiling',
  clo.textContent.indexOf('The figure is a ceiling') !== -1);
check('closing carries its own decay, so nobody treats it as durable',
  clo.textContent.indexOf('It also expires') !== -1);
check('closing names the offer and its turnaround',
  clo.textContent.indexOf('The FAMLI Contribution Register') !== -1 &&
  clo.textContent.indexOf('within 48 hours') !== -1);
check('closing publishes the real weekly limit',
  clo.textContent.indexOf('We build 3 of these a week') !== -1);
check('closing points at both a mail route and a booking route',
  clo.textContent.indexOf('hello@02launch.com') !== -1 &&
  clo.textContent.indexOf('calendly.com/ahmed-asif1/30min') !== -1);
check('closing carries the legal notice',
  clo.textContent.indexOf('not tax, legal or payroll advice') !== -1);
check('both are hidden on screen',
  w21.getComputedStyle(cov).display === 'none' && w21.getComputedStyle(clo).display === 'none');

/* ---- 16b. print structure. These lock the 30 Aug fixes for the Letter paper
   spill, the vanished emerald band and the closing landing before the legal
   footer. Each one failed against the PDF Mash exported. ---- */
out.push('--- print structure ---');
var band = cov.querySelector('.cv-band');
check('band is an inline SVG, not a CSS background',
  !!band && band.tagName.toLowerCase() === 'svg');
check('band carries both the emerald field and the orange seam',
  !!band && band.querySelectorAll('rect').length === 2);
check('band is the emerald 0D4735',
  !!band && band.querySelector('rect').getAttribute('fill') === '#0D4735');
check('cover masthead and title share the band block',
  !!cov.querySelector('.cv-head .cv-mast') && !!cov.querySelector('.cv-head .cv-t'));
check('cover no longer sets a fixed page height',
  HTML.indexOf('.cover{') !== -1 && !/\.cover\{[^}]*height:247mm/.test(HTML));
check('closing no longer sets a fixed page height',
  !/\.closing\{[^}]*height:247mm/.test(HTML));
check('print CSS forces colour fidelity',
  HTML.indexOf('print-color-adjust:exact') !== -1);

var slot21 = w21.document.getElementById('closingslot');
var foot21 = w21.document.querySelector('footer.foot');
check('closing renders into its own slot, not #out',
  !!slot21 && slot21.contains(clo) && !w21.document.getElementById('out').contains(clo));
check('closing prints after the legal footer, so it is the last sheet',
  !!foot21 && (foot21.compareDocumentPosition(clo) & 4) !== 0);
check('closing offer panel is present and intact',
  !!clo.querySelector('.cl-offer .of-t') &&
  !!clo.querySelector('.cl-offer .of-btn') &&
  !!clo.querySelector('.cl-offer .of-fine'));
check('closing carries the two column band',
  clo.querySelectorAll('.cl-cols > div').length === 2);
/* The site footer must stay on screen and be suppressed in print. jsdom does not
   apply print media, so the print half is asserted against the stylesheet text
   and the rendered result is measured in Chromium against the PDF instead. */
check('site footer still renders on screen',
  !!w21.document.querySelector('.foot'));
check('site footer is in the print hide list, so it cannot claim its own sheet',
  /\.limits,\.foot\{[\s\S]{0,40}display:none/.test(HTML));
check('closing notice absorbs the basis content the site footer used to print',
  clo.textContent.indexOf('(410) 525-4010') !== -1 &&
  clo.textContent.indexOf('within 6 hours') !== -1 &&
  clo.textContent.indexOf('COMAR 09.42 on 29 August 2026') !== -1);
/* jsdom does not resolve var(), so the token is asserted rather than the
   computed colour. The rendered colour is checked in Chromium. */
check('on-pace states use the forest green token, not the teal accent',
  /--ok:#14563B/.test(HTML) &&
  /\.s-comfortable,\.s-on_track\{background:var\(--ok-soft\);color:var\(--ok\)\}/.test(HTML));
/* Four severity tiers, and each must survive print. The blanket .state print rule
   used to flatten all of them to a grey outline, so "Does not fit" printed exactly
   like "On track". */
check('severity ladder is four tiers, not three',
  /\.s-tight\{background:var\(--flag-soft\)/.test(HTML) &&
  /\.s-only_if_everything_goes_right\{background:var\(--warn-soft\)/.test(HTML) &&
  /--warn:#C2410C/.test(HTML));
check('every severity tier keeps its colour in print',
  ['#14563B','#6E5200','#C2410C','#8C2F1B'].every(function(c){
    return HTML.indexOf('color:' + c + ' !important') !== -1;
  }));
check('closing offer leads with what every Maryland employer owes',
  clo.textContent.indexOf('notice date on your own pay calendar') !== -1 &&
  clo.textContent.indexOf('quarterly report fields mapped') !== -1);
/* Running footer. jsdom does not apply print media, so structure and stylesheet
   are asserted here; the 11.1mm clearance on every sheet was measured in Chromium
   across nine input scenarios. A running HEADER is deliberately absent: in Chrome
   a fixed element positions against the page content box, never the margin, so it
   lands on the first line of content. */
check('running footer carries the site line and nothing else',
  (function(){ var f = w21.document.querySelector('.printfoot');
    return !!f && f.textContent.indexOf('FAMLIClock.com') !== -1
                && f.textContent.indexOf('free tool by 02Launch.com') !== -1; })());
check('running footer is fixed to the foot of every printed sheet',
  /\.printfoot\{[\s\S]{0,120}position:fixed;\s*bottom:0/.test(HTML));
check('running header stays off, it cannot clear the content box',
  /\.printhead\{display:none !important\}/.test(HTML));
check('cover and closing footers are suppressed so footers cannot stack',
  /\.cv-foot,\.cl-foot\{display:none !important\}/.test(HTML));
check('bottom page margin still reserves room for the footer',
  /@page\{ margin:16mm 15mm 18mm; \}/.test(HTML));
check('closing publishes the real weekly build limit',
  clo.textContent.indexOf('We build 3 of these a week') !== -1);
check('closing footer and notice sit outside the body block',
  !!clo.querySelector('.cl-foot') && !!clo.querySelector('.cl-notice') &&
  !clo.querySelector('.cl-body .cl-notice'));

/* re-rendering must not stack two closing pages */
fill(w21, { md: 41, ein: 41, pay: 3300000 });
check('re-render replaces the closing rather than appending a second one',
  w21.document.querySelectorAll('.closing').length === 1);
check('re-render replaces the cover rather than appending a second one',
  w21.document.querySelectorAll('.cover').length === 1);

/* no business name still works */
var w22 = load('?d=2026-08-29');
fill(w22, { md: 8, ein: 8, pay: 480000 });
check('cover falls back gracefully with no business name',
  w22.document.querySelector('.cover').textContent.indexOf('8 employee Maryland employer') !== -1);

/* ---- 2027 rollover (12 Dec 2026) ---- */
out.push('--- 2027 rollover ---');
/* F3: once withholding has started (P4, P5) the notice date box and its safe default line are gone */
['2027-01-15', '2027-06-01'].forEach(function (d) {
  var wr = load('?d=' + d);
  var t = fill(wr, { md: 25, ein: 25, pay: 1750000 });
  check('F3 ' + d + ': no "Want your exact notice date?" box',
    t.indexOf('Want your exact notice date?') === -1 && !wr.document.getElementById('fp'));
  check('F3 ' + d + ': no "Showing the safe default" line', t.indexOf('Showing the safe default') === -1);
  check('F3 ' + d + ': no pointer to the removed box in the dates list', t.indexOf('Add your first 2027 pay date above') === -1);
  check('F3 ' + d + ': no page errors', wr.__errors.length === 0, wr.__errors.join('; '));
});
/* F3: the box is still there in P3, and a shared link's pay date still works in P4 */
var wr3 = load('?d=2026-12-12');
var t3 = fill(wr3, { md: 25, ein: 25, pay: 1750000 });
check('F3 P3 still offers the notice date box', !!wr3.document.getElementById('fp'));
var lead3 = wr3.document.querySelector('.lead').textContent;
check('F3 P3 passed safe default reads as our safe default, not "days ago"',
  lead3.indexOf('our safe default') !== -1 && lead3.indexOf('days ago') === -1, lead3.slice(0, 200));
check('F3 P3 passed safe default says it is not set in law', lead3.indexOf('It is not set in law.') !== -1);
var wr3x = load('?d=2026-12-12&md=25&ein=25&pay=1750000&freq=biweekly&fp=2027-01-08');
var lead3x = wr3x.document.querySelector('.lead');
check('F3 P3 exact notice date keeps the real day count', !!lead3x && lead3x.textContent.indexOf('our safe default') === -1);
/* F4: P5 lists the Q2 to Q4 reports and the private plan application, and the next move follows them */
var w5 = load('?d=2027-05-01');
var t5 = fill(w5, { md: 25, ein: 25, pay: 1750000 });
['Q2 report and payment', 'Q3 report and payment', 'Q4 report and payment', 'Private plan application due'].forEach(function (lb) {
  check('F4 P5 dates list shows "' + lb + '"', t5.indexOf(lb) !== -1);
});
var w5b = load('?d=2027-07-03');
fill(w5b, { md: 25, ein: 25, pay: 1750000 });
var lead5 = w5b.document.querySelector('.lead').textContent;
check('F4 after 2 Jul 2027 the next move is the Q2 report, not benefits',
  lead5.indexOf('Q2 report and payment') !== -1 && lead5.indexOf('Benefits begin') === -1, lead5.slice(0, 160));
var w5c = load('?d=2027-08-03');
fill(w5c, { md: 25, ein: 25, pay: 1750000 });
check('F4 the optional private plan row is never the next move',
  w5c.document.querySelector('.lead').textContent.indexOf('Q3 report and payment') !== -1);
/* F4: the PDF cover and the email box use the same next date as the lead, never the optional row */
var w5d = load('?d=2027-08-03');
fill(w5d, { md: 25, ein: 25, pay: 1750000 });
check('F4 cover next deadline skips the optional private plan row',
  w5d.document.querySelector('.cover').textContent.indexOf('Fri 1 Oct 2027') === -1 &&
  w5d.document.querySelector('.cover').textContent.indexOf('Sun 31 Oct 2027') !== -1);
check('F4 email box next date skips the optional private plan row',
  w5d.document.querySelector('.cap').textContent.indexOf('Sun 31 Oct 2027') !== -1);
/* F4: Q2 stays live while a payment is still timely (COMAR 09.42.02.08E) */
var w5e = load('?d=2027-08-01');
var t5e = fill(w5e, { md: 25, ein: 25, pay: 1750000 });
var lead5e = w5e.document.querySelector('.lead').textContent;
check('F4 on Sun 1 Aug 2027 the next move is still Q2, payment on time until Mon 2 Aug',
  lead5e.indexOf('Q2 report and payment') !== -1 && lead5e.indexOf('payment still on time until Mon 2 Aug 2027') !== -1, lead5e.slice(0, 200));
check('F4 on Sun 1 Aug 2027 the Q2 row reads "pay by Mon", not passed', t5e.indexOf('pay by Mon') !== -1);
var w5f = load('?d=2027-08-03');
var t5f = fill(w5f, { md: 25, ein: 25, pay: 1750000 });
check('F4 on Tue 3 Aug 2027 Q2 has passed', w5f.document.querySelector('.lead').textContent.indexOf('Q2 report') === -1);
/* F2: with the private plan box ticked, the calculator no longer says the window is open */
var w2c = load('?d=2026-12-12');
var t2c = fill(w2c, { md: 25, ein: 25, pay: 1750000, priv: true });
check('F2 ticked private plan after 15 Nov 2026: no "The window is open now"', t2c.indexOf('The window is open now') === -1);
check('F2 ticked private plan after 15 Nov 2026: says the window has closed', t2c.indexOf('and it has closed') !== -1);
check('F2 ticked private plan: no unsupported 1 Jan 2028 escrow date', t2c.indexOf('before 1 Jan 2028') === -1);
/* F3: an exact notice date that has passed keeps its real day count */
var w3p = load('?d=2026-12-30&md=25&ein=25&pay=1750000&freq=biweekly&fp=2027-01-08');
var l3p = w3p.document.querySelector('.lead').textContent;
check('F3 passed exact notice date still shows the day count', l3p.indexOf('6 days ago') !== -1 && l3p.indexOf('our safe default') === -1, l3p.slice(0, 160));
/* F4: cover and email box carry the on-time note while Q2 is still payable */
check('F4 cover shows Q2 with its on-time day on 1 Aug 2027',
  w5e.document.querySelector('.cover').textContent.indexOf('payment on time until Mon 2 Aug 2027') !== -1);
check('F4 email box shows Q2 with its on-time day on 1 Aug 2027',
  w5e.document.querySelector('.cap').textContent.indexOf('still on time until Mon 2 Aug 2027') !== -1);
/* F2: the self-insurance flag matches COMAR 09.42.03.05K(1), no "localized in Maryland" */
var wsi = load('?d=2026-12-12');
var tsi = fill(wsi, { md: 30, ein: 60, pay: 2000000, priv: true });
check('F2 self-insurance: 30 in Maryland, 60 in total reads "may not be open", not a flat no',
  tsi.indexOf('Self insurance may not be open to you.') !== -1 && tsi.indexOf('localized in Maryland') === -1);
var wsi2 = load('?d=2026-12-12');
var tsi2 = fill(wsi2, { md: 20, ein: 20, pay: 1200000, priv: true });
check('F2 self-insurance: 20 in total still reads "You cannot self insure"',
  tsi2.indexOf('You cannot self insure.') !== -1 && tsi2.indexOf('you have 20 in total') !== -1);
/* F2: the closed Declaration card gives the right next step and drops the stage timings */
check('F2 closed DOI card: no unsupported "for 2028" or "Plan for the State Plan now"',
  tsi2.indexOf('for 2028') === -1 && tsi2.indexOf('Plan for the State Plan now') === -1);
check('F2 closed DOI card: says applications are due 1 October 2027', tsi2.indexOf('Applications are due 1 October 2027.') !== -1);
check('F2 closed DOI card: no stage-timing note once the window has closed',
  tsi2.indexOf('How we built the timings') === -1);
var wopen = load('?d=2026-10-20');
check('F2 open window (P2) still shows the stage-timing note',
  fill(wopen, { md: 25, ein: 25, pay: 1750000, priv: true }).indexOf('How we built the timings') !== -1);
check('F2 self-insurance "may not be open" no longer ends with a flat carrier-only line',
  tsi.indexOf('A commercial plan through a carrier is the route open to you') === -1 &&
  tsi.indexOf('If self insurance is not open to you, a commercial plan through a carrier is the route.') !== -1);
var w4 = load('?d=2027-01-15');
check('F4 P4 dates list is unchanged (no Q2 row yet)', fill(w4, { md: 25, ein: 25, pay: 1750000 }).indexOf('Q2 report and payment') === -1);

console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
