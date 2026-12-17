// v23 Item 1: /foursomes-handicap-calculator (foursomes 50%; greensomes / Canadian foursomes and Pinehurst / Chapman 60/40,
// Golf Australia WHS reference guide, January 2026, section 10(A)-(C)). Test numbers are the v23 spec's (1.1-1.10);
// 1.11 (axe, tap targets, h-scroll at 360, Lighthouse CLS 0) runs in tests/lib/browser-checks.js.
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F='foursomes-handicap-calculator.html',FILE=path.join(SITE,F),URL0='https://golfcalculators.com/foursomes-handicap-calculator';
if(!fs.existsSync(FILE)){console.log('SKIP  no foursomes page on this branch');process.exit(0);}
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8'),HTML=rd(F);
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
function locale(w,lang,tz){Object.defineProperty(w.navigator,'language',{value:lang,configurable:true});const I=w.Intl;w.Intl=Object.assign(Object.create(I),{DateTimeFormat:function(){return {resolvedOptions:()=>({timeZone:tz})};}});}
const open=(lang='en-US',tz='America/New_York')=>boot(FILE,{url:URL0,beforeParse(w){locale(w,lang,tz);}});
const evs=h=>[...(h.w.dataLayer||[])].map(a=>[...a]).filter(a=>a[0]==='event');
const pick=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value=${v}]`);r.checked=true;h.fire(r,'change');};
function enter(h,fmt,play,vals){pick(h,'fmt',fmt);pick(h,'play',play);vals.forEach((v,i)=>h.set('h'+i,String(v)));}
const S=new JSDOM(HTML).window.document;
// 1.1
ok('1.1 one <h1> "Foursomes handicap calculator"',S.querySelectorAll('h1').length===1&&txt(S.querySelector('h1'))==='Foursomes handicap calculator');
ok('1.1 canonical https://golfcalculators.com/foursomes-handicap-calculator (extensionless)',S.querySelector('link[rel=canonical]').getAttribute('href')===URL0);
ok('1.1 listed in sitemap.xml',rd('sitemap.xml').includes('<loc>'+URL0+'</loc>'));
ok('1.1 /foursomes-handicap-calculator.html 301s to the extensionless URL (_redirects)',/^\/foursomes-handicap-calculator\.html \/foursomes-handicap-calculator 301!$/m.test(rd('_redirects')));
// 1.2
ok('1.2 <title> exact (58 chars)',S.title==='Foursomes Handicap Calculator | Greensomes & Canadian (AU)'&&S.title.length===58,S.title);
const desc=S.querySelector('meta[name=description]').getAttribute('content');
ok('1.2 meta description exact (149 chars)',desc==='Foursomes and greensomes handicaps the Golf Australia way: foursomes 50% of combined; greensomes, Canadian and Chapman 60/40. Match play strokes too.'&&desc.length===149,desc.length);
const faqs=[...S.querySelectorAll('.gc-faq-item')].map(d=>[txt(d.querySelector('h3')),txt(d.querySelector('p'))]);
const Q=['What is the handicap allowance for foursomes?','How do you work out a greensomes handicap?','What is Canadian foursomes and what handicap do you use?','How do handicaps work in mixed foursomes?','How many strokes do you get in foursomes match play?','Is Chapman the same as greensomes?'];
ok('1.2 FAQ: the 6 spec questions, in order',JSON.stringify(faqs.map(f=>f[0]))===JSON.stringify(Q));
ok('1.2 FAQ: every answer is 60 words or fewer and cites Golf Australia\'s WHS reference guide (January 2026), section 10(A)',faqs.every(f=>f[1].split(/\s+/).length<=60&&/WHS reference guide \(January 2026, section 10\(A\)\)|WHS reference guide, January 2026, section 10\(A\)/.test(f[1])),faqs.map(f=>f[1].split(/\s+/).length).join('/'));
const ld=JSON.parse(S.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
const fp=ld.find(x=>x['@type']==='FAQPage');
ok('1.2 FAQPage JSON-LD = the visible FAQ; BreadcrumbList present',!!fp&&JSON.stringify(fp.mainEntity.map(q=>[q.name,q.acceptedAnswer.text.replace(/\s+/g,' ')]))===JSON.stringify(faqs)&&ld.some(x=>x['@type']==='BreadcrumbList'));
ok('1.2 "How it\'s calculated" links the GA WHS reference guide PDF',!!S.querySelector('#rules-source a[href^="https://static.golf.com.au/clubs/1000/uploads/resources/whs%20reference%20guide"]'));
ok('copy: Canadian foursomes = greensomes (both tee off, pick one drive, alternate); mixed foursomes uses each player\'s own tees',/Canadian foursomes is the common Australian name for greensomes/.test(txt(S.getElementById('learn')))&&/both partners tee off, they pick one drive, then alternate/.test(txt(S.getElementById('learn')))&&/Mixed foursomes works the same way: each player uses the Daily Handicap from their own tees, and the same percentages apply/.test(txt(S.getElementById('learn'))));
// 1.3 served quick answer (no JS)
const q=S.getElementById('fs-quick');
ok('1.3 served #fs-quick (no JS) has "50%", "60%" and "14.0", directly under the H1 block',!!q&&/50%/.test(q.textContent)&&/60%/.test(q.textContent)&&/14\.0/.test(q.textContent)&&q.previousElementSibling&&q.previousElementSibling.contains(S.querySelector('h1')));
// 1.4 stroke fixtures through the UI
for(const [fmt,a,b,hcp,card] of [['foursomes',10,20,'15.0','15'],['foursomes',11,24,'17.5','18'],['greensomes',10,20,'14.0','14'],['greensomes',11,24,'16.2','16'],['chapman',11,24,'16.2','16'],['greensomes',-2,12,'3.6','4']]){
  const h=open();enter(h,fmt,'stroke',[a,b]);
  ok(`1.4 ${fmt} ${a} + ${b} (stroke) → ${hcp}, card ${card}`,txt(h.$('fs-team'))===hcp&&txt(h.$('fs-card-n'))===card,`${txt(h.$('fs-team'))} / ${txt(h.$('fs-card-n'))} | ${txt(h.$('fs-working'))}`);}
{const h=open();enter(h,'foursomes','stroke',[10,20]);ok('1.4 working shown: "(10 + 20) × 50% = 15.0"',txt(h.$('fs-working'))==='(10 + 20) × 50% = 15.0',txt(h.$('fs-working')));
 enter(h,'greensomes','stroke',[-2,12]);ok('1.4 greensomes −2 + 12 working: "60% × (−2) + 40% × 12 = 3.6"',txt(h.$('fs-working'))==='60% × (−2) + 40% × 12 = 3.6',txt(h.$('fs-working')));
 ok('1.4 card note: clubs usually round to the nearest whole number, .5 up',/Clubs usually round to the nearest whole number for the card: \.5 rounds up/.test(txt(h.$('sc-method'))));}
{const E=(()=>{const h=open();return h.w.GCFoursomes;})();
 ok('engine: a plus team handicap moves toward zero (−2 + −3 foursomes = −2.5 → card −2; GA 10(C))',E.team('foursomes',-2,-3).card===-2&&E.team('foursomes',-2,-3).hcp===-2.5);
 ok('engine: greensomes is order-free (20 + 10 = 10 + 20 = 14.0)',E.team('greensomes',20,10).hcp===14&&E.team('greensomes',10,20).hcp===14);}
// 1.5 / 1.6 match play
{const h=open();enter(h,'foursomes','match',[10,20,8,16]);const sides=[...h.d.querySelectorAll('#fs-sides li')].map(txt);
 ok('1.5 foursomes match: A 10 + 20 v B 8 + 16 → A 15.0, B 12.0, "Team A receives 3 strokes"',txt(h.$('fs-strokes'))==='Team A receives 3 strokes'&&/15\.0/.test(sides[0])&&/12\.0/.test(sides[1]),txt(h.$('fs-strokes'))+' | '+sides.join(' | '));
 const per=h.w.GCFoursomes.match('foursomes',[10,20],[8,16],[...Array(18)].map((_,i)=>i+1)).perHole;
 ok('1.5 strokes on stroke index 1, 2 and 3 (default SI 1–18), listed by hole',per.slice(0,3).every(v=>v===1)&&per.slice(3).every(v=>v===0)&&/stroke index 1–3/.test(txt(h.$('fs-sub')))&&txt(h.$('fs-holes'))==='One stroke on holes 1, 2 and 3.',txt(h.$('fs-sub'))+' | '+txt(h.$('fs-holes')));
 ok('1.5 Team B plays off 0',/Team B plays off 0/.test(txt(h.$('fs-sub'))));
 // a custom stroke index moves the strokes
 const si=[...Array(18)].map((_,i)=>18-i);si.forEach((v,j)=>h.set('si'+j,String(v)));
 ok('1.5 a scorecard stroke index moves the strokes (SI reversed → holes 16, 17 and 18)',txt(h.$('fs-holes'))==='One stroke on holes 16, 17 and 18.',txt(h.$('fs-holes')));}
{const h=open();enter(h,'greensomes','match',[10,20,8,16]);const sides=[...h.d.querySelectorAll('#fs-sides li')].map(txt);
 ok('1.6 greensomes match: A 14.0 v B 11.2 → "Team A receives 3 strokes"',txt(h.$('fs-strokes'))==='Team A receives 3 strokes'&&/14\.0/.test(sides[0])&&/11\.2/.test(sides[1]),txt(h.$('fs-strokes'))+' | '+sides.join(' | '));}
{const h=open();enter(h,'foursomes','match',[8,16,10,20]);ok('match: Team B receives when Team A is lower',txt(h.$('fs-strokes'))==='Team B receives 3 strokes');
 enter(h,'foursomes','match',[10,20,10,20]);ok('match: level sides → no strokes',/^No strokes/.test(txt(h.$('fs-strokes'))));}
{const h=open();ok('match: Team B and the stroke index row show only for match play',h.$('team-b-row').hidden&&h.$('si-box').hidden);pick(h,'play','match');ok('match: Team B shown after choosing Match play',!h.$('team-b-row').hidden&&!h.$('si-box').hidden);}
// strokes-by-hole engine = the match-play page's
{const mp=rd('match-play-handicap-calculator.html'),fn=n=>{const m=new RegExp('\\nfunction '+n+'\\([\\s\\S]*?\\n}\\n|\\nfunction '+n+'\\(.*\\n').exec('\n'+'');return m;};
 const grab=(src,n)=>{const i=src.indexOf('\nfunction '+n+'(');if(i<0)return null;const j=src.indexOf('\nfunction ',i+1),k=src.indexOf('\nwindow.',i+1),e=Math.min(j<0?1e9:j,k<0?1e9:k);return src.slice(i,e).replace(/\nvar WORD[\s\S]*$/,'').trim();};
 const same=['ranks','perHole','isPerm','range','strokesText'].every(n=>grab(mp,n)&&grab(mp,n)===grab(HTML,n));
 ok('reuse: ranks / perHole / isPerm / range / strokesText are verbatim copies of the match-play page\'s strokes-by-hole engine',same);}
// 1.7 errors, no NaN
{const h=open();ok('1.7 empty: the hero asks for the handicaps, no NaN',/Enter 2 handicaps/.test(txt(h.$('hero')))&&!/NaN|undefined/.test(h.d.body.textContent));
 h.set('h0','abc');ok('1.7 invalid: the inline error (#err, role=alert) and aria-invalid, no NaN',h.$('err').getAttribute('role')==='alert'&&/enter a Daily Handicap like 14/.test(txt(h.$('err')))&&h.$('h0').getAttribute('aria-invalid')==='true'&&!/NaN|undefined/.test(h.d.body.textContent),txt(h.$('err')));
 h.set('h0','99');ok('1.7 out of range (99): inline error',/from -10 to 72/.test(txt(h.$('err'))));
 h.set('h0','10');h.set('h1','20');ok('1.7 fixed input clears the error and shows the result',txt(h.$('err'))===''&&txt(h.$('fs-team'))==='15.0');
 pick(h,'play','match');ok('1.7 match play with Team B empty asks for 2 more handicaps, no NaN',/Enter 2 more handicaps/.test(txt(h.$('hero')))&&!/NaN/.test(h.d.body.textContent));
 h.set('h2','8');h.set('h3','16');h.set('si0','2');ok('1.7 a repeated stroke index shows the inline error, no NaN',/Stroke index: use each number from 1 to 18 once/.test(txt(h.$('err')))&&!/NaN/.test(h.d.body.textContent));}
{const s=HTML.match(/<input[^>]*>/g).filter(t=>/id="(h\d|si\d+)"/.test(t)||/id="h\d"/.test(t));
 ok('inputs: text with inputmode, never type=number',!/type="number"/.test(HTML)&&s.every(t=>/type="text"/.test(t)&&/inputmode=/.test(t)));
 const h=open();h.$('btn-example').click();ok('Load example: foursomes match 10 + 20 v 8 + 16 → Team A receives 3 strokes',txt(h.$('fs-strokes'))==='Team A receives 3 strokes');
 ok('stepper −: below 0 makes a plus handicap',(()=>{const g=open();g.d.querySelector('[data-step="-1"][data-i="0"]').click();g.d.querySelector('[data-step="-1"][data-i="0"]').click();return g.w.GCFoursomesUI.state().h[0]===-2&&g.$('h0').value==='-2';})());
 ok('"+2" is also read as a plus handicap (−2)',h.w.GCFoursomesUI.parseH('+2')===-2&&h.w.GCFoursomesUI.parseH('-2')===-2&&h.w.GCFoursomesUI.parseH('−2')===-2&&h.w.GCFoursomesUI.parseH('12')===12);}
// served hero = the first render (no layout shift on load)
{const served=S.getElementById('hero').innerHTML,h=open();ok('CLS: the served hero is exactly what the first render draws',h.$('hero').innerHTML===served);
 ok('CLS: the served Team A legend is what the first render writes',txt(S.getElementById('ta-l'))===txt(h.$('ta-l')));}
// 1.8 GA
{const h=open();const n0=evs(h).length;enter(h,'foursomes','stroke',[10,20]);h.set('h1','21');h.set('h1','22');
 const fc=evs(h).filter(e=>e[1]==='foursomes_calculate');
 ok('1.8 a stroke result fires exactly one foursomes_calculate {mode:"stroke"} (edits do not repeat it)',fc.length===1&&JSON.stringify(fc[0][2])==='{"mode":"stroke"}',JSON.stringify(fc));
 enter(h,'foursomes','match',[10,20,8,16]);const fm=evs(h).filter(e=>e[1]==='foursomes_calculate');
 ok('1.8 a match result fires one foursomes_calculate {mode:"match"}, no other params',fm.length===2&&JSON.stringify(fm[1][2])==='{"mode":"match"}',JSON.stringify(fm));
 const T=h.w.gcTrack;ok('1.8 gcTrack refuses foursomes_calculate with another mode or tool',T('foursomes_calculate','foursomes','12')===false&&T('foursomes_calculate','ambrose','stroke')===false&&T('foursomes_calculate','foursomes')===false);
 const e=open();e.$('btn-example').click();ok('1.8 Load example sends no foursomes_calculate',!evs(e).some(x=>x[1]==='foursomes_calculate'));
 ok('1.8 no handicap values ever reach dataLayer',!JSON.stringify(h.w.dataLayer).match(/"(10|20|8|16)"|:10\b|:20\b/));}
// 1.9 gear
for(const [who,lang,tz,host,tag,store] of [['US','en-US','America/New_York','www.amazon.com','golfcalc-20','us'],['AU (en-AU)','en-AU','UTC','www.amazon.com.au','golfcalc-22','au'],['AU (time zone)','en-GB','Australia/Sydney','www.amazon.com.au','golfcalc-22','au']]){
  const h=open(lang,tz);enter(h,'foursomes','stroke',[10,20]);const g=h.d.querySelectorAll('#gc-gear');const a=[...h.$('gc-gear').querySelectorAll('a[data-aff]')];
  ok(`1.9 ${who}: after a result one #gc-gear with 3 links, rel "sponsored nofollow noopener", ${host} tag=${tag}, data-store ${store}`,g.length===1&&a.length===3&&a.every(x=>x.rel==='sponsored nofollow noopener'&&x.target==='_blank'&&new URL(x.href).hostname===host&&new URL(x.href).searchParams.get('tag')===tag&&x.dataset.store===store&&x.dataset.tool==='foursomes'),a.map(x=>x.href).join(' '));}
ok('1.9 affiliates.json tools.foursomes = scorecard-holder, golf-balls, rangefinder',JSON.stringify(JSON.parse(rd('affiliates.json')).tools.foursomes)==='["scorecard-holder","golf-balls","rangefinder"]');
// 1.10 related links + OG
for(const n of ['match-play-handicap-calculator.html','4bbb-handicap-calculator.html','ambrose-handicap-calculator.html']){const d=new JSDOM(rd(n)).window.document;
  ok(`1.10 ${n} links <a href="/foursomes-handicap-calculator"> with "Foursomes & greensomes handicap →"`,[...d.querySelectorAll('a[href="/foursomes-handicap-calculator"]')].some(a=>/Foursomes & greensomes handicap →/.test(a.textContent)));}
ok('1.10 match-play foursomes text links the new page',/Team handicaps: <a href="\/foursomes-handicap-calculator">foursomes &amp; greensomes calculator<\/a>/.test(rd('match-play-handicap-calculator.html')));
{const og=path.join(SITE,'og/foursomes-handicap-calculator.png'),b=fs.existsSync(og)?fs.readFileSync(og):null;
 ok('1.10 OG image og/foursomes-handicap-calculator.png is a 1200×630 PNG ≤ 300 KB',!!b&&b.readUInt32BE(16)===1200&&b.readUInt32BE(20)===630&&b.length<=300*1024,b&&b.length);
 ok('1.10 og:image points at it',S.querySelector('meta[property="og:image"]').content==='https://golfcalculators.com/og/foursomes-handicap-calculator.png');}
ok('feedback page lists the new page',/value="foursomes-handicap-calculator"/.test(rd('feedback.html')));
ok('no new third-party script: every <script src> is absent (inline only)',!/<script[^>]*\ssrc=/.test(HTML));
process.exitCode=report('v23-foursomes')?1:0;
