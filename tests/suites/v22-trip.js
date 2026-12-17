// v22 §2: Golf Trip Settle-Up (/golf-trip-settle-up). Fixtures T1–T11 from the v22 spec through the page's own UI and
// engine (window.GCTrip, a verbatim copy of the PO's v22-settle-ref.js), plus the page floor and the CLS structure.
// T12 (returning visitor, no layout shift at 320x640 and 375x812) runs in tests/lib/browser-checks.js.
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F='golf-trip-settle-up.html',FILE=path.join(SITE,F),URL0='https://golfcalculators.com/golf-trip-settle-up';
if(!fs.existsSync(FILE)){console.log('SKIP  no trip page on this branch');process.exit(0);}
const HTML=fs.readFileSync(FILE,'utf8');
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const open=(o={})=>boot(FILE,{url:o.url||URL0,storage:o.storage,beforeParse(w){if(o.zip!==false)zip(w);w.__ga=[];w.gcTrack=null;if(o.before)o.before(w);}});
const tick=()=>new Promise(r=>setTimeout(r,0));
async function until(f,n=200){for(let i=0;i<n;i++){if(f())return true;await tick();}return false;}
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const pays=h=>[...h.d.querySelectorAll('#tr-pays li')].map(txt);
const bal=h=>[...h.d.querySelectorAll('#tr-bal li:not(.tr-sum)')].map(txt);
const D=c=>(c<0?'\u2212':'')+'$'+(Math.abs(c)/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
function players(h,names){ // make the trip have exactly these names
  while(h.d.querySelectorAll('#tr-players li').length<names.length)h.$('tr-add-player').click();
  while(h.d.querySelectorAll('#tr-players li').length>names.length){const b=[...h.d.querySelectorAll('[data-rm]')].pop();b.click();}
  names.forEach((n,i)=>h.set('tr-p'+i,n));
}
function cost(h,desc,amt,payer,who){ // who: array of player indexes, or null = everyone
  h.$('tr-ex-desc').value=desc;h.$('tr-ex-amt').value=amt;h.set('tr-ex-payer',String(payer));
  [...h.d.querySelectorAll('#tr-ex-checks input')].forEach((c,i)=>{c.checked=!who||who.includes(i);});h.fire(h.$('tr-ex-checks'),'change');
  const n=h.w.GCTrip.state().e.length;h.$('tr-ex-add').click();return h.w.GCTrip.state().e.length>n||h.$('tr-ex-err').textContent==='';
}
function bet(h,label,amts){ // amts: strings per player, e.g. '-20' or '60'
  const box=h.$('tr-bet-box');box.open=true;h.$('tr-bet-label').value=label;
  amts.forEach((a,i)=>{h.$('tr-ba'+i).value=a;});
  const n=h.w.GCTrip.state().g.length;h.$('tr-bet-save').click();return h.w.GCTrip.state().g.length>n;
}
const ga=h=>{const a=[];h.w.gcTrack=(n,t,i)=>a.push([n,t,i].filter(x=>x!==undefined).join(':'));return a;};
async function code(obj){const h=open();return await h.w.GCShare.encode(obj);}
(async()=>{
const R=open().w.GCTrip;
// ---- floor ----
{const h=open();const d=h.d;
 ok('floor: exactly one H1 "Golf trip settle-up"',d.querySelectorAll('h1').length===1&&txt(d.querySelector('h1'))==='Golf trip settle-up');
 ok('floor: title is the spec title (≤60)',d.title==='Golf Trip Expense Splitter & Bet Settle-Up | Free'&&d.title.length<=60);
 const md=d.querySelector('meta[name="description"]').content;ok('floor: meta description is the spec copy, 120–155 chars',md==='Split golf trip costs and settle your Skins, Nassau, Wolf and Las Vegas bets in one list of who pays who. Free, no login, one shareable link.'&&md.length>=120&&md.length<=155,String(md.length));
 ok('floor: quick answer under the H1 is the spec copy (≤45 words)',txt(h.$('tr-quick'))==='Add who paid for the Airbnb, green fees, carts and drinks, add your Skins, Nassau, Wolf or Las Vegas results, and get the fewest payments that settle the whole trip. Amounts are in dollars and cents; one link shares it.'&&txt(h.$('tr-quick')).split(' ').length<=45);
 ok('floor: canonical is the extensionless URL',d.querySelector('link[rel="canonical"]').href===URL0);
 ok('floor: og:url, og:image 1200x630 and twitter card',d.querySelector('meta[property="og:url"]').content===URL0&&d.querySelector('meta[property="og:image"]').content==='https://golfcalculators.com/og/golf-trip-settle-up.png'&&d.querySelector('meta[property="og:image:width"]').content==='1200'&&d.querySelector('meta[property="og:image:height"]').content==='630'&&d.querySelector('meta[name="twitter:card"]').content==='summary_large_image');
 const png=path.join(SITE,'og/golf-trip-settle-up.png');let wh=null;if(fs.existsSync(png)){const b=fs.readFileSync(png);wh=[b.readUInt32BE(16),b.readUInt32BE(20)];}
 ok('floor: og/golf-trip-settle-up.png exists at 1200x630',wh&&wh[0]===1200&&wh[1]===630,String(wh));
 let ld=null;try{ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);}catch(e){}
 const types=ld?ld['@graph'].map(x=>x['@type']).join(','):'';ok('floor: JSON-LD parses with WebApplication, FAQPage, BreadcrumbList',types==='WebApplication,FAQPage,BreadcrumbList',types);
 const app=ld&&ld['@graph'][0];ok('floor: WebApplication "Golf Trip Settle-Up", UtilitiesApplication, price 0 AUD',app&&app.name==='Golf Trip Settle-Up'&&app.applicationCategory==='UtilitiesApplication'&&app.offers.price===0&&app.offers.priceCurrency==='AUD');
 const bc=ld&&ld['@graph'][2].itemListElement.map(x=>x.name).join(' > ');ok('floor: breadcrumb Home > Golf Trip Settle-Up',bc==='Home > Golf Trip Settle-Up',bc);
 const faqV=[...d.querySelectorAll('.gc-faq-item')].map(x=>[txt(x.querySelector('h3')),txt(x.querySelector('p'))]),faqL=ld?ld['@graph'][1].mainEntity.map(q=>[q.name,q.acceptedAnswer.text]):[];
 ok('floor: 5 FAQ questions, the same in the page and the JSON-LD',faqV.length===5&&JSON.stringify(faqV)===JSON.stringify(faqL));
 ok('floor: every FAQ answer is 60 words or fewer',faqV.every(([,a])=>a.split(/\s+/).length<=60));
 ok('floor: the FAQ asks the five spec questions',['How do you split golf trip costs fairly?','Can I include Skins, Nassau, Wolf and Las Vegas results?','How does it keep payments to a minimum?','Is my trip stored anywhere?','What if someone didn\'t play or drink?'].every((q,i)=>faqV[i]&&faqV[i][0]===q));
 ok('floor: no link to beersandgolf',!/beersandgolf/i.test(HTML));
 ok('floor: header nav stays at 4 links',d.querySelectorAll('.gc-nav a').length===4);
 ok('floor: every text input that takes an amount uses inputmode="decimal", none type=number',![...d.querySelectorAll('input[type="number"]')].length&&['tr-ex-amt','tr-ba0','tr-ba3'].every(id=>h.$(id).getAttribute('inputmode')==='decimal'));
 ok('floor: ids from the spec are present',['tr-p0','tr-p3','tr-add-player','tr-cur','tr-ex-desc','tr-ex-cat','tr-ex-amt','tr-ex-payer','tr-ex-split','tr-ex-add','tr-ex-list','tr-games','tr-bet-add','tr-share','tr-copy','tr-total','tr-pays','tr-bal'].every(id=>h.$(id)));
 ok('floor: 4 blank-named player rows shown as Player 1–4',[0,1,2,3].every(i=>h.$('tr-p'+i).value===''&&h.$('tr-p'+i).placeholder==='Player '+(i+1))&&!h.$('tr-p4'));
 ok('floor: currency AUD by default; options AUD, NZD, USD, GBP, EUR (symbol only)',h.$('tr-cur').value==='AUD'&&[...h.$('tr-cur').options].map(o=>o.value).join()==='AUD,NZD,USD,GBP,EUR'&&txt(h.$('tr-cur').options[0])==='A$ AUD');
 ok('floor: category select has the 6 spec categories',[...h.$('tr-ex-cat').options].map(o=>o.textContent).join('|')==='Accommodation|Green fees|Carts|Food & drink|Transport|Other');
 ok('floor: empty state "Add an expense or a bet result to see who pays who." and Trip costs $0.00',pays(h).join()==='Add an expense or a bet result to see who pays who.'&&txt(h.$('tr-total'))==='Trip costs $0.00');
 ok('floor: gc.css, gc-share.js and gc-ga.js inlined',/<style data-src="\/gc.css">/.test(HTML)&&/<script data-src="\/gc-share.js">/.test(HTML)&&/<script data-src="\/gc-ga.js">/.test(HTML));
 const red=fs.readFileSync(path.join(SITE,'_redirects'),'utf8');ok('floor: _redirects has /golf-trip-settle-up.html /golf-trip-settle-up 301!',/^\/golf-trip-settle-up\.html \/golf-trip-settle-up 301!$/m.test(red));
 const sm=fs.readFileSync(path.join(SITE,'sitemap.xml'),'utf8');ok('floor: sitemap lists https://golfcalculators.com/golf-trip-settle-up',sm.includes('<loc>'+URL0+'</loc>'));
}
// ---- CLS structure ----
{const i=HTML.indexOf('id="tr-result"'),j=HTML.search(/window\.GCTrip =/),k=HTML.indexOf('<section class="gc-learn"');
 ok('CLS: the trip script sits straight after the containers (before the learn section and footer), not on DOMContentLoaded',i>0&&j>i&&j<k&&/render\(false\); renderPlayers\(\);/.test(HTML));
 ok('CLS: #tr-pays, #tr-bal, #tr-ex-list and #tr-games have a min-height',/#tr-pays\{[^}]*min-height/.test(HTML)&&/#tr-bal\{[^}]*min-height/.test(HTML)&&/\.tr-list\{[^}]*min-height/.test(HTML)&&h0('tr-ex-list').includes('tr-list')&&h0('tr-games').includes('tr-list'));
 function h0(id){const m=new RegExp('<ul class="([^"]*)" id="'+id+'"').exec(HTML);return m?m[1]:'';}
 ok('CLS: a #t= link adds gc-view gc-wait and a #g= link shows the import card from the head (before first paint)',/if \(\/\^#t=\/\.test\(h\)\) c\.add\('gc-view', 'gc-wait'\); else if \(\/\^#g=\/\.test\(h\)\) c\.add\('tr-imp-wait'\)/.test(HTML.slice(0,HTML.indexOf('</head>'))));
 const h=open({storage:{gc_trip_v1:JSON.stringify(R.EXAMPLE)}});
 ok('CLS: a saved trip is drawn by the inline script during parsing (before gc-share.js below the footer even runs)',(()=>{let at=null;boot(FILE,{url:URL0,storage:{gc_trip_v1:JSON.stringify(R.EXAMPLE)},beforeParse(w){zip(w);
   Object.defineProperty(w,'GCShare',{configurable:true,get(){return undefined;},set(v){at=[w.document.querySelectorAll('#tr-pays li').length,w.document.querySelectorAll('#tr-players li').length,w.document.querySelectorAll('#tr-ex-list li').length];Object.defineProperty(w,'GCShare',{value:v,writable:true,configurable:true});}});}});return at&&at.join()==='3,4,2';})());
}
// ---- T1 (v18 P2) through the UI ----
{const h=open();const g=ga(h);players(h,['A','B','C','D']);
 ok('T1: cost $400.00 paid by A split 4 ways',cost(h,'Airbnb','400.00',0,null));ok('T1: cost $200.00 paid by B split 4 ways',cost(h,'Green fees','200',1,null));
 ok('T1: bet +60/−20/−20/−20 added',bet(h,'Skins',['60','-20','-20','-20']));
 ok('T1: nets A +310.00, B +30.00, C −170.00, D −170.00',bal(h).join('|')==='A +$310.00 receives|B +$30.00 receives|C −$170.00 pays|D −$170.00 pays',bal(h).join('|'));
 ok('T1: transfers (3) C→A 170.00, D→A 140.00, D→B 30.00',pays(h).join('|')==='C pays A $170.00|D pays A $140.00|D pays B $30.00',pays(h).join('|'));
 ok('T1: balances add up to $0.00',txt(h.d.querySelector('#tr-bal .tr-sum'))==='Adds up to $0.00');
 ok('T1: trip costs $600.00 · 1 game · 3 payments',txt(h.$('tr-total'))==='Trip costs $600.00 · 1 game · 3 payments',txt(h.$('tr-total')));
 ok('T1: GA trip_game_added manual, trip_settled once per distinct state',g.filter(x=>x==='trip_game_added:trip:manual').length===1&&g.filter(x=>x==='trip_settled:trip').length===3,g.join(','));
 h.set('tr-p0','Alex');ok('T1: renaming a player does not send trip_settled again',g.filter(x=>x==='trip_settled:trip').length===3);
 const st=JSON.parse(h.w.localStorage.getItem('gc_trip_v1'));ok('T1: state saved to gc_trip_v1 in the spec shape',st.v===1&&st.c==='AUD'&&st.p.join()==='Alex,B,C,D'&&JSON.stringify(st.e)==='[["Airbnb",5,0,40000,15],["Green fees",5,1,20000,15]]'&&JSON.stringify(st.g)==='[["manual","Skins",[6000,-2000,-2000,-2000]]]',JSON.stringify(st));
}
// ---- T2 thirds ----
{ok('T2: shares(1000, 3 players) = 334,333,333',R.shares(1000,7,3).join()==='334,333,333');
 const h=open();players(h,['A','B','C']);cost(h,'Dinner','100.00',0,null);
 ok('T2: nets A +66.66, B −33.33, C −33.33 (sum 0)',bal(h).join('|')==='A +$66.66 receives|B −$33.33 pays|C −$33.33 pays'&&txt(h.d.querySelector('#tr-bal .tr-sum'))==='Adds up to $0.00',bal(h).join('|'));
 ok('T2: transfers (2) B→A 33.33, C→A 33.33',pays(h).join('|')==='B pays A $33.33|C pays A $33.33');}
// ---- T3 combined = the Load example and the worked example ----
let T3=null;
{const h=open();const g=ga(h);h.$('tr-example').click();T3=JSON.parse(JSON.stringify(h.w.GCTrip.state()));
 ok('T3: Load example = Alex, Blake, Casey, Drew; Airbnb $480 by Casey (all); Drinks $93 by Drew (Alex, Blake, Casey); Skins −75/−75/−35/+185',JSON.stringify(T3)===JSON.stringify({v:1,c:'AUD',p:['Alex','Blake','Casey','Drew'],e:[['Airbnb',0,2,48000,15],['Drinks',3,3,9300,7]],g:[['skins','Skins',[-7500,-7500,-3500,18500]]]}));
 ok('T3: nets Alex −226.00, Blake −226.00, Casey +294.00, Drew +158.00',bal(h).join('|')==='Alex −$226.00 pays|Blake −$226.00 pays|Casey +$294.00 receives|Drew +$158.00 receives',bal(h).join('|'));
 ok('T3: transfers (3) Alex→Casey 226.00, Blake→Casey 68.00, Blake→Drew 158.00',pays(h).join('|')==='Alex pays Casey $226.00|Blake pays Casey $68.00|Blake pays Drew $158.00',pays(h).join('|'));
 ok('T3: trip costs $573.00',/^Trip costs \$573\.00/.test(txt(h.$('tr-total'))));
 ok('T3: the example sends no trip_settled',!g.some(x=>/trip_settled/.test(x)));
 ok('T3: cost list shows the split ("split 4 ways", "split Alex, Blake, Casey")',/Airbnb \$480\.00 Accommodation · paid by Casey · split 4 ways/.test(txt(h.$('tr-ex-list')))&&/Drinks \$93\.00 Food & drink · paid by Drew · split Alex, Blake, Casey/.test(txt(h.$('tr-ex-list'))),txt(h.$('tr-ex-list')));
 const s=h.w.GCTrip.summary(h.w.GCTrip.compute(h.w.GCTrip.state()),'https://golfcalculators.com/golf-trip-settle-up#t=x').split('\n');
 ok('T3: copy summary: 4 players / Costs $573.00 + 1 game / 3 payment lines / link last; ≤8 lines; GSM-safe',s.join('|')==='Golf trip settle-up: 4 players|Costs $573.00 + 1 game|Alex pays Casey $226.00|Blake pays Casey $68.00|Blake pays Drew $158.00|https://golfcalculators.com/golf-trip-settle-up#t=x'&&s.length<=8&&/^[\x20-\x7e\n]*$/.test(s.join('\n')),s.join('|'));
 // worked example on the page = the engine
 const ex={};for(const e of h.d.querySelectorAll('[data-ex]'))ex[e.getAttribute('data-ex')]=txt(e);const r=h.w.GCTrip.compute(T3);
 const want={air:D(48000),'air-share':D(R.shares(48000,15,4)[0]),drinks:D(9300),'drinks-share':D(R.shares(9300,7,4)[0]),'sk-0':'−$75.00','sk-1':'−$75.00','sk-2':'−$35.00','sk-3':'+$185.00',total:D(r.total),count:String(r.transfers.length)};
 r.nets.forEach((c,i)=>want['net-'+i]=(c>0?'+':'')+D(c));r.transfers.forEach((t,i)=>want['pay-'+i]=D(t.amount));
 ok('T3: every worked-example number (data-ex) equals the engine output',Object.keys(ex).length===Object.keys(want).length&&Object.keys(want).every(k=>ex[k]===want[k]),JSON.stringify(Object.keys(want).filter(k=>ex[k]!==want[k]).map(k=>[k,ex[k],want[k]])));
}
// ---- T3b: Vegas and Wolf imported on top of T3 ----
{const vg=await code({v:1,k:'vegas',n:['Alex','Blake','Casey','Drew'],c:[2500,2500,-2500,-2500]}),wf=await code({v:1,k:'wolf',n:['Alex','Blake','Casey','Drew'],c:[4500,-1500,-1500,-1500]});
 let h=open({url:URL0+'#g='+vg,storage:{gc_trip_v1:JSON.stringify(T3)}});const g=ga(h);await until(()=>/added/.test(txt(h.$('tr-imp-t'))));
 ok('T3b: Vegas import "Las Vegas result added"; the #g= fragment is gone',txt(h.$('tr-imp-t'))==='Las Vegas result added'&&h.w.location.hash==='',txt(h.$('tr-imp-t')));
 ok('T3b: GA trip_game_added vegas',g.includes('trip_game_added:trip:vegas'));
 h=open({url:URL0+'#g='+wf,storage:{gc_trip_v1:h.w.localStorage.getItem('gc_trip_v1')}});await until(()=>/added/.test(txt(h.$('tr-imp-t'))));
 ok('T3b: nets Alex −156.00, Blake −216.00, Casey +254.00, Drew +118.00',bal(h).join('|')==='Alex −$156.00 pays|Blake −$216.00 pays|Casey +$254.00 receives|Drew +$118.00 receives',bal(h).join('|'));
 ok('T3b: transfers (3) Alex→Casey 38.00, Alex→Drew 118.00, Blake→Casey 216.00',pays(h).join('|')==='Alex pays Casey $38.00|Alex pays Drew $118.00|Blake pays Casey $216.00',pays(h).join('|'));
 ok('T3b: games listed Skins, Las Vegas, Wolf',[...h.d.querySelectorAll('#tr-games b')].map(txt).join()==='Skins,Las Vegas,Wolf');}
// ---- T4 true minimum beats greedy ----
{const h=open();players(h,['P1','P2','P3','P4','P5','P6']);bet(h,'Side bets',['-5','-4','-1','3','3','4']);
 ok('T4: minimum 4 payments: P1→P4 3.00, P1→P5 2.00, P2→P6 4.00, P3→P5 1.00',pays(h).join('|')==='P1 pays P4 $3.00|P1 pays P5 $2.00|P2 pays P6 $4.00|P3 pays P5 $1.00',pays(h).join('|'));
 ok('T4: plain greedy needs 5 for the same nets',R.greedy([0,1,2,3,4,5],[-500,-400,-100,300,300,400]).length===5);}
// ---- T5 one player ----
{const h=open();players(h,['Alex']);cost(h,'Balls','50',0,null);
 ok('T5: one player: no transfers, "Add a second player to settle up.", total $50.00',pays(h).join()==='Add a second player to settle up.'&&/^Trip costs \$50\.00/.test(txt(h.$('tr-total'))));
 ok('T5: the last player cannot be removed',h.d.querySelector('[data-rm="0"]').disabled);}
// ---- T6 owes nothing ----
{const h=open();players(h,['A','B','C','D','E']);cost(h,'House','300.00',0,[0,1,2]);cost(h,'Taxi','60.00',1,[0,1]);
 ok('T6: nets A +170.00, B −70.00, C −100.00, D and E $0.00 · square',bal(h).join('|')==='A +$170.00 receives|B −$70.00 pays|C −$100.00 pays|D $0.00 · square|E $0.00 · square',bal(h).join('|'));
 ok('T6: transfers (2) B→A 70.00, C→A 100.00',pays(h).join('|')==='B pays A $70.00|C pays A $100.00');
 // all square
 const h2=open();players(h2,['A','B']);cost(h2,'Lunch','20',0,[0,1]);cost(h2,'Beer','20',1,[0,1]);ok('T6: all nets 0: "Everyone is square. No payments."',pays(h2).join()==='Everyone is square. No payments.');}
// ---- T7 16 players ----
{const N16=Array.from({length:16},(_,i)=>'P'+(i+1));const h=open();players(h,N16);cost(h,'Villa','1,000.00',0,null);
 const b=bal(h),p=pays(h);ok('T7: 16 players, P1 paid $1,000.00 split all: P1 +937.50, others −62.50; 15 transfers of $62.50 to P1',b[0]==='P1 +$937.50 receives'&&b.slice(1).every((x,i)=>x==='P'+(i+2)+' −$62.50 pays')&&p.length===15&&p.every((x,i)=>x==='P'+(i+2)+' pays P1 $62.50'),p.length+' '+b[0]);
 cost(h,'Boat','1001',1,null);const s=h.w.GCTrip.state(),r=h.w.GCTrip.compute(s);
 ok('T7b: shares of $1,001.00: 62.57 for P1–P4, 62.56 for the rest',R.shares(100100,(1<<16)-1,16).join()===[6257,6257,6257,6257].concat(Array(12).fill(6256)).join());
 ok('T7b: nets P1 +874.93, P2 +875.93, P3 −125.07, P4 −125.07, P5–P16 −125.06; sum 0',r.nets.join()===[87493,87593,-12507,-12507].concat(Array(12).fill(-12506)).join()&&r.nets.reduce((a,c)=>a+c,0)===0);
 const chk=r.nets.slice();r.transfers.forEach(t=>{chk[t.from]+=t.amount;chk[t.to]-=t.amount;});
 ok('T7b: 15 transfers; replaying them leaves every net exactly 0',r.transfers.length===15&&chk.every(v=>v===0));
 const t0=Date.now();const worst=Array.from({length:20},(_,i)=>i<10?-(i+1)*1000-7:0);worst.forEach((v,i)=>{if(i>=10)worst[i]=-worst[i-10];});R.settle(worst);
 ok('T7: exact settle with 20 non-zero players runs in under 2 s here (100 ms target measured in the browser check)',Date.now()-t0<2000,(Date.now()-t0)+' ms');
 ok('T7: 20 players is the cap: Add player is disabled at 20',(()=>{players(h,Array.from({length:20},(_,i)=>'Q'+i).map((x,i)=>i<16?N16[i]:x));return h.$('tr-add-player').disabled;})());}
// ---- T8 amounts and splits ----
{ok('T8: $10.00 among 3 → 3.34/3.33/3.33',R.shares(1000,7,3).join()==='334,333,333');
 ok('T8: $0.01 among 3 → 0.01/0/0 (first chosen player)',R.shares(1,7,3).join()==='1,0,0');
 ok('T8: the parser reads "$1,234.56", "12.5", ".5" and "7" as exact cents',R.parseAmt('$1,234.56')===123456&&R.parseAmt('12.5')===1250&&R.parseAmt('.5')===50&&R.parseAmt('7')===700&&R.parseAmt('0.29')===29&&R.parseAmt('1.15')===115);
 const h=open();players(h,['A','B','C']);
 for(const bad of ['0','-5','1,000,000.01','12.345','abc','']){const n=h.w.GCTrip.state().e.length;cost(h,'X',bad,0,null);
  ok(`T8: amount "${bad}" → inline error, not added`,h.w.GCTrip.state().e.length===n&&h.$('tr-ex-err').textContent!==''&&h.$('tr-ex-amt').getAttribute('aria-invalid')==='true',h.$('tr-ex-err').textContent);}
 cost(h,'Max','1,000,000.00',0,null);ok('T8: $1,000,000.00 is accepted',h.w.GCTrip.state().e.length===1&&h.$('tr-ex-err').textContent==='');
 const n=h.w.GCTrip.state().e.length;cost(h,'None','10',0,[]);ok('T8: no one ticked → inline error, not added',h.w.GCTrip.state().e.length===n&&/Tick at least one/.test(h.$('tr-ex-err').textContent));
 cost(h,'Split','10.00',0,[0,1,2]);const e=h.w.GCTrip.state().e;ok('T8: $10.00 between 3 stored as 1000 cents with all three ticked',JSON.stringify(e[e.length-1])==='["Split",5,0,1000,7]');
 ok('T8: bet results must add to $0.00: inline error with the running total, not added',!bet(h,'Bad',['10','-5','0'])&&h.$('tr-bet-err').textContent==='Bet results must add up to $0.00 (currently +$5.00)',h.$('tr-bet-err').textContent);
 h.$('tr-ex-amt').value='';h.$('tr-ex-desc').value='';
 // edit and delete
 h.d.querySelector('[data-edit="1"]').click();ok('T8: Edit loads the cost into the form ("Save cost")',h.$('tr-ex-amt').value==='10.00'&&h.$('tr-ex-add').textContent==='Save cost');
 h.$('tr-ex-amt').value='12';h.$('tr-ex-add').click();ok('T8: saving an edit replaces the cost',h.w.GCTrip.state().e[1][3]===1200&&h.w.GCTrip.state().e.length===2);
 h.d.querySelector('[data-del="0"]').click();ok('T8: Delete removes the cost',h.w.GCTrip.state().e.length===1);
 ok('T8: a payer cannot be removed (inline message)',(()=>{h.d.querySelector('[data-rm="0"]').click();return h.w.GCTrip.state().p.length===3&&/can’t be removed/.test(h.$('tr-p-msg').textContent);})());
 ok('T8: removing a player who only shared drops them from every split',(()=>{h.d.querySelector('[data-rm="2"]').click();const s=h.w.GCTrip.state();return s.p.join()==='A,B'&&s.e[0][4]===3&&h.$('tr-p-msg').textContent==='';})());
 const h3=open();players(h3,['Al','al','Bo']);ok('T8: duplicate names (case-insensitive) get " (2)" in the output',[...h3.d.querySelectorAll('#tr-ex-payer option')].map(txt).join('|')==='Al|al (2)|Bo');
 const h4=open();players(h4,['<img src=x onerror=alert(1)>','B']);cost(h4,'<b>x</b>','5',0,null);ok('names and descriptions are escaped (no element injected)',!h4.d.querySelector('#tr-pays img,#tr-bal img,#tr-ex-list img,#tr-ex-list b b')&&/&lt;img/.test(h4.$('tr-bal').innerHTML));
 h4.set('tr-cur','GBP');ok('currency: GBP shows £ everywhere, no conversion',/£5\.00/.test(txt(h4.$('tr-total')))&&/£2\.50/.test(txt(h4.$('tr-pays'))));}
// ---- T9 bad imports ----
{const bads={'sum not 0 (Alex 100, Blake −50)':{v:1,k:'skins',n:['Alex','Blake'],c:[100,-50]},'unknown k':{v:1,k:'golf',n:['A','B'],c:[1,-1]},'1 name':{v:1,k:'skins',n:['A'],c:[0]},
  '21 names':{v:1,k:'skins',n:Array.from({length:21},(_,i)=>'P'+i),c:Array(21).fill(0)},'float cents':{v:1,k:'skins',n:['A','B'],c:[0.5,-0.5]},'over-long name':{v:1,k:'skins',n:['A'.repeat(40),'B'],c:[1,-1]},
  'wrong v':{v:2,k:'skins',n:['A','B'],c:[1,-1]},'names/cents length mismatch':{v:1,k:'skins',n:['A','B','C'],c:[1,-1]}};
 for(const [k,o] of Object.entries(bads)){const c=await code(o);const st=JSON.stringify(T3);const h=open({url:URL0+'#g='+c,storage:{gc_trip_v1:st}});await until(()=>h.$('tr-imp').classList.contains('tr-on'));
  ok(`T9: ${k} → "This game result can’t be added", nothing added`,txt(h.$('tr-imp-t'))==='This game result can’t be added'&&h.w.localStorage.getItem('gc_trip_v1')===st&&h.$('tr-imp').classList.contains('tr-bad')&&!!h.$('tr-imp').querySelector('a[href="/golf-trip-settle-up"]'),txt(h.$('tr-imp-t')));}
 const h=open({url:URL0+'#g=1z.@@@notbase64'});await until(()=>h.$('tr-imp').classList.contains('tr-on'));ok('T9: a garbled #g= code → "can’t be added"',txt(h.$('tr-imp-t'))==='This game result can’t be added'&&h.w.location.hash==='');
 const hx=open({url:URL0+'#g='+'A'.repeat(5000)});await until(()=>h.$('tr-imp').classList.contains('tr-on'));await until(()=>hx.$('tr-imp').classList.contains('tr-on'));ok('T9: an over-long #g= code (>4096) → "can’t be added"',txt(hx.$('tr-imp-t'))==='This game result can’t be added');}
// ---- T10 import mapping and dedupe ----
{const base={v:1,c:'AUD',p:['Alex','Blake','Casey','Drew','Ed'],e:[['Airbnb',0,2,50000,31]],g:[]};const c=await code({v:1,k:'skins',n:['alex ',' BLAKE','Casey','Drew'],c:[-7500,-7500,-3500,18500]});
 let h=open({url:URL0+'#g='+c,storage:{gc_trip_v1:JSON.stringify(base)}});await until(()=>/added/i.test(txt(h.$('tr-imp-t'))));
 const s=h.w.GCTrip.state();ok('T10: names matched trim + case-insensitive; Ed 0.00 for that game; no new players',s.p.join()==='Alex,Blake,Casey,Drew,Ed'&&JSON.stringify(s.g)==='[["skins","Skins",[-7500,-7500,-3500,18500,0]]]',JSON.stringify(s));
 const saved=h.w.localStorage.getItem('gc_trip_v1');h=open({url:URL0+'#g='+c,storage:{gc_trip_v1:saved}});await until(()=>/added/i.test(txt(h.$('tr-imp-t'))));
 ok('T10: the same #g= again → "Already added", state unchanged',txt(h.$('tr-imp-t'))==='Already added'&&h.w.localStorage.getItem('gc_trip_v1')===saved,txt(h.$('tr-imp-t')));
 // empty trip: imported names become the players
 h=open({url:URL0+'#g='+c});await until(()=>/added/i.test(txt(h.$('tr-imp-t'))));ok('T10: into an empty trip the imported names become the players',h.w.GCTrip.state().p.join()==='alex,BLAKE,Casey,Drew'&&h.$('tr-p0').value==='alex');
 // match step: an unmatched name with >=2 named players
 const c2=await code({v:1,k:'nassau',n:['Alexander','Blake'],c:[1000,-1000]});h=open({url:URL0+'#g='+c2,storage:{gc_trip_v1:JSON.stringify(base)}});await until(()=>!!h.$('tr-m0'));
 ok('T10: an unmatched name shows the match step (select: existing player or "Add as a new player")',!!h.$('tr-m0')&&!h.$('tr-m1')&&h.$('tr-m0').options[0].textContent==='Add as a new player'&&[...h.$('tr-m0').options].map(o=>o.textContent).includes('Alex'));
 h.$('tr-m0').value='0';h.$('tr-m-ok').click();const s2=h.w.GCTrip.state();
 ok('T10: matching Alexander to Alex adds the Nassau to Alex',JSON.stringify(s2.g[0])==='["nassau","Nassau",[1000,-1000,0,0,0]]'&&s2.p.length===5,JSON.stringify(s2.g));
 h=open({url:URL0+'#g='+c2,storage:{gc_trip_v1:JSON.stringify(base)}});await until(()=>!!h.$('tr-m0'));h.$('tr-m-ok').click();
 ok('T10: "Add as a new player" adds Alexander as player 6',h.w.GCTrip.state().p.join()==='Alex,Blake,Casey,Drew,Ed,Alexander'&&JSON.stringify(h.w.GCTrip.state().g[0][2])==='[0,-1000,0,0,0,1000]');}
// ---- T11 link round trip and the viewer ----
{const h=open({storage:{gc_trip_v1:JSON.stringify(T3)}});let shared=null;h.w.navigator.share=o=>{shared=o;return Promise.resolve();};const g=ga(h);
 h.$('tr-share').click();await until(()=>shared);const link=shared&&shared.url,c=link&&link.split('#t=')[1];
 ok('T11: Share link uses navigator.share with the ?utm…#t= link; the code is ≤4096',!!link&&link.startsWith('https://golfcalculators.com/golf-trip-settle-up?utm_source=share&utm_medium=link&utm_campaign=trip#t=')&&c.length<=4096,link&&link.slice(0,120));
 ok('T11: GA trip_shared {tool} only',g.includes('trip_shared:trip'));
 const v=open({url:'https://golfcalculators.com/golf-trip-settle-up#t='+c});const html=v.d.documentElement;ok('T11: a #t= link starts hidden (gc-view gc-wait) before it is decoded',html.classList.contains('gc-wait')&&html.classList.contains('gc-view'));
 await until(()=>!html.classList.contains('gc-wait'));
 ok('T11: fresh context shows identical lists, nets and transfers',pays(v).join('|')===pays(h).join('|')&&bal(v).join('|')===bal(h).join('|')&&txt(v.$('tr-ex-list'))!==''&&[...v.d.querySelectorAll('#tr-ex-list .tr-what')].map(txt).join('|')===[...h.d.querySelectorAll('#tr-ex-list .tr-what')].map(txt).join('|')&&[...v.d.querySelectorAll('#tr-games .tr-what')].map(txt).join('|')===[...h.d.querySelectorAll('#tr-games .tr-what')].map(txt).join('|'));
 ok('T11: viewer is read-only (banner "Shared trip settle-up", no Edit/Delete, forms hidden by .gc-view)',v.w.GCTrip.isView()&&txt(v.$('gc-shared-t'))==='Shared trip settle-up'&&!v.d.querySelector('[data-edit],[data-del],[data-gdel]')&&v.$('tr-ex-form').classList.contains('tr-own')&&v.$('tr-players-card').classList.contains('tr-own'));
 ok('T11: the viewer writes nothing to storage and keeps the fragment',v.w.localStorage.getItem('gc_trip_v1')===null&&v.w.location.hash==='#t='+c);
 v.$('tr-edit-copy').click();ok('T11: "Edit a copy" copies the trip to this device, clears the #t= and utm, and makes it editable',v.w.localStorage.getItem('gc_trip_v1')===JSON.stringify(T3)&&v.w.location.hash===''&&v.w.location.search===''&&!html.classList.contains('gc-view')&&!!v.d.querySelector('[data-edit]')&&v.$('tr-p0').value==='Alex');
 const bad=open({url:URL0+'#t=1z.AAAA'});await until(()=>!bad.d.documentElement.classList.contains('gc-wait'));ok('T11: a bad #t= link shows "This trip link can’t be opened" with a start-your-own link',bad.d.documentElement.classList.contains('gc-view-err')&&/can’t be opened/.test(txt(bad.$('gc-shared-t')))&&!!bad.$('tr-own-link'));
 // worst case: 20 players, 40 expenses, 8 games
 const W={v:1,c:'AUD',p:Array.from({length:20},(_,i)=>'Playername'+String(i).padStart(6,'x')),e:Array.from({length:40},(_,i)=>['Expense number '+i+' with a long description'.slice(0,20),i%6,i%20,123456+i*977,(1<<20)-1-(1<<(i%20))]),g:Array.from({length:8},(_,k)=>['manual','Bet '+k,Array.from({length:20},(_,i)=>i===19?-19*(101+k*3+0):(101+k*3))])};
 const hw=open({storage:{gc_trip_v1:JSON.stringify(W)}});ok('T11: the worst case (20 players, 40 costs, 8 games) loads',hw.w.GCTrip.state().e.length===40&&hw.w.GCTrip.state().g.length===8&&hw.w.GCTrip.state().p.length===20);
 let sh=null,err=null;hw.w.navigator.share=o=>{sh=o;return Promise.resolve();};try{hw.$('tr-share').click();}catch(e){err=e;}
 await until(()=>sh||hw.$('tr-share-msg').textContent);
 ok('T11: worst case either fits in 4096 or shows the "Too big" message, no exception',!err&&((sh&&sh.url.split('#t=')[1].length<=4096)||hw.$('tr-share-msg').textContent==='Too big for one link: remove a few items or use Copy summary'),(sh?'fits '+sh.url.split('#t=')[1].length:hw.$('tr-share-msg').textContent));
 let copied=null;hw.w.navigator.clipboard={writeText:t=>{copied=t;return Promise.resolve();}};hw.$('tr-copy').click();await until(()=>copied);
 const lines=(copied||'').split('\n');ok('T11: Copy summary still works: ≤8 lines, "+ N more: see link" after the shown payments',lines.length<=8&&/^\+ \d+ more: see link$/.test(lines.find(l=>/more: see link/.test(l))||''),lines.length+' '+lines.slice(2).join('|').slice(0,200));
 hw.w.navigator.share=undefined;
 // a worst case that cannot fit: high-entropy names and descriptions
 let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,rs=n=>Array.from({length:n},()=>String.fromCharCode(0x4e00+Math.floor(rnd()*20000))).join('');
 const W2={v:1,c:'AUD',p:Array.from({length:20},()=>rs(16)),e:Array.from({length:40},(_,i)=>[rs(40),i%6,i%20,1+Math.floor(rnd()*99999999),1+Math.floor(rnd()*((1<<20)-2))]),g:Array.from({length:8},()=>{const c=Array.from({length:19},()=>Math.floor(rnd()*2000000)-1000000);c.push(-c.reduce((a,b)=>a+b,0));return ['manual',rs(24),c];})};
 const h2=open({storage:{gc_trip_v1:JSON.stringify(W2)}});let sh2=null,err2=null;h2.w.navigator.share=o=>{sh2=o;return Promise.resolve();};
 ok('T11: a high-entropy worst case loads',h2.w.GCTrip.state().e.length===40);
 try{h2.$('tr-share').click();}catch(e){err2=e;}await until(()=>sh2||h2.$('tr-share-msg').textContent);
 ok('T11: over 4096 → "Too big for one link: remove a few items or use Copy summary", nothing shared, no exception',!err2&&!sh2&&h2.$('tr-share-msg').textContent==='Too big for one link: remove a few items or use Copy summary');
 let cp2=null;h2.w.navigator.clipboard={writeText:t=>{cp2=t;return Promise.resolve();}};h2.$('tr-copy').click();await until(()=>cp2);
 ok('T11: Copy summary still works when the link is too big (no link line)',!!cp2&&cp2.split('\n').length<=8&&!/#t=/.test(cp2));
}
// ---- links in: each game page's settle screen carries its result to the trip page (#g=) ----
{const want={'skins.html':['skins',[-7500,-7500,-3500,18500]],'nassau-calculator.html':['nassau',null],'wolf-golf-calculator.html':['wolf',null],'las-vegas-golf-calculator.html':['vegas',[2500,2500,-2500,-2500]],'nines-calculator.html':['nines',null]};
 for(const [f,[k,cents]] of Object.entries(want)){const g=boot(path.join(SITE,f),{url:'https://golfcalculators.com/'+f.replace('.html',''),beforeParse:zip});
  const tile=[...g.d.querySelectorAll('.gc-next a')].find(a=>a.getAttribute('href')==='/golf-trip-settle-up');
  ok(`${f}: Related card links to /golf-trip-settle-up`,!!tile&&/Golf Trip Settle-Up/.test(txt(tile)));
  const a=g.$('gc-trip');ok(`${f}: result has a real <a> "Add to Golf Trip Settle-Up →" (gc-btn, 44px+ tap)`,!!a&&a.tagName==='A'&&txt(a)==='Add to Golf Trip Settle-Up →'&&a.classList.contains('gc-btn'));
  g.$('btn-example').click();await until(()=>/#g=/.test(g.$('gc-trip').getAttribute('href')));
  const href=g.$('gc-trip').getAttribute('href'),c=href.split('#g=')[1];const o=c?await g.w.GCShare.decode(c):null;const G=o&&R.validGame(o);
  ok(`${f}: after Load example the link is /golf-trip-settle-up#g=<code> with k "${k}", names and net cents summing to 0`,!!G&&G.k===k&&G.c.reduce((x,y)=>x+y,0)===0&&G.n.length>=2,href.slice(0,60)+' '+JSON.stringify(o));
  if(cents)ok(`${f}: the exported cents equal the page's own balances (${cents.join('/')})`,G&&G.c.join()===cents.join(),G&&G.c.join());
  if(G){const t=open({url:URL0+'#g='+c});await until(()=>/added/.test(txt(t.$('tr-imp-t'))));ok(`${f}: opening that link adds the game to an empty trip`,t.w.GCTrip.state().g.length===1&&t.w.GCTrip.state().g[0][0]===k&&t.w.GCTrip.state().p.length===G.n.length);}
 }
 // body links and footer
 for(const f of ['handicap-calculator.html','match-play-handicap-calculator.html','4bbb-handicap-calculator.html','scramble-handicap-calculator.html','ambrose-handicap-calculator.html']){const t=fs.readFileSync(path.join(SITE,f),'utf8');
  ok(`${f}: body text "Playing a trip? Settle costs and bets together" links to the trip page`,/Playing a trip\? <a href="\/golf-trip-settle-up">Settle costs and bets together<\/a>/.test(t));}
 const dh=fs.readFileSync(path.join(SITE,'daily-handicap.html'),'utf8');ok('daily-handicap.html: unchanged by the trip release (all DH copy held)',!/golf-trip-settle-up/.test(dh));
 for(const f of fs.readdirSync(SITE).filter(f=>/\.html$/.test(f))){const t=fs.readFileSync(path.join(SITE,f),'utf8');const m=/<p class="gc-footer-links gc-footer-calcs">([\s\S]*?)<\/p>/.exec(t);
  if(m&&!['daily-handicap.html','golf-trip-settle-up.html'].includes(f))ok(`${f}: footer calcs line links to /golf-trip-settle-up`,/href="\/golf-trip-settle-up"/.test(m[1]));}
}
// ---- GA allowlist ----
{const src=fs.readFileSync(path.join(SITE,'gc-ga.js'),'utf8');
 ok('GA: gc-ga.js allows trip_settled and trip_shared ({tool} "trip" only) and trip_game_added ({item} from the 6 kinds)',/'trip_settled', 'trip_shared'/.test(src)&&/\['skins', 'nassau', 'wolf', 'vegas', 'nines', 'manual'\]/.test(src)&&/'trip', 'foursomes', 'site'|'trip', 'site'/.test(src) /* v23 adds foursomes */);
 // the gtag path only runs on the production hostname, so run gc-ga.js there with a stub document and check what it sends
 const dl=[];const fn=new Function('location','document','window','dataLayer','addEventListener',src.replace('window.dataLayer = window.dataLayer || [];',''));
 const fakeDoc={createElement:()=>({}),head:{appendChild(){}}};const win={};fn({hostname:'golfcalculators.com',origin:'https://golfcalculators.com',pathname:'/golf-trip-settle-up',search:''},fakeDoc,win,dl,()=>{});
 const tk=win.gcTrack;const r=[tk('trip_game_added','trip','skins'),tk('trip_game_added','trip','golf'),tk('trip_game_added','skins','skins'),tk('trip_settled','trip'),tk('trip_settled','skins'),tk('trip_shared','trip')];
 ok('GA: trip events accepted/refused as allowed: game_added skins ✓, unknown item ✗, other tool ✗, settled ✓, settled from skins ✗, shared ✓',r.join()==='true,false,false,true,false,true',r.join());
 const ev=dl.filter(a=>a[0]==='event').map(a=>a[1]+JSON.stringify(a[2]));ok('GA: payloads are {item} or {tool} only',ev.join('|')==='trip_game_added{"item":"skins"}|trip_settled{"tool":"trip"}|trip_shared{"tool":"trip"}',ev.join('|'));}
process.exit(report('v22-trip')?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
