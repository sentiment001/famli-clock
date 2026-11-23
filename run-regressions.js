/* Regression checks for the input handling fixed on 23 Nov 2026, found by a fuzz pass
   over the live page. Each check is a case that used to print a wrong or broken result.
   Same jsdom harness as run-dom.js, so it runs the page exactly as shipped.

   node run-regressions.js
*/
'use strict';
var fs = require('fs');
var path = require('path');
var { JSDOM, VirtualConsole } = require('jsdom');

var HTML = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
var pass = 0, fail = 0, out = [];
function check(label, cond, extra) {
  if (cond) { pass++; out.push('PASS  ' + label); }
  else { fail++; out.push('FAIL  ' + label + (extra ? '   ' + extra : '')); }
}
function load(query) {
  var errors = [];
  var dom = new JSDOM(HTML, {
    url: 'https://famliclock.com/' + (query || ''),
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse: function (win) { win.scrollTo = function () {}; win.HTMLElement.prototype.scrollIntoView = function () {}; },
    virtualConsole: new VirtualConsole()
      .on('jsdomError', function (e) { errors.push(e.message); })
      .on('error', function (m) { errors.push(m); })
  });
  var w = dom.window;
  w.__errors = errors;
  return w;
}
function submit(w, md, ein, pay) {
  var d = w.document;
  d.getElementById('md').value = md; d.getElementById('ein').value = ein; d.getElementById('pay').value = pay;
  d.getElementById('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
}
function outText(w) { return w.document.getElementById('out').textContent; }
function errText(w) { var e = w.document.getElementById('err'); return e.classList.contains('hidden') ? '' : e.textContent; }
var BROKEN = /NaN|undefined|Infinity|e\+\d|-\$|\$-/;
var D = '&d=2026-11-22';

/* main form */
var cases = [
  ['negative payroll is refused', '12', '40', '-900000', /below zero/],
  ['decimal employee count is refused', '12.5', '40', '900000', /whole numbers/],
  ['negative employee count is refused', '-5', '40', '900000', /whole numbers/],
  ['absurd payroll is refused', '12', '40', '1e30', /too large/],
  ['absurd headcount is refused', '99999999999', '99999999999', '900000', /too large/]
];
cases.forEach(function (c) {
  var w = load('?d=2026-11-22'); submit(w, c[1], c[2], c[3]);
  check(c[0], c[4].test(errText(w)) && outText(w) === '', 'err="' + errText(w) + '" out=' + outText(w).length);
});
(function () {
  var w = load('?d=2026-11-22'); submit(w, '1e2', '1e3', '900000');
  check('1e2 is read as 100, not 1', errText(w) === '' && /100 Maryland|100 employees|100\b/.test(outText(w)) && !BROKEN.test(outText(w)));
})();
(function () {
  var w = load('?d=2026-11-22'); submit(w, '12', '40', '-1'); submit(w, '12', '40', '900000');
  check('a valid submit after a refused one clears the error and renders', errText(w) === '' && outText(w).length > 1000);
})();

/* hand-edited share links */
var links = [
  ['hc and hw that are not numbers', '?md=12&ein=40&pay=900000&hc=abc&hw=xyz'],
  ['hc and hw left empty', '?md=12&ein=40&pay=900000&hc=&hw='],
  ['negative hc and hw', '?md=12&ein=40&pay=3000000&hc=-1&hw=-5'],
  ['fp that is not a date', '?md=12&ein=40&pay=900000&fp=notadate'],
  ['fp that is not a real day', '?md=12&ein=40&pay=900000&fp=2027-02-30'],
  ['fp outside 2027', '?md=12&ein=40&pay=900000&fp=2026-12-31'],
  ['dp carrying markup', '?md=12&ein=40&pay=900000&dp=%3Cimg%20src%3Dx%3E'],
  ['freq that does not exist', '?md=12&ein=40&pay=900000&freq=hourly']
];
links.forEach(function (c) {
  var w = load(c[1] + D);
  var t = outText(w);
  check('link with ' + c[0] + ' renders a clean result', t.length > 1000 && !BROKEN.test(t) && w.__errors.length === 0,
    'len=' + t.length + ' errs=' + w.__errors.join('; ') + ' bad=' + (t.match(BROKEN) || [''])[0]);
});
(function () {
  var w = load('?md=12&ein=40&pay=900000&fp=2026-12-31' + D);
  check('out-of-range fp falls back to the safe default notice', /Showing the safe default/.test(outText(w)));
  check('unknown freq leaves the select on a real option', w.document.getElementById('freq').value !== '');
})();
(function () {
  var w = load('?md=12&ein=40&pay=900000&d=2026-13-45');
  check('QA date override that is not a real day is ignored', outText(w).length > 1000 && w.__errors.length === 0);
})();

/* refinement box */
function refine(hc, hw, fp) {
  var w = load('?md=12&ein=40&pay=3000000' + D);
  var d = w.document;
  d.getElementById('hc').value = hc; d.getElementById('hw').value = hw; d.getElementById('fp').value = fp;
  d.getElementById('applyRef').dispatchEvent(new w.Event('click', { bubbles: true }));
  return w;
}
[['negative people', '-1', '400000', '', /whole number/],
 ['decimal people', '1.7', '400000', '', /whole number/],
 ['negative total pay', '2', '-5', '', /total pay/],
 ['pay date in 2026', '', '', '2026-12-31', /2027/]].forEach(function (c) {
  var w = refine(c[1], c[2], c[3]);
  var re = w.document.getElementById('refErr');
  check('refinement with ' + c[0] + ' is refused in place', re && !re.classList.contains('hidden') && c[4].test(re.textContent) && !BROKEN.test(outText(w)));
});
(function () {
  var w = refine('2', '800000', '2027-01-08');
  var re = w.document.getElementById('refErr');
  check('a valid refinement still applies', re && re.classList.contains('hidden') && /Your date/.test(outText(w)) && /Updated/.test(outText(w)));
})();

/* pace tables sit inside the scroll wrapper */
(function () {
  var w = load('?md=250&ein=900&pay=18000000&pp=1' + D);
  var tables = w.document.querySelectorAll('table.pace');
  var wrapped = Array.prototype.every.call(tables, function (t) { return t.parentElement.classList.contains('pacewrap'); });
  check('every pace table is wrapped (' + tables.length + ' found)', tables.length >= 1 && wrapped);
})();

console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
