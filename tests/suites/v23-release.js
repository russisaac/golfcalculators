// v23 Items 2, 3 and 4 (spec test numbers 2.1-2.5, 3.1-3.5, 4.1-4.3, 4.5). 2.6 = every other suite; 3.5 Lighthouse CLS and
// 4.4 (--browser --ci twice, hadRecentInput) run in tests/lib/browser-checks.js. Item 1 is tests/suites/v23-foursomes.js.
const {JSDOM}=require('jsdom');const {execFileSync}=require('child_process');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
if(!fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))){console.log('SKIP  not the v23 release');process.exit(0);}
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8'),doc=n=>new JSDOM(rd(n)).window.document;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const meta=d=>d.querySelector('meta[name=description]').getAttribute('content');
const faqQ=d=>[...d.querySelectorAll('.gc-faq-item h3')].map(txt);
const ldFaq=d=>JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='FAQPage').mainEntity;
function locale(w,lang,tz){Object.defineProperty(w.navigator,'language',{value:lang,configurable:true});const I=w.Intl;w.Intl=Object.assign(Object.create(I),{DateTimeFormat:function(){return {resolvedOptions:()=>({timeZone:tz})};}});}
const evs=h=>[...(h.w.dataLayer||[])].map(a=>[...a]).filter(a=>a[0]==='event');
// ---------- Item 2 ----------
{const d=doc('handicap-calculator.html');
 ok('2.1 HI <title> exact',d.title==='GA Handicap Calculator AU | What If I Shoot 80, 90 or 100?',d.title);
 ok('2.1 HI meta exact (146)',meta(d)==="What's my handicap if I shoot 80, 90 or 100? See the table, then get your GA Handicap (WHS Index) from your best 8 of 20 rounds. Free, Australian."&&meta(d).length===146);
 const rows=[...d.querySelectorAll('#hi-shoot-body tr')];
 ok('2.1 served table: 12 rows 70-120, each id="shoot-N", incl. shoot-70 and shoot-100',rows.length===12&&rows.map(r=>r.id).join()==='shoot-70,shoot-75,shoot-80,shoot-85,shoot-90,shoot-95,shoot-100,shoot-104,shoot-105,shoot-110,shoot-115,shoot-120',rows.map(r=>r.id).join());
 const v=id=>txt(d.querySelector('#'+id+' td'));
 ok('2.1 80, 90 and 100 still read 7.2, 16.3 and 25.3; 70 reads +1.8',v('shoot-80')==='7.2'&&v('shoot-90')==='16.3'&&v('shoot-100')==='25.3'&&v('shoot-70')==='+1.8',[v('shoot-70'),v('shoot-80'),v('shoot-90'),v('shoot-100')].join('/'));
 const q=faqQ(d),l=ldFaq(d).map(x=>x.name);
 ok('2.2 HI FAQ (visible and FAQPage) has "What is my handicap if I shoot 100?" and "…shoot 80?"; removed questions gone',['What is my handicap if I shoot 100?','What is my handicap if I shoot 80?'].every(x=>q.includes(x)&&l.includes(x))&&!q.includes('What is the highest handicap?')&&!q.includes('What is an adjusted gross score?')&&JSON.stringify(q)===JSON.stringify(l));
 const a100=[...d.querySelectorAll('.gc-faq-item')].find(x=>/shoot 100\?/.test(txt(x.querySelector('h3'))));
 ok('2.2 the shoot-100 answer reads the table row (25.3)',!!a100&&/25\.3/.test(txt(a100)));}
for(const n of ['index.html','match-play-handicap-calculator.html'])ok(`2.3 ${n} contains href="/handicap-calculator#if-i-shoot"`,rd(n).includes('href="/handicap-calculator#if-i-shoot"'));
{const d=doc('daily-handicap.html');
 ok('2.4 DH #chart-h = "Free Daily Handicap lookup chart for your tees (printable)"',txt(d.getElementById('chart-h'))==='Free Daily Handicap lookup chart for your tees (printable)');
 ok('2.4 DH FAQ has "How do I look up my Daily Handicap?" (visible and JSON-LD)',faqQ(d).includes('How do I look up my Daily Handicap?')&&ldFaq(d).some(x=>x.name==='How do I look up my Daily Handicap?'));
 const H=rd('daily-handicap.html'),T='<title>Daily Handicap Calculator Australia &amp; Lookup Chart (2026)</title>',M='<meta name="description" content="Work out your Golf Australia Daily Handicap and print a free lookup chart for any tees. 2026 formula: (GA × Slope ÷ 113 + Scratch − Par) × 0.93.">';
 let base=null;try{base=execFileSync('git',['-C',SITE,'show','e925e80:daily-handicap.html'],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch(e){} // shallow clone: the strings below are e925e80's
 ok('2.4 DH <title> and meta byte-identical to e925e80'+(base?'':' (shallow clone: against the recorded e925e80 strings)'),H.includes(T)&&H.includes(M)&&(!base||(base.includes(T)&&base.includes(M))));
 const w=faqQ(d).length;ok('2.4 DH FAQ count unchanged (14): the PCC question made way',w===14&&!faqQ(d).includes('Does PCC change my Daily Handicap?'),w);
 ok('2.4 "Where do I find my club\'s…" answer says the chart here is free and printable',/free, printable chart on this page/.test(txt([...d.querySelectorAll('.gc-faq-item')].find(x=>/Where do I find my club/.test(txt(x))))));}
{const d=doc('ambrose-handicap-calculator.html'),q=d.getElementById('am-quick');
 ok('2.5 Ambrose <title> = "Ambrose Handicap Calculator Australia | 2, 3 & 4 Person"',d.title==='Ambrose Handicap Calculator Australia | 2, 3 & 4 Person');
 ok('2.5 served #am-quick (no JS) says "divide by 8", directly after the title row',!!q&&/divide by 8/.test(q.textContent)&&q.previousElementSibling.classList.contains('sc-title'));
 const h=boot(path.join(SITE,'ambrose-handicap-calculator.html'),{url:'https://golfcalculators.com/ambrose-handicap-calculator'}),E=h.w.GCScramble;
 const four=E.team([10,15,28,38].map(ch=>({name:'',ch})),'ambrose'),two=E.team([12,19].map(ch=>({name:'',ch})),'ambrose'),three=E.team([10,15,20].map(ch=>({name:'',ch})),'ambrose');
 ok('2.5 am-quick figures agree with the engine: ÷ 8 / 6 / 4 and 25/20/15/10, 35/15',four.div===8&&three.div===6&&two.div===4&&E.USGA[4].join('/')==='25/20/15/10'&&E.USGA[2].join('/')==='35/15'&&/25\/20\/15\/10%/.test(q.textContent)&&/35\/15%/.test(q.textContent));}
// ---------- Item 3 ----------
const REF={'daily-handicap.html':'daily-handicap','handicap-calculator.html':'handicap','ambrose-handicap-calculator.html':'ambrose','foursomes-handicap-calculator.html':'foursomes'};
const aff=JSON.parse(rd('affiliates.json'));
for(const [n,tool] of Object.entries(REF)){const d=doc(n),g=d.querySelectorAll('#gc-gear'),a=[...d.querySelectorAll('#gc-gear a[data-aff]')];
  ok(`3.1 ${n}: served #gc-gear (no JS) with 2-3 a[data-aff], rel "sponsored nofollow noopener", target _blank, the disclosure line`,g.length===1&&!g[0].hidden&&a.length>=2&&a.length<=3&&a.every(x=>x.getAttribute('rel')==='sponsored nofollow noopener'&&x.target==='_blank')&&/We may earn a commission from links on this page\./.test(g[0].textContent));
  ok(`3.1 ${n}: the served links are affiliates.json's ${tool} items, US default (amazon.com, tag=golfcalc-20, data-store us, data-tool ${tool})`,JSON.stringify(a.map(x=>x.dataset.aff))===JSON.stringify(aff.tools[tool].slice(0,3))&&a.every(x=>x.href===aff.items.find(i=>i.id===x.dataset.aff).url.us&&x.dataset.store==='us'&&x.dataset.tool===tool));
  const all=[...d.body.querySelectorAll('*')],faq=d.getElementById('faq-h'),gi=all.indexOf(g[0]);
  ok(`3.1 ${n}: block sits below the tool and above the FAQ, never between inputs and result`,gi>all.indexOf(d.getElementById(n==='daily-handicap.html'?'result':'hero'))&&gi<all.indexOf(faq)&&gi>all.indexOf(d.getElementById(n==='daily-handicap.html'?'dh-form':'entry')));
  for(const [who,lang,tz,host,tag,store] of [['AU (en-AU)','en-AU','UTC','www.amazon.com.au','golfcalc-22','au'],['AU (Australia/Sydney)','en-US','Australia/Sydney','www.amazon.com.au','golfcalc-22','au'],['US','en-US','America/Chicago','www.amazon.com','golfcalc-20','us']]){
    const h=boot(path.join(SITE,n),{url:'https://golfcalculators.com/'+n.replace('.html',''),beforeParse(w){locale(w,lang,tz);}});
    const x=[...h.d.querySelectorAll('#gc-gear a[data-aff]')];
    ok(`3.2 ${n} ${who}: after load every gear href is ${host} tag=${tag}, data-store ${store}; text and count unchanged`,x.length===a.length&&x.every((y,i)=>y.href.startsWith('https://'+host+'/')&&new URL(y.href).searchParams.get('tag')===tag&&y.dataset.store===store&&txt(y)===txt(a[i])));
    if(store==='au'||n==='daily-handicap.html'){x[0].addEventListener('click',e=>e.preventDefault());const b=evs(h).length;x[0].click();const last=evs(h).pop();
      ok(`3.4 ${n} ${who}: a gear click fires affiliate_click {tool:"${tool}", item, store:"${store}"} once`,evs(h).length===b+1&&JSON.stringify(last)===JSON.stringify(['event','affiliate_click',{tool,item:x[0].dataset.aff,store}]),JSON.stringify(last));}}}
{const h=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap',beforeParse(w){locale(w,'en-AU','Australia/Sydney');}});
 h.set('ga','12.4');h.set('slope','131');h.set('scratch','70.5');h.set('par','72');h.w.GCGrow.result('daily-handicap');h.w.GCGrow.gear('daily-handicap');
 const links=[...h.d.querySelectorAll('a[data-aff]')].map(a=>a.dataset.aff);
 ok('3.3 DH after calculating: exactly one #gc-gear and no duplicate links (result() and gear() never redraw it)',h.d.querySelectorAll('#gc-gear').length===1&&h.d.querySelectorAll('.gc-gear-list').length===1&&links.length===new Set(links).size&&links.length===aff.tools['daily-handicap'].length&&/\d/.test(txt(h.$('result'))));
 const all=[...h.d.body.querySelectorAll('*')];
 ok('3.5 DH DOM order: #gc-gear after #dh-form and before #faq-h',all.indexOf(h.$('gc-gear'))>all.indexOf(h.$('dh-form'))&&all.indexOf(h.$('gc-gear'))<all.indexOf(h.$('faq-h')));}
{let c=0;try{execFileSync('node',[path.join(SITE,'tools/seo/build.js'),'--check'],{stdio:'ignore'});}catch(e){c=e.status;}
 ok('3 drift: the served gear blocks are written by tools/seo/build.js from affiliates.json and --check is clean',c===0&&/gearHtml\(GEAR\[p\.page\]\)/.test(rd('tools/seo/build.js')));}
{const other=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')&&!REF[n]&&/id="gc-gear"/.test(rd(n)));
 ok('3 other calculator pages keep the result-gated, empty, hidden slot',other.length>=8&&other.every(n=>{const g=doc(n).getElementById('gc-gear');return g.hidden&&!g.children.length&&!g.hasAttribute('data-static');}),other.join());}
// ---------- Item 4 ----------
{const d=doc('index.html');
 ok('4.1 home meta = the spec string (155), no "Thirteen" anywhere on home',meta(d)==='14 free golf calculators: Daily Handicap, Ambrose, foursomes, 4BBB, Stableford, skins, matchplay, Nassau, Wolf, Vegas, Nines, scramble, GA Handicap, trips.'&&meta(d).length===155&&!/Thirteen/i.test(rd('index.html')));
 const U=['/daily-handicap','/ambrose-handicap-calculator','/foursomes-handicap-calculator','/4bbb-handicap-calculator','/stableford','/skins','/match-play-handicap-calculator','/nassau-calculator','/wolf-golf-calculator','/las-vegas-golf-calculator','/nines-calculator','/scramble-handicap-calculator','/handicap-calculator','/golf-trip-settle-up'];
 ok('4.2 home links to all 14 tool URLs',U.every(u=>d.querySelector(`main a[href="${u}"]`)),U.filter(u=>!d.querySelector(`main a[href="${u}"]`)).join());
 const cards=[...d.querySelectorAll('.lp-cards a')].map(a=>a.getAttribute('href')).concat([d.querySelector('#lp-cta')&&d.querySelector('#lp-cta').getAttribute('href')]);
 ok('4.2 each of the 14 tools has exactly one tool card (13 cards + the Skins hero button)',U.every(u=>cards.filter(c=>c===u).length===1)&&cards.length===14,cards.join());
 const c=[...d.querySelectorAll('.lp-cards a')].map(a=>a.getAttribute('href')),i=c.indexOf('/foursomes-handicap-calculator');
 ok('4.2 the Foursomes card sits next to Ambrose',i>0&&c[i-1]==='/ambrose-handicap-calculator');}
{const F=path.join(SITE,'golf-trip-settle-up.html'),URL0='https://golfcalculators.com/golf-trip-settle-up',P=['A','B','C','D','E','F'];
 const e=[0,1,2,3,4,5].map(k=>['x'+k,5,k,1000+100*k,63]);
 const good={v:1,c:'AUD',p:P,e,g:[]};
 const bad=[['a 7th-player split mask',o=>{o.e[5][4]=127;}],['a payer out of range',o=>{o.e[5][2]=9;}],['a negative amount',o=>{o.e[2][3]=-5;}],['a string amount',o=>{o.e[0][3]='10';}],['an unknown currency',o=>{o.c='XYZ';}]];
 const pre=html=>html.replace(/<script>(?:(?!<\/script>)[\s\S])*window\.GCTrip =[\s\S]*?<\/script>/,''); // the page without the main script = the pre-list alone
 const rows=(file,st)=>{const h=boot(file,{url:URL0,storage:{gc_trip_v1:JSON.stringify(st)},beforeParse(w){w.gcTrack=null;}});return h.d.querySelectorAll('#tr-players li').length;};
 const tmp=path.join(require('os').tmpdir(),'v23-trip-pre.html');const H=rd('golf-trip-settle-up.html'),Hp=pre(H);fs.writeFileSync(tmp,Hp);
 ok('4.3 setup: the pre-list-only page has no main script but keeps the pre-list',Hp.length<H.length&&!/window\.GCTrip =/.test(Hp)&&/window\.GCTripValid = validState/.test(Hp));
 ok('4.3 a valid 6-player, 6-expense trip: pre-list 6 rows, main 6 rows',rows(tmp,good)===6&&rows(F,good)===6);
 for(const [what,mut] of bad){const o=JSON.parse(JSON.stringify(good));mut(o);const a=rows(tmp,o),b=rows(F,o);
   ok(`4.3 corrupted 6-expense gc_trip_v1 (${what}): the pre-list draws what the main script draws (${b}), no 6-to-4 jump`,a===b,`pre ${a}, main ${b}`);}
 ok('4.3 one validator: the main script calls the pre-list\'s window.GCTripValid',/function validState\(o\) \{ return window\.GCTripValid\(o\); \}/.test(H));
 fs.rmSync(tmp,{force:true});}
{const sm=rd('sitemap.xml'),n=(sm.match(/<url>/g)||[]).length;
 ok('4.5 sitemap.xml has 17 <url> entries, incl. /foursomes-handicap-calculator',n===17&&sm.includes('<loc>https://golfcalculators.com/foursomes-handicap-calculator</loc>'),n);
 let changed=null;try{changed=execFileSync('git',['-C',SITE,'diff','--name-only','e925e80','--','*.html'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).split('\n').filter(Boolean);}catch(e){}
 if(changed&&!require('fs').existsSync(__dirname+'/v24-release.js')){const L=new Map([...sm.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(m=>[m[1],m[2]]));
   const rel=[...L.values()].sort().pop(),content=changed.filter(f=>{let s='';try{s=execFileSync('git',['-C',SITE,'log','--format=%s','e925e80..HEAD','--',f],{encoding:'utf8'});}catch(e){}return s.split('\n').some(x=>x&&!x.startsWith('inline sync:'));});
   const urls=content.map(f=>{const m=rd(f).match(/<link rel="canonical" href="([^"]+)"/);return m&&L.has(m[1])?[f,L.get(m[1])]:null;}).filter(Boolean);
   ok(`4.5 every page changed in content since e925e80 has the release-date lastmod (${rel})`,urls.length>=6&&urls.every(([,d])=>d===rel),urls.map(x=>x.join(' ')).join(', '));}
 else if(changed)ok('4.5 (v24 branch: the v23 lastmod rule is superseded; v24-release checks the 4 touched pages and the untouched ones)',true);
 else if(!changed&&fs.existsSync(__dirname+'/v24-release.js'))ok('4.5 (v24 branch, shallow clone: superseded; v24-release checks the touched and untouched lastmods)',true);
 else ok('4.5 (shallow clone: e925e80 not present) newest lastmod is on the foursomes page',[...sm.matchAll(/<lastmod>([^<]+)</g)].map(m=>m[1]).sort().pop()===(sm.match(/foursomes-handicap-calculator<\/loc><lastmod>([^<]+)/)||[])[1]);}
process.exitCode=report('v23-release')?1:0;
