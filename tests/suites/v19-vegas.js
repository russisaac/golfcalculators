// v19: /las-vegas-golf-calculator (PO spec builder-msg-v19 + v19-acceptance, Russ Isaac 6 Dec 2026).
// Las Vegas is a betting game with house rules; there is no official rulebook. Fixtures LV1-LV4, LV-3DIGIT, LV-NET and the
// Load example are the PO's (par 4, fixed teams Alex + Blake v Casey + Drew, flip on, cap off, gross, $5 a point).
// LV-CAP: the spec's text says "49 v 56, C+D win 7", but the lower number wins (the spec's own rule, which LV-3DIGIT relies
// on), so 49 v 56 is a 7-point win for A+B. This suite pins the rule and the release notes flag the conflict for the PO.
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F=path.join(SITE,'las-vegas-golf-calculator.html');
if(!fs.existsSync(F)){console.log('SKIP  no /las-vegas-golf-calculator on this branch');process.exit(0);}
const URLP='https://golfcalculators.com/las-vegas-golf-calculator';
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');const src=rd('las-vegas-golf-calculator.html');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const mk=(url=URLP,opt={})=>boot(F,{url,beforeParse(w){zip(w);},storage:opt.storage});
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const txt=e=>e?norm(e.textContent):'';
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
const words=s=>norm(s).split(' ').filter(Boolean).length;
(async()=>{
const h0=mk(),V=h0.w.GCVegas,d0=new JSDOM(src).window.document;
const SI=[...Array(18)].map((_,i)=>i+1);
const G=o=>Object.assign({holes:18,stake:5,flip:true,cap:false,rotate:false,net:false,strokes:[0,0,0,0],si:SI,par:{},scores:{}},o);
const one=(sc,o={})=>V.vegas(G(Object.assign({scores:{1:sc}},o)));
const pays=r=>r.payments.map(p=>`${'ABCD'[p.from]}>${'ABCD'[p.to]}:${p.amount.toFixed(2)}`).join(' ');
// ---- 1. PO fixtures (engine) ----
{let r=one([4,5,4,6]);
 ok('LV1 4,5,4,6 → 45 v 46, A+B win 1: +$2.50/+$2.50/−$2.50/−$2.50',r.holes[0].num.join()==='45,46'&&r.points.join()==='1,1,-1,-1'&&r.bal.join()==='2.5,2.5,-2.5,-2.5',r.holes[0].num.join());
 ok('LV1 pays: Casey pays Alex $2.50, Drew pays Blake $2.50',pays(r)==='C>A:2.50 D>B:2.50',pays(r));
 r=one([3,5,4,5]);
 ok('LV2 Alex birdie flips C+D: 35 v 54, A+B +19 → ±$47.50',r.holes[0].num.join()==='35,54'&&r.holes[0].flipped===1&&r.holes[0].diff===19&&r.bal.join()==='47.5,47.5,-47.5,-47.5',r.holes[0].num.join());
 ok('LV2 pays: Casey pays Alex $47.50, Drew pays Blake $47.50',pays(r)==='C>A:47.50 D>B:47.50',pays(r));
 r=one([5,5,4,5]);
 ok('LV3 55 v 45: C+D win 10 → Alex pays Casey $25.00, Blake pays Drew $25.00',r.holes[0].num.join()==='55,45'&&r.bal.join()==='-25,-25,25,25'&&pays(r)==='A>C:25.00 B>D:25.00',pays(r));
 r=one([4,5,5,4]);
 ok('LV4 45 v 45 halves: nothing paid',r.holes[0].num.join()==='45,45'&&r.holes[0].win===null&&r.payments.length===0);
 r=one([4,10,5,6]);
 ok('LV-3DIGIT 4,10 → 410 v 56: C+D win 354 → ±$885; Alex pays Casey $885.00, Blake pays Drew $885.00',r.holes[0].num.join()==='410,56'&&r.holes[0].diff===354&&pays(r)==='A>C:885.00 B>D:885.00',pays(r));
 ok('10 and 12 make 1012',V.teamNumber(10,12,false)===1012&&V.teamNumber(12,10,false)===1012);
 r=one([4,10,5,6],{cap:true});
 ok('LV-CAP: cap at 9 before pairing, 4 and 10 → 49 v 56, a 7-point hole (±$17.50); lower number wins, so Casey pays Alex $17.50, Drew pays Blake $17.50',r.holes[0].num.join()==='49,56'&&r.holes[0].diff===7&&pays(r)==='C>A:17.50 D>B:17.50',pays(r));
 r=one([4,6,4,4],{net:true,strokes:V.strokes([0,10,0,10],100)});
 ok('LV-NET CH 0/10/0/10, SI 1: net 4,5,4,3; Drew net birdie flips A+B 45 → 54 v 34',r.holes[0].net.join()==='4,5,4,3'&&r.holes[0].num.join()==='54,34',r.holes[0].num.join());
 ok('LV-NET: C+D +20 → Alex pays Casey $50.00, Blake pays Drew $50.00',r.holes[0].diff===20&&pays(r)==='A>C:50.00 B>D:50.00',pays(r));
 r=one([3,5,3,5]);ok('both teams birdie: nothing flips (35 v 35)',r.holes[0].num.join()==='35,35'&&r.holes[0].flipped===-1);
 r=one([2,5,4,5]);ok('an eagle flips once, like a birdie (25 v 54)',r.holes[0].num.join()==='25,54');
 r=one([3,5,4,5],{flip:false});ok('flip off: 35 v 45',r.holes[0].num.join()==='35,45');
 r=V.vegas(G({par:{1:5},scores:{1:[4,5,5,6]}}));ok('par 5: a 4 is a birdie (45 v 65)',r.holes[0].num.join()==='45,65');
 ok('fewest-payments helper = the Skins rule',JSON.stringify(V.fewest([-30,-90,-50,170]).map(p=>[p.from,p.to,p.amount]))==='[[1,3,90],[2,3,50],[0,3,30]]');}
// ---- 2. rotation ----
{ok('rotate: holes 1–6 A+B v C+D, 7–12 A+C v B+D, 13–18 A+D v B+C',JSON.stringify([1,6,7,12,13,18].map(h=>V.teamsFor(h,true)))==='[[[0,1],[2,3]],[[0,1],[2,3]],[[0,2],[1,3]],[[0,2],[1,3]],[[0,3],[1,2]],[[0,3],[1,2]]]');
 ok('fixed teams: A+B v C+D on every hole',[1,7,13,18].every(h=>JSON.stringify(V.teamsFor(h,false))==='[[0,1],[2,3]]'));
 const r=V.vegas(G({rotate:true,scores:{7:[4,5,4,6]},}));ok('engine stops at the first unscored hole',r.played===0);
 const sc={};for(let i=1;i<=7;i++)sc[i]=[4,5,4,6];const r7=V.vegas(G({rotate:true,scores:sc}));
 ok('rotate on hole 7: A+C (44) v B+D (56), so Alex and Casey win 12 there',r7.holes[6].num.join()==='44,56'&&r7.holes[6].diff===12,r7.holes[6].num.join());}
// ---- 3. Load example ----
{const h=mk();h.$('btn-example').click();
 ok('Load example (LV1–LV4): Casey pays Alex $25.00, Drew pays Blake $25.00',/Casey pays Alex \$25\.00/.test(txt(h.$('hero')))&&/Drew pays Blake \$25\.00/.test(txt(h.$('hero'))),txt(h.$('hero')));
 ok('Load example balances +$25/+$25/−$25/−$25',/Alex \+10 points\+\$25\.00/.test(txt(h.$('lv-bal')))&&/Drew −10 points−\$25\.00/.test(txt(h.$('lv-bal'))),txt(h.$('lv-bal')));
 ok('why lists the flip and the halve',/flipped: Alex birdie/.test(txt(h.$('lv-why')))&&/halved, nothing paid/.test(txt(h.$('lv-why'))),txt(h.$('lv-why')));
 ok('Load example uses fixed teams',h.w.GCVegasUI.state().ro===0);
 ok('Load example fires no vegas_settle',!evs(h).some(e=>e[0]==='vegas_settle'),JSON.stringify(evs(h)));
 ok('result structure: hero → Share (solid) + Copy link (secondary) in one row → ledger',(()=>{const row=h.$('actions'),b=[...row.querySelectorAll('button')];return row.classList.contains('gc-share-row')&&b.length===2&&/gc-btn-primary/.test(b[0].className)&&/gc-btn-secondary/.test(b[1].className)&&!!(h.$('hero').compareDocumentPosition(row)&4);})());
 ok('Load example: gear filled from affiliates.json tool "vegas"; signup card hidden',!h.$('gc-gear').hidden&&h.$('gc-gear').querySelectorAll('a').length>=2&&h.$('gc-nl-card').hidden);}
// ---- 4. a real round: defaults, rotation in the UI, storage, vegas_settle ----
{const h=mk(),S=()=>h.w.GCVegasUI.state();
 ok('defaults: 18 holes, $5, flip on, cap off, rotate on, gross',S().hl===18&&S().stake===5&&S().fl===1&&S().cp===0&&S().ro===1&&S().net===0);
 ['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));h.$('btn-start').click();
 ok('hole 1 strip: Alex + Blake v Casey + Drew',/Hole 1: Alex \+ Blake v Casey \+ Drew/.test(txt(h.$('lv-teamline'))),txt(h.$('lv-teamline')));
 ok('steppers open blank (v22; was: default to par 4, marked default)',[0,1,2,3].every(i=>h.$('sc'+i).value===''&&h.$('sc'+i).placeholder==='\u2013')&&!h.d.querySelector('#scores .gc-stepper.is-default'));
 const parAll=()=>[0,1,2,3].forEach(i=>h.d.querySelector(`button[data-sc="1"][data-i="${i}"]`).click()); // v22: first tap = par
 for(let i=0;i<6;i++){parAll();h.$('btn-next').click();}
 ok('hole 7 strip: partners change to Alex + Casey v Blake + Drew',/Hole 7: Alex \+ Casey v Blake \+ Drew/.test(txt(h.$('lv-teamline'))),txt(h.$('lv-teamline')));
 for(let i=0;i<6;i++){parAll();h.$('btn-next').click();}
 ok('hole 13 strip: Alex + Drew v Blake + Casey',/Hole 13: Alex \+ Drew v Blake \+ Casey/.test(txt(h.$('lv-teamline'))),txt(h.$('lv-teamline')));
 const stored=JSON.parse(h.w.localStorage.getItem('gc_vegas_v1')||'null');
 ok('saved to localStorage gc_vegas_v1 (names, 12 holes, known keys only)',!!stored&&stored.nm[0]==='Alex'&&Object.keys(stored.sc).length===12&&Object.keys(stored).every(k=>['v','nm','hl','st','fl','cp','ro','net','hc','si','sc','pr','cur','scr'].includes(k)),Object.keys(stored||{}).join());
 h.$('btn-settle').click();
 ok('settling twelve all-par holes: all square',/All square/.test(txt(h.$('hero'))),txt(h.$('hero')));
 const vs=evs(h).filter(e=>e[0]==='vegas_settle');ok('vegas_settle {players:"4"} once',JSON.stringify(vs)==='[["vegas_settle",{"players":"4"}]]',JSON.stringify(vs));
 h.$('btn-back').click();h.$('btn-settle').click();ok('vegas_settle not repeated in one visit',evs(h).filter(e=>e[0]==='vegas_settle').length===1);
 const blob=JSON.stringify([...h.w.dataLayer].map(a=>[...a]));ok('no names, scores or money in the dataLayer',!/Alex|Blake|Casey|Drew|\$|5\.00/.test(blob.replace(/\d{4}-\d\d-\d\dT[^"]*/g,'')));
 ok('gcTrack accepts only vegas_settle {players:"4"} for tool vegas',h.w.gcTrack('vegas_settle','vegas','4')===true&&h.w.gcTrack('vegas_settle','vegas','3')===false&&h.w.gcTrack('vegas_settle','wolf','4')===false&&h.w.gcTrack('vegas_settle','vegas',4)===false);
 const back=mk(URLP,{storage:{gc_vegas_v1:h.w.localStorage.getItem('gc_vegas_v1')}});
 ok('reload restores the round',back.w.GCVegasUI.state().names[0]==='Alex'&&Object.keys(back.w.GCVegasUI.state().scores).length===12);}
// ---- 5. UI equals the engine (LV2 by hand, LV-NET by hand) ----
{const h=mk();['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));radio(h,'ro',0);h.$('btn-start').click();
 [3,5,4,5].forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});
 ok('live preview explains the flip before Next',/flipped: Alex birdie/.test(txt(h.$('lv-live'))),txt(h.$('lv-live')));
 h.$('btn-next').click();h.$('btn-settle').click();
 ok('UI LV2: Casey pays Alex $47.50, Drew pays Blake $47.50',/Casey pays Alex \$47\.50/.test(txt(h.$('hero')))&&/Drew pays Blake \$47\.50/.test(txt(h.$('hero'))),txt(h.$('hero')));}
{const h=mk();['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));radio(h,'ro',0);radio(h,'net',1);[0,10,0,10].forEach((v,i)=>h.set('ph'+i,String(v)));h.$('btn-start').click();
 [4,6,4,4].forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});h.$('btn-next').click();h.$('btn-settle').click();
 ok('UI LV-NET: Alex pays Casey $50.00, Blake pays Drew $50.00',/Alex pays Casey \$50\.00/.test(txt(h.$('hero')))&&/Blake pays Drew \$50\.00/.test(txt(h.$('hero'))),txt(h.$('hero')));}
// ---- 6. setup validation ----
{const h=mk();
 ok('names capped at 24 characters',[0,1,2,3].every(i=>h.$('pn'+i).getAttribute('maxlength')==='24')&&(h.set('pn0','X'.repeat(40)),h.w.GCVegasUI.state().names[0].length===24));
 h.set('stake','0');h.fire(h.$('stake'),'focusout');await tick(30);
 ok('stake 0: "Enter a stake above $0, e.g. 5" under the field, aria-invalid, Start disabled (as Skins)',txt(h.$('stake-err'))==='Enter a stake above $0, e.g. 5'&&h.$('stake').getAttribute('aria-invalid')==='true'&&h.$('btn-start').disabled===true);
 h.set('stake','5');h.fire(h.$('stake'),'focusout');await tick(30);ok('stake 5: message gone, Start enabled',h.$('stake-err').textContent===''&&h.$('btn-start').disabled===false);
 h.set('stake','-3');ok('negative stake rejected',h.$('btn-start').disabled===true);h.set('stake','0.5');ok('50c a point accepted',h.w.GCVegasUI.state().stake===0.5&&h.$('btn-start').disabled===false);
 ok('stake help gives the 15–20 point warning in dollars',/15 to 20 points/.test(txt(h.$('stake-help')))&&/\$37\.50 to \$50/.test(txt(h.$('stake-help'))),txt(h.$('stake-help')));
 radio(h,'hl',9);ok('9 holes accepted',h.w.GCVegasUI.state().hl===9);
 ok('no type="number" input; numeric inputs carry inputmode',![...h.d.querySelectorAll('input')].some(i=>i.type==='number')&&['stake','ph0'].every(id=>!!h.$(id).getAttribute('inputmode')));}
// ---- 7. share link #r= ----
{const h=mk();h.$('btn-example').click();const link=await h.w.GCVegasUI.link();
 ok('share link: #r= with utm_campaign=vegas on the canonical URL',/^https:\/\/golfcalculators\.com\/las-vegas-golf-calculator\?utm_source=share&utm_medium=link&utm_campaign=vegas#r=/.test(link),link.slice(0,120));
 ok('share text ≤6 lines, link last',(()=>{const t=h.w.GCVegasUI.shareText();return t.split('\n').length<=6&&t.split('\n').pop()===link&&/Casey pays Alex \$25\.00/.test(t);})());
 const v=mk(link);await tick(80);
 ok('opening the link: read-only view with the same payments',v.w.GCVegasUI.view()!==null&&/Casey pays Alex \$25\.00/.test(txt(v.$('hero')))&&/shared/i.test(txt(v.$('hero'))),txt(v.$('hero')).slice(0,80));
 ok('viewer: setup and Load example hidden, "Start your own" offered, nothing stored, no vegas_settle',v.$('entry').hidden&&v.$('btn-example').hidden&&!v.$('lv-own').hidden&&!v.w.localStorage.getItem('gc_vegas_v1')&&!evs(v).some(e=>e[0]==='vegas_settle'));
 v.$('lv-own').click();ok('Start your own: fragment cleared, own setup back',v.w.location.hash===''&&!v.$('entry').hidden&&v.w.GCVegasUI.view()===null);}
for(const [label,obj] of [['stake 0',{v:1,nm:['a','b','c','d'],hl:18,st:0,fl:1,cp:0,ro:1,net:0}],['3 names',{v:1,nm:['a','b','c'],hl:18,st:5,fl:1,cp:0,ro:1,net:0}],['scores wrong length',{v:1,nm:['a','b','c','d'],hl:18,st:5,fl:1,cp:0,ro:1,net:0,sc:{1:[4,4,4]}}],['hole 19',{v:1,nm:['a','b','c','d'],hl:18,st:5,fl:1,cp:0,ro:1,net:0,sc:{19:[4,4,4,4]}}],['bad flag',{v:1,nm:['a','b','c','d'],hl:18,st:5,fl:2,cp:0,ro:1,net:0}]]){
  const code='1.'+Buffer.from(JSON.stringify(obj)).toString('base64url');const v=mk(URLP+'#r='+code);await tick(40);
  ok(`hostile/damaged link (${label}): "can't be opened"`,v.d.documentElement.classList.contains('lv-err-v')&&/can’t be opened/.test(txt(v.$('lv-shared'))));}
{const code='1.'+Buffer.from(JSON.stringify({v:1,nm:['<img src=x onerror=window.pwned=1>','B','C','D'],hl:18,st:5,fl:1,cp:0,ro:0,net:0,sc:{1:[4,5,4,6]}})).toString('base64url');const v=mk(URLP+'#r='+code);await tick(40);
 ok('names from a link are text, never HTML',!v.$('result').querySelector('img')&&!v.w.pwned);}
// ---- 8. static: head, content, wiring ----
{const d=d0,meta=(a,k)=>(d.querySelector(`meta[${a}="${k}"]`)||{getAttribute:()=>''}).getAttribute('content');
 ok('title is exactly "Las Vegas Golf Calculator | 2v2 Pairing & Settle-Up" (51)',d.title==='Las Vegas Golf Calculator | 2v2 Pairing & Settle-Up'&&d.title.length===51,d.title);
 ok('meta description is the PO text (116)',meta('name','description')==='Score Las Vegas hole by hole: low-high team numbers, optional birdie or eagle flip, cap and net, then who pays whom.'&&meta('name','description').length===116);
 ok('exactly one h1: "Las Vegas golf calculator"',d.querySelectorAll('h1').length===1&&txt(d.querySelector('h1'))==='Las Vegas golf calculator');
 ok('canonical, og:url, og:image',d.querySelector('link[rel=canonical]').href===URLP&&meta('property','og:url')===URLP&&meta('property','og:image')==='https://golfcalculators.com/og/las-vegas-golf-calculator.png');
 const png=fs.readFileSync(path.join(SITE,'og/las-vegas-golf-calculator.png'));
 ok('og PNG 1200×630 under 300 KB',png.slice(1,4).toString()==='PNG'&&png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024,png.length+' bytes');
 const nav=[...d.querySelectorAll('.gc-nav a')].map(a=>a.getAttribute('href')).join();
 ok('4-link header (v21: Handicap replaced Scramble)',nav==='/skins,/stableford,/daily-handicap,/handicap-calculator',nav);
 ok('data-gc vegas-v1; one .gc-r-grid with one .gc-r-side',d.body.getAttribute('data-gc')==='vegas-v1'&&d.querySelectorAll('.gc-r-grid').length===1&&d.querySelectorAll('.gc-r-side').length===1);
 ok('social-scoring sentence in the footer',/These tools are for social scoring, not for submitting an official handicap score\./.test(d.querySelector('.gc-footer-social').textContent));
 ok('signup posts tool "vegas" and keeps the teaser',[...d.querySelectorAll('input[name=tool]')].every(i=>i.value==='vegas')&&/Wolf, Las Vegas and Nines\. One email a month, max\./.test(d.getElementById('gc-nl-card').textContent));
 const learn=d.getElementById('learn'),how=txt(learn),faqs=[...d.querySelectorAll('.gc-faq-item')];
 ok('How: no official rulebook, default variant, sources checked 6 Dec 2026, section 10(B)',/no official rulebook/i.test(how)&&/default/i.test(how)&&/checked 6 Dec 2026/.test(txt(d.getElementById('rules-source')))&&/section 10\(B\)/.test(how));
 ok('How warns a one-sided flip is often 15–20 points ($75–$100 a team, $37.50–$50 a player)',/15 to 20 points/.test(how)&&/\$75 to \$100 a team/.test(how)&&/\$37\.50 to \$50 a player/.test(how));
 ok('worked example = Load example (Casey pays Alex $25.00 and Drew pays Blake $25.00)',/Casey pays Alex \$25\.00 and Drew pays Blake \$25\.00/.test(txt(d.querySelector('.gc-learn-result'))));
 ok('FAQ answers ≤ 60 words',faqs.every(f=>words(f.querySelector('p').textContent)<=60),faqs.map(f=>words(f.querySelector('p').textContent)).join());
 const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
 ok('JSON-LD WebApplication + FAQPage + BreadcrumbList; FAQ count matches',ld['@graph'].map(x=>x['@type']).join()==='WebApplication,FAQPage,BreadcrumbList'&&ld['@graph'][1].mainEntity.length===faqs.length);
 ok('/las-vegas-golf-calculator.html redirects 301! to the clean URL',/^\/las-vegas-golf-calculator\.html \/las-vegas-golf-calculator 301!$/m.test(rd('_redirects')));
 ok('sitemap lists /las-vegas-golf-calculator',rd('sitemap.xml').includes('<loc>https://golfcalculators.com/las-vegas-golf-calculator</loc>'));
 const aff=JSON.parse(rd('affiliates.json'));ok('affiliates.json tool "vegas" with 2–3 known items',(aff.tools.vegas||[]).length>=2&&aff.tools.vegas.length<=3&&aff.tools.vegas.every(i=>aff.items.some(x=>x.id===i)));
 ok('feedback form offers the page; footer link carries ?from=',/<option value="las-vegas-golf-calculator">/.test(rd('feedback.html'))&&!!d.querySelector('.gc-footer a[href="/feedback?from=las-vegas-golf-calculator"]'));
 ok('no webfont, no script src, no <img> besides the logo',!/@font-face|fonts\.g/.test(src)&&![...d.querySelectorAll('script[src]')].length&&[...d.querySelectorAll('img')].every(i=>/favicon\.svg$/.test(i.getAttribute('src'))));
 ok('weights only 400/700',!/font-weight:\s*(500|600|750|800|900)\b/.test(src));
 ok('privacy lists vegas_settle with only the number of players',/when a Las Vegas round is settled \(with only the number of players: 4\)/.test(rd('privacy.html')));
 ok('gc-ga.js: vegas tool, vegas_settle players 4 only',/'vegas'/.test(rd('gc-ga.js'))&&/vegas_settle: \['vegas', \['4'\]\]/.test(rd('gc-ga.js')));}
// ---- 9. home tile + cross-links ----
{const hd=new JSDOM(rd('index.html')).window.document,a=hd.querySelector('.lp-cards a[href="/las-vegas-golf-calculator"]');
 ok('home: Las Vegas tile with a 32×32 SVG and the Load example sample',!!a&&!!a.querySelector('svg.lp-ic[width="32"][height="32"]')&&txt(a.querySelector('.lp-eg'))==='Casey pays Alex $25');
 ok('home: "How we calculate" links Las Vegas',!!hd.querySelector('#how-we-calculate a[href="/las-vegas-golf-calculator#how-h"]'));
 for(const n of ['wolf-golf-calculator.html','nassau-calculator.html','skins.html'])ok(`${n}: links to /las-vegas-golf-calculator`,!!new JSDOM(rd(n)).window.document.querySelector('a[href="/las-vegas-golf-calculator"]'));}
process.exit(report('v19-vegas')?1:0);
})();
