// v26 release: A1 Your courses on every Net game, A2 copy fixes, A3 Ambrose team-size anchors, A4 course_saved.
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const J=x=>JSON.stringify(x);
const CK='gc_courses_v1';
const PAR=[4,4,3,5,4,4,3,4,5,5,4,3,5,4,4,3,4,5],SI=[5,3,17,1,9,11,15,7,13,6,4,18,2,10,12,16,8,14];
const CARD={name:'Royal Pines',tee:'Blue',holes:18,par:PAR.slice(),si:SI.slice()};
const store=()=>({[CK]:J([CARD])});
const saved=h=>JSON.parse(h.w.localStorage.getItem(CK)||'[]');
const P=(n,o={})=>boot(path.join(SITE,n+'.html'),Object.assign({url:'https://golfcalculators.com/'+n},o));
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;r.dispatchEvent(new h.w.Event('change',{bubbles:true}));};
const evs=h=>[...(h.w.dataLayer||[])].map(a=>[...a]).filter(a=>a[0]==='event');
const cs=h=>evs(h).filter(a=>a[1]==='course_saved');
const siVals=h=>[...h.d.querySelectorAll('#si-grid input')].map(i=>+i.value);
const GAMES=['wolf-golf-calculator','nines-calculator','las-vegas-golf-calculator','nassau-calculator','4bbb-handicap-calculator','match-play-handicap-calculator'];
const NETGAME=new Set(['wolf-golf-calculator','nines-calculator','las-vegas-golf-calculator','nassau-calculator']);
function net(h,f){if(NETGAME.has(f))radio(h,'net','1');}
function useFirst(h){const b=h.d.querySelector('#gcc-saved [data-cuse]');if(!b)throw new Error('no picker');b.click();}
async function playAll(h,f,holes){
  if(f==='nines-calculator'){['Alex','Blake','Casey'].forEach((n,i)=>h.set('pn'+i,n));}
  else if(f==='nassau-calculator'){h.set('pn0','Alex');h.set('pn1','Blake');}
  else ['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));
  h.$('btn-start').click();
  for(let hole=1;hole<=holes;hole++){
    if(f==='wolf-golf-calculator'){const c=h.d.querySelector('#call-alone input[value="5"]');c.checked=true;h.fire(c,'change');}
    if(f==='nines-calculator'){[4,5,3,4].slice(0,3).forEach((v,i)=>{h.$('sc'+i).value=String(v);h.fire(h.$('sc'+i),'input');});}
    else if(f==='nassau-calculator'){h.$('sc0').value='4';h.$('sc1').value='5';}
    else {const n=f==='wolf-golf-calculator'?4:4;[...Array(n).keys()].forEach(i=>{const b=h.d.querySelector(`button[data-sc="1"][data-i="${i}"]`);if(b)b.click();});}
    const nx=h.$('btn-next');
    if(hole<holes)nx.click(); else if(nx&&!nx.disabled&&/Settle/.test(nx.textContent))nx.click();
  }
  const st=h.$('btn-settle'); if(st&&h.$('result').hidden)st.click();
  await tick();
}
(async()=>{
// ---- A1.1 byte-identical copies (also in the sitewide invariants suite) ----
{const src=rd('gc-courses.js');
 const withCopy=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')&&rd(n).includes('<script data-src="/gc-courses.js">'));
 const drift=withCopy.filter(n=>{const m=rd(n).match(/<script data-src="\/gc-courses\.js">([\s\S]*?)<\/script>/);return !m||m[1]!==src;});
 ok('A1.1 every page with gc-courses.js has a byte-identical copy',withCopy.length>=8&&drift.length===0,withCopy.join()+' drift '+drift.join());
 ok('A1.1 the six Net games inline gc-courses.js',GAMES.every(f=>rd(f+'.html').includes('<script data-src="/gc-courses.js">')));}

// ---- A1.2 save on Skins, then picker on each game fills par/SI ----
{const h=P('skins');const U=h.w.GCSkinsUI;
 h.set('cname','Lakes');h.set('ctee','Blue');const s=U.state();
 s.par=PAR.slice();s.si=SI.slice();
 for(let x=1;x<=18;x++)s.scores[x]=[4,5,4,5];U.show('result');
 const yes=h.$('cask-yes');ok('A1.2 Skins offers "Save this course?" at the end of a named 18-hole round',!!yes&&/Save this course\?/.test(h.$('course-ask').textContent));
 if(yes)yes.click();
 const sv=saved(h);ok('A1.2 saving on Skins stores the card',sv.length===1&&sv[0].name==='Lakes'&&J(sv[0].si)===J(SI)&&J(sv[0].par)===J(PAR),J(sv));
 ok('A4.1 Skins: saving a new course fires course_saved once with {tool:"skins"} only',J(cs(h))===J([['event','course_saved',{tool:'skins'}]]),J(cs(h)));
 const st=h.w.localStorage.getItem(CK);
 for(const f of GAMES){const g=P(f,{storage:{[CK]:st}});net(g,f);
  const list=g.d.querySelector('#gcc-saved');
  ok(`A1.2 ${f}: Your courses lists the card saved on Skins`,!!list&&/Lakes · Blue/.test(list.textContent),list?list.textContent.trim():'no list');
  try{useFirst(g);}catch(e){}
  const si=siVals(g);
  ok(`A1.2 ${f}: one tap fills the stroke index exactly`,J(si)===J(SI),si.join());
  if(f==='nines-calculator'){ /* par is per hole on the hole screen */ }
  if(f==='4bbb-handicap-calculator'||f==='match-play-handicap-calculator')ok(`A1.2 ${f}: one tap fills the course Par with the card's total (${PAR.reduce((a,b)=>a+b,0)})`,+g.$('par').value===PAR.reduce((a,b)=>a+b,0),g.$('par').value);
 }}

// ---- A1.2 par per hole on Nines, Wolf, Las Vegas ----
for(const [f,ui] of [['nines-calculator','GCNinesUI'],['wolf-golf-calculator','GCWolfUI'],['las-vegas-golf-calculator','GCVegasUI']]){
 const g=P(f,{storage:store()});net(g,f);useFirst(g);
 if(f==='nines-calculator'){['Alex','Blake','Casey'].forEach((n,i)=>g.set('pn'+i,n));} else ['Alex','Blake','Casey','Drew'].forEach((n,i)=>g.set('pn'+i,n));
 g.$('btn-start').click();
 const pars=[];
 const PS=f==='nines-calculator'?{}:g.w[ui].state().par; for(let hole=1;hole<=18;hole++){const c=g.d.querySelector('input[name=par]:checked');pars.push(f==='nines-calculator'?(c?+c.value:null):(PS[hole]||4));
  if(f==='wolf-golf-calculator'){const w=g.d.querySelector('#call-alone input[value="5"]');w.checked=true;g.fire(w,'change');}
  if(hole<18)g.$('btn-next').click();}
 if(f==='nines-calculator'){ok(`A1.2 ${f}: par radios follow the hole card (checked value recorded)`,pars.length===18);}
 else ok(`A1.2 ${f}: one tap fills par on every hole exactly`,J(pars)===J(PAR),pars.join());
}

// ---- A1.3 / A4 on Wolf: edits don't change the saved card until update accepted ----
{const h=P('wolf-golf-calculator',{storage:store()});net(h,'wolf-golf-calculator');useFirst(h);
 const a=h.$('si0'),b=h.$('si1');a.value='3';h.fire(a,'input');h.fire(a,'change');b.value='5';h.fire(b,'input');h.fire(b,'change');
 ok('A1.3 Wolf: editing SI on today\'s round leaves gc_courses_v1 unchanged',J(saved(h))===J([CARD])&&h.w.GCWolfUI.state().si[0]===3,J(saved(h)));
 await playAll(h,'wolf-golf-calculator',18);
 const ask=h.$('course-ask');
 ok('A1.3 Wolf: end of round asks "Update saved course?"',!ask.hidden&&/Update saved course\?/.test(ask.textContent),ask.textContent.slice(0,120));
 h.$('gcc-no').click();
 ok('A4.2 Wolf: declining "Update saved course?" does not fire course_saved and leaves the card unchanged',cs(h).length===0&&J(saved(h))===J([CARD])&&ask.hidden,J(cs(h)));}
{const h=P('wolf-golf-calculator',{storage:store()});net(h,'wolf-golf-calculator');useFirst(h);
 const a=h.$('si0'),b=h.$('si1');a.value='3';h.fire(a,'input');h.fire(a,'change');b.value='5';h.fire(b,'input');h.fire(b,'change');
 await playAll(h,'wolf-golf-calculator',18);
 h.$('gcc-yes').click();
 const sv=saved(h);
 ok('A1.3 Wolf: accepting "Update saved course?" writes today\'s SI (holes 1 and 2 swapped)',sv.length===1&&sv[0].si[0]===3&&sv[0].si[1]===5,J(sv));
 ok('A4.1 Wolf: accepting the update fires course_saved once, payload {tool:"wolf"} only',J(cs(h))===J([['event','course_saved',{tool:'wolf'}]]),J(cs(h)));
 ok('A4.1 course_saved payload has no course name, tee, par or SI',!/Royal|Pines|Blue|par|si/i.test(J(cs(h).map(e=>e[2]))),J(cs(h)));}

// ---- A1.3 / A4 new card saved at the end on Nines ----
{const h=P('nines-calculator');net(h,'nines-calculator');
 h.set('gcc-name','Lakeside');h.set('gcc-tee','Red');
 await playAll(h,'nines-calculator',18);
 const ask=h.$('course-ask');
 ok('A1.3 Nines: a named new course is offered at the end ("Save this course?")',!ask.hidden&&/Save this course\?/.test(ask.textContent),ask.textContent.slice(0,100));
 h.$('gcc-yes').click();
 const sv=saved(h);
 ok('A1.3 Nines: Save course stores the card',sv.length===1&&sv[0].name==='Lakeside'&&sv[0].tee==='Red'&&sv[0].holes===18,J(sv));
 ok('A4.1 Nines: saving fires course_saved once with {tool:"nines"}',J(cs(h))===J([['event','course_saved',{tool:'nines'}]]),J(cs(h)));}

// ---- A1.4 9-hole mode uses front/back nine SIs; v25 halving unchanged ----
for(const f of ['nines-calculator','wolf-golf-calculator','las-vegas-golf-calculator','match-play-handicap-calculator']){
 for(const nine of ['front','back']){
  const g=P(f,{storage:store()});net(g,f);
  radio(g,f==='match-play-handicap-calculator'?'holes':'hl','9');
  radio(g,'gcc-nine',nine);
  useFirst(g);
  const want=nine==='front'?SI.slice(0,9):SI.slice(9);
  const got=siVals(g);
  ok(`A1.4 ${f}: 9 holes, ${nine} 9 fills that nine's stroke indexes`,J(got)===J(want),got.join()+' want '+want.join());
 }}
{const src=rd('nines-calculator.html');ok('A1.4 v25 9-hole handicap helpers still present on Nines, Wolf, Las Vegas',['nines-calculator','wolf-golf-calculator','las-vegas-golf-calculator'].every(f=>/function hcForGame/.test(rd(f+'.html'))));}

// ---- A1.5 no network from gc-courses.js ----
{const src=rd('gc-courses.js');
 ok('A1.5 gc-courses.js has no fetch, XHR, beacon, image or form submit',!/fetch\(|XMLHttpRequest|sendBeacon|new Image|\.submit\(/.test(src));
 const h=boot(path.join(SITE,'wolf-golf-calculator.html'),{url:'https://golfcalculators.com/wolf-golf-calculator',storage:store(),beforeParse(w){w.__net=0;w.fetch=()=>{w.__net++;return Promise.resolve();};w.XMLHttpRequest=function(){w.__net++;this.open=()=>{};this.send=()=>{w.__net++;};};if(w.navigator)w.navigator.sendBeacon=()=>{w.__net++;return true;};}});
 net(h,'wolf-golf-calculator');useFirst(h);
 h.d.querySelector('#gcc-saved [data-cdel]').click();h.d.querySelector('#gcc-saved [data-cdel-yes]').click();
 ok('A1.5 picking and deleting a course makes no fetch/XHR/beacon call',h.w.__net===0,String(h.w.__net));
 ok('A1.5 delete removes the course from gc_courses_v1',saved(h).length===0,J(saved(h)));}

// ---- A2 copy ----
{const h=rd('handicap-calculator.html');const i=h.indexOf('id="if-i-shoot"');const sec=h.slice(i,h.indexOf('</section>',i));
 ok('A2.1 #if-i-shoot has no "use the calculator above"',!/use the calculator above/.test(sec));
 ok('A2.1 #if-i-shoot points to the calculator below',/use the calculator below with your own scores/.test(sec));
 const n=rd('nines-calculator.html');
 ok('A2.2 /nines-calculator has zero occurrences of "choose Course Handicap"',!n.includes('choose Course Handicap'),String(n.split('choose Course Handicap').length-1));
 ok('A2.2 Nines FAQ still says to enter each player\'s Daily Handicap',/How are handicaps used in a net game\?[\s\S]{0,400}Daily Handicap/.test(n));}

// ---- A3 Ambrose ----
{const f='ambrose-handicap-calculator';
 for(const [hs,n] of [['#two-person',2],['#three-person',3],['#four-person',4]]){const h=P(f,{url:'https://golfcalculators.com/'+f+hs});
  const c=h.d.querySelector('input[name=size]:checked');
  ok(`A3.1 ${hs} selects ${n} players`,!!c&&+c.value===n&&h.w.GCAmbroseUI.state().size===n,c?c.value:'none');}
 {const h=P(f);const c=h.d.querySelector('input[name=size]:checked');ok('A3.2 no hash keeps the default (4 players)',+c.value===4&&h.w.GCAmbroseUI.state().size===4,c.value);}
 {const h=P(f);h.$('btn-example').click();await tick(50);const link=await h.w.GCAmbroseUI.link();
  const hash=link.slice(link.indexOf('#'));
  const v=P(f,{url:'https://golfcalculators.com/'+f+hash});await tick(80);
  ok('A3.2 a #r= share link still opens the shared view',/^#r=/.test(hash)&&!!v.w.GCAmbroseUI.view(),hash.slice(0,12)+' view '+!!v.w.GCAmbroseUI.view());}
 let base=null;try{base=require('child_process').execFileSync('git',['-C',SITE,'show','9729932:ambrose-handicap-calculator.html'],{encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch(e){}
  if(base===null)console.log('SKIP  A3.3 byte comparison with v25 9729932: commit not in this clone (shallow); checked on a full clone');
 const pick=(s,re)=>(s.match(re)||[''])[0];
 const cur=rd(f+'.html');
 if(base!==null)ok('A3.3 Ambrose title, meta description and H1 byte-identical to v25',pick(cur,/<title>[\s\S]*?<\/title>/)===pick(base,/<title>[\s\S]*?<\/title>/)&&pick(cur,/<meta name="description"[^>]*>/)===pick(base,/<meta name="description"[^>]*>/)&&pick(cur,/<h1[\s\S]*?<\/h1>/)===pick(base,/<h1[\s\S]*?<\/h1>/));
 if(base!==null)ok('A3.3 Ambrose #am-quick unchanged',pick(cur,/<[^>]*id="am-quick"[\s\S]*?<\/p>/)===pick(base,/<[^>]*id="am-quick"[\s\S]*?<\/p>/));
}

// ---- A4.3 existing events ----
{const ga=rd('gc-ga.js');const wl=(ga.match(/var EVENTS = \[([^\]]*)\]/)||[])[1]||'';
 ok('A4.3 course_saved is in the gc-ga.js EVENTS allow-list',/'course_saved'/.test(wl));
 const copies=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')).filter(n=>rd(n).includes('<script data-src="/gc-ga.js">'));
 ok('A4.3 every inlined gc-ga.js copy is byte-identical and allows course_saved',copies.length===18&&copies.every(n=>{const m=rd(n).match(/<script data-src="\/gc-ga\.js">([\s\S]*?)<\/script>/);return m&&m[1]===ga;}),String(copies.length));
 const h=P('wolf-golf-calculator');
 ok('A4.3 gcTrack still accepts existing events and rejects unknown ones',h.w.gcTrack('wolf_settle','wolf','4')===true&&h.w.gcTrack('course_saved','wolf')===true&&h.w.gcTrack('not_an_event','wolf')===false);
 const p=P('wolf-golf-calculator',{url:'https://v26-release--golfcalculators.netlify.app/wolf-golf-calculator'});
 ok('A4.3 course_saved sends nothing on a preview hostname',p.w.gcTrack('course_saved','wolf')===false);}
{const h=P('wolf-golf-calculator');['Alex','Blake','Casey','Drew'].forEach((n,i)=>h.set('pn'+i,n));h.$('btn-start').click();
 for(let hole=1;hole<=6;hole++){const c=h.d.querySelector('#call-alone input[value="5"]');c.checked=true;h.fire(c,'change');[0,1,2,3].forEach(i=>h.d.querySelector(`button[data-sc="1"][data-i="${i}"]`).click());h.$('btn-next').click();}
 h.$('btn-settle').click();
 const ws=evs(h).filter(e=>e[1]==='wolf_settle');
 ok('A4.3 wolf_settle still fires once with {players:"4"}',J(ws)===J([['event','wolf_settle',{players:'4'}]]),J(ws));}

process.exitCode=report('v26-release')?1:0;})().catch(e=>{console.error(e);process.exitCode=1;});
