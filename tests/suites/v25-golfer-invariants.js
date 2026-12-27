// v25 Item 4: sitewide "Golfer Invariants" (spec G.1-G.14).
const {JSDOM}=require('jsdom');const {execFileSync}=require('child_process');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const PAGES=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')).sort();
const url=n=>'https://golfcalculators.com/'+(n==='index.html'?'':n.replace('.html',''));
const open=(n,o={})=>boot(path.join(SITE,n),Object.assign({url:url(n)},o));
const pick=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.click();};
const J=x=>JSON.stringify(x);
// ---------- G.1 / G.2 ----------
{const css=rd('gc.css');
 const rule=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(m=>/touch-action:\s*manipulation/.test(m[2])&&/\bbutton\b/.test(m[1])&&/\binput\b/.test(m[1]));
 ok('G.1 gc.css has touch-action:manipulation on a rule covering button and input',!!rule,rule?rule[1].trim():'');
 ok('G.1 18 root pages',PAGES.length===18,PAGES.length);
 const drift=PAGES.filter(n=>{const m=rd(n).match(/<style data-src="\/gc\.css">([\s\S]*?)<\/style>/);return !m||m[1]!==css;});
 ok('G.1 all 18 pages inline gc.css byte-identical to /gc.css',drift.length===0,drift.join());
 const small=[];
 for(const n of PAGES){const h=rd(n);const styles=[...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')+'\n'+css;
  for(const m of styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)){const sel=m[1],body=m[2];
   if(!/(^|[\s,>+~(])(input|select|textarea)\b/.test(sel))continue;
   for(const f of body.matchAll(/font-size:\s*([^;]+)/g)){const v=f[1].trim();let px=null;
    let mm=/^([\d.]+)px$/.exec(v);if(mm)px=+mm[1];
    mm=/^([\d.]+)r?em$/.exec(v);if(mm)px=+mm[1]*16;
    mm=/^([\d.]+)%$/.exec(v);if(mm)px=+mm[1]*0.16;
    if(/var\(--fs-/.test(v)){const vn=/var\((--fs-[\w-]+)\)/.exec(v)[1];const dm=new RegExp(vn+':\\s*([\\d.]+)(px|rem)').exec(css);if(dm)px=+dm[1]*(dm[2]==='rem'?16:1);}
    if(px!==null&&px<16)small.push(n+': '+sel.trim().slice(0,60)+' {'+v+'}');}}}
 ok('G.2 no CSS rule targeting input, select or textarea sets font-size below 16px',small.length===0,small.slice(0,5).join(' | '));}
// ---------- G.3-G.7: Nines, Wolf, Las Vegas ----------
const G3=[['nines-calculator.html','GCNinesUI','GCNines','gc_nines_v1'],['wolf-golf-calculator.html','GCWolfUI','GCWolf','gc_wolf_v1'],['las-vegas-golf-calculator.html','GCVegasUI','GCVegas','gc_vegas_v1']];
(async()=>{
for(const [n,ui,eng,key] of G3){
  const h=open(n);await tick();const $=h.$,U=h.w[ui],E=h.w[eng];
  pick(h,'net','1');await tick();
  h.set('ph1','16');await tick();
  pick(h,'hl','9');await tick();
  const st=U.state();
  ok(`G.3 ${n}: Net 9 holes, handicaps 0 and 16 → strokes 0 and 8`,E.game(st).strokes[0]===0&&E.game(st).strokes[1]===8,J(E.game(st).strokes));
  ok(`G.3 ${n}: the field shows 8 with note "Half of 18-hole DH 16: please check"; hc stays 16`,$('ph1').value==='8'&&$('h9n1').textContent==='Half of 18-hole DH 16: please check'&&!$('h9n1').hidden&&st.hc[1]===16,`${$('ph1').value} / ${$('h9n1').textContent} / ${st.hc[1]}`);
  ok(`G.3 ${n}: field accessible name "Player 2 9-hole handicap", note referenced by aria-describedby`,$('ph1').getAttribute('aria-label')==='Player 2 9-hole handicap'&&$('ph1').getAttribute('aria-describedby')==='h9n1'&&$('h9n1').getAttribute('aria-live')==='polite');
  ok(`G.3 ${n}: no h9 key stored while no 9-hole value is set`,!('h9' in JSON.parse(h.w.localStorage.getItem(key)||'{}')));
  // 15 -> 8, plus -3 -> -2
  pick(h,'hl','18');await tick();h.set('ph2','15');await tick();pick(h,'hl','9');await tick();
  ok(`G.3 ${n}: 15 → half 8 (rounded half away from zero)`,$('ph2').value==='8'&&E.game(U.state()).strokes[2]===8,$('ph2').value);
  // G.4
  h.set('ph1','7');await tick();
  const s4=U.state();
  ok(`G.4 ${n}: typing 7 on 9 holes stores hc9 = 7, note clears, 18-hole value unchanged`,s4.hc9[1]===7&&$('h9n1').textContent===''&&s4.hc[1]===16&&E.game(s4).strokes[1]===7,J([s4.hc,s4.hc9]));
  ok(`G.4 ${n}: saved state has h9 once a value is set`,J((JSON.parse(h.w.localStorage.getItem(key))||{}).h9||null)===J(s4.hc9));
  pick(h,'hl','18');await tick();
  ok(`G.4 ${n}: switching to 18 shows 16, label back to "Player 2 handicap"`,$('ph1').value==='16'&&$('ph1').getAttribute('aria-label')==='Player 2 handicap',$('ph1').value);
  const saved=h.w.localStorage.getItem(key);
  const r=open(n,{storage:{[key]:saved}});await tick();
  ok(`G.4 ${n}: reload keeps both (18-hole 16, 9-hole 7)`,r.w[ui].state().hc[1]===16&&r.w[ui].state().hc9[1]===7,J([r.w[ui].state().hc,r.w[ui].state().hc9]));
  pick(r,'hl','9');await tick();
  ok(`G.4 ${n}: after reload the 9-hole field shows the own value 7`,r.$('ph1').value==='7',r.$('ph1').value);
}
// G.5 18-hole Net unchanged
{const h=open('nines-calculator.html');await tick();pick(h,'net','1');await tick();h.set('ph1','10');h.set('ph2','10');await tick();
 const E=h.w.GCNines,g=E.game(h.w.GCNinesUI.state());
 ok('G.5 Nines 18-hole Net: CH 0/10/10 → strokes 0/10/10',J(g.strokes)==='[0,10,10]',J(g.strokes));
 const ph=E.perHole?E.perHole(10,g.si.slice(0,18)):null;
 if(ph)ok('G.5 Nines: 10 strokes → one stroke on SI 1..10',ph[0]===1&&ph[9]===1&&ph[10]===0,J(ph));}
for(const [n,ui,eng] of G3.slice(1)){const h=open(n);await tick();pick(h,'net','1');await tick();h.set('ph1','16');await tick();
 ok(`G.5 ${n}: 18-hole Net strokes use the 18-hole value (16)`,h.w[eng].game(h.w[ui].state()).strokes[1]===16,J(h.w[eng].game(h.w[ui].state()).strokes));}
// G.6 / G.7 Gross
for(const [n,ui,eng,key] of G3){const h=open(n);await tick();pick(h,'hl','9');await tick();
 const fields=[...h.d.querySelectorAll('[id^=ph]')].filter(e=>e.closest('[hidden]')===null&&!e.hidden);
 const notes=[...h.d.querySelectorAll('.h9-note')].filter(e=>!e.hidden&&e.textContent);
 ok(`G.6 ${n}: Gross 9 holes shows no handicap fields or notes`,fields.length===0&&notes.length===0,fields.length+'/'+notes.length);
 const sv=JSON.parse(h.w.localStorage.getItem(key)||'{}');
 ok(`G.7 ${n}: saved Gross round contains no h9 key`,!('h9' in sv),J(Object.keys(sv)));}
// ---------- G.8 / G.9 Match Play ----------
{const h=open('match-play-handicap-calculator.html');await tick();const $=h.$,M=h.w.GCMatch,U=h.w.GCMatchUI;
 pick(h,'holes','9');await tick();h.set('ph0','4');h.set('ph1','20');await tick();
 const str=()=>J(M.calc(U.state()).res.strokes);
 ok('G.8 Match Play: 9 holes, Course Hcp 4 v 20 singles → 8 strokes',str()==='[0,8]',str());
 ok('G.9 #nine-ch-own visible on 9 holes in Course Hcp mode',$('nine-ch-own-l').hidden===false&&$('nine-ch-note').textContent==='9 holes: each 18-hole Course Handicap is halved.');
 $('nine-ch-own').click();await tick();
 ok('G.8 ticked #nine-ch-own → 16 strokes',str()==='[0,16]'&&$('nine-ch-note').textContent==='9 holes: using the 9-hole Course Handicaps as entered.',str());
 ok('G.8 tick remembered under n9',JSON.parse(h.w.localStorage.getItem('gc_matchplay_v1')||'{}').n9===1);
 $('nine-ch-own').click();await tick();
 pick(h,'kind','hi');await tick();
 for(const [id,v] of [['sl','113'],['cr','72'],['par','72']])if($(id))h.set(id,v);
 await tick();
 h.set('ph0','4');h.set('ph1','20');await tick();
 ok('G.8 Index mode 4 v 20 Slope 113 on 9 holes → 8',str()==='[0,8]',str()+' '+J(M.calc(U.state()).need||''));
 ok('G.9 #nine-ch-own hidden in Index mode',$('nine-ch-own-l').hidden===true);
 pick(h,'kind','ch');pick(h,'holes','18');await tick();
 ok('G.9 #nine-ch-own hidden on 18 holes',$('nine-ch-own-l').hidden===true);
 ok('G.8 18 holes unchanged: Course Hcp 4 v 20 → 16',str()==='[0,16]',str());}
// ---------- G.10 Skins / Stableford ----------
{const h=open('skins.html');const E=h.w.GCSkins;
 const st=Object.assign(E.defaultState(),{players:[{name:'A',hcp:20,hcp9:12},{name:'B',hcp:20}],holes:'front'});
 ok('G.10 Skins 9 holes: own 9-hole DH 20/12 → 12',E.compute(st).playing[0]===12,J(E.compute(st).playing));
 const t=open('stableford.html');const G=t.w.GCStableford;
 const s=Object.assign(G.defaultState(),{players:[{name:'A',hcp:20,hcp9:12},{name:'B',hcp:20,hcp9:null}],round:'front'});
 ok('G.10 Stableford front 9: own 9-hole DH 20/12 → 12',G.compute(s).rows[0].hcp===12,J(G.compute(s).rows.map(r=>r.hcp)));
 const old=(()=>{try{return execFileSync('git',['-C',SITE,'diff','--quiet','57d37d6','--','skins.html','stableford.html'])===undefined;}catch(e){return false;}})();}
for(const f of ['skins.html','stableford.html']){let same=null;try{const a=execFileSync('git',['-C',SITE,'show','57d37d6:'+f],{encoding:'utf8',stdio:['ignore','pipe','ignore']});
  const strip=t=>t.replace(/(<(script|style)\b[^>]*\bdata-src="[^"]+"[^>]*>)[\s\S]*?(<\/\2>)/g,'$1$3').replace(/"dateModified": "[^"]*"/g,'');
  same=strip(a)===strip(rd(f));}catch(e){}
 if(same===null)ok(`G.10 ${f}: unchanged from 57d37d6 (shallow clone: skipped)`,true);else ok(`G.10 ${f}: content unchanged from 57d37d6 (apart from inlined shared copies)`,same);}
// ---------- G.11 / G.12 Stroke Index ----------
for(const n of ['nines-calculator.html','wolf-golf-calculator.html','las-vegas-golf-calculator.html','nassau-calculator.html']){
 const h=open(n);await tick();const $=h.$;
 ok(`G.11 ${n}: #si-cue is a button, hidden while Gross`,!!$('si-cue')&&$('si-cue').tagName==='BUTTON'&&$('si-cue').hidden===true);
 pick(h,'net','1');await tick();
 ok(`G.11 ${n}: visible after Net, text starts "Stroke index: default 1–"`,!!$('si-cue')&&!$('si-cue').hidden&&/^Stroke index: default 1–/.test($('si-cue').textContent),$('si-cue')&&$('si-cue').textContent);
 ok(`G.11 ${n}: #si-cue sits directly before details#more, outside it`,!!$('si-cue')&&$('si-cue').nextElementSibling===$('more'));
 $('si-cue').click();await tick();
 ok(`G.11 ${n}: click opens details#more`,$('more').open===true);
 // hole screen
 $('btn-start').click();await tick();
 const chip=$('si-chip');
 ok(`G.12 ${n}: #si-chip on the Net hole screen shows "SI 1" on hole 1`,!!chip&&!chip.hidden&&chip.textContent==='SI 1'&&chip.tagName==='BUTTON',chip&&chip.textContent+' hidden='+chip.hidden);
 const before=$('hole-of').textContent;
 chip.click();await tick();
 ok(`G.12 ${n}: tap shows the inline editor #si-edit`,!$('si-edit').hidden);
 $('si-edit-in').value='5';$('si-edit-done').click();await tick();
 const U=h.w[n.startsWith('nines')?'GCNinesUI':n.startsWith('wolf')?'GCWolfUI':n.startsWith('las')?'GCVegasUI':'GCNassauUI'];
 ok(`G.12 ${n}: editing to 5 updates s.si[0], the chip and the setup grid`,U.state().si[0]===5&&chip.textContent==='SI 5'&&$('si0').value==='5'&&$('si-edit').hidden,J([U.state().si[0],chip.textContent,$('si0').value]));
 ok(`G.12 ${n}: #hole-of text format unchanged (contains "SI 5")`,/SI 5/.test($('hole-of').textContent)&&$('hole-of').textContent.replace('SI 5','SI 1')===before,$('hole-of').textContent);
 for(const bad of ['0','19']){chip.click();await tick();$('si-edit-in').value=bad;$('si-edit-done').click();await tick();
  ok(`G.12 ${n}: invalid "${bad}" is rejected`,U.state().si[0]===5&&!$('si-edit-err').hidden&&/whole number from 1 to 18/.test($('si-edit-err').textContent));
  $('si-chip').click();await tick();}
}
for(const n of ['match-play-handicap-calculator.html','4bbb-handicap-calculator.html']){
 const h=open(n);await tick();const $=h.$;
 ok(`G.11 ${n}: #si-cue visible on load, text starts "Stroke index: default 1–"`,!!$('si-cue')&&!$('si-cue').hidden&&/^Stroke index: default 1–/.test($('si-cue').textContent));
 $('si-cue').click();await tick();
 ok(`G.11 ${n}: click opens details#more`,$('more').open===true);}
// ---------- G.13 ----------
for(const n of ['nines-calculator.html','wolf-golf-calculator.html','las-vegas-golf-calculator.html'])
 ok(`G.13 ${n}: #hc-help does not contain "choose Course Handicap"`,!/choose Course Handicap/.test(new JSDOM(rd(n)).window.document.getElementById('hc-help').textContent));
// ---------- G.14 ----------
for(const n of ['nassau-calculator.html','4bbb-handicap-calculator.html'])
 ok(`G.14 ${n}: still no 9-hole selector`,!new JSDOM(rd(n)).window.document.querySelector('input[name=hl][value="9"],input[name=holes][value="9"],input[name=holes][value=front]'));
// v26 A1.1: every page that contains gc-courses.js has a byte-identical copy.
{const src=rd('gc-courses.js');const withCopy=PAGES.filter(n=>rd(n).includes('<script data-src="/gc-courses.js">'));
 const drift=withCopy.filter(n=>{const m=rd(n).match(/<script data-src="\/gc-courses\.js">([\s\S]*?)<\/script>/);return !m||m[1]!==src;});
 ok('A1.1 every page that contains gc-courses.js has a byte-identical copy ('+withCopy.length+' pages)',withCopy.length>=8&&drift.length===0,drift.join());}
process.exitCode=report('v25-golfer-invariants')?1:0;
})().catch(e=>{console.log('FAIL  suite crashed: '+(e&&e.stack||e));process.exitCode=1;});

