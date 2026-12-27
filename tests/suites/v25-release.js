// v25 release acceptance (spec "v25-release.js": 1.1-1.3, 2.1-2.4, 3f.1-3f.3, D.1). G.1-G.14 are in v25-golfer-invariants.js.
const {JSDOM}=require('jsdom');const {execFileSync}=require('child_process');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const V26=fs.existsSync(path.join(__dirname,'v26-release.js')); // v26 changes the #if-i-shoot copy and dates again
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8'),doc=n=>new JSDOM(rd(n)).window.document;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const tick=(ms=40)=>new Promise(r=>setTimeout(r,ms));
const git=(...a)=>{try{return execFileSync('git',['-C',SITE,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch(e){return null;}};
const BASE='57d37d6';
const order=(h,ids)=>{const pos=ids.map(id=>{const m=new RegExp('id="'+id+'"').exec(h);return m?m.index:-1;});return pos.every((p,i)=>p>=0&&(i===0||p>pos[i-1]));};
const NEW='Handicap by score: if I shoot 80, 90 or 100 →';
// ---------- Item 1 ----------
{const h=rd('handicap-calculator.html'),d=doc('handicap-calculator.html');
 const q=h.indexOf('id="hi-quick"'),t=h.indexOf('id="if-i-shoot"'),e=h.indexOf('id="entry"'),l=h.indexOf('class="hi-lede hi-own"');
 ok('1.1 HI order: #hi-quick < #if-i-shoot < #entry, and #if-i-shoot after p.hi-lede',q>=0&&q<t&&t<e&&l<t,[q,l,t,e].join('/'));
 ok('1.1 exactly one #if-i-shoot',d.querySelectorAll('#if-i-shoot').length===1);
 ok('1.1 #if-i-shoot visible on shared views (no hi-own class)',!d.getElementById('if-i-shoot').classList.contains('hi-own'));
 ok('1.1 h2 text unchanged',txt(d.getElementById('if-i-shoot-h'))==='What is my handicap if I shoot 80, 90 or 100?',txt(d.getElementById('if-i-shoot-h')));
 const rows=[...d.querySelectorAll('#hi-shoot-body tr')];
 const val=id=>{const r=d.getElementById(id);return r?txt(r.children[2]):null;};
 ok('1.1 12 rows shoot-70 … shoot-120; 80 → 7.2, 90 → 16.3, 100 → 25.3, 104 → 28.9',rows.length===12&&val('shoot-80')==='7.2'&&val('shoot-90')==='16.3'&&val('shoot-100')==='25.3'&&val('shoot-104')==='28.9',rows.length);
 const old=git('show',BASE+':handicap-calculator.html');
 if(old){const o=new JSDOM(old).window.document;
  ok('1.1 #if-i-shoot contents unchanged from 57d37d6'+(V26?' (v26: apart from "above" → "below" in the closing sentence)':''),o.getElementById('if-i-shoot').innerHTML===(V26?d.getElementById('if-i-shoot').innerHTML.split('use the calculator below with your own scores.').join('use the calculator above with your own scores.'):d.getElementById('if-i-shoot').innerHTML));
  const tm=x=>[(x.match(/<title>[^<]*<\/title>/)||[])[0],(x.match(/<meta name="description"[^>]*>/)||[])[0],(x.match(/<h1[^>]*>[\s\S]*?<\/h1>/)||[])[0],(x.match(/<p[^>]*id="hi-quick"[\s\S]*?<\/p>/)||[])[0]].join('\n');
  ok('1.3 HI title, meta, h1 and #hi-quick unchanged from 57d37d6',tm(old)===tm(h));}
 ok('1.3 HI title "GA Handicap Calculator AU | What If I Shoot 80, 90 or 100?"',d.title==='GA Handicap Calculator AU | What If I Shoot 80, 90 or 100?',d.title);}
{const hi=doc('index.html'),mp=doc('match-play-handicap-calculator.html');
 const a=hi.querySelector('#lp-hcp a[href="/handicap-calculator#if-i-shoot"]'),b=mp.querySelector('.gc-next a[href="/handicap-calculator#if-i-shoot"]');
 ok('1.2 home #lp-hcp link text = new text, href unchanged',!!a&&txt(a)===NEW,a&&txt(a));
 ok('1.2 Match Play .gc-next link text = new text (in <strong>), href unchanged',!!b&&txt(b)===NEW&&!!b.querySelector('strong'),b&&txt(b));
 const all=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')).filter(n=>rd(n).includes("What's my handicap if I shoot 100? →"));
 ok('1.2 the old link text appears nowhere',all.length===0,all.join());}
// ---------- Item 2 ----------
{const h=rd('daily-handicap.html'),d=doc('daily-handicap.html');
 ok('2.1 DH order: #result < #gc-nl-card < #gc-gear < #dh-table < #chart',order(h,['result','gc-nl-card','gc-gear','dh-table','chart']));
 ok('2.1 one #gc-nl-card, one #gc-gear; card hidden on load',d.querySelectorAll('#gc-nl-card').length===1&&d.querySelectorAll('#gc-gear').length===1&&d.getElementById('gc-nl-card').hidden);
 ok('2.3 #dh-table contains the trust sentence',txt(d.getElementById('dh-table')).includes("This handicap lookup chart uses Golf Australia's formula, including the 0.93 Multiplier and the Consistency Factor."));
 const old=git('show',BASE+':daily-handicap.html');
 const grab=(x,re)=>(x.match(re)||[])[0];
 const held=x=>[grab(x,/<title>[^<]*<\/title>/),grab(x,/<meta name="description"[^>]*>/),grab(x,/<meta property="og:[^>]*>/),grab(x,/<h1[^>]*>[\s\S]*?<\/h1>/),grab(x,/<p[^>]*id="dh-quick"[\s\S]*?<\/p>/),
   [...x.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.stringify((JSON.parse(m[1])['@graph']||[]).filter(g=>g['@type']==='FAQPage'))).join(),
   [...x.matchAll(/<div class="gc-faq-item">[\s\S]*?<\/div>/g)].map(m=>m[0]).join(),
   (x.match(/function calculate\([\s\S]*?\n\}/)||[''])[0],(x.match(/function dhCalc\([\s\S]*?\n\}/)||[''])[0]].join('\n');
 if(old)ok('2.4 DH title, meta, OG, h1, #dh-quick, FAQ (visible + JSON-LD) and formula byte-identical to 57d37d6',held(old)===held(h));
 else ok('2.4 (shallow clone: 57d37d6 not present) DH title held',/<title>Daily Handicap Calculator Australia &amp; Lookup Chart \(2026\)<\/title>/.test(h));}
(async()=>{
{const h=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap'});await tick();
 h.$('dh-example').click();await tick();
 const men=txt(h.$('dailyOut')),shown=h.$('result').style.display;
 h.set('gender','women');const women=txt(h.$('dailyOut'));
 ok('2.4 Load example still gives men 14, women 15',men==='14'&&women==='15'&&shown==='block',men+'/'+women);}
{const h=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap'});await tick();
 const card=h.$('gc-nl-card');
 // real calculation: fill the form fields
 const ids=[...h.d.querySelectorAll('#dh-form input, form input')].map(e=>e.id).filter(Boolean);
 for(const [id,v] of [['ga','14.2'],['slope','128'],['scratch','71.4'],['par','72']])if(h.$(id))h.set(id,v);
 const btn=[...h.d.querySelectorAll('button')].find(b=>/calculate|work out/i.test(b.textContent)&&b.type!=='button'?true:/^(btn-calc|calc)/.test(b.id));
 if(btn)btn.click();
 await tick(60);
 const shown=h.$('result')&&h.$('result').style.display!=='none';
 ok('2.2 after a real calculation the newsletter card can show and sits above #dh-table',shown&&!card.hidden&&!!(card.compareDocumentPosition(h.$('dh-table'))&4),`result shown=${shown} card hidden=${card.hidden} ids=${ids.join(',')}`);}
// ---------- 3f feedback ----------
for(const n of ['nines-calculator.html','wolf-golf-calculator.html','las-vegas-golf-calculator.html','nassau-calculator.html','match-play-handicap-calculator.html','4bbb-handicap-calculator.html','handicap-calculator.html','scramble-handicap-calculator.html','ambrose-handicap-calculator.html']){
 const f=doc(n).getElementById('fb-after');
 ok(`3f.1 ${n}: #fb-after has no owner-only class (/-own$/)`,!!f&&![...f.classList].some(c=>/-own$/.test(c)),f&&f.className);}
for(const [n,ui] of [['nines-calculator.html','GCNinesUI'],['nassau-calculator.html','GCNassauUI']]){
 const h=boot(path.join(SITE,n),{url:'https://golfcalculators.com/'+n.replace('.html','')});await tick();
 h.$('btn-example').click();await tick();
 const link=await h.w[ui].link();
 const v=boot(path.join(SITE,n),{url:link});await tick(120);
 const f=v.$('fb-after');
 const hiddenByOwn=[...f.classList].some(c=>{const m=/^(\w+)-own$/.exec(c);return m&&v.d.documentElement.classList.contains(m[1]+'-view');});
 ok(`3f.2 ${n}: shared result view shows #fb-after (not hidden by an owner-only class)`,v.w[ui].view()!==null&&!!f&&!hiddenByOwn&&!f.hidden,f&&f.className);}
{const d=doc('golf-trip-settle-up.html'),f=d.getElementById('fb-after'),r=d.getElementById('tr-result');
 ok('3f.3 trip page: #fb-after inside #tr-result, links /feedback?from=golf-trip-settle-up, no tr-own class',!!f&&!!r&&r.contains(f)&&r.lastElementChild===f&&f.querySelector('a').getAttribute('href')==='/feedback?from=golf-trip-settle-up'&&!f.classList.contains('tr-own'));}
// ---------- D.1 dates ----------
{const sm=rd('sitemap.xml'),LM=new Map([...sm.matchAll(/<loc>https:\/\/golfcalculators\.com([^<]*)<\/loc><lastmod>([^<]+)</g)].map(m=>[m[1],m[2]]));
 const changed=['/handicap-calculator','/match-play-handicap-calculator','/daily-handicap','/nines-calculator','/wolf-golf-calculator','/las-vegas-golf-calculator','/nassau-calculator','/4bbb-handicap-calculator','/golf-trip-settle-up','/scramble-handicap-calculator','/ambrose-handicap-calculator'];
 if(!V26)ok('D.1 content-changed pages have sitemap lastmod 2026-12-25',changed.every(u=>LM.get(u)==='2026-12-25')&&LM.get('/')==='2026-12-25',changed.filter(u=>LM.get(u)!=='2026-12-25').join());
 const mism=[];
 for(const n of fs.readdirSync(SITE).filter(n=>n.endsWith('.html'))){const h=rd(n);const dm=(h.match(/"dateModified": "(\d{4}-\d{2}-\d{2})"/)||[])[1];if(!dm)continue;
  const c=h.match(/<link rel="canonical" href="https:\/\/golfcalculators\.com([^"]*)"/);if(!c||!LM.has(c[1]))continue;if(LM.get(c[1])!==dm)mism.push(n+' '+dm+'/'+LM.get(c[1]));}
 ok('D.1 dateModified equals sitemap lastmod on every page that has one',mism.length===0,mism.join());
 const base=git('show',BASE+':sitemap.xml');
 if(base){const B=new Map([...base.matchAll(/<loc>https:\/\/golfcalculators\.com([^<]*)<\/loc><lastmod>([^<]+)</g)].map(m=>[m[1],m[2]]));
  const untouched=[...B].filter(([u])=>!changed.includes(u)&&u!=='/');
  if(!V26)ok('D.1 untouched pages keep their 57d37d6 sitemap lastmod',untouched.every(([u,v])=>LM.get(u)===v),untouched.filter(([u,v])=>LM.get(u)!==v).map(x=>x[0]).join());
  const bad=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')).filter(n=>{const c=rd(n).match(/<link rel="canonical" href="https:\/\/golfcalculators\.com([^"]*)"/);if(!c||changed.includes(c[1]))return false;
   const o=git('show',BASE+':'+n);return o&&(o.match(/"dateModified": "[^"]*"/)||[])[0]!==(rd(n).match(/"dateModified": "[^"]*"/)||[])[0];});
  if(!V26)ok('D.1 untouched pages keep their 57d37d6 JSON-LD dateModified',bad.length===0,bad.join());}
 let c=0;try{execFileSync('node',[path.join(SITE,'tools/seo/build.js'),'--check'],{stdio:'ignore'});}catch(e){c=e.status;}
 ok('D.1 node tools/seo/build.js --check is clean',c===0);
 const subs=git('log','--format=%s',BASE+'..HEAD');
 if(subs!==null){const bad=subs.split('\n').filter(Boolean).filter(s=>!/^v25\b|^v26\b|^inline sync:|^Merge pull request #\d+ from russisaac\/v25-release$/.test(s));
  ok('D.1 every commit since 57d37d6 starts with "v25" or "inline sync:"',bad.length===0,bad.join(' | '));
  const sync=git('log','--format=%H','--grep=^inline sync:',BASE+'..HEAD').split('\n').filter(Boolean);
  ok('D.1 the gc.css sync is its own "inline sync:" commit touching only .html pages',sync.length>=1&&sync.every(x=>git('show','--name-only','--format=',x).split('\n').filter(Boolean).every(f=>f.endsWith('.html'))));}}
process.exitCode=report('v25-release')?1:0;
})().catch(e=>{console.log('FAIL  suite crashed: '+(e&&e.stack||e));process.exitCode=1;});
