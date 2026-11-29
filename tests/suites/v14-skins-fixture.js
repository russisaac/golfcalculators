// v14 item 4: a second Skins fixture (test only; Load example and the home sample are unchanged).
// Net, $5 a skin, Alex 0 / Blake 4 / Casey 8 / Drew 12, the standard example scores with ONLY Alex's hole 18
// changed from 4 to 3. Expected: skins 3 / 0 / 2 / 13; balances −30 / −90 / −50 / +170;
// payments Blake→Drew $90, Casey→Drew $50, Alex→Drew $30.
const {SITE,boot,ok,report,path}=require('../lib/harness');
const h=boot(path.join(SITE,'skins.html'),{url:'https://golfcalculators.com/skins'});
const E=h.w.GCSkins;
const base=E.exampleState();
ok('fixture base: the standard example (Alex 0, Blake 4, Casey 8, Drew 12; $5 net) still settles −75/−75/−35/+185',E.compute(base).balances.join()==='-75,-75,-35,185');
const st=E.exampleState();
ok('fixture: Alex\u2019s hole 18 gross is 4 in the example',st.scores[18][0]===4,String(st.scores[18]));
st.scores[18][0]=3;
const others=E.exampleState();let same=true;for(let i=1;i<=18;i++)for(let j=0;j<4;j++){if(i===18&&j===0)continue;if(others.scores[i][j]!==st.scores[i][j])same=false;}
ok('fixture: no other score changed; stake $5, net, full handicaps',same&&+st.stake===5&&st.scoring!=='gross'&&+st.allowance===100,`stake ${st.stake} ${st.scoring} ${st.allowance}`);
const r=E.compute(st);
ok('fixture: skins 3 / 0 / 2 / 13',r.skins.join()==='3,0,2,13',r.skins.join());
ok('fixture: balances −30 / −90 / −50 / +170',r.balances.join()==='-30,-90,-50,170',r.balances.join());
const pays=r.payments.map(p=>`${r.names?r.names[p.from]:p.from}>${r.names?r.names[p.to]:p.to}:${p.amount}`).join();
ok('fixture: payments Blake→Drew $90, Casey→Drew $50, Alex→Drew $30',pays==='Blake>Drew:90,Casey>Drew:50,Alex>Drew:30',pays);
// the same through the UI
h.w.GCSkinsUI.loadExample();h.w.GCSkinsUI.state().scores[18][0]=3;h.w.GCSkinsUI.show('result');
const hero=h.$('hero').textContent.replace(/\s+/g,' ');
ok('UI: hero "Blake pays Drew $90.00", "Casey pays Drew $50.00", "Alex pays Drew $30.00" in that order',/Blake pays Drew \$90\.00.*Casey pays Drew \$50\.00.*Alex pays Drew \$30\.00/.test(hero),hero.slice(0,200));
const tot=h.$('totals').textContent.replace(/\s+/g,' ');
ok('UI: totals Alex 3 skins −$30.00, Blake 0 −$90.00, Casey 2 −$50.00, Drew 13 +$170.00',/Alex\s*3 skins\s*−\$30\.00/.test(tot)&&/Blake\s*0 skins\s*−\$90\.00/.test(tot)&&/Casey\s*2 skins\s*−\$50\.00/.test(tot)&&/Drew\s*13 skins\s*\+\$170\.00/.test(tot),tot.slice(0,200));
// Load example untouched
h.w.GCSkinsUI.loadExample();ok('Load example still gives Alex hole 18 = 4 and −75/−75/−35/+185',h.w.GCSkinsUI.state().scores[18][0]===4&&E.compute(h.w.GCSkinsUI.state()).balances.join()==='-75,-75,-35,185');
process.exitCode=report('v14-skins-fixture')?1:0;
