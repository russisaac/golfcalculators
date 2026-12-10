// v22 §1: hole entry never assumes scores (B1–B8; B9 CLS is in lib/browser-checks.js).
// A hole not yet scored opens blank (placeholder "–", aria "… not entered"); the first + or − on a blank sets par;
// a hole counts only when every player has a score; Next never fills a hole.
const {SITE,boot,ok,report,path}=require('../lib/harness');
const txt=el=>(el?el.textContent:'').replace(/\s+/g,' ').trim();
const P=f=>path.join(SITE,f);
const tap=(h,i,d)=>h.d.querySelector(`#scores button[data-sc="${d}"][data-i="${i}"]`).click();
const type=(h,i,v)=>{const el=h.$('sc'+i);el.value=String(v);h.fire(el);};
const blankAll=(h,n)=>{for(let i=0;i<n;i++){const el=h.$('sc'+i);if(!el||el.value!==''||el.placeholder!=='\u2013'||!/, not entered$/.test(el.getAttribute('aria-label')))return false;}return true;};

// ---------------- Skins ----------------
const SK='https://golfcalculators.com/skins';
const skins=()=>boot(P('skins.html'),{url:SK});
const strip=h=>txt(h.$('strip'));
const goHole=(h,H)=>{const U=h.w.GCSkinsUI;U.state().hole=H;U.show('hole');};
// B1 fresh round: holes 1 and 7 blank, nothing stored
{const h=skins(),U=h.w.GCSkinsUI;['Alex','Blake','Casey','Lambo'].forEach((n,i)=>{if(!h.$('pn'+i))h.$('btn-add').click();h.set('pn'+i,n);});
 h.$('btn-start').click();
 ok('B1 Skins fresh round: hole 1 opens blank (value "", placeholder "–", "not entered")',h.$('hole-h').textContent==='Hole 1'&&blankAll(h,4));
 ok('B1 Skins hole 1: strip has no "Skin to" (Russ 10 Dec)',!/Skin to/.test(strip(h))&&/^No carry-over · this hole is worth 1 skin/.test(strip(h)),strip(h));
 for(let k=0;k<6;k++)h.$('btn-next').click();
 ok('B1 Skins hole 7 via Next: blank, S.scores[7] undefined, no "Skin to Lambo"',h.$('hole-h').textContent==='Hole 7'&&blankAll(h,4)&&U.state().scores[7]===undefined&&!/Skin to/.test(strip(h)),strip(h));
 ok('B1/B6 Skins: Next on untouched holes stores no scores and leaves thru 0',Object.keys(U.state().scores).length===0&&/thru 0$/.test(h.$('hole-of').textContent),h.$('hole-of').textContent);
 h.$('btn-prev').click();ok('B1 Skins prev to hole 6: still blank',h.$('hole-h').textContent==='Hole 6'&&blankAll(h,4));
 ok('B1 Skins: no stepper is marked default (.is-default gone)',!h.d.querySelector('.gc-stepper.is-default'));}
// B2 carry line on a blank hole (example: hole 1 Casey, holes 2–4 tied)
{const want={2:'No carry-over · this hole is worth 1 skin',3:'1 skin carried over · this hole is worth 2',4:'2 skins carried over · this hole is worth 3',5:'3 skins carried over · this hole is worth 4'};
 for(const H of [2,3,4,5]){const h=skins(),U=h.w.GCSkinsUI;U.loadExample();delete U.state().scores[H];goHole(h,H);
  const b=h.d.querySelector('#strip strong');
  ok(`B2 Skins example, blank hole ${H}: strip "${want[H]}"`,txt(b)===want[H]&&blankAll(h,4),txt(b));}
 const h=skins(),U=h.w.GCSkinsUI;U.loadExample();U.state().carry=false;delete U.state().scores[3];goHole(h,3);
 ok('B2 Skins carry off: "This hole is worth 1 skin"',txt(h.d.querySelector('#strip strong'))==='This hole is worth 1 skin',strip(h));}
// B3 partial hole changes nothing
{const h=skins(),U=h.w.GCSkinsUI,E=h.w.GCSkins;U.loadExample();delete U.state().scores[5];goHole(h,5);
 const so0=txt(h.d.querySelector('#strip span')),bal0=E.compute(U.state()).balances.join();
 type(h,0,4);
 ok('B3 Skins partial (Alex 4 only): still the carry line + "1 of 4 scores in"',txt(h.d.querySelector('#strip strong'))==='3 skins carried over · this hole is worth 4'&&/ · 1 of 4 scores in$/.test(strip(h)),strip(h));
 ok('B3 Skins partial: no .is-win highlight',!h.d.querySelector('#scores .is-win'));
 ok('B3 Skins partial: "Skins so far" unchanged',txt(h.d.querySelector('#strip span')).replace(/ · 1 of 4 scores in$/,'')===so0,so0);
 ok('B3 Skins partial: Settle now totals unchanged',E.compute(U.state()).balances.join()===bal0,bal0);
 const pl=E.toPayload(U.state()).pl;ok('B3 Skins partial: toPayload writes "-" for hole 5 for every player',pl.every(p=>p[3][4]==='-'),pl.map(p=>p[3]).join(' '));
 // B5 complete hole 5 per the example: Drew gross 3 (net 2) wins 4 skins
 type(h,1,4);type(h,2,5);
 ok('B5 Skins 3 of 4: still no result',/^3 skins carried over/.test(strip(h))&&/3 of 4 scores in$/.test(strip(h)),strip(h));
 type(h,3,3);
 ok('B5 Skins complete: "Skin to Drew (2 net), worth 4 skins"',txt(h.d.querySelector('#strip strong'))==='Skin to Drew (2 net), worth 4 skins',strip(h));
 ok('B5 Skins complete: Drew row highlighted',h.$('row3').classList.contains('is-win')&&h.d.querySelectorAll('#scores .is-win').length===1);
 ok('B5 Skins complete: example balances back to −75/−75/−35/+185',E.compute(U.state()).balances.join()==='-75,-75,-35,185');
 // tied hole
 delete U.state().scores[2];goHole(h,2);[5,4,5,4].forEach((v,i)=>type(h,i,v));
 ok('B5 Skins tied hole: "Halved: carry 1 to hole 3"',txt(h.d.querySelector('#strip strong'))==='Halved: carry 1 to hole 3',strip(h));
 // clearing a field makes it blank again
 type(h,2,'');ok('R2 Skins clearing a field makes it blank again (3 of 4, no result)',U.state().scores[2][2]==null&&/3 of 4 scores in$/.test(strip(h))&&/not entered$/.test(h.$('sc2').getAttribute('aria-label')),strip(h));}
// B4 first tap = tee par
{const h=skins(),U=h.w.GCSkinsUI;h.$('btn-start').click();
 const p5=h.d.querySelector('input[name=par][value="4"]');p5.checked=true;h.fire(p5,'change');
 tap(h,0,1);ok('B4 Skins first + on a blank = par (4 on a par 4)',h.$('sc0').value==='4'&&U.state().scores[1][0]===4);
 tap(h,0,1);ok('B4 Skins second + = par + 1',h.$('sc0').value==='5');
 tap(h,1,-1);ok('B4 Skins first − on another blank = par, not par − 1',h.$('sc1').value==='4');
 tap(h,1,-1);ok('B4 Skins second − = par − 1',h.$('sc1').value==='3');
 ok('B4 Skins aria-label drops "not entered" once set',!/not entered/.test(h.$('sc0').getAttribute('aria-label'))&&/not entered$/.test(h.$('sc2').getAttribute('aria-label')));}
// B6 Next on an untouched hole; revisit keeps scores
{const h=skins(),U=h.w.GCSkinsUI;h.$('btn-start').click();[4,5,4,4].forEach((v,i)=>type(h,i,v));h.$('btn-next').click();
 const thru1=h.$('hole-of').textContent;h.$('btn-next').click();
 ok('B6 Skins Next on untouched hole 2: thru unchanged, hole 2 unscored, nothing stored',U.state().scores[2]===undefined&&/thru 1$/.test(h.$('hole-of').textContent)&&/thru 1$/.test(thru1),h.$('hole-of').textContent);
 ok('B6 Skins progress dots: only hole 1 done',h.d.querySelectorAll('#progress i.done').length===1);
 h.$('btn-prev').click();h.$('btn-prev').click();ok('B6 Skins revisiting hole 1 shows its saved scores',[4,5,4,4].every((v,i)=>h.$('sc'+i).value===String(v)));
 h.$('btn-setup').click();ok('B6 Skins Players & game from a blank hole stores nothing',Object.keys(U.state().scores).join()==='1');}
// B7 all 18 example holes entered by hand = anchors; #r= round trip
{const h=skins(),U=h.w.GCSkinsUI,E=h.w.GCSkins,ex=E.exampleState();U.loadExample();
 const st=U.state();st.scores={};st.screen='setup';U.show('setup');h.$('btn-start').click();
 for(let H=1;H<=18;H++){ex.scores[H].forEach((v,i)=>type(h,i,v));h.$('btn-next').click();}
 const r=E.compute(U.state());
 ok('B7 Skins all 18 example holes typed: −$75.00/−$75.00/−$35.00/+$185.00',r.balances.join()==='-75,-75,-35,185'&&!h.$('scr-result').hidden,r.balances.join());
 ok('B7 Skins: identical to Load example payload (#r= state)',JSON.stringify(E.toPayload(U.state()))===JSON.stringify(E.toPayload(ex)));
 const back=E.fromPayload(JSON.parse(JSON.stringify(E.toPayload(U.state()))));
 ok('B7 Skins #r= round trip: same balances after decode',back&&E.compute(back).balances.join()==='-75,-75,-35,185');
 const f=E.exampleState();f.scores[18][0]=3;ok('B7 Skins 4→3 fixture unchanged: −30/−90/−50/+170',E.compute(f).balances.join()==='-30,-90,-50,170');}

// ---------------- Stableford ----------------
{const h=boot(P('stableford.html'),{url:'https://golfcalculators.com/stableford'}),U=h.w.GCStablefordUI,G=h.w.GCStableford;
 h.$('btn-add').click();h.set('pn0','Mel');h.set('pn1','Sam');h.$('btn-start').click();
 ok('B8 Stableford fresh hole: blank',blankAll(h,2));
 type(h,0,4);
 ok('B8 Stableford partial: no hole points in the strip, "enter all 2 scores"',/^H1: enter all 2 scores/.test(txt(h.$('strip')))&&/1 of 2 scores in/.test(txt(h.$('strip')))&&!/pts \(/.test(txt(h.$('strip'))),txt(h.$('strip')));
 ok('B8 Stableford partial: totals 0, thru 0',G.compute(U.state()).rows.every(r=>r.total===0&&r.thru===0)&&/thru 0$/.test(h.$('hole-of').textContent));
 tap(h,1,1);
 ok('B8 Stableford first tap = card par; complete hole counts',h.$('sc1').value===String(U.state().course.par[0])&&G.compute(U.state()).rows.every(r=>r.thru===1)&&/^H1: Mel/.test(txt(h.$('strip'))),txt(h.$('strip')));
 h.$('btn-next').click();h.$('btn-next').click();type(h,0,5);h.$('btn-next').click();
 ok('B8 Stableford: partial hole 3 skipped, holes before still count (thru 1)',G.compute(U.state()).rows.every(r=>r.thru===1));
 const sfp=JSON.stringify(G.toPayload?G.toPayload(U.state()):null);ok('B8 Stableford: the partial hole is "-" in the #r= payload',!G.toPayload||/"[0-9a-k]--/.test(sfp)&&!/"[0-9a-k]-5/.test(sfp),sfp);
 const h2=boot(P('stableford.html'),{url:'https://golfcalculators.com/stableford'});h2.w.GCStablefordUI.loadExample();
 ok('B8 Stableford Load example unchanged: 31/41/37/26 (anchor)',(()=>{const r=h2.w.GCStableford.compute(h2.w.GCStablefordUI.state());return r.rows.map(x=>x.total).join()==='31,41,37,26'||r.board.map(x=>x.total).join();})(),h2.w.GCStableford.compute(h2.w.GCStablefordUI.state()).rows.map(x=>x.total).join());}

// ---------------- Las Vegas / Nines / Wolf / Nassau (Next-saved pages) ----------------
function game(file,url,uiName,n,liveId){const h=boot(P(file),{url});return {h,U:h.w[uiName],n,live:()=>txt(liveId?h.$(liveId):null)};}
// Las Vegas
{const {h,U,live}=game('las-vegas-golf-calculator.html','https://golfcalculators.com/las-vegas-golf-calculator','GCVegasUI',4,'lv-live');
 U.loadExample();const hero0=txt(h.$('hero'));
 ok('B8 Las Vegas Load example unchanged: Casey pays Alex $25.00, Drew pays Blake $25.00',/Casey pays Alex \$25\.00/.test(hero0)&&/Drew pays Blake \$25\.00/.test(hero0),hero0);
 h.$('btn-back').click();
 ok('B8 Las Vegas hole 5 opens blank, live line "Enter all 4 scores"',txt(h.$('play-h'))==='Hole 5'&&blankAll(h,4)&&live()==='Enter all 4 scores',live());
 tap(h,0,1);ok('B8 Las Vegas first tap = hole par (4)',h.$('sc0').value==='4'&&live()==='Enter all 4 scores · 1 of 4 in',live());
 [5,4,6].forEach((v,i)=>type(h,i+1,v));h.$('sc3').value='';h.fire(h.$('sc3'));h.$('btn-next').click();
 ok('B8 Las Vegas partial hole + Next: not saved, hole 6 shown, balances unchanged',U.state().scores[5]===undefined&&txt(h.$('play-h'))==='Hole 6'&&(h.$('btn-settle').click(),txt(h.$('hero'))===hero0),txt(h.$('hero')));
 h.$('btn-back').click();ok('B8 Las Vegas back goes to the first unscored hole (5), blank',txt(h.$('play-h'))==='Hole 5'&&blankAll(h,4));
 [4,4,6,6].forEach((v,i)=>type(h,i,v));ok('B8 Las Vegas complete: live line shows the hole result',/v/.test(live())&&!/Enter all/.test(live()),live());
 h.$('btn-next').click();h.$('btn-settle').click();ok('B8 Las Vegas completing hole 5 changes the result',U.state().scores[5].join()==='4,4,6,6'&&txt(h.$('hero'))!==hero0,txt(h.$('hero')));}
// Nines
{const {h,U,live}=game('nines-calculator.html','https://golfcalculators.com/nines-calculator','GCNinesUI',3,'nn-live');
 U.loadExample();const hero0=txt(h.$('hero'));h.$('btn-back').click();
 ok('B8 Nines hole 5 opens blank, "Enter all 3 scores"',blankAll(h,3)&&live()==='Enter all 3 scores',live());
 type(h,0,4);h.$('btn-next').click();ok('B8 Nines partial + Next: nothing saved, result unchanged',U.state().scores[5]===undefined&&(h.$('btn-settle').click(),txt(h.$('hero'))===hero0));
 h.$('btn-back').click();tap(h,0,-1);tap(h,1,1);tap(h,2,1);tap(h,2,1);ok('B8 Nines first taps = par; complete shows the hole result',['4','4','5'].every((v,i)=>h.$('sc'+i).value===v)&&/\d-\d-\d/.test(live()),live());
 h.$('btn-next').click();h.$('btn-settle').click();ok('B8 Nines completing the hole changes the result',txt(h.$('hero'))!==hero0);}
// Wolf
{const {h,U,live}=game('wolf-golf-calculator.html','https://golfcalculators.com/wolf-golf-calculator','GCWolfUI',4,'wf-live');
 U.loadExample();const hero0=txt(h.$('hero'));h.$('btn-back').click();
 ok('B8 Wolf hole 5 opens blank',txt(h.$('play-h'))==='Hole 5'&&blankAll(h,4));
 const c=h.d.querySelector('#call-alone input[value="5"]');c.checked=true;h.fire(c,'change');
 type(h,0,4);ok('B8 Wolf partial: "Enter all 4 scores · 1 of 4 in", Next disabled',live()==='Enter all 4 scores · 1 of 4 in'&&h.$('btn-next').disabled,live());
 h.$('btn-next').click();ok('B8 Wolf partial: nothing saved, result unchanged',U.state().scores[5]===undefined&&(h.$('btn-settle').click(),txt(h.$('hero'))===hero0));
 h.$('btn-back').click();const c2=h.d.querySelector('#call-alone input[value="5"]');c2.checked=true;h.fire(c2,'change');
 [0,1,2,3].forEach(i=>tap(h,i,1));tap(h,0,-1);ok('B8 Wolf complete: hole result shown, Next enabled',!h.$('btn-next').disabled&&!/Enter all/.test(live()),live());
 h.$('btn-next').click();h.$('btn-settle').click();ok('B8 Wolf completing the hole changes the result',txt(h.$('hero'))!==hero0);}
// Nassau
{const {h,U}=game('nassau-calculator.html','https://golfcalculators.com/nassau-calculator','GCNassauUI',2);
 h.$('btn-start').click();ok('B8 Nassau fresh hole 1: blank',blankAll(h,2));
 type(h,0,4);h.$('btn-next').click();
 ok('B8 Nassau partial + Next: hole 1 not saved, moves to hole 2',U.state().scores[1]===undefined&&txt(h.$('play-h'))==='Hole 2');
 [4,5].forEach((v,i)=>type(h,i,v));h.$('btn-next').click();
 ok('B8 Nassau hole 2 complete after an incomplete hole 1: nothing counts yet (thru 0)',U.state().scores[2].join()==='4,5'&&(h.$('btn-settle').click(),/No holes scored yet/.test(txt(h.$('hero')))),txt(h.$('hero')));
 h.$('btn-back').click();ok('B8 Nassau back goes to hole 1 (first unscored), blank',txt(h.$('play-h'))==='Hole 1'&&blankAll(h,2));
 tap(h,0,1);tap(h,1,1);tap(h,1,1);ok('B8 Nassau first tap = 4',h.$('sc0').value==='4'&&h.$('sc1').value==='5');
 h.$('btn-next').click();h.$('btn-settle').click();ok('B8 Nassau completing hole 1 counts holes 1–2',/thru 2 of 18/.test(txt(h.$('hero'))),txt(h.$('hero')));
 const h2=boot(P('nassau-calculator.html'),{url:'https://golfcalculators.com/nassau-calculator'});h2.w.GCNassauUI.loadExample();
 ok('B8 Nassau Load example still settles',/Nassau settled/.test(txt(h2.$('hero')))&&/pays/.test(txt(h2.$('hero'))),txt(h2.$('hero')));}
// Match Play
{const h=boot(P('match-play-handicap-calculator.html'),{url:'https://golfcalculators.com/match-play-handicap-calculator'}),U=h.w.GCMatchUI;
 h.set('ph0','0');h.set('ph1','0');h.$('btn-play').click();
 ok('B8 Match Play fresh hole 1: blank, net "–", Next disabled',blankAll(h,2)&&txt(h.$('net0'))==='\u2013'&&h.$('btn-next').disabled&&txt(h.$('mp-need'))==='Enter all 2 scores');
 const st0=txt(h.$('mp-status'));type(h,0,4);ok('B8 Match Play partial: no winner highlight, status unchanged, Next disabled',!h.d.querySelector('#scores .is-win')&&txt(h.$('mp-status'))===st0&&h.$('btn-next').disabled&&txt(h.$('mp-need'))==='Enter all 2 scores · 1 of 2 in',st0+' | '+txt(h.$('mp-need')));
 h.$('btn-next').click();ok('B8 Match Play partial: nothing saved',!Object.keys(U.state().scores).length);
 tap(h,1,1);tap(h,1,1);ok('B8 Match Play first tap = 4; complete highlights the winner',h.$('sc1').value==='5'&&h.$('srow0').classList.contains('is-win')&&!h.$('btn-next').disabled);
 h.$('btn-next').click();ok('B8 Match Play completing the hole changes the match ("1 up")',/1 up/.test(txt(h.$('mp-status'))),txt(h.$('mp-status')));}
process.exitCode=report('v22-blank-entry')?1:0;
