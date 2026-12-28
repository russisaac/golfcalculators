// v17 "search push": Daily Handicap lookup chart (parity with the calculator, share link, GA event), single <h1> on the four
// tool pages, unique titles/metas, the new how-it-works sections (numbers checked against each page's own engine), the
// HI → DH → HI link loop, the internal links and the new dh_chart_generated event. Calculation engines are untouched.
const {SITE,boot,read,ok,report,path,fs}=require('../lib/harness');
const DH=path.join(SITE,'daily-handicap.html'),HI=path.join(SITE,'handicap-calculator.html'),SK=path.join(SITE,'skins.html'),SF=path.join(SITE,'stableford.html');
const rd=f=>fs.readFileSync(path.join(SITE,f),'utf8');
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
const URLDH='https://golfcalculators.com/daily-handicap';
const mk=(q='',o={})=>boot(DH,{url:URLDH+q,...o});
const radio=(h,name,v)=>{const r=[...h.d.querySelectorAll(`input[name="${name}"]`)].find(x=>x.value===v);r.checked=true;h.fire(r,'change');};
const chart=(h,{slope,scratch,par,gender='men',holes='18'})=>{if(h.$('chart-form').innerHTML==='')h.$('chart-open').click();radio(h,'cgender-r',gender);radio(h,'choles-r',holes);h.set('cslope',String(slope));h.set('cscratch',String(scratch));h.set('cpar',String(par));h.$('chart-make').click();};
const rows=h=>[...h.d.querySelectorAll('#chart-body tr')].map(tr=>{const [a,b]=[...tr.children].map(x=>x.textContent);const m=a.match(/^(\+?\d+\.\d) to (\+?\d+\.\d)$/);return {a,b,from:m&&tenths(m[1]),to:m&&tenths(m[2]),dh:b};});
const tenths=s=>s[0]==='+'?-Math.round(parseFloat(s.slice(1))*10):Math.round(parseFloat(s)*10);
const gaStr=t=>t<0?'+'+(Math.abs(t)/10).toFixed(1):(t/10).toFixed(1);

// ---- (a) chart v calculator, every GA tenth from +5.0 to 54.0, for several tees ----
const CASES=[
  {n:'slope 113, CR = par 72, men',slope:113,scratch:72,par:72,gender:'men',holes:'18'},
  {n:'slope 135, CR 73.4, par 72, men',slope:135,scratch:73.4,par:72,gender:'men',holes:'18'},
  {n:'slope 135, CR 73.4, par 72, women',slope:135,scratch:73.4,par:72,gender:'women',holes:'18'},
  {n:'slope 128, CR 71, par 72, women (worked example)',slope:128,scratch:71,par:72,gender:'women',holes:'18'},
  {n:'9 holes: slope 128, CR 36, par 36, men',slope:128,scratch:36,par:36,gender:'men',holes:'9'},
  {n:'9 holes: slope 120, CR 35.2, par 35, women',slope:120,scratch:35.2,par:35,gender:'women',holes:'9'},
];
for(const c of CASES){
  const h=mk();chart(h,c);const R=rows(h);
  ok(`chart (${c.n}): built, bands contiguous from +5.0 to 54.0 with no overlap`,R.length>20&&R[0].from===-50&&R[R.length-1].to===540&&R.every((r,i)=>r.from!=null&&r.from<=r.to&&(i===0||r.from===R[i-1].to+1)),`${R.length} rows`);
  ok(`chart (${c.n}): Daily Handicap never goes down as GA Handicap goes up, one row per Daily Handicap`,R.every((r,i)=>i===0||(+r.dh.replace('+','-')>+R[i-1].dh.replace('+','-')))&&new Set(R.map(r=>r.dh)).size===R.length);
  // the calculator, a separate page instance, for every tenth
  const k=mk();radio(k,'gender-r',c.gender);k.set('gender',c.gender,'change');k.set('holes',c.holes,'change');k.set('slope',String(c.slope));k.set('scratch',String(c.scratch));k.set('par',String(c.par));
  let bad=[],n=0;
  for(let t=-50;t<=540;t++){k.set('ga',gaStr(t));const want=k.$('dailyOut').textContent;const row=R.find(r=>t>=r.from&&t<=r.to);n++;if(!row||row.dh!==want||k.$('result').style.display!=='block')bad.push(`${gaStr(t)}: chart ${row&&row.dh} v calculator ${want}`);}
  ok(`chart (${c.n}) matches the calculator for all ${n} GA Handicaps (+5.0 to 54.0, incl. GA 0–54)`,bad.length===0,bad.slice(0,5).join(' | '));
}
{const h=mk();chart(h,CASES[0]);const R=rows(h);const row=R.find(r=>180>=r.from&&180<=r.to);const k=mk();k.set('slope','113');k.set('scratch','72');k.set('par','72');k.set('ga','18.0');
 ok('slope 113, CR = par: GA 18.0 row equals the calculator (GA 18.0)',row&&row.dh===k.$('dailyOut').textContent,`${row&&row.a} → ${row&&row.dh} v ${k.$('dailyOut').textContent}`);}
{const h=mk();chart(h,CASES[1]);const R=rows(h);const r=R.find(x=>x.from<=142&&x.to>=142);ok('worked example in the page: slope 135, CR 73.4, par 72, men: GA 14.2 is the row "13.7 to 14.6" = 17',r&&r.a==='13.7 to 14.6'&&r.dh==='17',r&&r.a);}
// the chart's per-row engine repeats the calculator's engine lines exactly
{const s=rd('daily-handicap.html');const calc=s.slice(s.indexOf('function calculate()'));const lines=['const gaUse = is9 ? ga / 2 : ga;','const cf = CF[gender];','const raw = ((gaUse * slope / 113) + (scratch - par)) * 0.93 * cf;','let daily = Math.round(raw);','if (raw > -0.5 && raw < 0) daily = 0;'];
 const fn=s.slice(s.indexOf('function dhCalc('),s.indexOf('function calculate()'));
 ok('dhCalc repeats the five calculator engine lines exactly (calculate() itself is untouched)',lines.every(l=>fn.includes(l)&&calc.includes(l)));
 ok('anchors still hold through the chart engine: DH 14/15 (men/women), 9-hole 7/8, +1.2 → +2',(()=>{const g=(a,sl,c,p,gd,n9)=>{const k=mk();k.set('holes',n9?'9':'18','change');k.set('gender',gd,'change');k.set('ga',a);k.set('slope',sl);k.set('scratch',c);k.set('par',p);return k.$('dailyOut').textContent;};
   const h=mk(),w=h.w;const E=w.eval;const f=(a,sl,c,p,gd,n9)=>E(`dhCalc(${a},${sl},${c},${p},'${gd}',${n9})`).daily;
   return f(14.2,128,71,72,'men',false)===14&&f(14.2,128,71,72,'women',false)===15&&f(14.2,128,36,36,'men',true)===7&&f(14.2,128,36,36,'women',true)===8&&f(-1.2,128,71,72,'men',false)===-2&&g('14.2','128','71','72','men',false)==='14';})());}

// ---- the chart UI: validation, own scroll container, print, share link, GA event ----
{const h=mk();
 ok('chart card: heading, "Make a chart" + Load example, no chart inputs in the DOM until opened (the calculator form is exactly as before), output hidden',!!h.$('chart-h')&&h.$('chart-out').hidden&&!!h.$('chart-open')&&!!h.$('chart-example')&&!h.$('cslope')&&h.$('chart-form').innerHTML===''&&h.$('chart-form').hidden);
 h.$('chart-open').click();
 ok('opened: Slope, Scratch Rating, Par are text inputs (no type=number, .gc-input = 16px+) with labels; gender/holes segmented',['cslope','cscratch','cpar'].every(i=>h.$(i).type==='text'&&h.$(i).className.includes('gc-input')&&!!h.d.querySelector(`label[for="${i}"]`))&&h.d.querySelectorAll('input[name="cgender-r"],input[name="choles-r"]').length===4&&!h.$('chart-form').hidden&&h.$('chart-start').hidden);
 h.$('chart-make').click();
 ok('empty inputs: three plain errors, no chart, no GA event',['cslopeErr','cscratchErr','cparErr'].every(i=>h.$(i).style.display==='block'&&h.$(i).textContent)&&h.$('chart-out').hidden&&!evs(h).some(e=>e[0]==='dh_chart_generated'));
 chart(h,{slope:200,scratch:72,par:72});ok('slope 200 refused (55–155)',/55–155/.test(h.$('cslopeErr').textContent)&&h.$('chart-out').hidden);
 chart(h,{slope:113,scratch:80,par:72});ok('ratings 8 off par are still accepted (the limit is 10, as in the calculator)',!h.$('chart-out').hidden&&!h.$('cscratchErr').textContent);
 chart(h,{slope:113,scratch:90,par:72});ok('ratings 18 off par refused with the 9/18-hole hint',/18-hole ratings/.test(h.$('cscratchErr').textContent));
 chart(h,{slope:113,scratch:72,par:90});ok('par 90 refused',/Par must be 54–80/.test(h.$('cparErr').textContent));}
{const h=mk();chart(h,CASES[1]);const sc=h.$('chart-scroll');
 ok('the table sits in its own scroll container (focusable region with a label), sticky header, caption',sc.getAttribute('role')==='region'&&sc.getAttribute('tabindex')==='0'&&!!sc.getAttribute('aria-label')&&/dh-chart-scroll\{[^}]*max-height:[^;}]+;[^}]*overflow:auto/.test(rd('daily-handicap.html'))&&/\.dh-tbl thead th\{position:sticky/.test(rd('daily-handicap.html'))&&h.$('chart-cap').textContent.includes('Slope 135'));
 ok('summary names the tees: Slope 135 · Scratch Rating 73.4 · Par 72 · Men / Boys · 18 holes',h.$('chart-sub').textContent==='Slope 135 · Scratch Rating 73.4 · Par 72 · Men / Boys · 18 holes',h.$('chart-sub').textContent);
 ok('table: th scope=col for both columns',[...h.d.querySelectorAll('#chart-table thead th')].every(t=>t.getAttribute('scope')==='col')&&h.d.querySelectorAll('#chart-table thead th').length===2);
 let printed=0;h.w.print=()=>{printed++;ok('print: the page is in print mode while printing',h.d.documentElement.classList.contains('dh-print'));};h.$('chart-print').click();h.w.dispatchEvent(new h.w.Event('afterprint'));
 ok('print: window.print() called once, print mode cleared after',printed===1&&!h.d.documentElement.classList.contains('dh-print'));
 const css=rd('daily-handicap.html');ok('print CSS: only the chart prints (header, footer, other cards, form and buttons hidden), the scroll box expands',/@media print\{[\s\S]*html\.dh-print main>\*:not\(#chart\)\{display:none!important\}[\s\S]*\.dh-chart-scroll\{max-height:none;overflow:visible/.test(css)&&/html\.dh-print #chart \.dh-chart-actions/.test(css));
 // share + copy link
 let sh=null;h.w.navigator.share=d=>{sh=d;return Promise.resolve();};h.$('chart-share').click();
 const U=sh&&sh.url;const want='https://golfcalculators.com/daily-handicap?chart=1&slope=135&scratch=73.4&par=72&gender=men&holes=18#chart';
 ok('Share chart: navigator.share with the inputs in the URL',U===want&&/Daily Handicap chart/.test(sh.title)&&/Slope 135/.test(sh.text),U);
 let copied=null;delete h.w.navigator.share;h.w.navigator.clipboard={writeText:t=>{copied=t;return Promise.resolve();}};h.$('chart-copy').click();
 ok('Copy link copies the same URL',copied===want,copied);
 ok('the link carries only the five tee inputs: no GA Handicap, no names, no utm',!/ga=|utm_|name/.test(want)&&/^https:\/\/golfcalculators\.com\/daily-handicap\?chart=1(&(slope|scratch|par|gender|holes)=[\w.]+){5}#chart$/.test(want));}
// opening the link rebuilds the same chart, strictly validated, and sends no event
{const h=mk('?chart=1&slope=135&scratch=73.4&par=72&gender=women&holes=18#chart');const R=rows(h);const c=boot(DH,{url:URLDH});chart(c,{...CASES[2]});
 ok('shared link: chart rebuilt from the URL (women, 135 / 73.4 / 72), the same rows as making it by hand',!h.$('chart-out').hidden&&R.length>20&&JSON.stringify(R)===JSON.stringify(rows(c))&&/Women \/ Girls/.test(h.$('chart-sub').textContent));
 ok('shared link: inputs filled, gender and holes radios follow',h.$('cslope').value==='135'&&h.$('cscratch').value==='73.4'&&h.$('cpar').value==='72'&&h.d.querySelector('input[name="cgender-r"]:checked').value==='women');
 ok('shared link: no dh_chart_generated (only a chart the user makes counts)',!evs(h).some(e=>e[0]==='dh_chart_generated'),JSON.stringify(evs(h)));
 for(const q of ['?chart=1&slope=135&scratch=73.4&par=72&gender=x&holes=18','?chart=1&slope=999&scratch=73.4&par=72&gender=men&holes=18','?chart=1&slope=<img>&scratch=73.4&par=72&gender=men&holes=18','?chart=1&slope=135&scratch=73.4&par=72&gender=men&holes=12','?chart=1&slope=135&scratch=90&par=72&gender=men&holes=18','?slope=135&scratch=73.4&par=72&gender=men&holes=18','?chart=1&slope=135&scratch=73.4&par=7&gender=men&holes=18']){
   const b=mk(q);ok(`hostile/incomplete link ${q.slice(0,60)}: no chart, nothing injected`,b.$('chart-out').hidden&&!b.d.querySelector('#chart img')&&b.$('chart-body').children.length===0);}}
// GA event: once, own chart only
{const h=mk();ok('Load example for the chart: builds slope 135 / 73.4 / 72 and sends no event',(h.$('chart-example').click(),!h.$('chart-out').hidden&&h.$('cslope').value==='135'&&!evs(h).some(e=>e[0]==='dh_chart_generated')));
 chart(h,CASES[1]);chart(h,CASES[2]);
 const e=evs(h).filter(x=>x[0]==='dh_chart_generated');ok('dh_chart_generated {tool:"daily-handicap"} sent once per visit for a chart the user makes',JSON.stringify(e)==='[["dh_chart_generated",{"tool":"daily-handicap"}]]',JSON.stringify(e));
 ok('the event carries no slope, rating, handicap or URL',!/135|73|slope|scratch|http/.test(JSON.stringify(e)));
 h.set('ga','14.2');h.set('slope','128');h.set('scratch','71');h.set('par','72');
 ok('the calculator still sends dh_calculate once, unchanged',JSON.stringify(evs(h).filter(x=>x[0]==='dh_calculate'))==='[["dh_calculate",{"tool":"daily-handicap"}]]');
 ok('gcTrack accepts dh_chart_generated only with tool daily-handicap and no extra parameter',h.w.gcTrack('dh_chart_generated','daily-handicap')===true&&h.w.gcTrack('dh_chart_generated','nonsense')===false);}
{const ga=rd('gc-ga.js');const ev=(ga.match(/var EVENTS = \[([^\]]*)\]/)||[])[1]||'';const names=ev.split(',').map(s=>s.trim().replace(/'/g,'')).filter(Boolean);
 const OLD=['round_settled','result_shared','shared_link_opened','start_own_from_viewer','hi_calculate','dh_calculate','email_signup','email_dismiss','affiliate_click','scramble_calculate','matchplay_calculate','nassau_settle','wolf_settle'];
 ok('gc-ga.js EVENTS: every existing event unchanged and in order, plus dh_chart_generated (v19 appends vegas_settle, nines_settle)',JSON.stringify(names)===JSON.stringify([...OLD,'dh_chart_generated','vegas_settle','nines_settle'].concat(fs.existsSync(path.join(SITE,'4bbb-handicap-calculator.html'))?['fourbbb_calculate']:[]).concat(fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?['trip_settled','trip_shared']:[]).concat(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?['foursomes_calculate']:[]).concat(/'gear_view'/.test(fs.readFileSync(path.join(SITE,'gc-ga.js'),'utf8'))?['gear_view','newsletter_view']:[]).concat(/'course_saved'/.test(fs.readFileSync(path.join(SITE,'gc-courses.js'),'utf8'))?['course_saved']:[])) /* v26 appends course_saved */ /* v23 appends foursomes_calculate */ /* v20 appends fourbbb_calculate; v22 trip_settled, trip_shared */,names.join());
 ok('gc-ga.js: the v16 FORMATS/PLAYERS tables and the standard {tool}-only send are unchanged',/FORMATS = \{ matchplay_calculate: \['matchplay', \['singles', 'fourball-match', 'foursomes', 'fourball-stroke'\]\], nassau_settle: \['nassau', \['1v1', '2v2'\]\] \}/.test(ga)&&/PLAYERS = \{ wolf_settle: \['wolf', \['3', '4', '5'\]\], vegas_settle: \['vegas', \['4'\]\](, fourbbb_calculate: \['fourbbb', \['4'\]\])? \}/.test(ga) /* v20 appends fourbbb */&&/var p = \{ tool: tool \};/.test(ga));
 const ue=(rd('privacy.html').match(/<p id="usage-events">([^<]*)<\/p>/)||[])[1]||'';
 ok('privacy lists the chart event (text changed) and carries the new date; the rest of the list is intact',/when a Daily Handicap lookup chart is made/.test(ue)&&/when a Daily Handicap is worked out/.test(ue)&&/when a Wolf round is settled/.test(ue)&&/Last updated [467] December 2026/.test(rd('privacy.html')) /* v19 moved it to 6 December, v20 to 7 */);
 const tool=['skins','stableford','daily-handicap','handicap-calculator','scramble-handicap-calculator','match-play-handicap-calculator','nassau-calculator','wolf-golf-calculator','index','privacy','feedback','feedback-thanks'];
 ok('every page inlines the same gc-ga.js (drift guard)',tool.every(p=>rd(p+'.html').includes(ga.trim().split('\n').slice(-3,-2)[0])&&rd(p+'.html').includes("'dh_chart_generated'")));}

// ---- (b) exactly one <h1> in the served HTML; one visible level-1 heading per state ----
const PAGES=['skins','stableford','daily-handicap','handicap-calculator'];
for(const p of PAGES){const s=rd(p+'.html');const n=(s.match(/<h1[\s>]/g)||[]).length;ok(`${p}: exactly 1 <h1> in the served HTML`,n===1,String(n));}
for(const [p,id,hid] of [['skins','setup-h','Golf skins calculator'],['stableford','setup-h','Stableford calculator']]){const s=rd(p+'.html');
  ok(`${p}: the single <h1> is the setup title ("${hid}") and the other flow headings are role=heading aria-level=1 (axe keeps a level-1 heading on every screen)`,new RegExp(`<h1 id="${id}"[^>]*>${hid}</h1>`).test(s)&&(s.match(/role="heading" aria-level="1"/g)||[]).length>=3);}
for(const [p,F] of [['skins',SK],['stableford',SF]]){
  const h=boot(F,{url:`https://golfcalculators.com/${p}`});const vis=()=>[...h.d.querySelectorAll('h1,[role="heading"][aria-level="1"]')].filter(e=>!e.closest('[hidden]')&&h.w.getComputedStyle(e).display!=='none');
  const seen=[];for(const sc of (p==='skins'?['setup','hole','result']:['setup','course','hole','result'])){try{(p==='skins'?h.w.GCSkinsUI:h.w.GCStablefordUI).show(sc);}catch(e){}seen.push(sc+':'+vis().length);}
  ok(`${p}: one visible level-1 heading on each screen (${seen.join(' ')})`,seen.every(x=>/:1$/.test(x)),seen.join(' '));}

// ---- (c) titles ≤ 60, metas ≤ 155, all unique (every public page) ----
{const files=fs.readdirSync(SITE).filter(f=>f.endsWith('.html'));const T=[],M=[];let bad=[];
 for(const f of files){const s=rd(f);const t=(s.match(/<title>([^<]*)<\/title>/)||[])[1],m=(s.match(/<meta name="description" content="([^"]*)"/)||[])[1];if(!t||!m){bad.push(f+' missing');continue;}
  const un=x=>x.replace(/&amp;/g,'&');T.push(un(t));M.push(un(m));if(un(t).length>60)bad.push(f+' title '+un(t).length);if(un(m).length>155)bad.push(f+' meta '+un(m).length);}
 ok(`titles ≤ 60 and metas ≤ 155 on all ${files.length} pages`,!bad.length,bad.join('; '));
 ok('titles are unique and metas are unique',new Set(T).size===T.length&&new Set(M).size===M.length,T.filter((x,i)=>T.indexOf(x)!==i).join('|'));
 const dh=rd('daily-handicap.html'),hi=rd('handicap-calculator.html');
 const dt=(dh.match(/<title>([^<]*)<\/title>/)[1]).replace(/&amp;/g,'&'),dm=dh.match(/<meta name="description" content="([^"]*)"/)[1];
 ok('DH title leads with "Daily Handicap Calculator" and says lookup chart (v21 title); meta says Daily Handicap, lookup chart, 0.93',dt.startsWith('Daily Handicap Calculator')&&/Lookup Chart/.test(dt)&&/Daily Handicap/.test(dm)&&/lookup chart/.test(dm)&&/× 0\.93/.test(dm),dt);
 ok('HI title leads with "GA Handicap Calculator"; meta leads "GA Handicap calculator"',(hi.match(/<title>([^<]*)<\/title>/)[1]).startsWith('GA Handicap Calculator')&&(/<meta name="description" content="(Free )?GA Handicap calculator/.test(hi)||(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))&&/<meta name="description" content="What&#39;s my handicap if I shoot 80, 90 or 100\?|<meta name="description" content="What's my handicap if I shoot 80, 90 or 100\?/.test(hi)))); // v23 2A: the meta leads with the if-I-shoot question // v21: meta starts "Free GA Handicap calculator"
 ok('og:title/twitter:title/description match the page title/meta (build.js owns them)',['og:title','twitter:title'].every(k=>new RegExp(`<meta (property|name)="${k}" content="${dh.match(/<title>([^<]*)<\/title>/)[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}"`).test(dh)));}

// ---- DH copy: worked example, Q&As (formula, 93%, PCC, 9-hole, women/mixed), US label ----
{const h=mk();const t=h.d.querySelector('.gc-learn').textContent.replace(/\s+/g,' ');const q=[...h.d.querySelectorAll('.gc-faq-item h3')].map(x=>x.textContent);
 ok('worked example is visible on the page (the 128/71/72 steps and the chart example)',/14\.2 × 128 ÷ 113 = 16\.085/.test(t)&&/slope 135, Scratch Rating 73\.4, Par 72/.test(t)&&/GA Handicaps 13\.7 to 14\.6, a Daily Handicap of 17/.test(t));
 ok('Q&As cover the formula, the 93% allowance, PCC, 9-hole and women\'s/mixed tees (plus chart + Course Handicap)',[/How is a Daily Handicap calculated/,/93% allowance/,fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?/look up my Daily Handicap/:/PCC/,/9-hole/,/women and mixed/,/Daily Handicap chart/,/Course Handicap/].every(r=>q.some(x=>r.test(x))),q.join(' | '));
 ok('the US "Course Handicap" label appears next to Daily Handicap in the card note and FAQ (v21: the chart intro is the PO\'s new text)',/Course Handicap in the US/.test(h.$('chart-link').textContent)&&q.some(x=>/Course Handicap/.test(x)));
 ok('every FAQ answer ≤ 60 words (seo suite rule; v21: the 3 PO-pinned answers excepted) and the new answers are plain, sourced text',[...h.d.querySelectorAll('.gc-faq-item')].every(it=>/^(What is a Daily Handicap chart\?|Where do I find my club's Daily Handicap lookup chart\?|How do I get a golf handicap in Australia\?)$/.test(it.querySelector('h3').textContent.trim())||it.querySelector('p').textContent.trim().split(/\s+/).length<=60));
 ok('the DH worked-example arithmetic in the chart paragraph is right',(()=>{const a=14.2*135/113,b=a+1.4,c=b*0.93,d=c*0.9986;return a.toFixed(3)==='16.965'&&b.toFixed(3)==='18.365'&&c.toFixed(3)==='17.079'&&d.toFixed(3)==='17.055'&&Math.round(d)===17;})());}

// ---- HI: GA Handicap title, best-8-of-20 example, bridge to DH and the way back ----
{const h=boot(HI,{url:'https://golfcalculators.com/handicap-calculator'});const G=h.w.GCHandicap;
 const scores=[88,92,85,90,95,87,91,84,89,93,86,94,90,88,97,85,91,87,92,89];const c=G.calc(scores.map(s=>({s,cr:71.3,sl:129})));
 const L=h.d.querySelector('.gc-learn').textContent.replace(/\s+/g,' ');
 const list=c.diffs.map(x=>x.toFixed(1)).join(', ');
 ok('best-8-of-20 example: the 20 differentials printed are exactly the engine\'s',L.includes(list),list);
 const low=c.counting.map(i=>c.diffs[i]).sort((a,b)=>a-b);
 ok('best-8-of-20 example: the engine keeps 8, they are 11.1, 12.0, 12.0, 12.9, 13.8, 13.8, 14.6, 14.6, sum 104.8, ÷ 8 = 13.1, and the page says so',c.count===8&&low.map(x=>x.toFixed(1)).join(', ')==='11.1, 12.0, 12.0, 12.9, 13.8, 13.8, 14.6, 14.6'&&Math.abs(low.reduce((a,b)=>a+b,0)-104.8)<1e-9&&G.fmt(c.index)==='13.1'&&L.includes('11.1, 12.0, 12.0, 12.9, 13.8, 13.8, 14.6 and 14.6')&&/104\.8 ÷ 8 = 13\.1/.test(L)&&/estimate for this player is 13\.1/.test(L),`${c.count} ${low.join()} ${G.fmt(c.index)}`);
 ok('the existing 8-round worked example is unchanged (16.9)',/GA Handicap estimate 16\.9/.test(L));
 // bridge
 h.$('paste')&&0;h.set('paste','18.1 20.8 16.4 18.1 21.6 17.3 21.8 23.6');h.$('btn-paste').click();
 const b=h.$('bridge');ok('bridge: "Now get your Daily Handicap for today\'s course" with the index in the URL (?ga=16.9&from=handicap)',!b.hidden&&/Now get your Daily Handicap for today's course/.test(b.textContent)&&b.getAttribute('href')==='/daily-handicap?ga=16.9&from=handicap',b.getAttribute('href'));
 ok('the How section\'s Daily Handicap link carries the index too',[...h.d.querySelectorAll('.gc-learn a[href^="/daily-handicap"]')].every(a=>a.getAttribute('href')==='/daily-handicap?ga=16.9&from=handicap'));
 // DH side
 const d=mk('?ga=16.9&from=handicap');
 ok('DH prefills the GA Handicap from the URL and says where it came from, with a link back',d.$('ga').value==='16.9'&&!d.$('hi-back').hidden&&d.$('hi-back-ga').textContent==='16.9'&&d.$('hi-back').querySelector('a').getAttribute('href')==='/handicap-calculator'&&/Back to the GA Handicap calculator/.test(d.$('hi-back').textContent));
 const d2=mk('?ga=%2B2.5&from=handicap');ok('a plus index (+2.5) prefills as +2.5',d2.$('ga').value==='+2.5'&&d2.$('hi-back-ga').textContent==='+2.5');
 const d3=mk();ok('plain DH visit: no "from" note; the always-on "No GA Handicap yet?" link back stays',d3.$('hi-back').hidden&&!!d3.$('hi-link').querySelector('a[href="/handicap-calculator"]'));
 const d4=mk('?ga=%3Cb%3E&from=handicap');ok('hostile ga value in the URL: ignored, nothing injected',d4.$('ga').value===''&&!d4.d.querySelector('#hi-back b'));
 const d5=mk('?ga=16.9&from=handicap');d5.set('slope','128');d5.set('scratch','71');d5.set('par','72');
 ok('end to end: index 16.9 + 128/71/72 gives the same Daily Handicap as typing it',d5.$('dailyOut').textContent===(()=>{const k=mk();k.set('ga','16.9');k.set('slope','128');k.set('scratch','71');k.set('par','72');return k.$('dailyOut').textContent;})());}

// ---- Skins / Stableford: how-it-works, worked example, FAQ-style headings ----
const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
for(const [p,F,hid,head,must] of [['skins',SK,'skins-who-pays-who',/^Skins: who pays who\?$/,[/\$5 × \(4 × 3 − 18\) = −\$30\.00/,/Blake pays Drew \$90\.00, Casey pays Drew \$50\.00 and Alex pays Drew \$30\.00/,/3 skins are still carrying/]],['stableford',SF,'stableford-countback',/^Stableford countback: how are ties split\?$/,[/Mel wins on countback: 20 v 18 on holes 10–18/,/Mel 37, Sam 37, Jo 33 and Al 32/]]]){
  const h=boot(F,{url:`https://golfcalculators.com/${p}`});const H=h.$(hid);const sec=[];for(let e=H;e&&!(e!==H&&/^H2$/.test(e.tagName));e=e.nextElementSibling)sec.push(e);
  const w=words(sec.map(e=>e.textContent).join(' '));
  ok(`${p}: FAQ-style H2 "${H&&H.textContent}" below the tool, inside .gc-learn`,!!H&&H.tagName==='H2'&&head.test(H.textContent)&&!!H.closest('.gc-learn'));
  ok(`${p}: 300–500 words of visible how-it-works plus a worked example (${w} words)`,w>=300&&w<=500,String(w));
  const t=sec.map(e=>e.textContent).join(' ').replace(/\s+/g,' ');ok(`${p}: the worked example uses the calculator's own anchors`,must.every(r=>r.test(t)));
  ok(`${p}: the section is plain visible text (no hidden attribute, not sr-only) and sits after the calculator screens`,!sec.some(e=>e.hidden||e.closest('[hidden]'))&&(h.$('scr-setup')?h.$('scr-setup').compareDocumentPosition(H)&4:true));}
{// skins numbers against the page's own engine
    const bal=(sk,tot)=>sk.map(s=>5*(4*s-tot));
  ok('skins text: −30/−90/−50/+170 follows the page formula for skins 3/0/2/13 (18 won) and the example keeps −75/−75/−35/+185 (15 won)',bal([3,0,2,13],18).join()==='-30,-90,-50,170'&&bal([0,0,2,13],15).join()==='-75,-75,-35,185');
  ok('skins text matches the engine fixtures kept by v14-skins-fixture (3/0/2/13 → −30/−90/−50/+170)',/skins 3 \/ 0 \/ 2 \/ 13/.test(fs.readFileSync(path.join(SITE,'tests/suites/v14-skins-fixture.js'),'utf8').replace(/'/g,' ')));}

// ---- (4) internal links: home tiles + every calculator footer ----
{const calcs=['skins','stableford','daily-handicap','handicap-calculator','scramble-handicap-calculator','match-play-handicap-calculator','nassau-calculator','wolf-golf-calculator','index'];
 for(const p of calcs){const s=rd(p+'.html');const foot=s.slice(s.indexOf('<footer class="gc-footer">'));const links=[...foot.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>[m[1],m[2]]);
  const dh=links.find(l=>l[0]==='/daily-handicap'),hi=links.find(l=>l[0]==='/handicap-calculator');
  ok(`${p}: footer links to ${p==='daily-handicap'?'':'Daily Handicap and '}${p==='handicap-calculator'?'':'GA Handicap'} with descriptive anchor text`,(p==='daily-handicap'||(dh&&/Daily Handicap calculator and chart/.test(dh[1])))&&(p==='handicap-calculator'||(hi&&/GA Handicap calculator/.test(hi[1]))),JSON.stringify(links.slice(0,3)));}
 const idx=rd('index.html');
 ok('home: tiles for Daily Handicap and Handicap Index exist with descriptive text',/<a [^>]*href="\/daily-handicap"[^>]*>[\s\S]{0,200}Daily Handicap/.test(idx)&&/<a [^>]*href="\/handicap-calculator"[^>]*>[\s\S]{0,200}(Handicap Index|GA Handicap)/.test(idx));}

// ---- (e/g) OG card + sitemap present ----
{const png=fs.readFileSync(path.join(SITE,'og/daily-handicap.png'));ok('og/daily-handicap.png: PNG 1200×630 ≤ 300 KB',png.slice(0,8).toString('hex')==='89504e470d0a1a0a'&&png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<=300*1024,String(png.length));
 const dh=rd('daily-handicap.html');ok('DH og:image is the chart card and has alt text; twitter card is summary_large_image',/og:image" content="https:\/\/golfcalculators\.com\/og\/daily-handicap\.png"/.test(dh)&&/og:image:alt" content="Daily Handicap Chart:/.test(dh)&&/twitter:card" content="summary_large_image"/.test(dh));
 const pj=JSON.parse(rd('tools/og-images/pages.json')).find(p=>p.page==='daily-handicap');ok('the OG card is rendered by the existing template (pages.json entry "Daily Handicap Chart")',pj&&pj.title==='Daily Handicap Chart');}
process.exitCode=report('v17-search')?1:0;
