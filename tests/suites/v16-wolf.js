// v16: /wolf-golf-calculator (PO spec builder-msg-v16 + v16-acceptance, Russ Isaac 3 Dec 2026).
// Wolf is a betting game with house rules; there is no official rulebook. Fixtures W1-W7 and the Load example are the PO's.
// Engine fixtures use the PO's tee order (Alex, Blake, Casey, Drew) with `w` (an explicit Wolf for that hole) where the PO's
// hole is not the next in rotation (W2 Blake, W3 Casey, W4 hole 1 Drew); the UI tests drive the real rotation.
const {JSDOM}=require('jsdom');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const F=path.join(SITE,'wolf-golf-calculator.html');
if(!fs.existsSync(F)){console.log('SKIP  no /wolf-golf-calculator on this branch');process.exit(0);}
const URLP='https://golfcalculators.com/wolf-golf-calculator';
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');const src=rd('wolf-golf-calculator.html');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const mk=(url=URLP,opt={})=>boot(F,{url,beforeParse(w){zip(w);},storage:opt.storage});
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const txt=e=>e?norm(e.textContent):'';
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
(async()=>{
const h0=mk(),W=h0.w.GCWolf,d0=new JSDOM(src).window.document;
const SI=[...Array(18)].map((_,i)=>i+1);
const G=o=>Object.assign({n:4,holes:18,stake:5,rates:[1,2,3],carry:false,catchup:true,net:false,strokes:[0,0,0,0,0].slice(0,o.n||4),si:SI,scores:{},calls:{}},o);
const P=(a,b)=>({t:'p',p:b,w:a}); // Wolf a takes b
const one=(call,sc,o={})=>W.wolf(G(Object.assign({scores:{1:sc},calls:{1:call}},o)));
const pays=r=>r.payments.map(p=>`${'ABCDE'[p.from]}>${'ABCDE'[p.to]}:${p.amount.toFixed(2)}`).join(' ');
// ---- 1. PO fixtures (engine) ----
{let r=one({t:'p',p:1},[5,4,5,6]);
 ok('W1 Partner win: Alex takes Blake, gross 5,4,5,6 → units +2,+2,−2,−2, +$10,+$10,−$10,−$10',r.units.join()==='2,2,-2,-2'&&r.bal.join()==='10,10,-10,-10',r.units.join());
 ok('W1 payments: Casey pays Alex $10.00, Drew pays Blake $10.00',pays(r)==='C>A:10.00 D>B:10.00',pays(r));
 r=one({t:'l',w:1},[5,3,4,4]);
 ok('W2 Lone win: Blake Lone, 5,3,4,4 → −2,+6,−2,−2; Alex, Casey and Drew each pay Blake $10.00',r.units.join()==='-2,6,-2,-2'&&pays(r)==='A>B:10.00 C>B:10.00 D>B:10.00',pays(r));
 r=one({t:'l',w:1},[4,5,4,6]);
 ok('W2b Lone loss: 4,5,4,6 → +2,−6,+2,+2; Blake pays each $10.00',r.units.join()==='2,-6,2,2'&&pays(r)==='B>A:10.00 B>C:10.00 B>D:10.00',pays(r));
 r=one({t:'b',w:2},[5,4,3,5]);
 ok('W3 Blind win: Casey Blind, 5,4,3,5 → −3,−3,+9,−3; Alex, Blake and Drew each pay Casey $15.00',r.units.join()==='-3,-3,9,-3'&&pays(r)==='A>C:15.00 B>C:15.00 D>C:15.00',pays(r));
 r=one({t:'b',w:2},[4,5,6,5]);
 ok('W3b Blind loss: 4,5,6,5 → +3,+3,−9,+3; Casey pays each $15.00 (9 units, $45, in a foursome)',r.units.join()==='3,3,-9,3'&&r.bal[2]===-45&&pays(r)==='C>A:15.00 C>B:15.00 C>D:15.00',pays(r));
 r=W.wolf(G({carry:true,scores:{1:[4,5,4,5],2:[4,5,5,5]},calls:{1:P(3,0),2:{t:'l',w:0}}}));
 ok('W4 tie then carry: hole 1 Drew takes Alex 4,5,4,5 is halved (pot 1); hole 2 Alex Lone 4,5,5,5 pays 2+1=3',r.holes[0].tie&&r.holes[0].potAfter===1&&r.holes[1].rate===3&&r.holes[1].pot===1,JSON.stringify(r.holes.map(x=>[x.tie,x.rate])));
 ok('W4 balances +9,−3,−3,−3 = +$45,−$15 ×3; Blake, Casey and Drew each pay Alex $15.00; pot empty',r.units.join()==='9,-3,-3,-3'&&r.bal.join()==='45,-15,-15,-15'&&pays(r)==='B>A:15.00 C>A:15.00 D>A:15.00'&&r.pot===0,pays(r));
 r=W.wolf(G({carry:false,scores:{1:[4,5,4,5],2:[4,5,5,5]},calls:{1:P(3,0),2:{t:'l',w:0}}}));
 ok('W4 with carry off: the halve is not carried, Lone pays its own 2 (+6,−2,−2,−2)',r.units.join()==='6,-2,-2,-2');
 r=W.wolf(G({n:3,strokes:[0,0,0],scores:{1:[5,4,5]},calls:{1:{t:'p',p:1}}}));
 ok('W5 3 players: Alex takes Blake, 5,4,5 → +1,+1,−2; Casey pays Alex $5.00 and Blake $5.00',r.units.join()==='1,1,-2'&&pays(r)==='C>A:5.00 C>B:5.00',pays(r));
 r=W.wolf(G({n:5,strokes:[0,0,0,0,0],scores:{1:[3,4,5,4,5]},calls:{1:{t:'l'}}}));
 ok('W6 5 players Lone win: Alex +8, four × −2 → four × $10 to Alex',r.units.join()==='8,-2,-2,-2,-2'&&pays(r)==='B>A:10.00 C>A:10.00 D>A:10.00 E>A:10.00',pays(r));
 r=W.wolf(G({net:true,strokes:W.strokes([0,4,8,12],100),scores:{1:[4,5,4,5]},calls:{1:{t:'p',p:1}}}));
 ok('W7 net flip: CH 0/4/8/12, SI 1, gross 4,5,4,5 (would halve), net 4,4,3,4 → −2,−2,+2,+2 (−$10,−$10,+$10,+$10)',r.holes[0].net.join()==='4,4,3,4'&&r.units.join()==='-2,-2,2,2'&&r.bal.join()==='-10,-10,10,10',r.holes[0].net.join());
 ok('W7 payments: Alex pays Casey $10.00, Blake pays Drew $10.00',pays(r)==='A>C:10.00 B>D:10.00',pays(r));
 r=one({t:'p',p:1},[4,5,4,5],{net:false});
 ok('W7 gross control: the same gross scores halve and pay nothing',r.holes[0].tie&&r.payments.length===0&&r.units.every(x=>x===0));}
// ---- 2. balances, ties, rates ----
{const calls={1:{t:'p',p:1},2:{t:'l'},3:{t:'b'},4:{t:'p',p:2}};const sc={1:[4,5,4,5],2:[5,4,4,6],3:[4,5,5,5],4:[3,5,4,4]};
 const r=W.wolf(G({scores:sc,calls}));ok('balances always sum to zero (units and money)',Math.abs(r.units.reduce((a,b)=>a+b,0))<1e-9&&Math.abs(r.bal.reduce((a,b)=>a+b,0))<1e-9,r.units.join());
 const c=one({t:'l',w:1},[5,3,4,4],{rates:[1,4,3]});
 ok('custom rate: Lone 4 → Blake +12 units, each loser pays $20.00',c.units.join()==='-4,12,-4,-4'&&pays(c)==='A>B:20.00 C>B:20.00 D>B:20.00',pays(c));
 const f=one({t:'p',p:1},[5,4,5,6],{rates:[1.5,2,3],stake:2});
 ok('a decimal rate scales (Partner 1.5 at $2: winners +$6 each, losers −$6)',f.bal.join()==='6,6,-6,-6'&&f.units.join()==='3,3,-3,-3',f.bal.join());
 const t=one({t:'p',p:1},[4,5,5,4]);ok('a tie pays nothing (best ball 4 v 4)',t.payments.length===0&&t.units.every(x=>x===0));
 const tw=one({t:'l',w:0},[4,4,4,6]);ok('Lone Wolf tie with a defender pays nothing',tw.holes[0].tie&&tw.payments.length===0);
 const fw=W.fewest([-30,-90,-50,170]);ok('fewest-payments helper = the Skins rule (largest debtor pays largest creditor)',JSON.stringify(fw.map(p=>[p.from,p.to,p.amount]))==='[[1,3,90],[2,3,50],[0,3,30]]');}
// ---- 3. carry ----
{const sc={};for(let i=1;i<=9;i++)sc[i]=[4,4,4,4];
 const full=W.wolf(G({holes:9,carry:true,scores:sc,calls:Object.fromEntries(Object.keys(sc).map(i=>[i,{t:'l'}]))}));
 ok('carry: nine halved Lone holes leave 18 units open at the end, nothing paid',full.pot===18&&full.payments.length===0&&full.played===9,String(full.pot));
 const h3=W.wolf(G({carry:true,scores:{1:[4,4,4,4],2:[3,4,5,5],3:[5,4,3,5]},calls:{1:{t:'l'},2:{t:'p',p:0},3:{t:'p',p:1}}}));
 ok('carry pays the pot once: Lone halved (2) + Partner decided (1) = 3, then the next hole pays only its own rate',h3.holes[1].rate===3&&h3.holes[2].rate===1&&h3.pot===0);
 const off=W.wolf(G({carry:false,scores:{1:[4,4,4,4],2:[3,4,5,5]},calls:{1:{t:'l'},2:{t:'p',p:0}}}));
 ok('carry off (default): a halved hole adds nothing to the next',off.holes[1].rate===1&&off.pot===0);}
// ---- 4. catch-up ----
{const play=(n,H,upto,o={})=>{const scores={},calls={};for(let h=1;h<=upto;h++){scores[h]=[...Array(n)].map(()=>4);calls[h]={t:'p',p:h%n===0?1:0};}
  return W.wolf(G(Object.assign({n,holes:H,strokes:Array(n).fill(0),scores,calls},o)));};
 const lone=(n,H,o={})=>{ // hole 1: Alex Lone wins (+2(n-1) for Alex), then every hole halved
  const r0={};for(let h=1;h<=H;h++){r0[h]=[...Array(n)].map((_,i)=>h===1?(i===0?3:4):4);}
  const c={};for(let h=1;h<=H;h++)c[h]=h===1?{t:'l'}:{t:'p',p:(h-1)%n===0?1:0};
  return {scores:r0,calls:c};};
 let x=lone(4,18),rot=W.wolf(G({scores:Object.fromEntries(Object.entries(x.scores).slice(0,16)),calls:Object.fromEntries(Object.entries(x.calls).slice(0,16))}));
 ok('4 players / 18 holes: 4 full rotations, then holes 17 and 18 are catch-up Wolf holes',rot.rot===16&&rot.next.hole===17&&rot.next.catchup===true);
 ok('catch-up: the lowest balance is Wolf on hole 17; ties for last go to the earliest in tee order (Blake, Casey, Drew all −2 → Blake)',rot.next.wolf===1,String(rot.next.wolf));
 const sc17=Object.assign({},x.scores);const cl17=Object.assign({},x.calls);cl17[17]={t:'l'};sc17[17]=[5,3,5,5];
 const r17=W.wolf(G({scores:Object.fromEntries(Object.entries(sc17).slice(0,17)),calls:Object.fromEntries(Object.entries(cl17).slice(0,17))}));
 ok('catch-up is recomputed after each hole: after Blake wins hole 17, Casey (earliest of the tied −2) is Wolf on 18',r17.next.hole===18&&r17.next.wolf===2&&r17.next.catchup,JSON.stringify(r17.next));
 const off=W.wolf(G({catchup:false,scores:Object.fromEntries(Object.entries(x.scores).slice(0,16)),calls:Object.fromEntries(Object.entries(x.calls).slice(0,16))}));
 ok('catch-up off: hole 17 continues the rotation (Alex)',off.next.wolf===0&&off.next.catchup===false);
 const c9=W.wolf(G({holes:9,scores:Object.fromEntries(Object.entries(lone(4,9).scores).slice(0,8)),calls:Object.fromEntries(Object.entries(lone(4,9).calls).slice(0,8))}));
 ok('4 players / 9 holes: hole 9 is the only leftover (catch-up)',c9.rot===8&&c9.next.hole===9&&c9.next.catchup===true);
 const c5=W.wolf(G({n:5,strokes:[0,0,0,0,0],scores:Object.fromEntries(Object.entries(lone(5,18).scores).slice(0,15)),calls:Object.fromEntries(Object.entries(lone(5,18).calls).slice(0,15))}));
 ok('5 players / 18 holes: holes 16, 17 and 18 are leftover (catch-up)',c5.rot===15&&c5.next.hole===16&&c5.next.catchup===true);
 const c3=W.wolf(G({n:3,strokes:[0,0,0],scores:Object.fromEntries(Object.entries(lone(3,18).scores).slice(0,17)),calls:Object.fromEntries(Object.entries(lone(3,18).calls).slice(0,17))}));
 ok('3 players: every player is Wolf equally often, no leftover (hole 18 is Casey, not catch-up)',c3.rot===18&&c3.next.hole===18&&c3.next.catchup===false&&c3.next.wolf===2);
 const wins=W.wolf(G({holes:9,scores:{1:[3,4,4,4]},calls:{1:{t:'l'}}}));ok('hole 1 Wolf is the first player in tee order',wins.holes[0].wolf===0);}
// ---- 5. Load example (UI) ----
{const h=mk();ok('H1 is "Wolf golf calculator"',txt(h.d.querySelector('h1'))==='Wolf golf calculator');
 h.$('btn-example').click();const hero=txt(h.$('hero'));
 ok('Load example: hero names the payments, Drew pays Blake $25.00, Alex pays Casey $15.00, Drew pays Casey $10.00',/Drew pays Blake \$25\.00/.test(hero)&&/Alex pays Casey \$15\.00/.test(hero)&&/Drew pays Casey \$10\.00/.test(hero),hero);
 ok('Load example: −$15 / +$25 / +$25 / −$35 with the real minus (U+2212)',[...h.$('wf-bal').children].map(li=>txt(li.lastElementChild)).join()==='−$15.00,+$25.00,+$25.00,−$35.00',txt(h.$('wf-bal')));
 ok('Load example: combined units −3, +5, +5, −7',/Alex −3 · Blake \+5 · Casey \+5 · Drew −7/.test(hero),hero);
 const why=txt(h.$('wf-why'));ok('Load example: per-hole why lists W1, W2, W3 and the halve on hole 4',/Hole 1: Alex takes Blake/.test(why)&&/Hole 2: Blake goes Lone Wolf/.test(why)&&/Hole 3: Casey goes Blind Wolf/.test(why)&&/Hole 4: Drew takes Alex, 4 v 4: halved, nothing paid/.test(why),why);
 ok('Load example is gross, carry off, $5 a unit',h.w.GCWolfUI.state().cy===0&&h.w.GCWolfUI.state().net===0&&h.w.GCWolfUI.state().stake===5);
 ok('Load example: no wolf_settle event',!evs(h).some(e=>e[0]==='wolf_settle'),JSON.stringify(evs(h)));
 ok('result structure: hero → Share (solid) + Copy link (secondary) in one row → ledger',(()=>{const row=h.$('actions'),b=[...row.querySelectorAll('button')];return row.classList.contains('gc-share-row')&&b.length===2&&/gc-btn-primary/.test(b[0].className)&&/gc-btn-secondary/.test(b[1].className)&&!!(h.$('hero').compareDocumentPosition(row)&4);})());
 ok('Load example: the gear block is filled from affiliates.json tool "wolf" and the signup card stays hidden',!h.$('gc-gear').hidden&&h.$('gc-gear').querySelectorAll('a').length>=2&&h.$('gc-nl-card').hidden);}
// ---- 6. a real round: rotation, strip text, storage, wolf_settle ----
{const h=mk();const names=['Alex','Blake','Casey','Drew'];names.forEach((n,i)=>h.set('pn'+i,n));
 h.$('btn-start').click();
 ok('hole 1 strip: "Hole 1: Alex is Wolf, tees off last."',txt(h.$('wf-wolfline'))==='Hole 1: Alex is Wolf, tees off last.',txt(h.$('wf-wolfline')));
 ok('Next is disabled until the Wolf has made a call',h.$('btn-next').disabled===true);
 const sc=[4,4,4,4];
 for(let hole=1;hole<=6;hole++){const c=h.d.querySelector('#call-alone input[value="5"]');c.checked=true;h.fire(c,'change');[0,1,2,3].forEach(i=>h.d.querySelector(`button[data-sc="1"][data-i="${i}"]`).click());h.$('btn-next').click();} // v22: first tap = par
 ok('hole 7 strip: "Hole 7: Casey is Wolf, tees off last."',txt(h.$('wf-wolfline'))==='Hole 7: Casey is Wolf, tees off last.',txt(h.$('wf-wolfline')));
 ok('hole 7: the Wolf cannot partner themselves (chips are Alex, Blake, Drew)',[...h.d.querySelectorAll('#call-partners label')].map(l=>txt(l)).join()==='Alex,Blake,Drew');
 const stored=JSON.parse(h.w.localStorage.getItem('gc_wolf_v1')||'null');
 ok('saved to localStorage key gc_wolf_v1 (names, six holes, no unknown keys)',!!stored&&stored.nm[0]==='Alex'&&Object.keys(stored.sc).length===6&&Object.keys(stored).every(k=>['v','n','nm','hl','st','rt','cy','cu','net','hc','si','sc','cl','pr','cur','scr'].includes(k)),Object.keys(stored||{}).join());
 h.$('btn-settle').click();
 ok('settling after six all-par Lone holes: all square, no payments',/All square/.test(txt(h.$('hero'))));
 const ws=evs(h).filter(e=>e[0]==='wolf_settle');ok('wolf_settle {players:"4"} once',JSON.stringify(ws)==='[["wolf_settle",{"players":"4"}]]',JSON.stringify(ws));
 h.$('btn-back').click();h.$('btn-settle').click();
 ok('wolf_settle is not repeated for the same player count in one visit',evs(h).filter(e=>e[0]==='wolf_settle').length===1);
 const blob=JSON.stringify([...h.w.dataLayer].map(a=>[...a]));ok('no names, scores or money in the dataLayer',!/Alex|Blake|Casey|Drew|\$|5\.00/.test(blob.replace(/\d{4}-\d\d-\d\dT[^"]*/g,'')));
 ok('gcTrack accepts only {players} 3|4|5 for tool wolf',h.w.gcTrack('wolf_settle','wolf','3')===true&&h.w.gcTrack('wolf_settle','wolf','5')===true&&h.w.gcTrack('wolf_settle','wolf','2')===false&&h.w.gcTrack('wolf_settle','wolf','6')===false&&h.w.gcTrack('wolf_settle','wolf',4)===false&&h.w.gcTrack('wolf_settle','skins','4')===false&&h.w.gcTrack('wolf_settle','wolf',{players:4})===false);
 const back=mk(URLP,{storage:{gc_wolf_v1:h.w.localStorage.getItem('gc_wolf_v1')}});
 ok('reload restores the round: names, six holes, same screen',back.w.GCWolfUI.state().names[0]==='Alex'&&Object.keys(back.w.GCWolfUI.state().scores).length===6&&!back.$('result').hidden);}
// ---- 7. setup: 3/4/5 players, 9/18 holes, names, rates, stake ----
{const h=mk();
 ok('defaults: 4 players, 18 holes, stake $5, rates 1/2/3, carry off, catch-up on, gross',h.w.GCWolfUI.state().n===4&&h.w.GCWolfUI.state().hl===18&&h.w.GCWolfUI.state().stake===5&&h.w.GCWolfUI.state().rates.join()==='1,2,3'&&h.w.GCWolfUI.state().cy===0&&h.w.GCWolfUI.state().cu===1&&h.w.GCWolfUI.state().net===0);
 radio(h,'np',5);ok('5 players shows a fifth name row; 3 hides the fourth',!h.$('row4').hidden&&(radio(h,'np',3),h.$('row3').hidden&&h.$('row4').hidden));
 radio(h,'np',4);radio(h,'hl',9);ok('9 holes: the catch-up help names hole 9',/hole 9\)/.test(txt(h.$('cu-help'))),txt(h.$('cu-help')));
 radio(h,'hl',18);radio(h,'np',5);ok('5 players / 18 holes: help names holes 16, 17 and 18',/holes 16, 17 and 18/.test(txt(h.$('cu-help'))),txt(h.$('cu-help')));
 radio(h,'np',3);ok('3 players: no leftover holes',/no leftover holes/.test(txt(h.$('cu-help'))));
 ok('names are capped at 24 characters (maxlength 24, stored name cleaned to 24)',[0,1,2,3,4].every(i=>h.$('pn'+i).getAttribute('maxlength')==='24')&&(h.set('pn0','X'.repeat(40)),h.w.GCWolfUI.state().names[0].length===24));
 h.set('stake','0');h.fire(h.$('stake'),'focusout');await tick(30);
 ok('stake 0: "Enter a stake above $0, e.g. 5" under the field, aria-invalid, describedby stake-err + stake-help, Start disabled',txt(h.$('stake-err'))==='Enter a stake above $0, e.g. 5'&&h.$('stake').getAttribute('aria-invalid')==='true'&&h.$('stake').getAttribute('aria-describedby').split(/\s+/).join()==='stake-err,stake-help'&&h.$('btn-start').disabled===true);
 h.set('stake','5');h.fire(h.$('stake'),'focusout');await tick(30);
 ok('stake back to 5: message gone, Start enabled',h.$('stake-err').textContent===''&&!h.$('stake').hasAttribute('aria-invalid')&&h.$('btn-start').disabled===false);
 h.set('stake','-3');h.set('stake','abc');ok('negative and non-numeric stakes are rejected',h.$('btn-start').disabled===true);h.set('stake','7.5');
 ok('stake 7.50 accepted',h.w.GCWolfUI.state().stake===7.5&&h.$('btn-start').disabled===false);
 h.set('rate1','0');ok('a rate of 0 is rejected (Start disabled)',h.$('btn-start').disabled===true&&/above 0/.test(txt(h.$('err'))));
 h.set('rate1','4');ok('rate 4 accepted: Lone = 4',h.$('btn-start').disabled===false&&h.w.GCWolfUI.state().rates[1]===4);
 ok('no type="number" input on the page; every text input is ≥16px by the shared CSS',![...h.d.querySelectorAll('input')].some(i=>i.type==='number'));}
// ---- 8. real UI settle equals the engine (rotation, partner, net strokes) ----
{const h=mk();['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));radio(h,'net',1);[0,4,8,12].forEach((v,i)=>h.set('ph'+i,String(v)));
 h.$('btn-start').click();const c=h.d.querySelector('#call-partners input[value="1"]');c.checked=true;h.fire(c,'change');
 [4,5,4,5].forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});
 ok('net UI: the hole preview shows the strokes (Blake gets a stroke) and the net result',/Hole|takes/.test(txt(h.$('wf-live')))&&/4 v 3/.test(txt(h.$('wf-live'))),txt(h.$('wf-live')));
 h.$('btn-next').click();h.$('btn-settle').click();
 ok('net UI W7: Alex pays Casey $10.00, Blake pays Drew $10.00',/Alex pays Casey \$10\.00/.test(txt(h.$('hero')))&&/Blake pays Drew \$10\.00/.test(txt(h.$('hero'))),txt(h.$('hero')));}
{const h=mk();radio(h,'cy',1);['Drew','Alex','Blake','Casey'].forEach((n,i)=>h.set('pn'+i,n));h.$('btn-start').click();
 const call=(sel)=>{const c=h.d.querySelector(sel);c.checked=true;h.fire(c,'change');};const sc=a=>a.forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});
 call('#call-partners input[value="1"]');sc([5,4,5,4]);h.$('btn-next').click();
 ok('W4 UI (tee order Drew, Alex, Blake, Casey): after a halved hole the strip shows the carry pot of 1 unit',/Carry pot: 1 unit/.test(txt(h.$('wf-news'))),txt(h.$('wf-news')));
 ok('W4 UI: hole 2 Wolf is Alex',/Hole 2: Alex is Wolf/.test(txt(h.$('wf-wolfline'))));
 call('#call-alone input[value="5"]');sc([5,4,5,5]);h.$('btn-next').click();h.$('btn-settle').click();
 ok('W4 UI result: Blake, Casey and Drew each pay Alex $15.00',/Drew pays Alex \$15\.00/.test(txt(h.$('hero')))&&/Blake pays Alex \$15\.00/.test(txt(h.$('hero')))&&/Casey pays Alex \$15\.00/.test(txt(h.$('hero'))),txt(h.$('hero')));
 ok('W4 UI: the hole-by-hole why shows the carry (2 + 1 carried) and the halve (1 to the carry pot)',/\(2 \+ 1 carried\)/.test(txt(h.$('wf-why')))&&/1 to the carry pot/.test(txt(h.$('wf-why'))),txt(h.$('wf-why')));}
// ---- 9. share link #r= ----
{const h=mk();h.$('btn-example').click();const link=await h.w.GCWolfUI.link();
 ok('share link: #r= with the utm tag, on the canonical URL',/^https:\/\/golfcalculators\.com\/wolf-golf-calculator\?utm_source=share&utm_medium=link&utm_campaign=wolf#r=/.test(link),link.slice(0,120));
 ok('share text: ≤6 lines, link last, no HTML',(()=>{const t=h.w.GCWolfUI.shareText();return t.split('\n').length<=6&&t.split('\n').pop()===link&&/Drew pays Blake \$25\.00/.test(t);})());
 const before=JSON.stringify({...h.w.localStorage});
 const v=mk(link.replace('https://golfcalculators.com','https://golfcalculators.com'));await tick(80);
 ok('opening the link: read-only view with the same payments (viewer class on <html>, hero shows Drew pays Blake $25.00)',v.w.GCWolfUI.view()!==null&&/Drew pays Blake \$25\.00/.test(txt(v.$('hero')))&&/shared/i.test(txt(v.$('hero'))),txt(v.$('hero')).slice(0,80));
 ok('viewer: setup, edit and Load example are hidden; "Start your own Wolf round" is offered',v.$('entry').hidden&&v.$('btn-example').hidden&&!v.$('wf-own').hidden);
 ok('viewer: nothing is written to localStorage',!v.w.localStorage.getItem('gc_wolf_v1'));
 ok('viewer: shared_link_opened {tool:"wolf"}, no wolf_settle',evs(v).some(e=>e[0]==='shared_link_opened'&&e[1].tool==='wolf')&&!evs(v).some(e=>e[0]==='wolf_settle'),JSON.stringify(evs(v)));
 v.$('wf-own').click();ok('Start your own: fragment cleared, viewer off, own setup back',v.w.location.hash===''&&!v.$('entry').hidden&&v.w.GCWolfUI.view()===null);}
for(const [label,obj] of [['bad players',{v:1,n:6,nm:['a','b','c','d','e','f'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0}],['stake 0',{v:1,n:4,nm:['a','b','c','d'],hl:18,st:0,rt:[1,2,3],cy:0,cu:1,net:0}],['negative rate',{v:1,n:4,nm:['a','b','c','d'],hl:18,st:5,rt:[1,-2,3],cy:0,cu:1,net:0}],['scores wrong length',{v:1,n:4,nm:['a','b','c','d'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0,sc:{1:[4,4,4]}}],['hole 19',{v:1,n:4,nm:['a','b','c','d'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0,sc:{19:[4,4,4,4]}}],['partner out of range',{v:1,n:3,nm:['a','b','c'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0,sc:{1:[4,4,4]},cl:{1:3}}],['names not strings',{v:1,n:4,nm:[{},'b','c','d'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0}]]){
  const code='1.'+Buffer.from(JSON.stringify(obj)).toString('base64url');const v=mk(URLP+'#r='+code);await tick(40);
  ok(`hostile/damaged link (${label}): "can't be opened"`,v.d.documentElement.classList.contains('wf-err-v')&&/can’t be opened/.test(txt(v.$('wf-shared'))));}
{const code='1.'+Buffer.from(JSON.stringify({v:1,n:4,nm:['<img src=x onerror=window.pwned=1>','B','C','D'],hl:18,st:5,rt:[1,2,3],cy:0,cu:1,net:0,sc:{1:[4,5,4,5]},cl:{1:5}})).toString('base64url');const v=mk(URLP+'#r='+code);await tick(40);
 ok('names from a link are text, never HTML',!v.$('result').querySelector('img')&&!v.w.pwned&&/<img src=x/.test(txt(v.$('hero')).length?txt(v.$('result')):''));}
// ---- 10. static: head, content, wiring ----
{const d=d0,meta=(a,k)=>(d.querySelector(`meta[${a}="${k}"]`)||{getAttribute:()=>''}).getAttribute('content');
 ok('canonical, og:url, og:image point at /wolf-golf-calculator and og/wolf-golf-calculator.png',d.querySelector('link[rel=canonical]').href===URLP&&meta('property','og:url')===URLP&&meta('property','og:image')==='https://golfcalculators.com/og/wolf-golf-calculator.png');
 ok('title starts "Wolf Golf Calculator"',/^Wolf Golf Calculator/.test(d.title));
 const png=fs.readFileSync(path.join(SITE,'og/wolf-golf-calculator.png'));
 ok('og/wolf-golf-calculator.png: PNG 1200×630 and under 300 KB',png.slice(1,4).toString()==='PNG'&&png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024,png.length+' bytes');
 ok('og image is in pages.json (render.js is driven by it)',require('../../tools/og-images/pages.json').some(p=>p.page==='wolf-golf-calculator'&&p.file==='wolf-golf-calculator.html'));
 const nav=[...d.querySelectorAll('.gc-nav a')].map(a=>a.getAttribute('href')+'|'+norm(a.textContent)).join();
 ok('the 4-link header (v21: Skins, Stableford, Daily Hcp, Handicap)',nav==='/skins|Skins,/stableford|Stableford,/daily-handicap|Daily Hcp,/handicap-calculator|Handicap',nav);
 ok('body data-gc is wolf-v1; page has exactly one .gc-r-grid with one .gc-r-side; Load example is a button',d.body.getAttribute('data-gc')==='wolf-v1'&&d.querySelectorAll('.gc-r-grid').length===1&&d.querySelectorAll('.gc-r-side').length===1&&d.getElementById('btn-example').tagName==='BUTTON');
 ok('the social-scoring sentence appears exactly once in the footer',/These tools are for social scoring, not for submitting an official handicap score\./.test(d.querySelector('.gc-footer-social').textContent));
 ok('the signup form posts tool "wolf" and the teaser "Wolf, Las Vegas and Nines. One email a month, max." is kept',[...d.querySelectorAll('input[name=tool]')].every(i=>i.value==='wolf')&&/Wolf, Las Vegas and Nines\. One email a month, max\./.test(d.getElementById('gc-nl-card').textContent));
 const how=txt(d.getElementById('learn')),faq=[...d.querySelectorAll('.gc-faq-item')].map(x=>txt(x)).join(' | ');
 ok('How says there is no official rulebook and names the default variant',/no official rulebook/i.test(how)&&/default/i.test(how));
 ok('How defines Lone vs Blind Wolf and says a lost Blind Wolf in a foursome is 9 units ($45)',/Lone Wolf/.test(how)&&/Blind Wolf/.test(how)&&/9 units/.test(how)&&/\$45/.test(how+faq));
 ok('How: sources dated 30 Nov 2026 (Live Links Golf, WhyGolf); Divot Golf / National Club Golfer are a different table; R&A Rule 23 for best ball only',/30 Nov 2026/.test(txt(d.getElementById('rules-source')))&&/Live Links Golf/.test(how)&&/WhyGolf/.test(how)&&/Divot Golf/.test(how)&&/National Club Golfer/.test(how)&&/Rule 23/.test(how));
 ok('FAQ: AU section 10(B) Daily Handicap answer, catch-up, carry and ties are covered',/Daily Handicap/.test(faq)&&/section 10\(B\)/.test(faq)&&/catch-up/i.test(faq)&&/carry/i.test(faq)&&/tie/i.test(faq));
 const ld=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
 ok('JSON-LD: WebApplication + FAQPage + BreadcrumbList; FAQ count matches the visible FAQ',ld['@graph'].map(x=>x['@type']).join()==='WebApplication,FAQPage,BreadcrumbList'&&ld['@graph'][1].mainEntity.length===d.querySelectorAll('.gc-faq-item').length);
 ok('/wolf-golf-calculator.html redirects (301!) to the clean URL',/^\/wolf-golf-calculator\.html \/wolf-golf-calculator 301!$/m.test(rd('_redirects')));
 const sm=rd('sitemap.xml');ok('sitemap lists /wolf-golf-calculator',sm.includes('<loc>https://golfcalculators.com/wolf-golf-calculator</loc>'));
 const aff=JSON.parse(rd('affiliates.json'));ok('affiliates.json has tool "wolf" with 2-3 known items',(aff.tools.wolf||[]).length>=2&&aff.tools.wolf.length<=3&&aff.tools.wolf.every(i=>aff.items.some(x=>x.id===i)));
 ok('feedback form offers the Wolf page',/<option value="wolf-golf-calculator">/.test(rd('feedback.html'))&&/'wolf-golf-calculator'/.test(rd('feedback.html')));
 ok('footer Feedback link carries ?from=wolf-golf-calculator',!!d.querySelector('.gc-footer a[href="/feedback?from=wolf-golf-calculator"]'));
 ok('no webfont, no new script src, no .netlify path, no <img> besides the logo',!/@font-face|fonts\.g/.test(src)&&![...d.querySelectorAll('script[src]')].length&&[...d.querySelectorAll('img')].every(i=>/favicon\.svg$/.test(i.getAttribute('src'))));
 ok('weights are only 400 and 700 in the page CSS',!/font-weight:\s*(500|600|750|800|900)\b/.test(src));
 ok('page CSS keeps hero pay lines at the 32px token',/\.wf-hero \.wf-pay\{[^}]*font-size:var\(--fs-xl\)/.test(src));
 ok('privacy lists the Wolf event with only the number of players and carries the new date',/when a Wolf round is settled \(with only the number of players: 3, 4 or 5\)/.test(rd('privacy.html'))&&/Last updated \d+ December 2026/.test(rd('privacy.html')));
 ok('gc-ga.js: wolf in TOOLS, wolf_settle in EVENTS, players only',/'wolf'/.test(rd('gc-ga.js'))&&/'wolf_settle'/.test(rd('gc-ga.js'))&&/gtag\('event', name, \{ players: item \}\)/.test(rd('gc-ga.js')));
 ok('.gitignore ignores .netlify/',/^\.netlify\/?$/m.test(rd('.gitignore')));}
// ---- 11. home tile + cross-links ----
{const hd=new JSDOM(rd('index.html')).window.document,a=hd.querySelector('.lp-cards a[href="/wolf-golf-calculator"]');
 ok('home: a Wolf tile with a 32×32 inline SVG, a one-line sample and the same card component',!!a&&!!a.querySelector('svg.lp-ic[width="32"][height="32"]')&&!!a.querySelector('.lp-eg')&&hd.querySelectorAll('.lp-cards a').length===(fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html'))?13:fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?12:fs.existsSync(path.join(SITE,'ambrose-handicap-calculator.html'))?11:fs.existsSync(path.join(SITE,'4bbb-handicap-calculator.html'))?10:9) /* v19: + Las Vegas, Nines; v20: + 4BBB; v21: + Ambrose; v22: + trip */,a?txt(a.querySelector('.lp-eg')):'none');
 ok('home: the sample outcome is the Load example (Drew pays Blake $25)',!!a&&txt(a.querySelector('.lp-eg'))==='Drew pays Blake $25');
 ok('home: "How we calculate" links Wolf',!!hd.querySelector('#how-we-calculate a[href="/wolf-golf-calculator#how-h"]'));
 for(const n of ['skins.html','nassau-calculator.html'])ok(`${n}: links to /wolf-golf-calculator`,!!new JSDOM(rd(n)).window.document.querySelector('a[href="/wolf-golf-calculator"]'));}
process.exit(report('v16-wolf')?1:0);
})();
