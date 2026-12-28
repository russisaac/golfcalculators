// v18 "search treatment II": /scramble-handicap-calculator, /match-play-handicap-calculator and /nassau-calculator get exact
// titles and metas, query-matched FAQ headings (answers <= 60 words), a how-it-works block of 300-500 words whose worked
// examples are checked against each page's own engine, descriptive internal links to and from home / Daily Handicap /
// Handicap Index; "Scratch" becomes "Scratch Rating" in the Daily Handicap formula text; and every "§" citation becomes
// "section 3(H)"-style text. Calculation engines are untouched; no new GA4 event.
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const rd=f=>fs.readFileSync(path.join(SITE,f),'utf8');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();const words=s=>norm(s).split(' ').filter(Boolean).length;
const un=x=>x.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const mk=(p,o={})=>boot(path.join(SITE,p+'.html'),{url:'https://golfcalculators.com/'+p,beforeParse(w){zip(w);},...o});
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const txt=e=>e?norm(e.textContent):'';
const CONTENT=require(path.join(SITE,'tools/seo/content.js'));
const T3={
 'scramble-handicap-calculator':{title:'Texas Scramble Handicap Calculator | 2, 3 & 4 Man USGA %',tl:56,meta:'Free Texas scramble handicap calculator for 2, 3 or 4 players. USGA allowances (35/15, 30/20/10, 25/20/15/10%) or custom %, with full working shown.',ml:148, // v21 retitle
  faq:['How do you calculate a Texas scramble handicap?','How do you work out a 4-person scramble handicap?','What is a 2-man or 4-man Texas scramble handicap?','How is an Ambrose handicap calculated?','What is the difference between Ambrose and a Texas scramble?','Does Golf Australia use ÷ 8 for Ambrose?']},
 'match-play-handicap-calculator':{title:'Match Play Handicap Calculator | Four-Ball & Foursomes',tl:54,meta:'Who gets how many strokes, and on which holes: singles 100%, four-ball (4BBB) 90% of the difference (2024), foursomes 50%. Stroke table included.',ml:145,
  faq:['How do four-ball (4BBB) match play handicaps work since 2024?','How are foursomes match play strokes worked out?','How many strokes do you get in match play?']},
 'nassau-calculator':{title:'Nassau Golf Calculator | Presses & Who Pays Whom',tl:48,meta:'Score a Nassau hole by hole: front, back and overall, automatic 2-down presses, 1v1 or 2v2 better ball, then who pays whom in the fewest payments.',ml:146,
  faq:['What is a Nassau in golf?','How does a 2-down automatic press work?','Can you press a press?','What is the difference between 1 v 1 and 2 v 2 better ball?','Who pays whom in a Nassau?']}};
const DHMETA='Work out your Golf Australia Daily Handicap and print a free lookup chart for any tees. 2026 formula: (GA × Slope ÷ 113 + Scratch − Par) × 0.93.'; // v21 PO text (144; was the v18 152-char meta)
(async()=>{
// ---- (a) exact titles and metas, one <h1>, FAQ headings, word counts ----
for(const [p,E] of Object.entries(T3)){
  const s=rd(p+'.html'),d=new JSDOM(s).window.document;
  const title=un((s.match(/<title>([^<]*)<\/title>/)||[])[1]||''),meta=un((s.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'');
  ok(`${p}: title is exactly "${E.title}" (${E.tl} chars)`,title===E.title&&title.length===E.tl,title+' '+title.length);
  ok(`${p}: meta description is exactly the spec text (${E.ml} chars)`,meta===E.meta&&meta.length===E.ml,meta.length+'');
  const og=un((s.match(/property="og:title" content="([^"]*)"/)||[])[1]||''),od=un((s.match(/property="og:description" content="([^"]*)"/)||[])[1]||''),tw=un((s.match(/name="twitter:title" content="([^"]*)"/)||[])[1]||''),td=un((s.match(/name="twitter:description" content="([^"]*)"/)||[])[1]||'');
  ok(`${p}: og and twitter title/description equal the title and meta`,og===E.title&&tw===E.title&&od===E.meta&&td===E.meta);
  ok(`${p}: JSON-LD WebApplication description equals the meta`,(()=>{try{const g=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);const a=g['@graph'].find(n=>n['@type']==='WebApplication');return a.description===E.meta;}catch(e){return false;}})());
  const n=(s.match(/<h1[\s>]/g)||[]).length;ok(`${p}: exactly one <h1> in the served HTML`,n===1,String(n));
  const vis=[...d.querySelectorAll('.gc-faq-item')].map(e=>[norm(e.querySelector('h3').textContent),norm(e.querySelector('p').textContent)]);
  ok(`${p}: FAQ headings include the query-matched list`,E.faq.every(q=>vis.some(([h])=>h===q)),E.faq.filter(q=>!vis.some(([h])=>h===q)).join(' | '));
  const lds=[...d.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent));const fq=lds[0]['@graph'].find(x=>x['@type']==='FAQPage');
  ok(`${p}: FAQPage JSON-LD = the visible FAQ`,JSON.stringify(vis)===JSON.stringify(fq.mainEntity.map(q=>[norm(q.name),norm(q.acceptedAnswer.text)])));
  const long=vis.filter(([h,a])=>words(a)>60&&!(p==='match-play-handicap-calculator'&&/Daily Handicap/.test(h)));
  ok(`${p}: every FAQ answer is ≤ 60 words (the PO-pinned Australian Daily Handicap answer on match play is the one exception)`,!long.length,vis.map(([,a])=>words(a)).join());
  const how=CONTENT[p].how,hw=words(how.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&'));
  ok(`${p}: how-it-works + worked example is 300–500 words (${hw}) and is the served text`,hw>=300&&hw<=500&&s.includes(how.trim().split('\n')[1].trim().slice(0,60)),String(hw));
}
ok('match play AU FAQ keeps the PO wording apart from the section citation',/Golf Australia's WHS guide \(January 2026, section 10\(B\)\) works match play strokes from the difference between the players' Daily Handicaps/.test(rd('match-play-handicap-calculator.html')));
// ---- (b) titles ≤ 60, metas ≤ 155, unique over every sitemap page ----
{const loc=[...rd('sitemap.xml').matchAll(/<loc>https:\/\/golfcalculators\.com\/?([^<]*)<\/loc>/g)].map(m=>m[1]||'index');const T=[],M=[],bad=[];
 for(const p of loc){const s=rd(p+'.html');const t=un((s.match(/<title>([^<]*)<\/title>/)||[])[1]||''),m=un((s.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'');if(!t||!m)bad.push(p+' missing');if(t.length>60)bad.push(p+' title '+t.length);if(m.length>155)bad.push(p+' meta '+m.length);T.push(t);M.push(m);}
 ok(`titles ≤ 60 and metas ≤ 155 on all ${loc.length} sitemap pages`,!bad.length&&loc.length>=10,bad.join('; '));
 ok('titles and metas are unique across the sitemap pages',new Set(T).size===T.length&&new Set(M).size===M.length,T.filter((x,i)=>T.indexOf(x)!==i).join('|'));}
// ---- (c) internal links, descriptive, no self-link ----
{const hrefs=(f)=>{const d=new JSDOM(rd(f+'.html')).window.document;return [...d.querySelectorAll('a[href]')].map(a=>[a.getAttribute('href').split('#')[0],norm(a.textContent),!!a.closest('header,nav,.gc-header,.gc-nav')]);};
 const BAD=/^(click here|here|read more|more|link|→)$/i;
 for(const [p,own] of [['scramble-handicap-calculator','/scramble-handicap-calculator'],['match-play-handicap-calculator','/match-play-handicap-calculator'],['nassau-calculator','/nassau-calculator']]){
  const d=new JSDOM(rd(p+'.html')).window.document;const bodyLinks=[...d.querySelectorAll('.gc-learn a[href],.gc-faq a[href],main a[href]')].filter(a=>!a.closest('header,nav')).map(a=>[a.getAttribute('href').split('#')[0],norm(a.textContent)]);
  for(const t of ['/','/daily-handicap','/handicap-calculator'])ok(`${p}: body links to ${t} with descriptive text`,bodyLinks.some(([h,x])=>h===t&&x.length>=8&&!BAD.test(x)),bodyLinks.filter(([h])=>h===t).map(x=>x[1]).join('|'));
  ok(`${p}: no body self-link`,!bodyLinks.some(([h])=>h===own));}
 const all=['/scramble-handicap-calculator','/match-play-handicap-calculator','/nassau-calculator'];
 for(const p of ['index','daily-handicap','handicap-calculator']){const l=hrefs(p).filter(x=>!x[2]);
  for(const t of all){if('/'+p===t)continue;ok(`${p}: links to ${t} with descriptive text`,l.some(([h,x])=>h===t&&x.length>=6),l.filter(([h])=>h===t).map(x=>x[1]).join('|'));}}}
// ---- (d) copy: Scratch Rating in the Daily Handicap formula, no "§" anywhere served ----
{const dh=rd('daily-handicap.html'),ix=rd('index.html');
 ok('DH meta is exactly the spec text (v21: 144 chars), and og/twitter/JSON-LD quote it',un((dh.match(/<meta name="description" content="([^"]*)"/)||[])[1])===DHMETA&&DHMETA.length===144&&un((dh.match(/og:description" content="([^"]*)"/)||[])[1])===DHMETA&&un((dh.match(/twitter:description" content="([^"]*)"/)||[])[1])===DHMETA&&dh.includes('"description": "'+DHMETA+'"'));
 ok('DH visible formula and note say Scratch Rating − Par; no "(Scratch − Par)" or "+ Scratch − Par" anywhere',/\(Scratch Rating − Par\)\) × 0\.93 × Consistency Factor/.test(dh)&&!/Scratch − Par/.test(dh.split(DHMETA).join(''))&&!/Scratch − Par/.test(ix)); // v21: the PO's meta (pinned verbatim) is the one place it may appear
 const d=new JSDOM(dh).window.document;ok('DH rendered formula lines all say Scratch Rating',[...d.querySelectorAll('.dh-note,#how-h ~ p')].filter(e=>/[Ff]ormula/.test(e.textContent)&&/× 0\.93/.test(e.textContent)&&/Par/.test(e.textContent)).every(e=>/Scratch Rating − Par/.test(e.textContent)));
 const hw=new JSDOM(ix).window.document.getElementById('how-we-calculate');
 ok('home #how-we-calculate formula says (Scratch Rating − Par) and cites section 3(H)',!!hw&&/\(Scratch Rating − Par\)\) × 0\.93 × Consistency Factor/.test(hw.textContent)&&/section 3\(H\)/.test(hw.textContent));
 ok('print line of the DH chart carries Scratch Rating − Par (v17 wording kept)',/Scratch Rating − Par/.test(dh)&&/towards scratch/.test(dh));
 const files=fs.readdirSync(SITE).filter(f=>/\.(html|js|css|json|xml|txt|webmanifest|md|svg)$/.test(f)&&f!=='package.json');
 const bad=files.filter(f=>/§|\\u00a7|&sect;|&#167;|&#xa7;/i.test(rd(f)));
 ok(`no "§" (or \\u00a7 / &sect;) in any served file (${files.length} checked)`,!bad.length,bad.join());
 const pages=fs.readdirSync(SITE).filter(f=>f.endsWith('.html'));
 const live=pages.filter(f=>{const h=boot(path.join(SITE,f),{url:'https://golfcalculators.com/'+f.replace('.html',''),beforeParse(w){zip(w);}});return /§/.test(h.d.documentElement.outerHTML);});
 ok('no "§" in any rendered page (after the scripts run)',!live.length,live.join());
 const cite=(f,re)=>re.test(rd(f));
 ok('citations read "section 3(H)", "section 3(B)", "section 10(B)", "section 10(A)", "section 3(I)", "section 3(E)", "section 11" in the pages that cite them',cite('daily-handicap.html',/section 3\(H\)/)&&cite('handicap-calculator.html',/section 3\(B\)/)&&cite('handicap-calculator.html',/section 3\(E\)/)&&cite('match-play-handicap-calculator.html',/section 10\(B\)/)&&cite('scramble-handicap-calculator.html',/section 10\(A\)/)&&cite('skins.html',/section 3\(I\)/)&&cite('stableford.html',/section 11/)&&cite('wolf-golf-calculator.html',/section 10\(B\)/));
 const ci=CONTENT['daily-handicap'].how+CONTENT['match-play-handicap-calculator'].how;ok('tools/seo/content.js has no "§"',!/§/.test(fs.readFileSync(path.join(SITE,'tools/seo/content.js'),'utf8')));}
// ---- (e) worked examples against each page's own engine ----
{const s=rd('scramble-handicap-calculator.html');const h=mk('scramble-handicap-calculator');h.$('btn-example').click();
 ok('scramble Load example: formula line "25% × 10.34 + 20% × 15.35 + 15% × 28.26 + 10% × 37.57 = 13.65." and result "13.65 → 14"',txt(h.$('sc-formula'))==='25% × 10.34 + 20% × 15.35 + 15% × 28.26 + 10% × 37.57 = 13.65.'&&txt(h.$('sc-result'))==='Team handicap: 13.65 → 14',txt(h.$('sc-formula')));
 ok('scramble page text shows the same formula line, and Ambrose (10 + 15 + 28 + 38) ÷ 8 = 11.38 → 11',/25% × 10\.34 \+ 20% × 15\.35 \+ 15% × 28\.26 \+ 10% × 37\.57 = 13\.65\./.test(txt(h.d.querySelector('.gc-learn')))&&/\(10 \+ 15 \+ 28 \+ 38\) ÷ 8 = 11\.38, so 11/.test(txt(h.d.querySelector('.gc-learn'))));
 const a=mk('scramble-handicap-calculator');radio(a,'size','4');radio(a,'mode','ambrose');[10,15,28,38].forEach((v,i)=>a.set('ph'+i,String(v)));
 ok('scramble engine: Ambrose 10, 15, 28, 38 → 11.38 → 11 (rounded once)',/11\.38 → 11/.test(txt(a.$('sc-result'))),txt(a.$('sc-result')));
 const G=h.w.GCScramble;ok('scramble engine: USGA allowances unchanged (35/15, 30/20/10, 25/20/15/10)',JSON.stringify(G.USGA)==='{"2":[35,15],"3":[30,20,10],"4":[25,20,15,10]}');}
{const h=mk('match-play-handicap-calculator'),G=h.w.GCMatch,A=(f,c)=>G.allocate(f,c);const j=JSON.stringify;
 ok('match play C/2: singles 10 v 18 → 0/8; four-ball 10/18/27/39 → 0/7/15/26; foursomes 28 v 66 → 19',j(A('singles',[10,18]).ph)==='[0,8]'&&j(A('fourball-match',[10,18,27,39]).ph)==='[0,7,15,26]'&&A('foursomes',[10,18,27,39]).side[1]===19);
 ok('match play C/3: four-ball match +4/16/7/26 → 0/18/10/27; four-ball stroke 85% → +3/14/6/22 (engine −3,14,6,22); foursomes 12 v 33 → 11',j(A('fourball-match',[-4,16,7,26]).ph)==='[0,18,10,27]'&&j(A('fourball-stroke',[-4,16,7,26]).ph)==='[-3,14,6,22]'&&A('foursomes',[-4,16,7,26]).side[1]===11);
 ok('match play 2024 note: 11 and 16 → 90% × 5 = 4.5 → 5',A('fourball-match',[11,16]).ph[1]===5);
 const t=txt(h.d.querySelector('.gc-learn'));
 ok('match play page shows C/2 (7, 15, 26; 8; 19) and C/3 (0, 18, 10, 27; +3, 14, 6, 22; 12 v 33 → 11) and the 11/16 → 5 note',/B: 90% × 8 = 7\.2, so 7 strokes/.test(t)&&/C: 90% × 17 = 15\.3, so 15 strokes/.test(t)&&/D: 90% × 29 = 26\.1, so 26 strokes/.test(t)&&/Singles A v B: B receives 8\./.test(t)&&/50% × \(66 − 28\) = 19/.test(t)&&/\+4, 16, 7 and 26/.test(t)&&/gives 0, 18, 10 and 27/.test(t)&&/\+3, 14, 6 and 22/.test(t)&&/12 v 33, gives 50% × 21 = 10\.5, so 11/.test(t)&&/90% × 5 = 4\.5, so 5/.test(t),t.length+'');}
{const h=mk('nassau-calculator'),N=h.w.GCNassau;const SI=[...Array(18)].map((_,i)=>i+1);
 const g=o=>Object.assign({f:'1v1',stake:5,game:'match',net:false,strokes:[0,0],si:SI,auto:false,overall:false,minLeft:1,manual:[],scores:{}},o);
 const sc=pat=>{const o={};pat.split('').forEach((c,i)=>o[i+1]=c==='A'?[4,5]:c==='B'?[5,4]:[4,4]);return o;};
 const bets=r=>r.bets.map(b=>b.id+'('+b.start+'-'+b.end+')'+b.diff).join(' ');
 {const r=N.nassau(g({auto:true,scores:sc('AAAABBBAA'+'BBHHHHHHH')}));
  ok('nassau auto-press example: Front A 3 up, Press 3–9 A 1 up, Press 5–9 B 1 up, Press 7–9 A 1 up, Back B 2 up, Press 12 halved, Overall A 1 up → Blake pays Alex $10.00',bets(r)==='F(1-9)3 B(10-18)-2 O(1-18)1 Fp(3-9)1 Fpp(5-9)-1 Fppp(7-9)1 Bp(12-18)0'&&r.bal.join()==='10,-10'&&JSON.stringify(r.payments)==='[{"from":1,"to":0,"amount":10}]',bets(r));}
 {const r=N.nassau(g({scores:sc('AAAABABAB'+'ABBABABAB')}));ok('nassau E1: $5.00, Blake pays Alex $5.00',r.bal.join()==='5,-5'&&JSON.stringify(r.payments)==='[{"from":1,"to":0,"amount":5}]');}
 {const S={};SI.forEach(i=>S[i]=[4,6]);const r=N.nassau(g({net:true,strokes:[0,10],scores:S}));
  ok('nassau floor (engine): 1v1 Net CH 5 v 15, 18 × 4–6 → Front 9 up, Back 9 up, Overall 18 up; Blake pays Alex $15.00',bets(r)==='F(1-9)9 B(10-18)9 O(1-18)18'&&JSON.stringify(r.payments)==='[{"from":1,"to":0,"amount":15}]',bets(r));}
 {const u=mk('nassau-calculator');u.set('pn0','Alex');u.set('pn2','Blake');radio(u,'net','1');u.set('ph0','5');u.set('ph2','15');radio(u,'ap','0');u.$('btn-start').click();
  for(let k=1;k<=18;k++){u.$('sc0').value='4';u.$('sc1').value='6';u.$('btn-next').click();}
  ok('nassau floor (typed into the page): Net CH 5 v 15, 18 × 4–6 → "Blake pays Alex $15.00", Front/Back/Overall Alex 9 up/9 up/18 up',txt(u.$('ns-pays'))==='Blake pays Alex $15.00'&&/Front: Alex 9 up/.test(txt(u.$('hero')))&&/Back: Alex 9 up/.test(txt(u.$('hero')))&&/Overall: Alex 18 up/.test(txt(u.$('hero'))),txt(u.$('ns-pays'))+' | '+txt(u.$('hero')));}
 const t=txt(h.d.querySelector('.gc-learn'));
 ok('nassau page shows the auto-press example, the $10.00 result, the $5 example and the Net CH 5 v 15 floor ($15.00)',/Front: Alex 3 up, \+\$5\. Press 3–9: Alex 1 up, \+\$5\. Press 5–9: Blake 1 up, −\$5\. Press 7–9: Alex 1 up, \+\$5\./.test(t)&&/Alex \+\$10\.00, Blake −\$10\.00: Blake pays Alex \$10\.00/.test(t)&&/Blake pays Alex \$5\./.test(t)&&/Course Handicaps 5 and 15/.test(t)&&/Front 9 up, Back 9 up and Overall 18 up, so Blake pays Alex \$15\.00/.test(t));}
// ---- (f) no new GA4 event ----
{const ga=rd('gc-ga.js');const ev=(ga.match(/var EVENTS = \[([^\]]*)\]/)||[])[1]||'';const names=ev.split(',').map(s=>s.trim().replace(/'/g,'')).filter(Boolean);
 ok('gc-ga.js EVENTS: the v17 14 events unchanged (v19 appends vegas_settle, nines_settle; v20 fourbbb_calculate)',names.join()==='round_settled,result_shared,shared_link_opened,start_own_from_viewer,hi_calculate,dh_calculate,email_signup,email_dismiss,affiliate_click,scramble_calculate,matchplay_calculate,nassau_settle,wolf_settle,dh_chart_generated,vegas_settle,nines_settle'+(fs.existsSync(path.join(SITE,'4bbb-handicap-calculator.html'))?',fourbbb_calculate':'')+(fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?',trip_settled,trip_shared':'')+(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?',foursomes_calculate':'')+(/'gear_view'/.test(fs.readFileSync(path.join(SITE,'gc-ga.js'),'utf8'))?',gear_view,newsletter_view':'')+(/'course_saved'/.test(fs.readFileSync(path.join(SITE,'gc-courses.js'),'utf8'))?',course_saved':''),names.join());} // v26 appends course_saved // v22 appends the two trip events
process.exit(report('v18-search')?1:0);
})();
