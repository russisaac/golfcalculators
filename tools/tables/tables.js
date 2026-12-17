// v21: served lookup tables, generated at build time from each page's own calculator code (no hand-typed numbers).
//  - daily-handicap.html  #dh-table: GA Handicap -> Daily Handicap on four illustrative sets of tees, via the page's dhCalc() and CF.
//  - handicap-calculator.html #if-i-shoot: score -> Gross Differential (the page's diffOf/r1), the GA Handicap you'd have if
//    all 20 counting rounds were that score (the page's calc()), and the men's Daily Handicap at those tees (DH page's dhCalc()).
// tools/seo/build.js writes the rows between <!-- dh:table:start/end --> and <!-- hi:table:start/end --> (and --check fails if stale).
// tests/suites/v21-handicap-seo.js recomputes every cell with the live page functions in jsdom (parity).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function grab(src, start, endRe) { const i = src.indexOf(start); if (i < 0) throw new Error('not found: ' + start); const m = endRe.exec(src.slice(i)); if (!m) throw new Error('no end for ' + start); return src.slice(i, i + m.index + m[0].length); }
function dhEngine() { // the DH page's CF and dhCalc, verbatim
  const s = read('daily-handicap.html');
  const code = grab(s, 'const CF = ', /;\n/) + grab(s, 'function dhCalc(', /\n}\n/) + '\nthis.dhCalc = dhCalc;';
  const box = {}; vm.runInNewContext(code, box); return box.dhCalc;
}
function hiEngine() { // the HI page's TABLE, r1, diffOf and calc, verbatim
  const s = read('handicap-calculator.html');
  const code = grab(s, 'var TABLE = ', /;\n/) + grab(s, 'function r1(', /\n/) + grab(s, 'function diffOf(', /\n}\n/) + grab(s, 'function calc(rounds)', /\n}\n/) + '\nthis.E = { r1: r1, diffOf: diffOf, calc: calc };';
  const box = {}; vm.runInNewContext(code, box); return box.E;
}
const fmtDaily = d => d < 0 ? '+' + (-d) : String(d);            // plus handicaps show as +n (0 stays 0)
const fmtGA = g => g < 0 ? '+' + (-g).toFixed(1) : g.toFixed(1);
const DH_TEES = [ // [gender, slope, scratch, par]
  ['men', 113, 72, 72], ['men', 128, 71, 72], ['men', 135, 73, 72], ['women', 128, 74, 72]];
const DH_GA = [-2, 0, 5, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 36, 45, 54];
function dhRows() { const dhCalc = dhEngine(); return DH_GA.map(ga => ({ ga, cells: DH_TEES.map(([g, sl, sc, par]) => dhCalc(ga, sl, sc, par, g, false).daily) })); }
function dhTbody() {
  return '\n' + dhRows().map(r => `          <tr><th scope="row">${fmtGA(r.ga)}</th>${r.cells.map(c => `<td>${fmtDaily(c)}</td>`).join('')}</tr>`).join('\n') + '\n          ';
}
const HI_TEES = { cr: 72, sl: 125, par: 72, pcc: 0 };
const HI_SCORES = [70, 75, 80, 85, 90, 95, 100, 104, 105, 110, 115, 120]; // v23: 70 added
function hiRows() {
  const E = hiEngine(), dhCalc = dhEngine();
  return HI_SCORES.map(s => { const r = { s, cr: HI_TEES.cr, sl: HI_TEES.sl, pcc: 0 }; const diff = E.diffOf(r);
    const idx = E.calc(Array.from({ length: 20 }, () => ({ s, cr: HI_TEES.cr, sl: HI_TEES.sl, pcc: 0 }))).index;
    return { s, diff, idx, dh: dhCalc(idx, HI_TEES.sl, HI_TEES.cr, HI_TEES.par, 'men', false).daily }; });
}
function hiTbody() {
  return '\n' + hiRows().map(r => `          <tr id="shoot-${r.s}"><th scope="row">${r.s}</th><td>${fmtGA(r.diff)}</td><td>${fmtGA(r.idx)}</td><td>${fmtDaily(r.dh)}</td></tr>`).join('\n') + '\n          ';
}
module.exports = { dhEngine, hiEngine, dhRows, hiRows, dhTbody, hiTbody, fmtDaily, fmtGA, DH_TEES, DH_GA, HI_TEES, HI_SCORES };
if (require.main === module) { console.log(JSON.stringify(dhRows())); console.log(JSON.stringify(hiRows())); }
