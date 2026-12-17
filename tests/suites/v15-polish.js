// v15 visual polish (PO spec builder-msg-v15, approved by Russ 29 Nov 2026): the static / behaviour checks that jsdom can make.
// Computed sizes, contrast, overflow, desktop width and Lighthouse are measured in a real browser by lib/browser-checks.js (v15 block).
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const V20=fs.existsSync(path.join(SITE,'4bbb-handicap-calculator.html')); // v20: the 4BBB tile makes ten
const V21=fs.existsSync(path.join(SITE,'ambrose-handicap-calculator.html')); // v21: the Ambrose tile makes eleven
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');const doc=n=>new JSDOM(rd(n)).window.document;
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const CALC=['skins','stableford','daily-handicap','handicap-calculator','scramble-handicap-calculator','match-play-handicap-calculator','nassau-calculator','wolf-golf-calculator'];
const css=rd('gc.css');const tok=k=>(css.match(new RegExp('--'+k+':\\s*([^;}]+)'))||[])[1];
(async()=>{
// ---- 1. one result-card language ----
ok('type scale tokens: 12 / 16 / 22 / 32 px',tok('fs-sm').trim()==='12px'&&tok('fs-md').trim()==='16px'&&tok('fs-lg').trim()==='22px'&&tok('fs-xl').trim()==='32px');
ok('.gc-big (the hero headline) uses the 32px token, weight 700',/\.gc-big\{[^}]*font-size:var\(--fs-xl\)[^}]*font-weight:700/.test(css)||/\.gc-big\{[^}]*font-weight:700[^}]*font-size:var\(--fs-xl\)/.test(css),(css.match(/\.gc-big\{[^}]*\}/)||[''])[0]);
ok('no calculator shrinks the hero headline below 24px (the 22px .mp-hero override is gone; Nassau pay lines are 32px)',!/\.mp-hero \.gc-big\{font-size/.test(rd('match-play-handicap-calculator.html'))&&/\.ns-hero \.ns-pay\{[^}]*font-size:var\(--fs-xl\)/.test(rd('nassau-calculator.html')));
ok('only weights 400 and 700 are used (no 600, 750, 800, 900 in gc.css or any page)',[...CALC,'index','privacy','feedback','feedback-thanks'].every(n=>!/font-weight:\s*(600|750|800|900|500)\b/.test(rd(n==='index'?'index.html':n+'.html')))&&!/font-weight:\s*(600|750|800|900|500)\b/.test(css));
{const mp=boot(path.join(SITE,'match-play-handicap-calculator.html'),{url:'https://golfcalculators.com/match-play-handicap-calculator'});mp.$('btn-example').click();
 const hero=mp.$('hero').textContent;
 ok('match play: the hero holds the answer and one formula line; the method essay and the Index conversion sit under the share row',/plays off/.test(hero)&&!/2024 method/.test(hero)&&!/Rule 6\.2a/.test(hero)&&!!mp.$('mp-formula')&&mp.$('hero').contains(mp.$('mp-formula'))&&!mp.$('hero').contains(mp.$('mp-rule'))&&mp.$('mp-method').contains(mp.$('mp-rule'))&&/2024 method/.test(mp.$('mp-method').textContent),norm(hero).slice(0,120));
 const sc=boot(path.join(SITE,'scramble-handicap-calculator.html'),{url:'https://golfcalculators.com/scramble-handicap-calculator'});sc.$('btn-example').click();
 ok('scramble: Rule 6.2a rounding and the CH conversion are out of the hero; the formula line with the user\'s numbers stays',!/Rule 6\.2a/.test(sc.$('hero').textContent)&&sc.$('hero').contains(sc.$('sc-formula'))&&sc.$('sc-method').contains(sc.$('sc-rule'))&&/Rule 6\.2a/.test(sc.$('sc-method').textContent));
 const dh=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap'});dh.$('dh-example').click();
 ok('daily handicap: the hero holds the number and one working line; citation, feedback and the Stableford card sit below it',!dh.$('result').contains(dh.$('fb-after'))&&!dh.$('result').contains(dh.$('sfBack'))&&!/Golf Australia WHS reference guide/.test(dh.$('result').textContent)&&!dh.$('dh-after').hidden&&dh.$('dh-after').contains(dh.$('fb-after')));}
{const s=rd('stableford.html');
 ok('stableford: "EXAMPLE CARD" is gone from the result kicker (the placeholder course name is not shown)',/!== 'Example card'/.test(s));
 const h=boot(path.join(SITE,'stableford.html'),{url:'https://golfcalculators.com/stableford',beforeParse:zip});const UI=h.w.GCStablefordUI;UI.loadExample();const st=UI.state();st.scores[1]=st.scores[1].map(v=>v+1);UI.show('result');
 ok('stableford example result: the kicker has no "example card"',!/example card/i.test(h.$('hero').textContent),norm(h.$('hero').textContent).slice(0,60));}
// ---- 2. share row: hero, then Share (solid) + Copy link (outline), then signup / save / gear / feedback ----
for(const n of CALC.filter(x=>x!=='daily-handicap')){
  const d=doc(n+'.html'),hero=d.getElementById('hero'),row=d.querySelector('.gc-share-row');
  const after=['gc-nl-card','course-ask','gc-gear','fb-after'].map(i=>d.getElementById(i)).filter(Boolean);
  const P=(a,b)=>!!(a.compareDocumentPosition(b)&4); // b follows a
  const kids=row?[...row.querySelectorAll('button')]:[];
  ok(`${n}: DOM order hero → share row → ${after.map(e=>e.id).join(' / ')}`,!!hero&&!!row&&P(hero,row)&&after.every(e=>P(row,e)),after.map(e=>e.id).join());
  ok(`${n}: share row = Share (solid accent) + Copy link (secondary), nothing else`,kids.length===2&&/gc-btn-primary/.test(kids[0].className)&&/gc-btn-secondary/.test(kids[1].className)&&/^Share/.test(kids[0].textContent.trim())&&kids[1].textContent.trim()==='Copy link'&&!kids[1].classList.contains('gc-btn-primary'),kids.map(k=>k.textContent.trim()).join('|'));
  ok(`${n}: share row sits directly after the hero (only a view/viewer strip may come between)`,(()=>{let e=hero.nextElementSibling;while(e&&e!==row){if(!/view-actions/.test(e.id||''))return false;e=e.nextElementSibling;}return !!e;})());}
{const h=boot(path.join(SITE,'skins.html'),{url:'https://golfcalculators.com/skins',beforeParse:zip});h.w.GCSkinsUI.loadExample();h.w.GCSkinsUI.show('result');
 ok('skins: Copy link sits in the share row and is wired (GCSkinsUI.copyLink) and enabled with a result',!!h.$('btn-copy')&&h.$('share-row').contains(h.$('btn-copy'))&&h.$('btn-copy').disabled===false&&h.$('btn-share').disabled===false);}
// ---- 3 + 4. home ----
{const d=doc('index.html'),src=rd('index.html');
 const lum=hex=>{const c=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2];};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
 const tag=(src.match(/\.lp-sample \.lp-tag\{[^}]*\}/)||[''])[0];
 const fg=/color:var\(--accent\)/.test(tag)?tok('accent').trim():null,bg=/background:var\(--accent-soft\)/.test(tag)?tok('accent-soft').trim():null;
 ok('SAMPLE badge: accent text on accent-soft, contrast ≥ 4.5:1',!!fg&&!!bg&&ratio(fg,bg)>=4.5,fg&&bg?ratio(fg,bg).toFixed(2)+':1':tag);
 const sentence='These tools are for social scoring, not for submitting an official handicap score.';
 ok('social-scoring sentence exact, on home, now under the sample (after the sample card, before the tool tiles)',norm(d.querySelector('#lp-rules span').textContent)===sentence&&!!(d.getElementById('lp-sample').compareDocumentPosition(d.getElementById('lp-rules'))&4)&&!!(d.getElementById('lp-rules').compareDocumentPosition(d.querySelector('.lp-cards'))&4));
 ok('home keeps "Playing today?", the skins CTA and the trust ticks',norm(d.querySelector('h1').textContent)==='Playing today?'&&d.getElementById('lp-cta').getAttribute('href')==='/skins'&&d.querySelectorAll('#lp-trust li').length===3);
 const cards=[...d.querySelectorAll('.lp-cards a')];const eg=cards.map(a=>norm((a.querySelector('.lp-eg')||{}).textContent));
 ok('nine tool tiles (v16: + Wolf; v19: + Las Vegas, Nines; v20: ten with 4BBB; v21: eleven with Ambrose; v22: twelve with the trip page; v23: thirteen with Foursomes), each with a reserved 32×32 inline SVG glyph (decorative) and no <img>',cards.length===(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?13:fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?12:V21?11:V20?10:9)&&cards.every(a=>{const s=a.querySelector('svg.lp-ic');return s&&s.getAttribute('width')==='32'&&s.getAttribute('height')==='32'&&s.getAttribute('aria-hidden')==='true'&&!a.querySelector('img');}));
 ok('each tile has a distinct one-line sample outcome',new Set(eg).size===(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?13:fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?12:V21?11:V20?10:9)&&eg.every(t=>t.length>8&&t.length<40),eg.join(' | '));
 ok('the sample outcomes are the calculators\' own anchors (Nassau E1, match play Blake 7, scramble 14, Daily Handicap 14, Index 10.5, Stableford Mel 36)',['Blake pays Alex $5','Strokes: Blake 7','Team handicap 14','Daily Handicap 14','Handicap Index 10.5','Mel wins, 36 pts'].every(x=>eg.includes(x)));
 ok('no webfont and no new image request on home (no @font-face, no font link, no <img> besides the logo)',!/@font-face|fonts\.g/.test(src)&&[...d.querySelectorAll('img')].every(i=>/favicon\.svg$/.test(i.getAttribute('src'))));
 const meta=(a,k)=>(d.querySelector(`meta[${a}="${k}"]`)||{getAttribute:()=>''}).getAttribute('content');
 const wide=s=>/match ?play/i.test(s)&&/nassau/i.test(s); // v23: the spec home meta says "matchplay"
 ok('home og:description, og:title and og:image:alt mention Match play and Nassau; the twitter pair equals them',wide(meta('property','og:description'))&&wide(meta('property','og:title'))&&wide(meta('property','og:image:alt'))&&meta('name','twitter:description')===meta('property','og:description')&&meta('name','twitter:image:alt')===meta('property','og:image:alt')&&meta('name','twitter:title')===meta('property','og:title')&&meta('name','twitter:card')==='summary_large_image',meta('property','og:title'));
 const png=fs.readFileSync(path.join(SITE,'og/home.png'));
 ok('og/home.png: PNG 1200×630 and under 300 KB',png.slice(1,4).toString()==='PNG'&&png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024,png.length+' bytes');}
// ---- 5. H1 case ----
{const nd=doc('nassau-calculator.html'),md=doc('match-play-handicap-calculator.html');
 ok('H1s are sentence case: "Nassau golf calculator", "Match play handicap calculator" (titles keep their caps)',norm(nd.querySelector('h1').textContent)==='Nassau golf calculator'&&norm(md.querySelector('h1').textContent)==='Match play handicap calculator'&&/^Nassau Golf Calculator/.test(nd.title)&&/^Match Play Handicap Calculator/.test(md.title));
 ok('no calculator H1 is Title Case except the allowed "Golf Australia Daily Handicap"',CALC.every(n=>{const t=norm(doc(n+'.html').querySelector('h1').textContent);return t==='Golf Australia Daily Handicap'||!/^[A-Z][a-z]+( [A-Z][a-z]+){2,}/.test(t);}),CALC.map(n=>norm(doc(n+'.html').querySelector('h1').textContent)).join(' | '));}
// ---- 6. desktop width (static; the 1280 geometry is measured in the browser) ----
ok('gc.css: ≥900px the header inner and calculator main go to 68rem; below 900px nothing changes',/@media \(min-width:900px\)\{[\s\S]*?\.gc-header-in\{max-width:68rem[\s\S]*?\.gc-main\.gc-wide\{max-width:68rem/.test(css)&&CALC.every(n=>/<main class="gc-main gc-wide">/.test(rd(n+'.html'))));
ok('every calculator marks a hero + first supporting card grid (.gc-r-grid with one .gc-r-side)',CALC.every(n=>{const d=doc(n+'.html');return d.querySelectorAll('.gc-r-grid').length===1&&d.querySelectorAll('.gc-r-grid .gc-r-side').length===1;}));
// ---- 7. form chrome ----
{const h=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap'});const q=s=>[...h.d.querySelectorAll(s)];
 ok('DH Gender and Holes are .gc-seg radio groups (2 options each, labelled), the selects are hidden',['gender','holes'].every(id=>{const g=h.$(id+'-seg');return g&&g.classList.contains('gc-seg')&&g.getAttribute('role')==='radiogroup'&&!!h.$(id+'-l')&&g.querySelectorAll('input[type=radio]').length===2&&h.$(id).hidden;}));
 h.$('dh-example').click();
 const r9=h.d.querySelector('input[name="holes-r"][value="9"]');r9.checked=true;h.fire(r9,'change');
 ok('tapping 9 holes sets the holes value, the 9-hole labels and recalculates',h.$('holes').value==='9'&&h.$('slopeLabel').textContent==='9-hole Slope');
 const rw=h.d.querySelector('input[name="gender-r"][value="women"]');rw.checked=true;h.fire(rw,'change');
 ok('tapping Women / Girls switches the gender value',h.$('gender').value==='women');
 h.set('holes','18','change');h.set('gender','men','change');
 ok('setting the stored value (saved state, ?holes=9, tests) moves the segmented control too',h.d.querySelector('input[name="holes-r"][value="18"]').checked&&h.d.querySelector('input[name="gender-r"][value="men"]').checked&&!h.d.querySelector('input[name="holes-r"][value="9"]').checked);
 const h9=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap?from=stableford&holes=9&p=1'});
 ok('a Stableford 9-hole link opens with 9 holes pressed',h9.d.querySelector('input[name="holes-r"][value="9"]').checked);}
{const h=boot(path.join(SITE,'nassau-calculator.html'),{url:'https://golfcalculators.com/nassau-calculator',beforeParse:zip});
 h.set('stake','0');h.fire(h.$('stake'),'focusout');await tick(30);
 const st=h.$('stake'),e=h.$('stake-err');
 ok('Nassau stake 0: visible "Enter a stake above $0, e.g. 5" under the field',norm(e.textContent)==='Enter a stake above $0, e.g. 5'&&!e.hidden&&h.$('err').textContent==='',norm(e.textContent));
 ok('Nassau stake 0: aria-invalid="true" and aria-describedby points at the message (and the help)',st.getAttribute('aria-invalid')==='true'&&st.getAttribute('aria-describedby').split(/\s+/).includes('stake-err')&&st.getAttribute('aria-describedby').split(/\s+/).includes('stake-help'));
 ok('Nassau stake 0: Start is disabled',h.$('btn-start').disabled===true);
 h.set('stake','5');h.fire(st,'focusout');await tick(30);
 ok('Nassau stake back to 5: message gone, aria-invalid cleared, Start enabled',e.textContent===''&&!st.hasAttribute('aria-invalid')&&h.$('btn-start').disabled===false);
 const sk=boot(path.join(SITE,'skins.html'),{url:'https://golfcalculators.com/skins',beforeParse:zip});
 ok('Skins stake error markup unchanged (hidden message, aria-describedby="stake-err")',!!sk.$('stake-err')&&sk.$('stake-err').hidden&&sk.$('stake').getAttribute('aria-describedby')==='stake-err'&&/Enter a stake above \$0, e\.g\. 5/.test(sk.$('stake-err').textContent));}
process.exit(report('v15-polish')?1:0);
})();
