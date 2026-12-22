// v20: /4bbb-handicap-calculator, four-ball better-ball allowances (PO spec builder-msg-v20 + v20-acceptance, Russ Isaac
// 7 Dec 2026): 85% Stableford/stroke, 90% par/bogey, 90% off the lowest in match play (2024 order). Fixtures 4B-* are the PO's.
// Also B1 (served default help text on Las Vegas and Nines) and B2 (no bare "Scratch" in served HTML).
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F=path.join(SITE,'4bbb-handicap-calculator.html');
if(!fs.existsSync(F)){console.log('SKIP  no /4bbb-handicap-calculator on this branch');process.exit(0);}
const URLP='https://golfcalculators.com/4bbb-handicap-calculator';
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');const src=rd('4bbb-handicap-calculator.html');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const mk=(url=URLP,opt={})=>boot(F,{url,beforeParse(w){zip(w);},storage:opt.storage});
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const txt=e=>e?norm(e.textContent):'';
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
const words=s=>norm(s).split(' ').filter(Boolean).length;
const L4=['Alex','Blake','Casey','Drew'];
const fmtP=v=>v<0?'+'+(-v):String(v);
(async()=>{
const h0=mk(),G=h0.w.GC4BBB;
// typed in the UI: names + four handicaps (dh: '+4' for plus), format, optional allowance
function ui(hs,fm='stroke',o={}){const h=o.h||mk();if(o.src==='ga'){radio(h,'src','ga');h.set('sl',o.sl||'128');h.set('cr',o.cr||'71');h.set('par',o.par||'72');}
  L4.forEach((n,i)=>h.set('pn'+i,n));hs.forEach((v,i)=>h.set('ph'+i,String(v)));(o.g||[]).forEach((g,i)=>{if(g==='women')radio(h,'g'+i,'women');});
  if(fm!=='stroke')radio(h,'fm',fm);if(o.pct!=null)h.set('pct',o.pct+'%');return h;}
const phs=h=>{const c=h.w.GC4BBB.calc(h.w.GC4BBBUI.state());return c.res?c.res.al.ph.map(fmtP).join('/'):'none:'+c.need;};
const hero=h=>txt(h.$('mp-result'));
const perCol=(h,k)=>[...h.$('mp-tbl').querySelectorAll('tbody tr')].map(r=>r.querySelectorAll('td')[k+1].textContent.replace('\u2212','-')).join(',');
// ---- 1. PO fixtures, through the UI ----
const FX=[['4B-APPC',[10,18,27,39],'9/15/23/33','0/7/15/26'],['4B-PLUS',['+4',16,7,26],'+3/14/6/22','0/18/10/27'],['4B-2024',[11,16,20,25],'9/14/17/21','0/5/8/13'],
 ['4B-HALF',[0,5,15,25],'0/4/13/21','0/5/14/23'],['4B-PLUSMIX',['+2',8,12,16],'+2/7/10/14','0/9/13/16'],['4B-PLUSHALF',['+10',6,14,22],'+8/5/12/19','0/14/22/29'],['4B-TIE',[12,12,20,30],'10/10/17/26','0/0/7/16']];
for(const [n,hs,st,mt] of FX){const a=ui(hs,'stroke'),b=ui(hs,'match');ok(`${n} DH ${hs.join('/')}: stroke 85% ${st}, match 90% ${mt}`,phs(a)===st&&phs(b)===mt,phs(a)+' | '+phs(b));}
{const b=ui([11,16,20,25],'match');ok('4B-2024: Blake receives 5 (90% x 5 = 4.5), never the pre-2024 4',b.w.GC4BBB.calc(b.w.GC4BBBUI.state()).res.al.ph[1]===5&&/Blake 5,/.test(hero(b)),hero(b));}
{const a=ui(['+2',8,12,16]);ok('4B-PLUSMIX per hole: Alex gives one back on SI 17 and 18 (−1, −1)',perCol(a,0)==='0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1',perCol(a,0));
 ok('4B-PLUSMIX per hole: Blake SI 1–7, Casey SI 1–10, Drew SI 1–14',perCol(a,1)==='1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0'&&perCol(a,2).split(',').filter(x=>x==='1').length===10&&perCol(a,3).split(',').filter(x=>x==='1').length===14);
 ok('a plus handicap prints as +2 in the hero',hero(a)==='Playing handicaps: Alex +2, Blake 7, Casey 10, Drew 14.',hero(a));}
{const a=ui(['+10',6,14,22]);ok('4B-PLUSHALF: +8, not +9; Alex gives back one on SI 11–18',phs(a).startsWith('+8/')&&perCol(a,0)==='0,0,0,0,0,0,0,0,0,0,-1,-1,-1,-1,-1,-1,-1,-1',perCol(a,0));}
{const t=ui([12,12,20,30],'match');ok('4B-TIE hero: "Alex and Blake play off 0. Strokes received: Casey 7, Drew 16."',hero(t)==='Alex and Blake play off 0. Strokes received: Casey 7, Drew 16.',hero(t));
 const l=ui([15,15,15,15],'match');ok('all four tied: "Level: nobody receives a stroke."',hero(l)==='Level: nobody receives a stroke.',hero(l));}
// ---- 2. Load example (4B-LOAD) and 4B-PCT ----
{const h=mk();h.$('btn-example').click();
 ok('4B-LOAD stroke: 9/12/16/23, hero exact',phs(h)==='9/12/16/23'&&hero(h)==='Playing handicaps: Alex 9, Blake 12, Casey 16, Drew 23.',hero(h));
 ok('per hole (stroke): Drew 23 two on SI 1–5, one on 6–18; Casey 16 one on SI 1–16',perCol(h,3)==='2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1'&&perCol(h,2)==='1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0');
 ok('Total row 9/12/16/23',[...h.$('mp-tbl').querySelectorAll('tfoot td')].map(txt).join('/')==='9/12/16/23');
 ok('player table: workings "85% × 10 = 8.5 → 9" and "85% × 27 = 22.95 → 23"; DH column 10/14/19/27',/85% × 10 = 8\.5 → 9/.test(txt(h.$('fb-tbl')))&&/85% × 27 = 22\.95 → 23/.test(txt(h.$('fb-tbl')))&&[...h.$('fb-tbl').querySelectorAll('tbody tr')].map(r=>txt(r.querySelectorAll('td')[0])).join('/')==='10/14/19/27');
 ok('strokesText in the table: Drew "one on every hole and a second on stroke index 1–5"',/one on every hole and a second on stroke index 1–5/.test(txt(h.$('fb-tbl'))));
 ok('Load example fires no fourbbb_calculate',!evs(h).length,JSON.stringify(evs(h)));
 const link=await h.w.GC4BBBUI.link(),st=h.w.GC4BBBUI.shareText().split('\n');
 ok('share text: "4BBB Stableford or stroke play (85%)" / hero / "Work out yours: <link>"',st.length===3&&st[0]==='4BBB Stableford or stroke play (85%)'&&st[1]==='Playing handicaps: Alex 9, Blake 12, Casey 16, Drew 23.'&&st[2]==='Work out yours: '+link,st.join(' | '));
 ok('share link: utm_campaign=4bbb#r=',/^https:\/\/golfcalculators\.com\/4bbb-handicap-calculator\?utm_source=share&utm_medium=link&utm_campaign=4bbb#r=/.test(link),link.slice(0,110));
 radio(h,'fm','par');ok('par 90%: 9/13/17/24; share line 1 "4BBB par or bogey (90%)"; box 90%',phs(h)==='9/13/17/24'&&h.w.GC4BBBUI.shareText().split('\n')[0]==='4BBB par or bogey (90%)'&&h.$('pct').value==='90%');
 radio(h,'fm','match');ok('match 90%: 0/4/8/15, hero exact; share line 1 "4BBB match play (90% off the lowest)"',phs(h)==='0/4/8/15'&&hero(h)==='Alex plays off 0. Strokes received: Blake 4, Casey 8, Drew 15.'&&h.w.GC4BBBUI.shareText().split('\n')[0]==='4BBB match play (90% off the lowest)',hero(h));
 ok('per hole (match): Drew SI 1–15, Casey SI 1–8, Blake SI 1–4, Alex none',perCol(h,3).split(',').map((x,i)=>x===(i<15?'1':'0')).every(Boolean)&&perCol(h,2).split(',').map((x,i)=>x===(i<8?'1':'0')).every(Boolean)&&perCol(h,1).split(',').map((x,i)=>x===(i<4?'1':'0')).every(Boolean)&&perCol(h,0).split(',').every(x=>x==='0'));
 ok('match rule line: 90% of the difference, the 2024 method',/90% of the difference/.test(txt(h.$('mp-rule')))&&/2024 method/.test(txt(h.$('mp-rule'))));
 h.set('pct','100%');ok('4B-PCT 100% match: 0/4/9/17; share and rule show 100%',phs(h)==='0/4/9/17'&&/\(100% off the lowest\)/.test(h.w.GC4BBBUI.shareText())&&/100%/.test(txt(h.$('mp-rule'))));
 radio(h,'fm','stroke');ok('changing format resets the box to 85%',h.$('pct').value==='85%'&&phs(h)==='9/12/16/23');
 h.set('pct','80');ok('4B-PCT 80% stroke: 8/11/15/22; share line 1 "(80%)"; rule says 80%',phs(h)==='8/11/15/22'&&h.w.GC4BBBUI.shareText().split('\n')[0]==='4BBB Stableford or stroke play (80%)'&&/80% of their own Daily Handicap/.test(txt(h.$('mp-rule'))));
 h.set('pct','100');ok('4B-PCT 100% stroke: 10/14/19/27',phs(h)==='10/14/19/27');
 radio(h,'fm','par');ok('par resets to 90%',h.$('pct').value==='90%');}
// ---- 3. GA Handicap and tees ----
{const a=ui([8.4,14.2,14.2,22.6],'stroke',{src:'ga',g:['men','women','men','women']}),c=a.w.GC4BBB.calc(a.w.GC4BBBUI.state()).res;
 ok('4B-GA1 Daily Handicaps 8/15/14/24 (raw 7.908/14.707/14.009/23.983)',c.dhs.join('/')==='8/15/14/24'&&c.dh.map(d=>d.raw.toFixed(3)).join('/')==='7.908/14.707/14.009/23.983',c.dh.map(d=>d.raw.toFixed(3)).join('/'));
 ok('4B-GA1 stroke 7/13/12/20',phs(a)==='7/13/12/20',phs(a));radio(a,'fm','match');ok('4B-GA1 match 0/6/5/14',phs(a)==='0/6/5/14',phs(a));
 ok('GA mode: each computed Daily Handicap shown in the table and the conversion line',[...a.$('fb-tbl').querySelectorAll('tbody tr')].map(r=>txt(r.querySelectorAll('td')[0])).join('/')==='8/15/14/24'&&/0\.93/.test(txt(a.$('fb-conv'))));
 ok('label "Scratch Rating" on the tees card',txt(a.d.querySelector('label[for=cr]'))==='Scratch Rating');}
{const a=ui(['+1.2',5.1,11.3,20.3],'stroke',{src:'ga',g:['men','men','women','men']}),c=a.w.GC4BBB.calc(a.w.GC4BBBUI.state()).res;
 ok('4B-GA2 Daily Handicaps +2/4/12/20; stroke +2/3/10/17',c.dhs.map(fmtP).join('/')==='+2/4/12/20'&&phs(a)==='+2/3/10/17',c.dhs.join('/')+' '+phs(a));radio(a,'fm','match');ok('4B-GA2 match 0/5/13/20',phs(a)==='0/5/13/20');}
{const d=mk();ok('dhCalc anchor: GA 14.2 on 128/71/72 → men 14, women 15 (the DH page numbers)',d.w.GC4BBB.dhCalc(14.2,128,71,72,'men',false).daily===14&&d.w.GC4BBB.dhCalc(14.2,128,71,72,'women',false).daily===15);
 const dsrc=rd('daily-handicap.html'),pick=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
 ok('dhCalc is the DH page function verbatim',src.includes(pick(dsrc,'function dhCalc','\nfunction calculate')));
 const msrc=rd('match-play-handicap-calculator.html');ok('engine (fix … strokesText) is the match-play page text verbatim',src.includes(pick(msrc,'function fix(x)','\nfunction sidesOf')));}
// ---- 4. parity with the match-play page (500 random DH sets) ----
{const m=boot(path.join(SITE,'match-play-handicap-calculator.html'),{url:'https://golfcalculators.com/match-play-handicap-calculator'}),M=m.w.GCMatch;
 let seed=20261207;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};const bad=[];
 const mcalc=(fmt,dh,pct)=>{const s={fmt,kind:'ch',holes:18,course:{sl:null,cr:null,par:null},players:dh.map((v,i)=>({n:'P'+i,v})),si:[...Array(18)].map((_,i)=>i+1),pct:pct==null?null:pct,scores:{},hole:1,screen:'setup'};return M.calc(s).res.al.ph.join();};
 for(let k=0;k<500;k++){const dh=[0,1,2,3].map(()=>Math.floor(rnd()*88)-15);
  const a=G.allowance('stroke',dh).ph.join(),b=G.allowance('match',dh).ph.join(),c=G.allowance('par',dh).ph.join();
  if(a!==mcalc('fourball-stroke',dh)||b!==mcalc('fourball-match',dh)||c!==mcalc('fourball-stroke',dh,90))bad.push(dh.join('/'));}
 ok('parity: 500 random DH sets (−15..72) equal GCMatch.calc for fourball-stroke 85%, fourball-match 90% and fourball-stroke at 90% (Par)',!bad.length,bad.slice(0,3).join(' '));}
// ---- 5. validation: inline error, no result, no event ----
{const cases=[['blank DH',h=>{h.set('ph0','');}],['text DH',h=>h.set('ph0','abc')],['DH 73',h=>h.set('ph0','73')],['DH −16',h=>h.set('ph0','+16')],['allowance 101',h=>h.set('pct','101')],['allowance text',h=>h.set('pct','abc')],
  ['duplicate SI',h=>h.set('si1','1')]];
 for(const [n,f] of cases){const h=ui([10,14,19,27]);const e0=evs(h).length;f(h);const c=txt(h.$('err')),no=!h.$('mp-result')&&h.$('table-card').hidden;
  ok(`validation: ${n} → inline message, no result${n==='blank DH'?' ("Enter 1 more handicap")':''}`,no&&(n==='blank DH'?/Enter 1 more handicap/.test(txt(h.$('hero'))):!!c)&&evs(h).length===e0,c+' | '+txt(h.$('hero')));}
 const gaC=[['GA 55',h=>h.set('ph0','55')],['GA +11',h=>h.set('ph0','+11')],['Slope 54',h=>h.set('sl','54')],['Slope 156',h=>h.set('sl','156')],['Par 53',h=>h.set('par','53')],['Par 81',h=>h.set('par','81')],['Scratch Rating 11 from Par',h=>h.set('cr','61')],['Scratch Rating text',h=>h.set('cr','x')]];
 for(const [n,f] of gaC){const h=ui([8.4,14.2,14.2,22.6],'stroke',{src:'ga'});const e0=evs(h).length;f(h);const c=txt(h.$('err'))+' '+txt(h.$('tees-err'));
  ok(`validation (GA): ${n} → inline message, no result`,!h.$('mp-result')&&h.$('table-card').hidden&&norm(c).length>0&&evs(h).length===e0,c);}
 {const h=ui([8.4,14.2,14.2,22.6],'stroke',{src:'ga'});h.set('cr','x');ok('Scratch Rating error says "Enter Scratch Rating"',txt(h.$('tees-err'))==='Enter Scratch Rating');h.set('cr','61');ok('|Scratch Rating − Par| > 10 says "Looks like 9-hole ratings"',/Looks like 9-hole ratings/.test(txt(h.$('tees-err'))));}
 {const h=mk();h.set('ph0','10');ok('fewer than 4: "Enter 3 more handicaps"',txt(h.$('hero')).includes('Enter 3 more handicaps'));ok('fresh page: "Enter 4 handicaps"',txt(mk().$('hero')).includes('Enter 4 handicaps'));}}
// ---- 6. events ----
{const h=mk();h.set('ph0','10');h.set('ph1','14');h.set('ph2','19');ok('three handicaps: no event yet',!evs(h).length);h.set('ph3','27');
 ok('first valid result after an edit: exactly one fourbbb_calculate {players:"4"} (one key)',JSON.stringify(evs(h))==='[["fourbbb_calculate",{"players":"4"}]]',JSON.stringify(evs(h)));
 h.set('ph3','28');radio(h,'fm','match');h.set('pct','95');ok('later edits add nothing',evs(h).length===1);
 const blob=JSON.stringify([...h.w.dataLayer].map(a=>[...a]));ok('no names, handicaps or format in the dataLayer',!/Player|match|stroke|"10"|"14"/.test(blob.replace(/\d{4}-\d\d-\d\dT[^"]*/g,'')));
 ok('gcTrack accepts only fourbbb/"4"',h.w.gcTrack('fourbbb_calculate','fourbbb','4')===true&&h.w.gcTrack('fourbbb_calculate','fourbbb','3')===false&&h.w.gcTrack('fourbbb_calculate','matchplay','4')===false);
 const st=h.w.localStorage.getItem('gc_4bbb_v1');const r=mk(URLP,{storage:{gc_4bbb_v1:st}});
 ok('restore from storage (gc_4bbb_v1): same result, no event',phs(r)==='0/4/8/16'||phs(r)===phs(h),phs(r));ok('restore fires nothing',!evs(r).length);
 r.set('pn0','Al');ok('an edit after a restore fires once',JSON.stringify(evs(r))==='[["fourbbb_calculate",{"players":"4"}]]');
 const s=mk();radio(s,'fm','match');s.$('btn-example').click();ok('format change then Load example: no event',!evs(s).length);
 const st2=mk();[0,1,2,3].forEach(i=>st2.$(`ph${i}`)&&st2.d.querySelector(`button[data-step="1"][data-i="${i}"]`).click());ok('stepper edits fire once on the first valid result',JSON.stringify(evs(st2))==='[["fourbbb_calculate",{"players":"4"}]]');
 const stored=JSON.parse(st);ok('storage holds whitelisted keys only',Object.keys(stored).every(k=>['v','f','k','p','c','si','x'].includes(k)),Object.keys(stored).join());}
// ---- 7. #r= viewer ----
{const h=mk();h.$('btn-example').click();radio(h,'fm','match');const link=await h.w.GC4BBBUI.link();
 const code=link.split('#r=')[1];const v=mk(URLP+'#r='+code);await tick(80);
 ok('viewer: read-only, same hero, shared_link_opened only, nothing stored',v.w.GC4BBBUI.view()!==null&&hero(v)==='Alex plays off 0. Strokes received: Blake 4, Casey 8, Drew 15.'&&JSON.stringify(evs(v).map(e=>e[0]))==='["shared_link_opened"]'&&!v.w.localStorage.getItem('gc_4bbb_v1')&&v.d.documentElement.classList.contains('mp-view'));
 v.$('mp-own').click();ok('"Work out your own" leaves the viewer',v.w.GC4BBBUI.view()===null&&v.w.location.hash===''&&!v.d.documentElement.classList.contains('mp-view'));
 const enc=o=>'1.'+Buffer.from(JSON.stringify(o)).toString('base64url');
 const hostile={v:1,f:'stroke',k:'dh',p:[['<img src=x onerror=alert(1)>',10,'men'],['B',14,'men'],['C',19,'men'],['D',27,'men']]};
 const hv=mk(URLP+'#r='+enc(hostile));await tick(60);ok('hostile name is escaped (no element injected)',!hv.d.querySelector('#hero img')&&!hv.d.querySelector('#fb-tbl img')&&/<img src=x/.test(txt(hv.$('hero'))));
 const long={v:1,f:'stroke',k:'dh',p:[['x'.repeat(40),10,'men'],['B',14,'men'],['C',19,'men'],['D',27,'men']]};const lv=mk(URLP+'#r='+enc(long));await tick(60);
 ok('names capped at 24 code points',lv.w.GC4BBBUI.view()&&[...lv.w.GC4BBBUI.view().players[0].n].length===24);
 for(const [label,obj] of [['bad format',{v:1,f:'foursomes',k:'dh',p:[]}],['DH 73',{v:1,f:'stroke',k:'dh',p:[['a',73,'men'],['b',1,'men'],['c',1,'men'],['d',1,'men']]}],['bad gender',{v:1,f:'stroke',k:'dh',p:[['a',1,'x'],['b',1,'men'],['c',1,'men'],['d',1,'men']]}],['pct 101',{v:1,f:'stroke',k:'dh',x:101,p:[['a',1,'men'],['b',1,'men'],['c',1,'men'],['d',1,'men']]}],['bad tees',{v:1,f:'stroke',k:'ga',c:[128,40,72],p:[['a',1,'men'],['b',1,'men'],['c',1,'men'],['d',1,'men']]}]]){
  const x=mk(URLP+'#r='+enc(obj));await tick(50);ok(`damaged link (${label}): "can't be opened"`,x.d.documentElement.classList.contains('mp-err-v')&&x.w.GC4BBBUI.view()===null);}
 const packed=h.w.GC4BBBUI.pack(h.w.GC4BBBUI.state(),false);ok('link payload carries whitelisted fields only',Object.keys(packed).every(k=>['v','f','k','p','c','si','x'].includes(k)),Object.keys(packed).join());}
// ---- 8. served HTML (CLS) and static ----
{const d=new JSDOM(src).window.document,h=mk(),meta=(a,k)=>(d.querySelector(`meta[${a}="${k}"]`)||{getAttribute:()=>''}).getAttribute('content');
 ok('served hero equals the rendered default (no first-paint change)',d.getElementById('hero').innerHTML===h.$('hero').innerHTML);
 ok('served help text equals the rendered default; no empty script-filled <p> in #entry',txt(d.getElementById('players-help'))===txt(h.$('players-help'))&&[...d.querySelectorAll('#entry p:not(.mp-err)')].every(p=>txt(p).length>0));
 ok('served allowance box shows 85%; GA-only controls hidden',d.getElementById('pct').getAttribute('value')==='85%'&&d.getElementById('tees-box').hasAttribute('hidden')&&[0,1,2,3].every(i=>d.getElementById('gw'+i).hasAttribute('hidden')));
 ok('title exact (50)',d.title==='4BBB Handicap Calculator | Stableford & Match Play'&&d.title.length===50,d.title);
 const md='4BBB handicap calculator: four-ball Stableford and stroke play at 85%, match play at 90% off the lowest. Daily Handicaps in, strokes by hole out.';
 ok('meta, og and twitter descriptions exact (145)',meta('name','description')===md&&md.length===145&&meta('property','og:description')===md&&meta('name','twitter:description')===md);
 ok('og:title = twitter:title = title',meta('property','og:title')===d.title&&meta('name','twitter:title')===d.title);
 ok('exactly one h1: "4BBB handicap calculator"',d.querySelectorAll('h1').length===1&&txt(d.querySelector('h1'))==='4BBB handicap calculator');
 ok('canonical, og:image, summary_large_image',d.querySelector('link[rel=canonical]').href===URLP&&meta('property','og:image')==='https://golfcalculators.com/og/4bbb-handicap-calculator.png'&&meta('name','twitter:card')==='summary_large_image');
 const png=fs.readFileSync(path.join(SITE,'og/4bbb-handicap-calculator.png'));ok('og PNG 1200×630 under 300 KB',png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024);
 ok('controls: fm (stroke default) and src (dh default) radio groups with the PO labels',[...d.querySelectorAll('input[name=fm]')].map(r=>r.value+':'+txt(r.nextElementSibling)).join('|')==='stroke:Stableford or stroke play, 85%|par:Par or bogey, 90%|match:Match play, 90% off the lowest'&&d.querySelector('input[name=fm]:checked').value==='stroke'&&[...d.querySelectorAll('input[name=src]')].map(r=>txt(r.nextElementSibling)).join('|')==='Daily Handicap|GA Handicap and tees'&&d.querySelector('input[name=src]:checked').value==='dh');
 ok('names: maxlength 24, placeholders Player 1..4',[0,1,2,3].every(i=>d.getElementById('pn'+i).getAttribute('maxlength')==='24'&&d.getElementById('pn'+i).getAttribute('placeholder')==='Player '+(i+1)));
 ok('no type=number; inputs carry inputmode',![...d.querySelectorAll('input')].some(i=>i.type==='number')&&['ph0','sl','cr','par','pct'].every(id=>!!d.getElementById(id).getAttribute('inputmode')));
 ok('SI grid #si0–#si17 and Reset',h.$('si-grid').querySelectorAll('input').length===18&&!!h.$('si17')&&!!h.$('btn-si-reset'));
 ok('"Need a Daily Handicap first? Work out a Daily Handicap" links /daily-handicap',txt(d.getElementById('dh-link'))==='Need a Daily Handicap first? Work out a Daily Handicap'&&!!d.querySelector('#dh-link a[href="/daily-handicap"]'));
 ok('related cards: /daily-handicap, /stableford, /match-play-handicap-calculator, /handicap-calculator',['/daily-handicap','/stableford','/match-play-handicap-calculator','/handicap-calculator'].every(u=>!!d.querySelector(`.gc-next a[href="${u}"]`)));
 ok('data-gc fourbbb-v1; signup tool "fourbbb"; teaser kept; feedback ?from=',d.body.getAttribute('data-gc')==='fourbbb-v1'&&[...d.querySelectorAll('input[name=tool]')].every(i=>i.value==='fourbbb')&&/Wolf, Las Vegas and Nines\. One email a month, max\./.test(src)&&!!d.querySelector('.gc-footer a[href="/feedback?from=4bbb-handicap-calculator"]'));
 ok('no hole-by-hole scorer (no score inputs, no leaderboard)',!d.getElementById('play')&&!/id="sc\d"/.test(src));
 const how=d.getElementById('how-h'),hw=[];for(let e=how.nextElementSibling;e&&!(e.tagName==='H3'&&/Worked example/.test(e.textContent));e=e.nextElementSibling)hw.push(e.textContent);
 ok('How (to "Worked example") is 300–500 words',words(hw.join(' '))>=300&&words(hw.join(' '))<=500,String(words(hw.join(' '))));
 const faqs=[...d.querySelectorAll('.gc-faq-item')];ok('7 FAQ answers, each ≤ 60 words',faqs.length===7&&faqs.every(f=>words(f.querySelector('p').textContent)<=60),faqs.map(f=>words(f.querySelector('p').textContent)).join());
 const learn=txt(d.getElementById('learn'));
 ok('sources checked 7 Dec 2026; 85% is the R&A/USGA figure; GA lists 90% match and no stroke row; section 10(B); no §',/checked 7 Dec 2026/.test(learn)&&/85% is the R&A and USGA recommendation/.test(learn)&&/sets 90% for four-ball match play but lists no four-ball stroke or Stableford figure/.test(learn)&&/section 10\(B\)/.test(learn)&&!/§/.test(src));
 ok('Appendix C links the USGA page; GA guide cited',!!d.querySelector('#learn a[href="https://www.usga.org/handicapping/roh/Content/rules/Appendix%20C%20Handicap%20Allowances.htm"]')&&/WHS Official reference guide for Australian administrators/.test(learn));
 const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent),faqLd=ld['@graph'].find(x=>x['@type']==='FAQPage');
 ok('JSON-LD FAQ = visible FAQ',faqLd&&faqLd.mainEntity.length===7&&faqLd.mainEntity.every((q,i)=>norm(q.name)===txt(faqs[i].querySelector('h3'))&&norm(q.acceptedAnswer.text)===txt(faqs[i].querySelector('p'))));
 ok('/4bbb-handicap-calculator.html redirects 301!; sitemap lists it (14 URLs; v21: 15 with Ambrose; v22: 16 with the trip page)',/^\/4bbb-handicap-calculator\.html \/4bbb-handicap-calculator 301!$/m.test(rd('_redirects'))&&rd('sitemap.xml').includes('<loc>https://golfcalculators.com/4bbb-handicap-calculator</loc>')&&[14,15,16,17].includes((rd('sitemap.xml').match(/<loc>/g)||[]).length) /* v23: 17 with the foursomes page */);
 const aff=JSON.parse(rd('affiliates.json'));ok('affiliates.json tool "fourbbb": scorecard-holder, golf-balls, rangefinder',(aff.tools.fourbbb||[]).join()==='scorecard-holder,golf-balls,rangefinder');
 ok('privacy lists the event with only the number of players; Last updated 7 December 2026',/when 4BBB handicaps are worked out \(with only the number of players: 4\)/.test(rd('privacy.html'))&&/Last updated 7 December 2026/.test(rd('privacy.html')));
 ok('feedback offers the page (option and PAGES)',/<option value="4bbb-handicap-calculator">4BBB handicap calculator<\/option>/.test(rd('feedback.html'))&&/'4bbb-handicap-calculator'/.test(rd('feedback.html')));
 ok('no webfont, no script src, weights 400/700',!/@font-face|fonts\.g/.test(src)&&![...d.querySelectorAll('script[src]')].length&&!/font-weight:\s*(500|600|750|800|900)\b/.test(src));}
// ---- 9. home and cross-links ----
{const hd=new JSDOM(rd('index.html')).window.document,cards=[...hd.querySelectorAll('.lp-cards a')],i=cards.findIndex(a=>a.getAttribute('href')==='/4bbb-handicap-calculator');
 const V21=fs.existsSync(path.join(SITE,'ambrose-handicap-calculator.html')),V22=fs.existsSync(path.join(SITE,'golf-trip-settle-up.html')),V23=fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html')); // v21: + the Ambrose tile (11); v22: + the trip tile (12)
 ok('home: 10 tiles (v21: 11; v22: 12); 4BBB directly after Match Play Strokes, 32×32 SVG',cards.length===(V23?13:V22?12:V21?11:10)&&i>0&&cards[i-1].getAttribute('href')==='/match-play-handicap-calculator'&&!!cards[i].querySelector('svg.lp-ic[width="32"][height="32"]'));
 const h=mk();h.$('btn-example').click();const want='Stableford: '+h.w.GC4BBB.calc(h.w.GC4BBBUI.state()).res.al.ph.join(', ');
 ok('home tile sample equals the Load example result ("Stableford: 9, 12, 16, 23")',txt(cards[i]&&cards[i].querySelector('.lp-eg'))===want&&want==='Stableford: 9, 12, 16, 23');
 ok('home tile copy',txt(cards[i].querySelector('strong'))==='4BBB Handicaps →'&&txt(cards[i].querySelector('span'))==='Four-ball Stableford, stroke and match play allowances, with strokes by hole.');
 ok('home: the last tile spans the row at ≥900px',/\.lp-cards a:last-child:nth-child\(3n\+1\)\{grid-column:1\/-1\}/.test(rd('index.html')));
 const E=V23?'14 free golf calculators: Daily Handicap, Ambrose, foursomes, 4BBB, Stableford, skins, matchplay, Nassau, Wolf, Vegas, Nines, scramble, GA Handicap, trips.':V22?'Thirteen free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.':V21?'Twelve free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.':'Eleven free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Handicap Index and Daily Handicap.',m=(a,k)=>(hd.querySelector(`meta[${a}="${k}"]`)||{}).content;
 ok('home meta, og and twitter descriptions say Eleven (143) (v21: Twelve, 152; v22: Thirteen, 154)',m('name','description')===E&&E.length===(V23?155:V22?154:V21?152:143)&&m('property','og:description')===E&&m('name','twitter:description')===E);
 ok('no "Ten"/"ten calculators" left in home meta or alt',![...hd.querySelectorAll('meta')].some(x=>/\bTen\b|\bten golf/.test(x.content||'')));
 const pj=JSON.parse(rd('tools/og-images/pages.json')),hp=pj.find(p=>p.page==='home'),dp=pj.find(p=>p.page==='daily-handicap');
 const N=V22?['Thirteen','thirteen']:V21?['Twelve','twelve']:['Eleven','eleven'];
 ok('pages.json home value/alt say Eleven / eleven (v21: Twelve / twelve; v22: Thirteen / thirteen)',(V23?hp.value==='14 calculators: Daily Handicap, foursomes, Skins, Match play, Nassau and more, built for your phone.'&&hp.alt==='Golf Calculators: 14 calculators: Daily Handicap, foursomes, Skins, Match play, Nassau and more, built for your phone. golfcalculators.com':hp.value===N[0]+' calculators: Skins, Match play, 4BBB, Nassau, Wolf and more, built for your phone.'&&hp.alt==='Golf Calculators: '+N[1]+' golf calculators including Skins, Match play, 4BBB, Nassau and Wolf, built for your phone. golfcalculators.com'));
 const mp=new JSDOM(rd('match-play-handicap-calculator.html')).window.document;
 ok('match play: 4th Related card to 4BBB',[...mp.querySelectorAll('.gc-next a')].length===(V23?6:4)&&txt(mp.querySelector('.gc-next a[href="/4bbb-handicap-calculator"]'))==='4BBB handicap →Playing 4BBB? Allowances for four-ball Stableford, stroke and match play from Daily Handicaps.');
 const sf=new JSDOM(rd('stableford.html')).window.document;ok('stableford: second card in #setup-next',sf.querySelectorAll('#setup-next a.next-card').length===(sf.getElementById('stb-quick')?4:2)&&!!sf.querySelector('#setup-next a.next-card[href="/4bbb-handicap-calculator"]'));
 const dh=new JSDOM(rd('daily-handicap.html')).window.document,mc=dh.querySelector('a.next-card[href="/match-play-handicap-calculator"]');
 ok('daily handicap: 4BBB card under the match-play card; match-play card no longer says "not Daily Handicaps"',!!mc&&mc.nextElementSibling&&mc.nextElementSibling.getAttribute('href')==='/4bbb-handicap-calculator'&&txt(mc.querySelector('span'))==='Singles, four-ball or foursomes: who gets how many strokes. In Australia, start from the Daily Handicap.'&&!/not Daily Handicaps/.test(rd('daily-handicap.html')));
 ok('header nav on the 4BBB page (v21: Skins / Stableford / Daily Hcp / Handicap)',[...new JSDOM(src).window.document.querySelectorAll('.gc-nav a')].map(txt).join('/')==='Skins/Stableford/Daily Hcp/Handicap');}
// ---- 10. B1: served default help text on Las Vegas and Nines ----
{const lvs=rd('las-vegas-golf-calculator.html'),nns=rd('nines-calculator.html');
 const lv=new JSDOM(lvs).window.document,nn=new JSDOM(nns).window.document;
 const lh=boot(path.join(SITE,'las-vegas-golf-calculator.html'),{url:'https://golfcalculators.com/las-vegas-golf-calculator'}),nh=boot(path.join(SITE,'nines-calculator.html'),{url:'https://golfcalculators.com/nines-calculator'});
 ok('Las Vegas served #ro-help = roText(default)',txt(lv.getElementById('ro-help'))==='Holes 1–6: players 1 + 2 v 3 + 4. Holes 7–12: 1 + 3 v 2 + 4. Holes 13–18: 1 + 4 v 2 + 3.'&&txt(lv.getElementById('ro-help'))===txt(lh.$('ro-help')));
 ok('Nines served #md-help = mdHelp(default)',txt(nn.getElementById('md-help'))==='Nines is for 3 players: 5, 3 and 1 points a hole. Ties: 4-4-1, 5-2-2 or 3-3-3.'&&txt(nn.getElementById('md-help'))===txt(nh.$('md-help')));
 ok('both reserve a min-height for the longest variant',/#ro-help\{min-height:/.test(lvs)&&/#md-help\{min-height:/.test(nns));
 const same=(sd,hd,root)=>[...sd.querySelectorAll(root+' [id]')].filter(e=>hd.getElementById(e.id)).every(e=>{const x=hd.getElementById(e.id);return e.hasAttribute('hidden')===x.hasAttribute('hidden');});
 ok('Las Vegas #entry: served hidden state = rendered default',same(lv,lh.d,'#entry'));ok('Nines #entry: served hidden state = rendered default',same(nn,nh.d,'#entry'));
 ok('4BBB #entry: served hidden state = rendered default',same(new JSDOM(src).window.document,mk().d,'#entry'));}
// ---- 11. B2: no bare "Scratch" in served HTML ----
{const files=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')),bad=[];
 const PIN='(GA × Slope ÷ 113 + Scratch − Par) × 0.93.'; // v21: the PO-pinned DH meta (builder-msg-v21 §1.1) is the one allowed short form
 for(const n of files){const s=rd(n).split(PIN).join(' ').replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g,' ').replace(/<style[^>]*>[\s\S]*?<\/style>/g,' ');
  const vis=s.replace(/<(?!meta)[^>]*>/g,' ');
  for(const m of vis.matchAll(/Scratch(?! Rating| and Slope Ratings)/g))bad.push(n+': '+vis.slice(m.index-20,m.index+30));
  const vis2=vis.replace(/<meta[^>]*content="([^"]*)"[^>]*>/g,' $1 ').replace(/<meta[^>]*>/g,' ');
  for(const m of vis2.matchAll(/scratch/g)){const ctx=vis2.slice(Math.max(0,m.index-8),m.index+7);if(!/(towards|is|off) scratch$/.test(ctx))bad.push(n+': '+vis2.slice(m.index-20,m.index+30));}}
 ok('served HTML: capital "Scratch" only as "Scratch Rating" / "Scratch and Slope Ratings"; lowercase only "towards/is/off scratch"',!bad.length,bad.slice(0,3).join(' | '));
 ok('HI label reads "Scratch Rating"; DH comment says "Scratch Rating 71"',/<label class="gc-label" for="cr">Scratch Rating<\/label>/.test(rd('handicap-calculator.html'))&&/Scratch Rating 71, Par 72: men 14/.test(rd('daily-handicap.html')));
 const pj=JSON.parse(rd('tools/og-images/pages.json')).find(p=>p.page==='daily-handicap');
 ok('pages.json daily-handicap value and alt say Scratch Rating; DH og/twitter alt follow',pj.value==='Slope, Scratch Rating and par in. A printable lookup chart out.'&&pj.alt==='Daily Handicap Chart: Slope, Scratch Rating and par in. A printable lookup chart out. golfcalculators.com'&&rd('daily-handicap.html').includes('content="'+pj.alt+'"'));}
process.exit(report('v20-4bbb')?1:0);
})();
