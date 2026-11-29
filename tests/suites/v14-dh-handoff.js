// v14 item 1: Daily Handicap → Stableford handoff. The DH Next-step card links /stableford?dh=<display>&holes=9|18
// (plus as %2B, never &p=). Stableford: a fresh calculator offers "Use Daily Handicap 14 for Player 1" + "Not now";
// a saved round reuses the pick-player prompt (and the 9-vs-18 ask); nothing changes until a tap; only hcp / hcp9 is
// set (never par or SI); the offer survives a reload (the query stays until used or dismissed); #r= viewers are read-only.
// Acceptance (a)–(e) from priorities-v14.md; the same flows are driven in a real browser at 375 in lib/browser-checks.js.
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const file=path.join(SITE,'stableford.html'),KEY='gc_stableford_v1',U='https://golfcalculators.com/stableford';
const open=(q="",s)=>boot(file,{url:U+q,storage:s==null?undefined:{[KEY]:s}});
const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
const st=h=>h.w.GCStablefordUI.state(),raw=h=>h.w.localStorage.getItem(KEY),stored=h=>JSON.parse(raw(h)||'null');
const btns=h=>[...h.d.querySelectorAll('#dh-prompt button')].map(txt);
const click=(h,sel)=>{const b=h.d.querySelector(sel);if(!b)throw new Error('no '+sel);b.click();};
const course=s=>JSON.stringify([s.course.par,s.course.si,s.course.holes]);
const DEF=course(open().w.GCStableford.defaultState());
// (a) DH 14, 18 holes, fresh
{const h=open('?dh=14&holes=18');const pr=h.$('dh-prompt');
 ok('(a) fresh: explicit prompt "Use Daily Handicap 14 for Player 1" + "Not now"',!pr.hidden&&JSON.stringify(btns(h))==='["Use Daily Handicap 14 for Player 1","Not now"]'&&txt(pr.querySelector('h2'))==='Daily Handicap 14 from the calculator',btns(h).join('|'));
 ok('(a) nothing set before the tap (Player 1 handicap still 0, field 0)',st(h).players[0].hcp===0&&st(h).players[0].hcp9===null&&h.$('ph0').value==='0');
 click(h,'#dh-prompt button[data-dh="0"]');
 ok('(a) tap: Player 1 hcp 14 in state, field and storage; hcp9 untouched',st(h).players[0].hcp===14&&h.$('ph0').value==='14'&&stored(h).players[0].hcp===14&&stored(h).players[0].hcp9===null);
 ok('(a) par and SI untouched (still the default card), round still 18',course(st(h))===DEF&&course(stored(h))===DEF&&st(h).round==='18');
 ok('(a) prompt gone, toast, URL cleaned',pr.hidden&&txt(h.$('toast'))==='Player 1: Daily Handicap 14'&&h.w.location.search==='');}
{const h=open('?dh=14&holes=18');click(h,'#dh-prompt button[data-dh="x"]');
 ok('(a) "Not now" on a fresh calculator: nothing set, prompt gone, URL cleaned',st(h).players[0].hcp===0&&h.$('dh-prompt').hidden&&h.w.location.search===''&&(raw(h)===null||stored(h).players[0].hcp===0));}
// (b) 9-hole DH 7 on a fresh (18-hole) calculator
{const h=open('?dh=7&holes=9');const pr=h.$('dh-prompt');
 ok('(b) fresh: "Use 9-hole Daily Handicap 7 for Player 1" + "Not now"',JSON.stringify(btns(h))==='["Use 9-hole Daily Handicap 7 for Player 1","Not now"]',btns(h).join('|'));
 click(h,'#dh-prompt button[data-dh="0"]');
 ok('(b) the round is 18 holes: the existing ask "Player 1’s 9-hole Daily Handicap 7: switch this round to 9 holes?" (nothing switched or set yet)',txt(pr.querySelector('h2'))==='Player 1\u2019s 9-hole Daily Handicap 7: switch this round to 9 holes?'&&st(h).round==='18'&&st(h).players[0].hcp9===null,txt(pr.querySelector('h2')));
 ok('(b) …the query is still there until it is answered',h.w.location.search==='?dh=7&holes=9');
 click(h,'#dh-prompt button[data-dhr="keep"]');
 ok('(b) Keep 18 holes: hcp9 7, hcp 0, round 18, par/SI untouched, URL cleaned',st(h).players[0].hcp9===7&&st(h).players[0].hcp===0&&st(h).round==='18'&&course(st(h))===DEF&&h.w.location.search==='');}
{const h=open('?dh=7&holes=9');click(h,'#dh-prompt button[data-dh="0"]');click(h,'#dh-prompt button[data-dhr="front"]');
 ok('(b) Switch to front 9: round front, Player 1 9-hole DH 7 in the field, par/SI untouched',st(h).round==='front'&&st(h).players[0].hcp9===7&&h.$('ph0').value==='7'&&course(st(h))===DEF);}
{const h=open('?dh=7&holes=9',JSON.stringify(Object.assign(open().w.GCStableford.defaultState(),{round:'front'})));
 ok('(b) fresh 9-hole round: same prompt, tap sets hcp9 directly (no switch question)',JSON.stringify(btns(h))==='["Use 9-hole Daily Handicap 7 for Player 1","Not now"]'&&(click(h,'#dh-prompt button[data-dh="0"]'),st(h).players[0].hcp9===7&&h.$('dh-prompt').hidden));}
// (c) plus 2
{const h=open('?dh=%2B2&holes=18');
 ok('(c) "Use Daily Handicap +2 for Player 1"',btns(h)[0]==='Use Daily Handicap +2 for Player 1',btns(h)[0]);
 click(h,'#dh-prompt button[data-dh="0"]');
 ok('(c) stored as −2 (parseHcp), shown as +2',st(h).players[0].hcp===-2&&stored(h).players[0].hcp===-2&&h.$('ph0').value==='+2');}
// (d) reload before confirming keeps the prompt; after confirming + one score a reload keeps both
{const h=open('?dh=14&holes=18');const before=raw(h);
 const r=open(h.w.location.search,before||undefined);
 ok('(d) reload before confirming: the URL still has ?dh=14&holes=18 and the prompt is back',h.w.location.search==='?dh=14&holes=18'&&!r.$('dh-prompt').hidden&&btns(r)[0]==='Use Daily Handicap 14 for Player 1'&&st(r).players[0].hcp===0);
 click(r,'#dh-prompt button[data-dh="0"]');r.w.GCStablefordUI.show('hole');r.w.GCStablefordUI.setScore(0,5);
 const r2=open(r.w.location.search,raw(r));
 ok('(d) confirm + one score, then reload: hcp 14 and the hole-1 score both kept, no prompt',r.w.location.search===''&&st(r2).players[0].hcp===14&&st(r2).scores[1]&&st(r2).scores[1][0]===5&&r2.$('dh-prompt').hidden,JSON.stringify(st(r2).scores));}
// (e) saved 2-player round, P1 handicap 18, a hole scored
{const G=open().w.GCStableford;const saved=JSON.stringify(Object.assign(G.defaultState(),{players:[{name:'Mel',hcp:18,hcp9:null},{name:'Sam',hcp:10,hcp9:null}],scores:{1:[5,4]},hole:2,screen:'hole'}));
 const h=open('?dh=14&holes=18',saved);const pr=h.$('dh-prompt');
 ok('(e) saved round: the pick-player prompt "Use Daily Handicap 14 for:" Mel / Sam / Not now',txt(pr.querySelector('h2'))==='Use Daily Handicap 14 for:'&&JSON.stringify(btns(h))==='["Mel","Sam","Not now"]',btns(h).join('|'));
 ok('(e) untouched until a pick (state and storage: Mel 18, the hole-1 scores)',st(h).players[0].hcp===18&&st(h).players[1].hcp===10&&JSON.stringify(st(h).scores)==='{"1":[5,4]}'&&stored(h).players[0].hcp===18);
 click(h,'#dh-prompt button[data-dh="x"]');
 ok('(e) "Not now": everything as it was (players, scores, course), prompt gone, URL cleaned',JSON.stringify(stored(h).players)===JSON.stringify(JSON.parse(saved).players)&&JSON.stringify(stored(h).scores)==='{"1":[5,4]}'&&course(stored(h))===course(JSON.parse(saved))&&pr.hidden&&h.w.location.search==='');
 const h2=open("?dh=14&holes=18",saved);click(h2,'#dh-prompt button[data-dh="1"]');
 ok('(e) picking Sam sets only Sam\u2019s hcp (Mel 18, scores, par/SI unchanged)',stored(h2).players[1].hcp===14&&stored(h2).players[0].hcp===18&&JSON.stringify(stored(h2).scores)==='{"1":[5,4]}'&&course(stored(h2))===course(JSON.parse(saved)));
 const h3=open('?dh=7&holes=9',saved);
 ok('(e) a 9-hole DH onto the saved 18-hole round: the existing switch ask first',txt(h3.$('dh-prompt').querySelector('h2'))==='9-hole Daily Handicap 7: switch this round to 9 holes?'&&st(h3).round==='18');}
// fresh vs saved: a named player alone is a saved round (pick prompt, not the fresh one)
{const G=open().w.GCStableford;const h=open('?dh=14&holes=18',JSON.stringify(Object.assign(G.defaultState(),{players:[{name:'Mel',hcp:0,hcp9:null}]})));
 ok('one named player is not "fresh": the pick prompt',txt(h.$('dh-prompt').querySelector('h2'))==='Use Daily Handicap 14 for:');}
// #r= viewers stay read-only
{const SH='#r=1z.TY7BSsNQFER_Rc76Cibvzk19uy66EVy5DFk801QLKQ2tSEH899JHEWc1zDCH-eGb3BhfZM47jJHM5lIOyzw9jOW0xTiRaVYYF_KTsZRb4J7knlx_BuO8J6PUdM_v291n67Eq4_Sxx1hmct_zOs1Y0xqSh9wleQp5khis560csNbwqkr3O_1Wvxyx1o0IdQqPCHknSVHr9Yw91vW_bxXBMPxeAQ';
 const h=open('?dh=14&holes=18'+SH);
 ok('#r= viewer: no DH prompt, nothing stored (the RAW guard stays)',h.$('dh-prompt').hidden&&raw(h)===null&&/if \(RAW != null\) return; \/\/ a shared result link is open/.test(fs.readFileSync(file,'utf8')));}
process.exitCode=report('v14-dh-handoff')?1:0;
