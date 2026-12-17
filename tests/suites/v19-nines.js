// v19: /nines-calculator, Nines (5-3-1) and Split Sixes (4-2-0) in one tool (PO spec builder-msg-v19 + v19-acceptance,
// Russ Isaac 6 Dec 2026). House games with no official rulebook. Fixtures N1-N4, S1-S4, SS4 and the Load example are the PO's.
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F=path.join(SITE,'nines-calculator.html');
if(!fs.existsSync(F)){console.log('SKIP  no /nines-calculator on this branch');process.exit(0);}
const URLP='https://golfcalculators.com/nines-calculator';
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');const src=rd('nines-calculator.html');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const mk=(url=URLP,opt={})=>boot(F,{url,beforeParse(w){zip(w);},storage:opt.storage});
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const txt=e=>e?norm(e.textContent):'';
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
const words=s=>norm(s).split(' ').filter(Boolean).length;
(async()=>{
const h0=mk(),N=h0.w.GCNines,d0=new JSDOM(src).window.document;
const SI=[...Array(18)].map((_,i)=>i+1);
const one=(mode,sc,o={})=>N.nines(Object.assign({mode,n:sc.length,holes:18,stake:5,net:false,strokes:sc.map(()=>0),si:SI,scores:{1:sc}},o));
const pays=r=>r.payments.map(p=>`${'ABCD'[p.from]}>${'ABCD'[p.to]}:${p.amount.toFixed(2)}`).join(' ');
const pts=r=>r.holes[0].pts.join('-');
// ---- 1. PO fixtures ----
{const want=[[[4,5,6],'5-3-1','4-2-0','30,0,-30','C>A:30.00'],[[4,4,5],'4-4-1','3-3-0','15,15,-30','C>A:15.00 C>B:15.00'],[[4,5,5],'5-2-2','4-1-1','30,-15,-15','B>A:15.00 C>A:15.00'],[[4,4,4],'3-3-3','2-2-2','0,0,0','']];
 want.forEach(([sc,np,sp,bal,pay],i)=>{
  const r=one('nines',sc),s=one('split6',sc);
  ok(`N${i+1} ${sc.join(',')} → ${np}, balances ${bal}, pays "${pay||'none'}"`,pts(r)===np&&r.bal.join()===bal&&pays(r)===pay,pts(r)+' '+r.bal.join()+' '+pays(r));
  ok(`S${i+1} Split Sixes 3 players ${sc.join(',')} → ${sp}, same money as N${i+1}`,pts(s)===sp&&s.bal.join()===bal&&pays(s)===pay,pts(s)+' '+s.bal.join());});
 const r=one('split6',[4,5,6,7]);
 ok('SS4 4,5,6,7 → 4-2-0-0, pairwise +10/+2/−6/−6 → +$50/+$10/−$30/−$30',pts(r)==='4-2-0-0'&&r.pairwise.join()==='10,2,-6,-6'&&r.bal.join()==='50,10,-30,-30',r.bal.join());
 ok('SS4 pays: Casey pays Alex $30.00, Drew pays Alex $20.00, Drew pays Blake $10.00',pays(r)==='C>A:30.00 D>A:20.00 D>B:10.00',pays(r));
 const t4=[[[4,4,6,7],'3-3-0-0'],[[4,4,6,6],'3-3-0-0'],[[4,5,5,7],'4-1-1-0'],[[4,4,4,7],'2-2-2-0'],[[4,5,5,5],'3-1-1-1'],[[4,4,4,4],'1.5-1.5-1.5-1.5'],[[4,5,6,6],'4-2-0-0']];
 for(const [sc,p] of t4)ok(`Split Sixes 4 players ${sc.join(',')} → ${p}`,pts(one('split6',sc))===p,pts(one('split6',sc)));
 ok('tie order does not depend on seat (6,5,4 → 1-3-5)',pts(one('nines',[6,5,4]))==='1-3-5');
 const all=[[4,5,6],[4,4,5],[4,5,5],[4,4,4],[5,4,4],[6,4,5]];
 ok('every hole: Nines totals 9 points and Split Sixes 6; balances sum to 0',all.every(sc=>{const a=one('nines',sc),b=one('split6',sc);return a.holes[0].pts.reduce((x,y)=>x+y)===9&&b.holes[0].pts.reduce((x,y)=>x+y)===6&&Math.abs(a.bal.reduce((x,y)=>x+y))<1e-9;}));
 const net=one('nines',[5,5,6],{net:true,strokes:N.strokes([0,10,10],100)});
 ok('net: CH 0/10/10, SI 1, gross 5,5,6 → net 5,4,5: Blake 5, Alex and Casey tie on 2',net.holes[0].net.join()==='5,4,5'&&pts(net)==='2-5-2',net.holes[0].net.join()+' '+pts(net));}
// ---- 2. Load example ----
{const h=mk();h.$('btn-example').click();
 ok('Load example (N1–N4): Casey pays Alex $75.00 and nothing else',/Casey pays Alex \$75\.00/.test(txt(h.$('hero')))&&h.$('nn-pays').querySelectorAll('.nn-pay').length===1,txt(h.$('hero')));
 ok('balances +$75 / $0 / −$75',/Alex 17 pts, pairwise \+15\+\$75\.00/.test(txt(h.$('nn-bal')))&&/Blake 12 pts, pairwise 0\$0\.00/.test(txt(h.$('nn-bal')))&&/Casey 7 pts, pairwise −15−\$75\.00/.test(txt(h.$('nn-bal'))),txt(h.$('nn-bal')));
 const why=txt(h.$('nn-why'));
 ok('why lists 5-3-1, 4-4-1, 5-2-2 and the 3-3-3 halve',/5-3-1/.test(why)&&/4-4-1/.test(why)&&/5-2-2/.test(why)&&/3-3-3, all tied, a halve/.test(why),why);
 ok('Load example fires no nines_settle',!evs(h).some(e=>e[0]==='nines_settle'));
 ok('Share (solid) + Copy link (secondary) in one row under the hero',(()=>{const row=h.$('actions'),b=[...row.querySelectorAll('button')];return row.classList.contains('gc-share-row')&&b.length===2&&/gc-btn-primary/.test(b[0].className)&&/gc-btn-secondary/.test(b[1].className)&&!!(h.$('hero').compareDocumentPosition(row)&4);})());
 ok('gear filled from tool "nines"; signup card hidden on the example',!h.$('gc-gear').hidden&&h.$('gc-gear').querySelectorAll('a').length>=2&&h.$('gc-nl-card').hidden);}
// ---- 3. setup: defaults, modes, players ----
{const h=mk(),S=()=>h.w.GCNinesUI.state();
 ok('defaults: Nines, 3 players, 18 holes, $5, gross',S().md==='nines'&&S().n===3&&S().hl===18&&S().stake===5&&S().net===0);
 ok('Nines: 4 players is disabled and the fourth row hidden',h.d.querySelector('input[name=np][value="4"]').disabled&&h.$('row3').hidden);
 radio(h,'md','split6');ok('Split Sixes: 4 players enabled',!h.d.querySelector('input[name=np][value="4"]').disabled);
 radio(h,'np',4);ok('Split Sixes 4 players shows the fourth row and the 4-2-0-0 help',!h.$('row3').hidden&&/4, 2, 0 and 0/.test(txt(h.$('md-help'))),txt(h.$('md-help')));
 radio(h,'md','nines');ok('switching back to Nines forces 3 players',S().n===3&&h.$('row3').hidden);
 ok('names capped at 24 characters',[0,1,2,3].every(i=>h.$('pn'+i).getAttribute('maxlength')==='24'));
 h.set('stake','0');h.fire(h.$('stake'),'focusout');await tick(30);
 ok('stake 0 rejected like Skins (message, aria-invalid, Start disabled)',txt(h.$('stake-err'))==='Enter a stake above $0, e.g. 5'&&h.$('stake').getAttribute('aria-invalid')==='true'&&h.$('btn-start').disabled===true);
 h.set('stake','5');h.fire(h.$('stake'),'focusout');await tick(30);ok('stake 5 accepted',h.$('btn-start').disabled===false);
 radio(h,'hl',9);ok('9 holes',S().hl===9);
 ok('no type="number" input; numeric inputs carry inputmode',![...h.d.querySelectorAll('input')].some(i=>i.type==='number')&&['stake','ph0'].every(id=>!!h.$(id).getAttribute('inputmode')));}
// ---- 4. real rounds: nines_settle params, storage ----
{const h=mk();['Alex','Blake','Casey'].forEach((n,i)=>h.set('pn'+i,n));h.$('btn-start').click();
 [4,5,6].forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});
 ok('live preview: 5-3-1 before Next',/5-3-1/.test(txt(h.$('nn-live'))),txt(h.$('nn-live')));
 h.$('btn-next').click();
 const stored=JSON.parse(h.w.localStorage.getItem('gc_nines_v1')||'null');
 ok('saved to localStorage gc_nines_v1 (known keys only)',!!stored&&stored.nm[0]==='Alex'&&Object.keys(stored.sc).length===1&&Object.keys(stored).every(k=>['v','md','n','nm','hl','st','net','hc','si','sc','cur','scr'].includes(k)),Object.keys(stored||{}).join());
 h.$('btn-settle').click();
 ok('UI N1: Casey pays Alex $30.00',/Casey pays Alex \$30\.00/.test(txt(h.$('hero'))),txt(h.$('hero')));
 const ns=evs(h).filter(e=>e[0]==='nines_settle');ok('nines_settle {mode:"nines", players:"3"} once',JSON.stringify(ns)==='[["nines_settle",{"mode":"nines","players":"3"}]]',JSON.stringify(ns));
 const blob=JSON.stringify([...h.w.dataLayer].map(a=>[...a]));ok('no names, scores or money in the dataLayer',!/Alex|Blake|Casey|\$|30\.00/.test(blob.replace(/\d{4}-\d\d-\d\dT[^"]*/g,'')));
 ok('gcTrack accepts only nines/3, split6/3, split6/4',h.w.gcTrack('nines_settle','nines','nines','3')===true&&h.w.gcTrack('nines_settle','nines','split6','4')===true&&h.w.gcTrack('nines_settle','nines','nines','4')===false&&h.w.gcTrack('nines_settle','nines','split6','5')===false&&h.w.gcTrack('nines_settle','wolf','nines','3')===false);
 const back=mk(URLP,{storage:{gc_nines_v1:h.w.localStorage.getItem('gc_nines_v1')}});ok('reload restores the round',back.w.GCNinesUI.state().names[0]==='Alex'&&Object.keys(back.w.GCNinesUI.state().scores).length===1);}
{const h=mk();radio(h,'md','split6');radio(h,'np',4);['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));h.$('btn-start').click();
 [4,5,6,7].forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});h.$('btn-next').click();h.$('btn-settle').click();
 const t=txt(h.$('hero'));ok('UI SS4: Casey pays Alex $30.00, Drew pays Alex $20.00, Drew pays Blake $10.00',/Casey pays Alex \$30\.00/.test(t)&&/Drew pays Alex \$20\.00/.test(t)&&/Drew pays Blake \$10\.00/.test(t),t);
 ok('nines_settle {mode:"split6", players:"4"}',JSON.stringify(evs(h).filter(e=>e[0]==='nines_settle'))==='[["nines_settle",{"mode":"split6","players":"4"}]]');}
// ---- 5. share link ----
{const h=mk();h.$('btn-example').click();const link=await h.w.GCNinesUI.link();
 ok('share link: #r= with utm_campaign=nines',/^https:\/\/golfcalculators\.com\/nines-calculator\?utm_source=share&utm_medium=link&utm_campaign=nines#r=/.test(link),link.slice(0,100));
 ok('share text ≤6 lines, link last',(()=>{const t=h.w.GCNinesUI.shareText();return t.split('\n').length<=6&&t.split('\n').pop()===link&&/Casey pays Alex \$75\.00/.test(t);})());
 const v=mk(link);await tick(80);
 ok('viewer: read-only with the same payments, nothing stored, no nines_settle',v.w.GCNinesUI.view()!==null&&/Casey pays Alex \$75\.00/.test(txt(v.$('hero')))&&v.$('entry').hidden&&!v.w.localStorage.getItem('gc_nines_v1')&&!evs(v).some(e=>e[0]==='nines_settle'));
 v.$('nn-own').click();ok('Start your own clears the fragment',v.w.location.hash===''&&!v.$('entry').hidden);}
for(const [label,obj] of [['nines with 4',{v:1,md:'nines',n:4,nm:['a','b','c','d'],hl:18,st:5,net:0}],['stake 0',{v:1,md:'nines',n:3,nm:['a','b','c'],hl:18,st:0,net:0}],['bad mode',{v:1,md:'x',n:3,nm:['a','b','c'],hl:18,st:5,net:0}],['scores wrong length',{v:1,md:'split6',n:4,nm:['a','b','c','d'],hl:18,st:5,net:0,sc:{1:[4,4,4]}}]]){
  const code='1.'+Buffer.from(JSON.stringify(obj)).toString('base64url');const v=mk(URLP+'#r='+code);await tick(40);
  ok(`hostile/damaged link (${label}): "can't be opened"`,v.d.documentElement.classList.contains('nn-err-v')&&/can’t be opened/.test(txt(v.$('nn-shared'))));}
// ---- 6. static ----
{const d=d0,meta=(a,k)=>(d.querySelector(`meta[${a}="${k}"]`)||{getAttribute:()=>''}).getAttribute('content');
 ok('title is exactly "Nines & Split Sixes Calculator | 5-3-1 and 4-2-0" (48)',d.title==='Nines & Split Sixes Calculator | 5-3-1 and 4-2-0'&&d.title.length===48,d.title);
 ok('meta description is the PO text (115)',meta('name','description')==='Score Nines (5-3-1) or Split Sixes (4-2-0) hole by hole, including ties, then who pays whom in the fewest payments.'&&meta('name','description').length===115);
 ok('exactly one h1: "Nines and Split Sixes calculator"',d.querySelectorAll('h1').length===1&&txt(d.querySelector('h1'))==='Nines and Split Sixes calculator');
 ok('canonical and og:image',d.querySelector('link[rel=canonical]').href===URLP&&meta('property','og:image')==='https://golfcalculators.com/og/nines-calculator.png');
 const png=fs.readFileSync(path.join(SITE,'og/nines-calculator.png'));ok('og PNG 1200×630 under 300 KB',png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024,png.length+' bytes');
 ok('data-gc nines-v1; signup tool "nines"; teaser kept',d.body.getAttribute('data-gc')==='nines-v1'&&[...d.querySelectorAll('input[name=tool]')].every(i=>i.value==='nines')&&/Wolf, Las Vegas and Nines\. One email a month, max\./.test(d.getElementById('gc-nl-card').textContent));
 const how=txt(d.getElementById('learn')),faqs=[...d.querySelectorAll('.gc-faq-item')],faqT=faqs.map(txt).join(' ');
 ok('How: no official rulebook, default variants named, checked 6 Dec 2026, section 10(B)',/no official rulebook/i.test(how)&&/default variants/.test(how)&&/checked 6 Dec 2026/.test(how)&&/section 10\(B\)/.test(how));
 ok('How/FAQ never call Split Sixes "5-3-1"',!/Split Sixes[^.]{0,40}\b5-3-1|5-3-1[^.]{0,20}Split Sixes \(/.test(how+' '+faqT.replace(/5-3-1 and 4-2-0/g,'')));
 ok('worked example = Load example (Casey pays Alex $75.00)',txt(d.querySelector('.gc-learn-result'))==='Casey pays Alex $75.00.');
 ok('FAQ answers ≤ 60 words',faqs.every(f=>words(f.querySelector('p').textContent)<=60),faqs.map(f=>words(f.querySelector('p').textContent)).join());
 ok('/nines-calculator.html redirects 301!; sitemap lists it',/^\/nines-calculator\.html \/nines-calculator 301!$/m.test(rd('_redirects'))&&rd('sitemap.xml').includes('<loc>https://golfcalculators.com/nines-calculator</loc>'));
 const aff=JSON.parse(rd('affiliates.json'));ok('affiliates.json tool "nines" with 2–3 known items',(aff.tools.nines||[]).length>=2&&aff.tools.nines.length<=3&&aff.tools.nines.every(i=>aff.items.some(x=>x.id===i)));
 ok('privacy lists nines_settle with only the game and player count',/when a Nines or Split Sixes round is settled \(with only the game, Nines or Split Sixes, and the number of players: 3 or 4\)/.test(rd('privacy.html')));
 ok('feedback offers the page; footer ?from=',/<option value="nines-calculator">/.test(rd('feedback.html'))&&!!d.querySelector('.gc-footer a[href="/feedback?from=nines-calculator"]'));
 ok('no webfont, no script src, weights 400/700',!/@font-face|fonts\.g/.test(src)&&![...d.querySelectorAll('script[src]')].length&&!/font-weight:\s*(500|600|750|800|900)\b/.test(src));}
{const hd=new JSDOM(rd('index.html')).window.document,a=hd.querySelector('.lp-cards a[href="/nines-calculator"]');
 ok('home: Nines tile with 32×32 SVG and the Load example sample',!!a&&!!a.querySelector('svg.lp-ic[width="32"][height="32"]')&&txt(a.querySelector('.lp-eg'))==='Casey pays Alex $75');
 ok('home: How we calculate links Nines',!!hd.querySelector('#how-we-calculate a[href="/nines-calculator#how-h"]'));
 for(const n of ['wolf-golf-calculator.html','skins.html'])ok(`${n}: links to /nines-calculator`,!!new JSDOM(rd(n)).window.document.querySelector('a[href="/nines-calculator"]'));
 const desc=(hd.querySelector('meta[name=description]')||{}).content;
 ok('home meta is exactly the PO text (134) and says Ten (v20: Eleven, 143, with 4BBB; v21: Twelve, 152, with Ambrose; v22: Thirteen, 154, with the trip page)',fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?desc==='14 free golf calculators: Daily Handicap, Ambrose, foursomes, 4BBB, Stableford, skins, matchplay, Nassau, Wolf, Vegas, Nines, scramble, GA Handicap, trips.'&&!/Thirteen/.test(desc) /* v23 item 4: the spec string */:fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?desc==='Thirteen free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.'&&desc.length===154:fs.existsSync(path.join(SITE,'ambrose-handicap-calculator.html'))?desc==='Twelve free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.'&&desc.length===152:fs.existsSync(path.join(SITE,'4bbb-handicap-calculator.html'))?desc==='Eleven free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Handicap Index and Daily Handicap.'&&desc.length===143:desc==='Ten free golf calculators: skins, Stableford, match play, Nassau, Wolf, Las Vegas, Nines, scramble, Handicap Index and Daily Handicap.'&&desc.length===134,desc);}
process.exit(report('v19-nines')?1:0);
})();
