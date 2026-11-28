// v14 item 2/1: Daily Handicap fixtures as tests (14 / 15 anchors kept), the rounding edges run against the page's own
// rounding lines (read from daily-handicap.html, not a copy, and NOT changed in v14), and the DH → Stableford
// Next-step link (/stableford?dh=<display>&holes=9|18, + as %2B, never &p=) kept in step with the result.
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F=path.join(SITE,'daily-handicap.html');
const mk=(q='')=>{const h=boot(F,{url:'https://golfcalculators.com/daily-handicap'+q});return h;};
const run=(h,{ga,slope,scratch,par,holes='18',gender='men'})=>{h.set('holes',holes,'change');h.set('gender',gender,'change');h.set('ga',ga);h.set('slope',slope);h.set('scratch',scratch);h.set('par',par);
  return {out:h.$('dailyOut').textContent,how:h.$('howOut').textContent,shown:h.$('result').style.display==='block',next:h.$('sfNext').getAttribute('href')};};
// anchors
{const h=mk();const m=run(h,{ga:'14.2',slope:'128',scratch:'71',par:'72'});h.set('gender','women','change');const w={out:h.$('dailyOut').textContent,next:h.$('sfNext').getAttribute('href')};
 ok('anchor: GA 14.2 / 128 / 71 / 72 gives men 14, women 15',m.out==='14'&&w.out==='15',`${m.out}/${w.out}`);
 ok('Next step → /stableford?dh=14&holes=18 (men), dh=15 after switching to women (href follows the result)',m.next==='/stableford?dh=14&holes=18'&&w.next==='/stableford?dh=15&holes=18',`${m.next} | ${w.next}`);}
// 9-hole
{const h=mk();const m=run(h,{ga:'14.2',slope:'128',scratch:'36',par:'36',holes:'9'});h.set('gender','women','change');const w={out:h.$('dailyOut').textContent,how:h.$('howOut').textContent,next:h.$('sfNext').getAttribute('href')};
 ok('9-hole: GA 14.2, Slope 128, Scratch 36, Par 36 → men 7 (7.469)',m.out==='7'&&/= 7\.469 → 7$/.test(m.how),m.how);
 ok('9-hole: women 8 (7.841)',w.out==='8'&&/= 7\.841 → 8$/.test(w.how),w.how);
 ok('9-hole Next step → /stableford?dh=7&holes=9, then dh=8&holes=9 for women',m.next==='/stableford?dh=7&holes=9'&&w.next==='/stableford?dh=8&holes=9',`${m.next} | ${w.next}`);
 h.set('holes','18','change');h.set('par','72');h.set('scratch','71');
 ok('switching back to 18 holes rewrites the link (holes=18)',h.$('sfNext').getAttribute('href')==='/stableford?dh=15&holes=18',h.$('sfNext').getAttribute('href'));}
// plus
{const h=mk();const m=run(h,{ga:'+1.2',slope:'128',scratch:'71',par:'72'});h.set('gender','women','change');const w={out:h.$('dailyOut').textContent,how:h.$('howOut').textContent,next:h.$('sfNext').getAttribute('href')};
 ok('plus: GA +1.2 / 128 / 71 / 72 → men +2 (−2.191)',m.out==='+2'&&/= -2\.191 → \+2$/.test(m.how),m.how);
 ok('plus: women +2 (−2.300)',w.out==='+2'&&/= -2\.300 → \+2$/.test(w.how),w.how);
 ok('plus Next step → /stableford?dh=%2B2&holes=18 (+ encoded, never a space)',m.next==='/stableford?dh=%2B2&holes=18'&&w.next==='/stableford?dh=%2B2&holes=18',m.next);
 h.set('ga','');ok('no result → the link is plain /stableford again',h.$('result').style.display==='none'&&h.$('sfNext').getAttribute('href')==='/stableford');}
// never &p=, and the How section link follows too
{const h=mk();run(h,{ga:'14.2',slope:'128',scratch:'71',par:'72'});const all=[...h.d.querySelectorAll('a[href*="/stableford?"]')].map(a=>a.getAttribute('href'));
 ok('no Stableford link from a plain DH visit carries &p= (the sfBack return link stays hidden)',all.length>=1&&all.every(x=>!/[?&]p=/.test(x))&&h.$('sfBack').hidden,all.join(' '));
 ok('the How section\'s "Count your Stableford points" link carries the result too',[...h.d.querySelectorAll('.gc-learn a')].some(a=>a.getAttribute('href')==='/stableford?dh=14&holes=18'));}
// a Stableford player's own link (?from=stableford&p=1) keeps its sfBack with &p=; the Next step card still never adds &p=
{const h=mk('?from=stableford&p=1');run(h,{ga:'14.2',slope:'128',scratch:'71',par:'72'});
 ok('from=stableford&p=1: sfBack keeps its existing protocol (&p=1); Next step has no &p=',h.$('sfBack').getAttribute('href')==='/stableford?dh=14&holes=18&p=1'&&h.$('sfNext').getAttribute('href')==='/stableford?dh=14&holes=18');}
// rounding edges against the page's own lines
{const src=fs.readFileSync(F,'utf8');
 const m=src.match(/\n(\s*let daily = Math\.round\(raw\);\n\s*if \(raw > -0\.5 && raw < 0\) daily = 0;\n\s*\n?\s*const display = daily < 0 \? '\+' \+ Math\.abs\(daily\) : String\(daily\);)/);
 ok('rounding lines present and unchanged in daily-handicap.html (v14 does not touch the helper)',!!m);
 const fn=m?new Function('raw',m[1]+'\nreturn display;'):()=>null;
 const E=[[0.5,'1'],[10.5,'11'],[-0.5,'0'],[-0.501,'+1'],[-1.5,'+1'],[-1.501,'+2'],[-2.5,'+2'],[-2.501,'+3']];
 for(const [raw,want] of E){const got=fn(raw);ok(`rounding: ${raw<0?'+'+(-raw):raw} → ${want==='0'?'Scratch (0)':want}`,got===want,`raw ${raw} → ${got}`);}}
process.exitCode=report('v14-dh-fixtures')?1:0;
