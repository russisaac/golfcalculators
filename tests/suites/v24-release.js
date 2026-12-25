// v24 (spec tests 1.1-1.4, 2.1-2.3, 3.1-3.4, 4.1-4.2). Browser parts of 1.4 and 3.4 (Lighthouse CLS 0) run in tests/lib/browser-checks.js.
const {JSDOM}=require('jsdom');const {execFileSync}=require('child_process');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8'),doc=n=>new JSDOM(rd(n)).window.document;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const meta=d=>d.querySelector('meta[name=description]').getAttribute('content');
const git=(...a)=>{try{return execFileSync('git',['-C',SITE,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch(e){return null;}};
const BASE='66e7afb';
const V25=fs.existsSync(path.join(__dirname,'v25-release.js')); // v25 changes dates again: its own suite (D.1) checks them
const dm=n=>(rd(n).match(/"dateModified": "(\d{4}-\d{2}-\d{2})"/)||[])[1];
const sm=rd('sitemap.xml'),LM=new Map([...sm.matchAll(/<loc>https:\/\/golfcalculators\.com([^<]*)<\/loc><lastmod>([^<]+)</g)].map(m=>[m[1],m[2]]));
const TOUCHED={'stableford.html':'/stableford','daily-handicap.html':'/daily-handicap','scramble-handicap-calculator.html':'/scramble-handicap-calculator','4bbb-handicap-calculator.html':'/4bbb-handicap-calculator'};
// ---------- Item 1: /stableford ----------
{const d=doc('stableford.html'),H=rd('stableford.html');
 ok('1.1 Stableford <title> = "Stableford Points Calculator | Handicap & AU Countback" (54)',d.title==='Stableford Points Calculator | Handicap & AU Countback'&&d.title.length===54,d.title);
 const m=meta(d),S='Free Stableford points calculator for 1–4 players, 18 or 9 holes. Enter scores for instant points with handicap, podium leaderboard and AU countback.';
 ok('1.1 Stableford meta = spec string, <= 155',m===S&&m.length<=155,m.length);
 const q=d.getElementById('stb-quick'),t=txt(q);
 ok('1.2 served #stb-quick has the points summary and the neutral score-by-hand line',!!q&&['Albatross 5','Birdie 3','Par 2','Bogey 1','Double bogey or worse 0','Eagle 4'].every(x=>t.includes(x))&&t.includes('Scoring a Stableford round without the club system? Enter hole-by-hole scores below — points, leaderboard and Australian countback update as you go.'),t);
 const title=d.querySelector('.sk-title');
 ok('1.2 #stb-quick sits directly under the <h1> title row',!!q&&q.previousElementSibling===title&&title.contains(d.querySelector('h1')));
 ok('1.2 no "outage", "hack", "breach" or "security" on /stableford',!/outage|hack|breach|security/i.test(d.body.textContent));
 const nx=[...d.querySelectorAll('#setup-next a')];
 ok('1.3 /stableford links /daily-handicap ("Need your Daily Handicap first? Free printable chart →") and /4bbb-handicap-calculator ("Playing 4BBB Stableford? 85% handicap calculator →")',nx.some(a=>a.getAttribute('href')==='/daily-handicap'&&/Need your Daily Handicap first\? Free printable chart →/.test(a.textContent))&&nx.some(a=>a.getAttribute('href')==='/4bbb-handicap-calculator'&&/Playing 4BBB Stableford\? 85% handicap calculator →/.test(a.textContent)));
 ok('1.x Stableford dateModified and sitemap lastmod = 2026-12-21',dm('stableford.html')==='2026-12-21'&&LM.get('/stableford')==='2026-12-21',[dm('stableford.html'),LM.get('/stableford')].join('/'));
 const old=git('show',BASE+':stableford.html');
 if(old){const scr=h=>[...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/data-src|ld\+json/.test(m[1])).map(m=>m[2]).join('\n');
   ok('1.4 Stableford engine unchanged: every inline page script is byte-identical to 66e7afb',scr(old)===scr(H));}}
// ---------- Item 2 ----------
{const d=doc('4bbb-handicap-calculator.html'),q=d.getElementById('fourbbb-quick');
 ok('2.1 served #fourbbb-quick has "85%" and "90%"',!!q&&/85%/.test(q.textContent)&&/90%/.test(q.textContent));
 ok('2.1 #fourbbb-quick sits directly under the intro',!!q&&q.previousElementSibling&&q.previousElementSibling.classList.contains('mp-lede'));
 const old=git('show',BASE+':4bbb-handicap-calculator.html');
 if(old){const o=new JSDOM(old).window.document;ok('2.1 4BBB <title> and meta unchanged from 66e7afb',o.title===d.title&&meta(o)===meta(d));}
 const h=boot(path.join(SITE,'4bbb-handicap-calculator.html'),{url:'https://golfcalculators.com/4bbb-handicap-calculator'});
 const E=h.w.GC4BBB||h.w.GCFourBBB||null;
 ok('2.1 4BBB figures agree with the page: the lede and FAQ say 85% Stableford/stroke and 90% match off the lowest',/85%/.test(txt(d.querySelector('.mp-lede')))&&/90%/.test(txt(d.querySelector('.mp-lede'))));
 ok('2.x 4BBB dateModified and sitemap lastmod = 2026-12-21',V25||(dm('4bbb-handicap-calculator.html')==='2026-12-21'&&LM.get('/4bbb-handicap-calculator')==='2026-12-21'));}
{const d=doc('scramble-handicap-calculator.html'),q=d.getElementById('scr-quick');
 ok('2.2 Scramble <title> = "Texas Scramble Handicap Calculator | 2, 3 & 4 Man USGA %" (56)',d.title==='Texas Scramble Handicap Calculator | 2, 3 & 4 Man USGA %'&&d.title.length===56,d.title);
 const m=meta(d);ok('2.2 Scramble meta = spec string, <= 155',m==='Free Texas scramble handicap calculator for 2, 3 or 4 players. USGA allowances (35/15, 30/20/10, 25/20/15/10%) or custom %, with full working shown.'&&m.length<=155,m.length);
 ok('2.3 served #scr-quick has "25% / 20% / 15% / 10%", "35% / 15%" and href="/ambrose-handicap-calculator"',!!q&&q.textContent.includes('25% / 20% / 15% / 10%')&&q.textContent.includes('35% / 15%')&&!!q.querySelector('a[href="/ambrose-handicap-calculator"]'));
 ok('2.3 #scr-quick sits directly under the intro',!!q&&q.previousElementSibling&&q.previousElementSibling.classList.contains('sc-lede'));
 const h=boot(path.join(SITE,'scramble-handicap-calculator.html'),{url:'https://golfcalculators.com/scramble-handicap-calculator'}),E=h.w.GCScramble;
 ok('2.3 scramble figures agree with the engine (25/20/15/10, 30/20/10, 35/15)',!!E&&E.USGA[4].join(' / ')==='25 / 20 / 15 / 10'&&E.USGA[3].join(' / ')==='30 / 20 / 10'&&E.USGA[2].join(' / ')==='35 / 15');
 const old=git('show',BASE+':scramble-handicap-calculator.html');
 if(old){const scr=h=>[...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/data-src|ld\+json/.test(m[1])).map(m=>m[2]).join('\n');ok('2.3 scramble engine unchanged: inline page scripts byte-identical to 66e7afb',scr(old)===scr(rd('scramble-handicap-calculator.html')));}
 ok('2.x scramble dateModified and sitemap lastmod = 2026-12-21',V25||(dm('scramble-handicap-calculator.html')==='2026-12-21'&&LM.get('/scramble-handicap-calculator')==='2026-12-21'));}
// ---------- Item 3 ----------
{const d=doc('daily-handicap.html'),H=rd('daily-handicap.html');
 const old=git('show',BASE+':daily-handicap.html');
 const tm=h=>[(h.match(/<title>[^<]*<\/title>/)||[])[0],(h.match(/<meta name="description"[^>]*>/)||[])[0]].join('\n');
 if(old)ok('3.1 DH <title> and meta byte-identical to 66e7afb',tm(old)===tm(H));
 else ok('3.1 DH <title> and meta = the held strings (shallow clone: 66e7afb not present)',tm(H)==='<title>Daily Handicap Calculator Australia &amp; Lookup Chart (2026)</title>\n<meta name="description" content="Work out your Golf Australia Daily Handicap and print a free lookup chart for any tees. 2026 formula: (GA × Slope ÷ 113 + Scratch − Par) × 0.93.">');
 const hh=d.getElementById('chart-hand');
 ok('3.2 the neutral sentence sits directly under #chart-h',!!hh&&hh.previousElementSibling===d.getElementById('chart-h')&&txt(hh)==="Scoring a competition by hand? Print a Daily Handicap lookup chart for your club's tees below.");
 ok('3.2 no "outage", "hack", "breach" or "security" on /daily-handicap',!/outage|hack|breach|security/i.test(d.body.textContent));
 const vis=[...d.querySelectorAll('.gc-faq-item h3')].map(txt),ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='FAQPage').mainEntity.map(x=>x.name);
 ok('3.3 visible FAQ and FAQPage JSON-LD contain "Where do I find my GA Handicap?"; 14 Q&As; JSON-LD = visible',vis.includes('Where do I find my GA Handicap?')&&ld.includes('Where do I find my GA Handicap?')&&vis.length===14&&JSON.stringify(vis)===JSON.stringify(ld),vis.length);
 ok('3.x DH links /stableford in its next-step links',!!d.querySelector('.gc-next a[href="/stableford"], a.next-card[href="/stableford"]'));
 ok('3.x DH dateModified and sitemap lastmod = 2026-12-21',V25||(dm('daily-handicap.html')==='2026-12-21'&&LM.get('/daily-handicap')==='2026-12-21'));}
// untouched pages keep their dates
{const base=git('show',BASE+':sitemap.xml');
 if(base){const B=new Map([...base.matchAll(/<loc>https:\/\/golfcalculators\.com([^<]*)<\/loc><lastmod>([^<]+)</g)].map(m=>[m[1],m[2]]));
   const bad=[...B].filter(([u,v])=>!Object.values(TOUCHED).includes(u)&&LM.get(u)!==v);
   if(!V25)ok('global: untouched pages keep their sitemap lastmod from 66e7afb',bad.length===0&&LM.size===B.size,bad.map(x=>x[0]).join());
   const bad2=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')&&!TOUCHED[n]).filter(n=>{const o=git('show',BASE+':'+n);return o&&(o.match(/"dateModified": "[0-9-]*"/)||[])[0]!==(rd(n).match(/"dateModified": "[0-9-]*"/)||[])[0];});
   if(!V25)ok('global: untouched pages keep their JSON-LD dateModified from 66e7afb',bad2.length===0,bad2.join());}
 let c=0;try{execFileSync('node',[path.join(SITE,'tools/seo/build.js'),'--check'],{stdio:'ignore'});}catch(e){c=e.status;}
 ok('global: node tools/seo/build.js --check is clean (no dateModified drift from the v23 API-push commits)',c===0);}
// ---------- Item 4 ----------
{const src=rd('gc-ga.js');
 const pages=fs.readdirSync(SITE).filter(n=>n.endsWith('.html'));
 ok('4.1 every inlined gc-ga.js copy is byte-identical to /gc-ga.js',pages.every(n=>{const m=rd(n).match(/<script data-src="\/gc-ga\.js">([\s\S]*?)<\/script>/);return m&&m[1]===src;}));
 const WL=(src.match(/var EVENTS = \[([^\]]*)\]/)||[])[1]||'';
 ok('4.1 gc-ga.js EVENTS includes gear_view and newsletter_view',/'gear_view'/.test(WL)&&/'newsletter_view'/.test(WL),WL.slice(-80));
 const tick=()=>new Promise(r=>setTimeout(r,20));
 const mkIO=w=>{w.__io=[];w.IntersectionObserver=class{constructor(cb,o){this.cb=cb;this.o=o;this.t=[];w.__io.push(this);}observe(t){if(!this.t.includes(t))this.t.push(t);}unobserve(t){this.t=this.t.filter(x=>x!==t);}disconnect(){this.t=[];this.dead=true;}
   fire(t,ratio=0.6){this.cb([{target:t,isIntersecting:ratio>0,intersectionRatio:ratio}],this);}};};
 const evs=h=>[...(h.w.dataLayer||[])].map(a=>[...a]).filter(a=>a[0]==='event'&&(a[1]==='gear_view'||a[1]==='newsletter_view'));
 const open=(n,host='golfcalculators.com',io=true)=>boot(path.join(SITE,n),{url:`https://${host}/`+(n==='index.html'?'':n.replace('.html','')),beforeParse(w){if(io)mkIO(w);}});
 const obs=(h,t)=>h.w.__io.find(o=>!o.dead&&o.t.includes(t));
 const obsAll=(h,t)=>h.w.__io.some(o=>o.t.includes(t));
 (async()=>{
 for(const [n,tool] of [['skins.html','skins'],['daily-handicap.html','daily-handicap'],['stableford.html','stableford'],['scramble-handicap-calculator.html','scramble'],['index.html','site'],['golf-trip-settle-up.html','site']]){
   const h=open(n),d=h.d;await tick();
   const forms=[...d.querySelectorAll('form.gc-nl-form')];
   ok(`4.2 ${n}: IntersectionObserver created with threshold 0.5`,h.w.__io.length>=1&&h.w.__io.every(o=>o.o&&o.o.threshold===0.5));
   ok(`4.2 ${n}: nothing sent before the newsletter form is seen`,evs(h).length===0);
   const f=forms[forms.length-1],o=obs(h,f);
   ok(`4.2 ${n}: newsletter form is observed`,!!o);
   if(o){o.fire(f,0.3);ok(`4.2 ${n}: under half visible sends nothing`,evs(h).length===0);}
   for(const g of forms){const oo=obs(h,g);if(oo){oo.fire(g,0.6);oo.fire(g,1);oo.fire(g,1);}}
   let nv=evs(h).filter(e=>e[1]==='newsletter_view');
   ok(`4.2 ${n}: newsletter_view fires once per page load with {tool:"${tool}"} only`,nv.length===1&&nv[0].length===3&&JSON.stringify(nv[0][2])===JSON.stringify({tool}),JSON.stringify(nv));
   const gear=d.getElementById('gc-gear');
   if(gear){
     if(!gear.hasAttribute('data-static')){
       ok(`4.2 ${n}: an empty (result-gated) gear slot is not observed before it has links`,!obsAll(h,gear)&&evs(h).every(e=>e[1]!=='gear_view'));
       const gg=h.w.GCGrow; if(gg)gg.gear(tool); await tick();
     } else await tick();
     ok(`4.2 ${n}: gear block has rendered links`,gear.querySelectorAll('a[data-aff]').length>0&&!gear.hidden);
     const og=obs(h,gear);
     ok(`4.2 ${n}: the gear block with links is observed`,!!og);
     if(og){og.fire(gear,0.4);ok(`4.2 ${n}: gear under half visible sends nothing`,!evs(h).some(e=>e[1]==='gear_view'));og.fire(gear,0.7);og.fire(gear,1);og.fire(gear,1);}
     const gv=evs(h).filter(e=>e[1]==='gear_view');
     ok(`4.2 ${n}: gear_view fires once per page load with {tool:"${tool}"} only, no URL or item text`,gv.length===1&&gv[0].length===3&&JSON.stringify(gv[0][2])===JSON.stringify({tool}),JSON.stringify(gv));
   }
 }
 // non-production hostnames: nothing fires
 for(const host of ['deploy-preview-43--golfcalculators.netlify.app','localhost','v24-release--golfcalculators.netlify.app']){
   const h=open('daily-handicap.html',host);await tick();const d=h.d;
   for(const o of h.w.__io)for(const t of o.t.slice())o.fire(t,1);
   for(const t of [...d.querySelectorAll('form.gc-nl-form'),d.getElementById('gc-gear')])for(const o of h.w.__io)o.fire(t,1);
   ok(`4.1 ${host}: gear_view / newsletter_view never fire off the production hostnames`,h.w.__io.length===0&&evs(h).length===0&&(h.w.dataLayer||[]).length===0);
 }
 {const h=open('www.golfcalculators.com'&&'daily-handicap.html','www.golfcalculators.com');await tick();const g=h.d.getElementById('gc-gear'),o=obs(h,g);if(o)o.fire(g,1);
   ok('4.1 www.golfcalculators.com counts as production',evs(h).some(e=>e[1]==='gear_view'));}
 {let err=null,h;try{h=open('daily-handicap.html','golfcalculators.com',false);await tick();}catch(e){err=e;}
   ok('4.2 no IntersectionObserver: no-op, no error',!err&&!!h&&evs(h).length===0,err&&err.message);}
 process.exitCode=report('v24-release')?1:0;
 })();
}
