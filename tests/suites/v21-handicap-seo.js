// v21 (PO batch, 9 Dec 2026 AEDT): Daily Handicap + GA Handicap CTR push, US-neutral skins wording, the new
// /ambrose-handicap-calculator, nav and home links, structured data. One block per acceptance case in
// /workspace/golfcalc/v21-acceptance.md (F, T, D, H, S, A, L, R). Every table cell and worked example is checked
// against the pages' own code (typed into the page in jsdom, or the page's exported engine), never a copy.
const {JSDOM}=require('jsdom');const {execFileSync}=require('child_process');const os=require('os');
const {SITE,boot,ok,report,path,fs}=require('../lib/harness');
if(!fs.existsSync(path.join(SITE,'ambrose-handicap-calculator.html'))){console.log('SKIP  v21 not on this branch');process.exit(0);}
const rd=n=>fs.readFileSync(path.join(SITE,n),'utf8');
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();const txt=e=>norm(e&&e.textContent);
const un=s=>String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const doc=n=>new JSDOM(rd(n)).window.document;
const zip=w=>{w.CompressionStream=CompressionStream;w.DecompressionStream=DecompressionStream;};
const tick=(ms=30)=>new Promise(r=>setTimeout(r,ms));
const radio=(h,name,v)=>{const r=h.d.querySelector(`input[name=${name}][value="${v}"]`);r.checked=true;h.fire(r,'change');};
const git=(...a)=>execFileSync('git',a,{cwd:SITE,encoding:'utf8',env:{...process.env,TZ:'Australia/Sydney'},stdio:['ignore','pipe','ignore']}).trim();
// v21 PO fix (9 Dec 2026): no dependency on git history. The old baseline (42b460f) is a committed fixture; the few
// history-based checks run only when the commit exists (git cat-file -e <sha>^{commit}) and otherwise log SKIP.
const B=require('../baseline/v21-main-42b460f.json');
const hasCommit=sha=>{try{git('cat-file','-e',sha+'^{commit}');return true;}catch(e){return false;}};
const skip=name=>console.log(`SKIP  ${name}`);
const BASE='ada1778',BASE_OK=hasCommit(BASE);
const evs=h=>[...(h.w.dataLayer||[])].filter(a=>a[0]==='event').map(a=>[a[1],a[2]]);
const ld=d=>{try{return JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);}catch(e){return null;}};
const visFaq=d=>[...d.querySelectorAll('.gc-faq-item')].map(it=>[txt(it.querySelector('h3')),txt(it.querySelector('p'))]);
const ldFaq=d=>{const g=ld(d);const f=g&&g['@graph']&&g['@graph'].find(n=>n['@type']==='FAQPage');return f?f.mainEntity.map(q=>[q.name,norm(q.acceptedAnswer.text)]):[];};
const inMain=(d,sel)=>[...d.querySelectorAll('main '+sel)];
const mainHrefs=d=>new Set(inMain(d,'a[href]').map(a=>a.getAttribute('href').replace(/[?#].*$/,'')));
const CALCS=['/skins','/stableford','/daily-handicap','/handicap-calculator','/scramble-handicap-calculator','/ambrose-handicap-calculator','/match-play-handicap-calculator','/4bbb-handicap-calculator','/nassau-calculator','/wolf-golf-calculator','/las-vegas-golf-calculator','/nines-calculator'];
const T=require(path.join(SITE,'tools/tables/tables.js'));
const HTML=fs.readdirSync(SITE).filter(n=>n.endsWith('.html')).sort();
(async()=>{
// ================= Floor =================
// F1: base and commits
if(!BASE_OK){skip('F1: history checks (HEAD descends from main ada1778; commits since main; inline sync commits) skipped: commit ada1778 is not in this clone');}
else{let base='';try{base=git('merge-base','--is-ancestor','ada1778','HEAD')||'yes';}catch(e){base='';}
 ok('F1: HEAD descends from main ada1778 (the squash merge of the v20 branch head 42b460f, plus its two post-merge fixes)',base==='yes');
 // v22: v21 merged as 576eb91; the v21 rule covers ada1778..576eb91 and later releases name their own version (v22…)
 let v21end='HEAD';try{git('cat-file','-e','576eb91^{commit}');git('merge-base','--is-ancestor','576eb91','HEAD');v21end='576eb91';}catch(e){}
 let subs=[];try{subs=git('log','--format=%s','ada1778..'+v21end).split('\n').filter(Boolean);}catch(e){}
 ok('F1: every commit since main is a v21 commit or an "inline sync:" commit',subs.length>0&&subs.every(s=>/^v21\b|^inline sync:/.test(s)),subs.filter(s=>!/^v21\b|^inline sync:/.test(s)).join(' | '));
 if(v21end!=='HEAD'){let later=[];try{later=git('log','--format=%s','576eb91..HEAD').split('\n').filter(Boolean);}catch(e){}
  ok('F1: every commit after the v21 merge 576eb91 is a v2x release commit, an "inline sync:" commit or the PO CI timeout commit',later.every(s=>/^v2\d\b|^inline sync:|^ci: raise checks job timeout|^Merge pull request #\d+ from russisaac\/(release\/)?v2\d(-release)?$/.test(s)),later.filter(s=>!/^v2\d\b|^inline sync:|^ci: raise checks job timeout|^Merge pull request #\d+ from russisaac\/(release\/)?v2\d(-release)?$/.test(s)).join(' | '));}
 let sync=[];try{sync=git('log','--format=%H','--grep=^inline sync:','ada1778..HEAD').split('\n').filter(Boolean);}catch(e){}
 if(!sync.length)skip("F1 inline-sync commit check: no 'inline sync:' commits (branch rebuilt via API push)");
 else ok('F1: the shared-copy sync is its own commit(s) ("inline sync:"), touching only .html pages',sync.length>=1&&sync.every(c=>git('show','--name-only','--format=',c).split('\n').filter(Boolean).every(f=>/\.html$/.test(f))));}
{let tracked='';try{tracked=git('ls-files','copy.json','.netlify');}catch(e){}
 ok('F1: copy.json and .netlify/ are not committed',tracked==='');}
// F3: build --check clean, and a hand-edited table cell makes it fail
{let clean=true;try{execFileSync('node',[path.join(SITE,'tools/seo/build.js'),'--check'],{stdio:'ignore'});}catch(e){clean=false;}
 ok('F3: node tools/seo/build.js --check is clean',clean);
 const bs=rd('tools/seo/build.js');ok('F3: build.js runs the DH-table and HI-table generators',/T\.dhTbody\(\)/.test(bs)&&/T\.hiTbody\(\)/.test(bs));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'v21-f3-'));fs.mkdirSync(path.join(tmp,'tools'),{recursive:true});
 for(const d of ['seo','og-images','tables']){fs.mkdirSync(path.join(tmp,'tools',d));for(const f of fs.readdirSync(path.join(SITE,'tools',d)))if(/\.(js|json)$/.test(f))fs.copyFileSync(path.join(SITE,'tools',d,f),path.join(tmp,'tools',d,f));}
 for(const f of HTML)fs.copyFileSync(path.join(SITE,f),path.join(tmp,f));if(fs.existsSync(path.join(SITE,'affiliates.json')))fs.copyFileSync(path.join(SITE,'affiliates.json'),path.join(tmp,'affiliates.json')); // v23: build.js writes the served gear block from it
 const check=()=>{try{execFileSync('node',[path.join(tmp,'tools/seo/build.js'),'--check'],{stdio:'ignore',cwd:tmp});return 0;}catch(e){return e.status;}};
 const c0=check();
 for(const [file,from,to] of [['daily-handicap.html','<tr><th scope="row">18.0</th><td>17</td>','<tr><th scope="row">18.0</th><td>16</td>'],['handicap-calculator.html','<th scope="row">90</th><td>16.3</td>','<th scope="row">90</th><td>16.4</td>']]){
   const p=path.join(tmp,file),orig=fs.readFileSync(p,'utf8');fs.writeFileSync(p,orig.replace(from,to));
   ok(`F3: hand-editing one ${file==='daily-handicap.html'?'DH chart':'HI score table'} cell makes --check fail (exit 1)`,c0===0&&orig.includes(from)&&check()===1);fs.writeFileSync(p,orig);}
 fs.rmSync(tmp,{recursive:true,force:true});}
// F6/F7: one h1, the new scroll regions have a name, tabindex 0 and a caption
for(const n of HTML){const d=doc(n);ok(`F7: ${n}: exactly one <h1>`,d.querySelectorAll('h1').length===1);}
{const d=doc('daily-handicap.html'),h=doc('handicap-calculator.html');
 for(const [lab,r] of [['DH chart for common tees',d.querySelector('#dh-table .dh-table-scroll')],['HI if-I-shoot table',h.querySelector('#if-i-shoot .hi-shoot-scroll')]])
   ok(`F6: ${lab}: scroll region with role=region, an aria-label, tabindex=0 and a <caption>`,!!r&&r.getAttribute('role')==='region'&&!!r.getAttribute('aria-label')&&r.getAttribute('tabindex')==='0'&&!!r.querySelector('table caption'));}
// F8: no type=number anywhere; Ambrose inputs use inputmode; no new dependencies
{const bad=HTML.filter(n=>/type="number"/.test(rd(n)));ok('F8: no type=number on any page',!bad.length,bad.join());
 const d=doc('ambrose-handicap-calculator.html');const ins=[...d.querySelectorAll('main input[type="text"]')].filter(i=>!/^pn\d$/.test(i.id));
 ok('F8: Ambrose handicap/course/% inputs are text with inputmode (no type=number)',ins.length>=11&&ins.every(i=>i.getAttribute('inputmode')),ins.filter(i=>!i.getAttribute('inputmode')).map(i=>i.id).join());
 const pkg=JSON.parse(rd('tests/package.json'));ok('F8: no new framework, webfont or dependency (tests/package.json deps unchanged from 42b460f)',JSON.stringify(pkg.dependencies||{})===JSON.stringify(B.testsPackageDeps));
 let nd=null;if(BASE_OK){try{nd=git('diff','--name-only','ada1778','HEAD','--','netlify.toml','.github');}catch(e){nd=null;}}
 if(nd===null)skip('F8: netlify.toml and .github unchanged since main: skipped (commit ada1778 not in this clone, or git diff failed)');
 else { // v22 final: the PO added one CI commit (9cb68fa) that raises the checks job timeout 30 -> 50 min; allowed only if that is the whole .github/netlify change
   const gh=git('diff','ada1778','HEAD','--','netlify.toml','.github').split('\n').filter(l=>/^[+-]/.test(l)&&!/^(\+\+\+|---)/.test(l)).join('\n');
   const allowed=gh==='-    timeout-minutes: 30\n+    timeout-minutes: 50';
   ok('F8: netlify.toml and .github unchanged since main (only the PO\'s checks.yml timeout 30 -> 50 allowed)',nd===''||allowed,nd+(allowed?' (allowed: checks timeout 30 -> 50)':''));}
 ok('F8: privacy page visible text unchanged since 42b460f apart from the nav (only the inlined gc-ga.js and the nav differ)',(()=>{const strip=s=>norm(new JSDOM(s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<nav[\s\S]*?<\/nav>/,'')).window.document.body.textContent);return strip(rd('privacy.html'))===B.privacyVisibleText;})());}
// F9: GA
{const ga=rd('gc-ga.js');ok('F9: GA4 id still G-DH32H3GWKE',/var ID = 'G-DH32H3GWKE'/.test(ga));
 const h=boot(path.join(SITE,'ambrose-handicap-calculator.html'),{url:'https://golfcalculators.com/ambrose-handicap-calculator',beforeParse:zip});
 ok('F9: gcTrack: scramble_calculate from tool "ambrose" → {mode, tool:"ambrose"}; from "scramble" still {mode} only; unknown tools dropped',h.w.gcTrack('scramble_calculate','ambrose','ambrose')===true&&h.w.gcTrack('scramble_calculate','scramble','usga')===true&&h.w.gcTrack('scramble_calculate','wolf','usga')===false&&JSON.stringify(evs(h).filter(e=>e[0]==='scramble_calculate').map(e=>e[1]))==='[{"mode":"ambrose","tool":"ambrose"},{"mode":"usga"}]');
 const a=boot(path.join(SITE,'ambrose-handicap-calculator.html'),{url:'https://golfcalculators.com/ambrose-handicap-calculator',beforeParse:zip});a.$('btn-example').click();
 ok('F9: Ambrose Load example sends no scramble_calculate',!evs(a).some(e=>e[0]==='scramble_calculate'));
 a.set('ph1','16');ok('F9: an Ambrose edit sends scramble_calculate {mode:"ambrose", tool:"ambrose"} once',JSON.stringify(evs(a).filter(e=>e[0]==='scramble_calculate').map(e=>e[1]))==='[{"mode":"ambrose","tool":"ambrose"}]');
 a.$('btn-share').click();await tick();ok('F9: Ambrose share sends result_shared {tool:"ambrose"}',evs(a).some(e=>e[0]==='result_shared'&&JSON.stringify(e[1])==='{"tool":"ambrose"}'));
 const link=await a.w.GCAmbroseUI.link();const v=boot(path.join(SITE,'ambrose-handicap-calculator.html'),{url:link,beforeParse:zip});await tick(80);
 ok('F9: an Ambrose #r= link sends shared_link_opened {tool:"ambrose"} and never scramble_calculate',evs(v).some(e=>e[0]==='shared_link_opened'&&JSON.stringify(e[1])==='{"tool":"ambrose"}')&&!evs(v).some(e=>e[0]==='scramble_calculate'));
 const dh=boot(path.join(SITE,'daily-handicap.html'),{url:'https://golfcalculators.com/daily-handicap'});await tick();
 ok('F9: the served DH table never fires dh_chart_generated (page load)',!evs(dh).some(e=>e[0]==='dh_chart_generated'));
 dh.$('chart-example').click();await tick();ok('F9: chart Load example still sends no dh_chart_generated',!evs(dh).some(e=>e[0]==='dh_chart_generated'));}
// ================= Titles =================
const V23=fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html')); // v23 copy pack (spec item 2) governs these strings once the release is in
const TT={'daily-handicap':['Daily Handicap Calculator Australia & Lookup Chart (2026)',57,'Work out your Golf Australia Daily Handicap and print a free lookup chart for any tees. 2026 formula: (GA × Slope ÷ 113 + Scratch − Par) × 0.93.',144,'Daily Handicap calculator (Golf Australia)'],
 'handicap-calculator':['GA Handicap Calculator Australia | Handicap From Your Scores',60,"Free GA Handicap calculator: your WHS Handicap Index from the best 8 of your last 20 rounds, plus a table for 'what is my handicap if I shoot 90 or 100?'",153,'GA Handicap calculator (WHS Handicap Index)'],
 'ambrose-handicap-calculator':['Ambrose Handicap Calculator | 2, 3 & 4 Person Teams (AU)',56,'Free Ambrose handicap calculator for 2, 3 or 4 player teams. Adds the Daily Handicaps and divides by 4, 6 or 8, or uses GA % allowances. Working shown.',151,'Ambrose handicap calculator'],
 'scramble-handicap-calculator':fs.existsSync(__dirname+'/v24-release.js')?['Texas Scramble Handicap Calculator | 2, 3 & 4 Man USGA %',56,'Free Texas scramble handicap calculator for 2, 3 or 4 players. USGA allowances (35/15, 30/20/10, 25/20/15/10%) or custom %, with full working shown.',148,null]:['Scramble Handicap Calculator | Texas Scramble USGA %',52,'Team handicap for a Texas scramble: USGA allowances (35/15, 30/20/10, 25/20/15/10%) or your own %, with the working shown. Ambrose has its own page.',148,null]};
const head=n=>{const s=rd(n);return {t:un((s.match(/<title>([^<]*)<\/title>/)||[])[1]),m:un((s.match(/<meta name="description" content="([^"]*)"/)||[])[1]),ot:un((s.match(/<meta property="og:title" content="([^"]*)"/)||[])[1]),od:un((s.match(/<meta property="og:description" content="([^"]*)"/)||[])[1]),tt:un((s.match(/<meta name="twitter:title" content="([^"]*)"/)||[])[1]),td:un((s.match(/<meta name="twitter:description" content="([^"]*)"/)||[])[1])};};
if(V23){TT['handicap-calculator'][0]='GA Handicap Calculator AU | What If I Shoot 80, 90 or 100?';TT['handicap-calculator'][1]=58;TT['handicap-calculator'][2]="What's my handicap if I shoot 80, 90 or 100? See the table, then get your GA Handicap (WHS Index) from your best 8 of 20 rounds. Free, Australian.";TT['handicap-calculator'][3]=146;TT['ambrose-handicap-calculator'][0]='Ambrose Handicap Calculator Australia | 2, 3 & 4 Person';TT['ambrose-handicap-calculator'][1]=55;}
const IDS={'daily-handicap':'T1','handicap-calculator':'T2','ambrose-handicap-calculator':'T3','scramble-handicap-calculator':'T4'};
for(const [p,[t,tl,m,ml,h1]] of Object.entries(TT)){const H=head(p+'.html'),d=doc(p+'.html');
 ok(`${IDS[p]}: ${p} title exactly "${t}" (${tl})`,H.t===t&&t.length===tl,H.t);
 ok(`${IDS[p]}: ${p} meta exactly the spec text (${ml})`,H.m===m&&m.length===ml,H.m.length+' '+H.m);
 if(h1)ok(`${IDS[p]}: ${p} H1 "${h1}"`,txt(d.querySelector('h1'))===h1,txt(d.querySelector('h1')));
 else ok(`${IDS[p]}: ${p} H1 unchanged from 42b460f`,txt(d.querySelector('h1'))===B.scrambleH1);}
{const d=doc('daily-handicap.html');ok('T1: neither the DH title nor H1 contains "GA Handicap calculator"',!/GA Handicap calculator/i.test(head('daily-handicap.html').t)&&!/GA Handicap calculator/i.test(txt(d.querySelector('h1'))));}
{const V22=fs.existsSync(path.join(SITE,'golf-trip-settle-up.html')),H=head('index.html'),HOME=V23?'14 free golf calculators: Daily Handicap, Ambrose, foursomes, 4BBB, Stableford, skins, matchplay, Nassau, Wolf, Vegas, Nines, scramble, GA Handicap, trips.':V22?'Thirteen free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.':'Twelve free golf calculators: skins, Stableford, match play, 4BBB, Nassau, Wolf, Las Vegas, Nines, scramble, Ambrose, Handicap Index and Daily Handicap.';
 ok('T5: home title unchanged from 42b460f',H.t===B.homeTitle);
 ok('T5: home meta, og:description and twitter:description exactly the Twelve text (152) (v22: Thirteen, 154)',H.m===HOME&&H.od===HOME&&H.td===HOME&&HOME.length===(V23?155:V22?154:152));
 const pj=require(path.join(SITE,'tools/og-images/pages.json')).find(p=>p.page==='home');const s=rd('index.html');
 ok('T5: no "Eleven"/"eleven" left in home meta, alt, OG card text or visible copy',!/eleven/i.test(s)&&!/eleven/i.test(pj.value+pj.alt+pj.ogDescription)&&(V23?/^14 /.test(pj.value)&&!/thirteen/i.test(pj.value+pj.alt+s):V22?/^Thirteen/.test(pj.value)&&/thirteen/.test(pj.alt):/^Twelve/.test(pj.value)&&/twelve/.test(pj.alt)));}
{const all=HTML.map(n=>[n,head(n)]);const ts=all.map(([,h])=>h.t),ms=all.map(([,h])=>h.m);
 ok('T6: all titles and metas unique',new Set(ts).size===ts.length&&new Set(ms).size===ms.length);
 ok('T6: titles ≤ 60, metas ≤ 155',all.every(([,h])=>h.t.length<=60&&h.m.length<=155),all.filter(([,h])=>h.t.length>60||h.m.length>155).map(([n])=>n).join());
 ok('T6: og:title = twitter:title = title and og:description = twitter:description = meta on every page',all.every(([,h])=>h.ot===h.t&&h.tt===h.t&&h.od===h.m&&h.td===h.m),all.filter(([,h])=>!(h.ot===h.t&&h.tt===h.t&&h.od===h.m&&h.td===h.m)).map(([n])=>n).join());
 const same=['skins',...(fs.existsSync(__dirname+'/v24-release.js')?[]:['stableford']),'match-play-handicap-calculator','nassau-calculator','wolf-golf-calculator','las-vegas-golf-calculator','nines-calculator','4bbb-handicap-calculator'].filter(p=>head(p+'.html').t!==B.gameTitles[p]);
 ok('T6: other game titles unchanged from 42b460f (skins, stableford, match-play, nassau, wolf, las-vegas, nines, 4bbb)',!same.length,same.join());}
// ================= /daily-handicap =================
const DHF=path.join(SITE,'daily-handicap.html');
const dhRun=(h,{ga,slope,scratch,par,holes='18',gender='men'})=>{h.set('holes',holes,'change');h.set('gender',gender,'change');h.set('ga',ga);h.set('slope',slope);h.set('scratch',scratch);h.set('par',par);return {out:txt(h.$('dailyOut')),how:txt(h.$('howOut'))};};
{const s=rd('daily-handicap.html'),d=doc('daily-handicap.html');const all=[...d.body.querySelectorAll('*')];const q=d.getElementById('dh-quick'),h1=d.querySelector('h1'),form=d.getElementById('dh-form');
 ok('D1: the quick answer is in the served HTML, between the H1 and the form',!!q&&all.indexOf(h1)<all.indexOf(q)&&all.indexOf(q)<all.indexOf(form));
 ok('D1: it carries the formula and the 18.0/130/72/72 example (19 men, 20 women)',txt(q).includes('Daily Handicap = (GA Handicap × Slope ÷ 113 + Scratch Rating − Par) × 0.93 × Consistency Factor (0.9986 men, 1.0483 women)')&&txt(q).includes('GA Handicap 18.0 on tees with Slope 130, Scratch Rating 72 and Par 72 gives a Daily Handicap of 19 for men and 20 for women'),txt(q));
 const h=boot(DHF,{url:'https://golfcalculators.com/daily-handicap'});const m=dhRun(h,{ga:'18.0',slope:'130',scratch:'72',par:'72'});h.set('gender','women','change');const w={out:txt(h.$('dailyOut')),how:txt(h.$('howOut'))};
 ok('D1: the calculator with 18.0/130/72/72 shows men 19 (19.231) and women 20 (20.189), as the quick answer says',m.out==='19'&&/19\.231 → 19$/.test(m.how)&&w.out==='20'&&/20\.189 → 20$/.test(w.how)&&d.querySelector('[data-q="men"]').textContent===m.out&&d.querySelector('[data-q="women"]').textContent===w.out,m.how+' | '+w.how);
 ok('D2: freshness line exact',txt(d.getElementById('dh-fresh'))==="Checked against Golf Australia's WHS reference guide (January 2026 edition, section 3(H)). Updated December 2026.");
 const tb=d.querySelector('#dh-table tbody');const rows=tb?[...tb.querySelectorAll('tr')]:[];
 ok('D3: #dh-table is served with a 17-row × 5-column body, above #chart, H2 exact',rows.length===17&&rows.every(r=>r.children.length===5)&&all.indexOf(d.getElementById('dh-table'))<all.indexOf(d.getElementById('chart'))&&txt(d.getElementById('dh-table-h'))==='Daily Handicap chart for common tees (handicap graph)');
 const grid=Object.fromEntries(rows.map(r=>[txt(r.children[0]),[...r.children].slice(1).map(txt)]));
 const SPOT={'+2.0':['+2','+3','+1','0'],'0.0':['0','+1','1','2'],'10.0':['9','10','12','13'],'18.0':['17','18','21','22'],'24.0':['22','24','28','28'],'28.0':['26','29','32','33'],'36.0':['33','37','41','42'],'54.0':['50','56','61','62']};
 for(const [g,want] of Object.entries(SPOT))ok(`D3: GA ${g} row = ${want.join(' / ')}`,JSON.stringify(grid[g])===JSON.stringify(want),JSON.stringify(grid[g]));
 const FULL=[['+2','+3','+1','0'],['0','+1','1','2'],['5','4','6','7'],['9','10','12','13'],['11','12','14','15'],['13','14','16','17'],['15','16','19','20'],['17','18','21','22'],['19','20','23','24'],['20','22','25','26'],['22','24','28','28'],['24','26','30','31'],['26','29','32','33'],['28','31','34','35'],['33','37','41','42'],['42','46','51','52'],['50','56','61','62']];
 ok('D3: the full grid equals the spec (builder-msg §1.4)',JSON.stringify(rows.map(r=>[...r.children].slice(1).map(txt)))===JSON.stringify(FULL));
 // D4: every cell typed into the live calculator
 const TEES=[['men','113','72','72'],['men','128','71','72'],['men','135','73','72'],['women','128','74','72']];const hh=boot(DHF,{url:'https://golfcalculators.com/daily-handicap'});let bad=[];
 rows.forEach(r=>{const ga=txt(r.children[0]);TEES.forEach(([g,sl,sc,par],k)=>{const got=dhRun(hh,{ga,slope:sl,scratch:sc,par,gender:g}).out;if(got!==txt(r.children[k+1]))bad.push(`${ga}@${sl}/${sc}/${par} ${g}: page ${got} vs table ${txt(r.children[k+1])}`);});});
 ok('D4: parity: all 85 cells (17 GA × 4 tees + 17 GA labels) equal the live calculator\'s Daily Handicap, + for plus',rows.length*4===68&&!bad.length,bad.slice(0,3).join(' | '));
 ok('D4: and equal tools/tables (the build generator reading the page\'s own dhCalc)',JSON.stringify(T.dhRows().map(r=>r.cells.map(T.fmtDaily)))===JSON.stringify(rows.map(r=>[...r.children].slice(1).map(txt))));
 const sc=d.querySelector('#dh-table .dh-table-scroll');ok('D3: the intro, key and "make a chart"/"the calculator" links are served under the table',/Find your GA Handicap on the left/.test(txt(d.getElementById('dh-table')))&&/Slope \/ Scratch Rating \/ Par, 18 holes\./.test(txt(d.getElementById('dh-table')))&&!!d.querySelector('#dh-table a[href="#chart"]')&&!!d.querySelector('#dh-table a[href="#dh-form"]')&&!!sc);
 // D5
 ok('D5: chart H2 and intro are the v21 text',txt(d.getElementById('chart-h'))===(V23?'Free Daily Handicap lookup chart for your tees (printable)':'Make a Daily Handicap lookup chart for your tees')&&txt(d.getElementById('chart-intro'))==='Enter your Slope, Scratch Rating and Par to get a full GA Handicap to Daily Handicap lookup table (+5.0 to 54.0) for one set of tees. Print it, save it as a PDF or send the link to your group.');
 const dc=T.dhEngine();ok('D5: regression 113/72/72 GA 18.0 → 17; 135/73.4/72 GA 18.0 men → 21',dc(18,113,72,72,'men',false).daily===17&&dc(18,135,73.4,72,'men',false).daily===21);
 ok('D5: print view hides everything in <main> except #chart, so the static table never prints twice',/html\.dh-print main>\*:not\(#chart\)\{display:none!important\}/.test(s));
 // D6
 const vf=visFaq(d),lf=ldFaq(d);ok('D6: FAQ has exactly 14 items; JSON-LD FAQPage = visible text',vf.length===14&&JSON.stringify(vf)===JSON.stringify(lf),vf.length+'');
 const A=Object.fromEntries(vf);ok('D6: "What is a Daily Handicap chart?" contains "lookup chart, table or handicap graph"',/lookup chart, table or handicap graph/.test(A['What is a Daily Handicap chart?']||''));
 ok('D6: the 3 new questions are present',["Where do I find my club's Daily Handicap lookup chart?",'How do I get a golf handicap in Australia?','Is there a Golf Australia Daily Handicap lookup chart PDF?'].every(q=>A[q]));
 const g=A['How do I get a golf handicap in Australia?']||'';ok('D6: the new-handicap answer: three 18-hole rounds, two 9-hole scores = one round if the club allows, Temporary Daily Handicap 54 (27 for 9)',/three 18-hole rounds/.test(g)&&/two 9-hole scores can count as one 18-hole round if your club allows/.test(g)&&/Temporary Daily Handicap of 54 \(27 for 9 holes\)/.test(g));
 ok('D6: no "raw GA handicap" claim on any page',!HTML.some(n=>/raw GA handicap/i.test(rd(n))));
 // D7
 const hiA=inMain(d,'a[href="/handicap-calculator"]').filter(a=>/GA Handicap calculator/.test(txt(a)));ok('D7: ≥ 2 links to /handicap-calculator whose anchor says "GA Handicap calculator"',hiA.length>=2,hiA.length+'');
 const hr=mainHrefs(d);const miss=CALCS.filter(c=>c!=='/daily-handicap'&&!hr.has(c));ok('D7: the body links to every other calculator URL (all 12 counting the page itself; incl. wolf, las-vegas, nines, ambrose)',!miss.length,miss.join());
 const gm=[...d.querySelectorAll('.dh-games a')].map(a=>a.getAttribute('href'));ok('D7: "Play a game with your Daily Handicap" order: Stableford, Skins, 4BBB, Ambrose, Match play, Wolf; More games: Las Vegas, Nines',JSON.stringify(gm)===JSON.stringify(['/stableford','/skins','/4bbb-handicap-calculator','/ambrose-handicap-calculator','/match-play-handicap-calculator','/wolf-golf-calculator'])&&txt(d.getElementById('dh-games-h'))==='Play a game with your Daily Handicap'&&!!d.querySelector('.dh-more-games a[href="/las-vegas-golf-calculator"]')&&!!d.querySelector('.dh-more-games a[href="/nines-calculator"]'),gm.join());
 const all2=[...d.querySelectorAll('.gc-learn *')];ok('D7: the game block sits after How and before the FAQ',all2.indexOf(d.getElementById('how-h'))<all2.indexOf(d.getElementById('dh-games-h'))&&all2.indexOf(d.getElementById('dh-games-h'))<all2.indexOf(d.getElementById('faq-h')));
 // D8
 const r8=boot(DHF,{url:'https://golfcalculators.com/daily-handicap'});const a1=dhRun(r8,{ga:'14.2',slope:'128',scratch:'71',par:'72'});r8.set('gender','women','change');const a2=txt(r8.$('dailyOut'));
 const n9=dhRun(r8,{ga:'14.2',slope:'128',scratch:'36',par:'36',holes:'9'});r8.set('gender','women','change');const n9w=txt(r8.$('dailyOut'));const pl=dhRun(r8,{ga:'+1.2',slope:'128',scratch:'71',par:'72'});
 ok('D8: regression DH 14/15, 9-hole 7/8, +1.2 → +2',a1.out==='14'&&a2==='15'&&n9.out==='7'&&n9w==='8'&&pl.out==='+2',[a1.out,a2,n9.out,n9w,pl.out].join('/'));
 ok('D8: DH → Stableford handoff link still follows the result',r8.$('sfNext').getAttribute('href')==='/stableford?dh=%2B2&holes=18',r8.$('sfNext').getAttribute('href'));}
// ================= /handicap-calculator =================
{const d=doc('handicap-calculator.html');const all=[...d.body.querySelectorAll('*')];const q=d.getElementById('hi-quick');
 ok('H1: quick answer served under the H1 with the differential formula and best 8 of 20',!!q&&all.indexOf(d.querySelector('h1'))<all.indexOf(q)&&all.indexOf(q)<all.indexOf(d.getElementById('entry'))&&txt(q).includes('(adjusted gross score − Scratch Rating − PCC) × 113 ÷ Slope')&&/best 8 Score Differentials from your last 20 rounds/.test(txt(q)));
 ok('H1: section 3 freshness line',txt(d.getElementById('hi-fresh'))==="Checked against Golf Australia's WHS reference guide (January 2026 edition, section 3). Updated December 2026.");
 const sec=d.getElementById('if-i-shoot');const rows=sec?[...sec.querySelectorAll('tbody tr')].map(r=>[...r.children].map(txt)):[];
 ok('H2: served section #if-i-shoot (the home link\'s anchor) with H2 "What is my handicap if I shoot 80, 90 or 100?"',!!sec&&txt(sec.querySelector('h2'))==='What is my handicap if I shoot 80, 90 or 100?');
 const WANT=[...(V23?[['70','+1.8','+1.8','+2']]:[]),['75','2.7','2.7','3'],['80','7.2','7.2','7'],['85','11.8','11.8','12'],['90','16.3','16.3','17'],['95','20.8','20.8','21'],['100','25.3','25.3','26'],['104','28.9','28.9','30'],['105','29.8','29.8','31'],['110','34.4','34.4','35'],['115','38.9','38.9','40'],['120','43.4','43.4','45']];
 ok('H2: the 11 rows (v23: 12, with 70) match exactly (Score | Differential | Handicap | DH men @ 72/125/72)',JSON.stringify(rows)===JSON.stringify(WANT),JSON.stringify(rows));
 ok('H2: intro states 72 / 125 / 72, PCC 0, and the "all the same score" caveat',/Scratch Rating 72, Slope 125 and Par 72 \(PCC 0\)/.test(txt(sec))&&/If your counting rounds were all the same score/.test(txt(sec)));
 ok('H2: link line: Daily Handicap, Stableford, Skins',JSON.stringify([...sec.querySelectorAll('.hi-shoot-links a')].map(a=>a.getAttribute('href')))==='["/daily-handicap","/stableford","/skins"]');
 const h=boot(path.join(SITE,'handicap-calculator.html'),{url:'https://golfcalculators.com/handicap-calculator'});const E=h.w.GCHandicap,dc=T.dhEngine();
 const live=WANT.map(([s])=>{const diff=E.diffOf({s:+s,cr:72,sl:125,pcc:0});const idx=E.calc(Array.from({length:20},()=>({s:+s,cr:72,sl:125,pcc:0}))).index;return [s,T.fmtGA(diff),T.fmtGA(idx),T.fmtDaily(dc(diff,125,72,72,'men',false).daily)];}); // v23: plus values (the 70 row) shown as +n, as the table does
 ok('H3: parity: the differential column = the live page\'s diffOf, Handicap = its calc() on 20 equal rounds, DH = dhCalc(diff, 125, 72, 72, men)',JSON.stringify(live)===JSON.stringify(rows),JSON.stringify(live));
 const vf=visFaq(d),lf=ldFaq(d);ok('H4: FAQ has 9 items (7 old + 2 new); JSON-LD = visible text',vf.length===9&&JSON.stringify(vf)===JSON.stringify(lf),vf.length+'');
 const A=Object.fromEntries(vf);ok('H4: "What is my handicap if I shoot 90?" says 16.3 / 25.3 / 7.2',/16\.3/.test(A['What is my handicap if I shoot 90?']||'')&&/25\.3/.test(A['What is my handicap if I shoot 90?'])&&/7\.2/.test(A['What is my handicap if I shoot 90?']));
 ok('H4: "Is the GA Handicap the same as a Daily Handicap?" links the DH calculator; the old Handicap Index answer is trimmed (no duplicate DH explanation)',/^No\. Your GA Handicap/.test(A['Is the GA Handicap the same as a Daily Handicap?']||'')&&!!d.querySelector('.gc-faq-item a[href="/daily-handicap"]')&&!/Use the Daily Handicap calculator/.test(A['Is a GA Handicap the same as a Handicap Index?']||''));
 const hr=mainHrefs(d);const miss=CALCS.filter(c=>c!=='/handicap-calculator'&&!hr.has(c));ok('H5: the body links to every other calculator URL (incl. 4bbb, wolf, las-vegas, nines, ambrose)',!miss.length,miss.join());
 const c3=E.calc([{s:85,cr:72,sl:113,pcc:0},{s:90,cr:72,sl:113,pcc:0},{s:95,cr:72,sl:113,pcc:0}]).index;ok('H5: regression: worked examples 16.9 and 13.1 still served',/<span data-ex="hi">16\.9<\/span>|16\.9/.test(rd('handicap-calculator.html'))&&/13\.1/.test(rd('handicap-calculator.html')));
 h.w.GCHandicapUI.loadExample&&h.w.GCHandicapUI.loadExample();}
// ================= /skins =================
{const s=rd('skins.html'),d=doc('skins.html');const body=d.body.cloneNode(true);body.querySelectorAll('script,style').forEach(e=>e.remove());const vis=norm(body.textContent);
 ok('S1: served visible text says "Course Handicap" ≥ 3 times',(vis.match(/Course Handicap/g)||[]).length>=3,(vis.match(/Course Handicap/g)||[]).length+'');
 ok('S1: served column header #hcp-col reads "Handicap"; hint served',txt(d.getElementById('hcp-col'))==='Handicap'&&txt(d.getElementById('hcp-hint'))==="Use each player's Course Handicap (US) or Daily Handicap (Australia). Plus handicaps: type +2.");
 ok('S1: no form label or column header reads only "Daily handicap"',![...d.querySelectorAll('label,#hcp-col,[aria-label]')].some(e=>/^(Player \d )?daily handicap$/i.test(norm(e.getAttribute('aria-label')||e.textContent))));
 const h=boot(path.join(SITE,'skins.html'),{url:'https://golfcalculators.com/skins'});await tick();
 const lab=i=>h.$('ph'+i).getAttribute('aria-label'),grp=i=>h.$('ph'+i).closest('.gc-stepper').getAttribute('aria-label');
 ok('S2: stepper labels "Player N handicap" and "Player N handicap (+ for plus)"',[0,1,2,3].every(i=>grp(i)===`Player ${i+1} handicap`&&lab(i)===`Player ${i+1} handicap (+ for plus)`),grp(0)+' / '+lab(0));
 h.$('btn-add')&&h.$('btn-add').click();await tick();const n=h.d.querySelectorAll('#players .sk-player').length;
 ok('S2: after adding a player via JS the new row is labelled the same way',lab(n-1)===`Player ${n} handicap (+ for plus)`&&grp(n-1)===`Player ${n} handicap`,lab(n-1));
 h.$('btn-less')&&h.$('btn-less').click();await tick();
 radio(h,'holes','front');await tick();ok('S1/S2: 9 holes → column "9-hole handicap" and labels "Player N 9-hole handicap (+ for plus)"',txt(h.$('hcp-col'))==='9-hole handicap'&&lab(0)==='Player 1 9-hole handicap (+ for plus)',txt(h.$('hcp-col'))+' / '+lab(0));
 const vf=visFaq(d),lf=ldFaq(d),A=Object.fromEntries(vf),L=Object.fromEntries(lf);const Q='How are handicap strokes given in net skins?';
 ok('S3: the net-skins FAQ says "Course Handicap (Daily Handicap in Australia)" in the visible text and the JSON-LD',/Course Handicap \(Daily Handicap in Australia\)/.test(A[Q]||'')&&/Course Handicap \(Daily Handicap in Australia\)/.test(L[Q]||''));
 ok('S3: /daily-handicap still linked in the body and in the "Need handicaps?" card',inMain(d,'.gc-learn a[href="/daily-handicap"]').length>=1&&[...d.querySelectorAll('main a[href="/daily-handicap"]')].some(a=>/Need handicaps\?/.test(txt(a))));
 ok('S3: body line "Playing net? Use each player\'s Course Handicap or Daily Handicap. In Australia, work out the Daily Handicap first…"',[...d.querySelectorAll('.gc-learn p')].some(p=>/^Playing net\? Use each player's Course Handicap or Daily Handicap\. In Australia, work out the Daily Handicap first/.test(txt(p))&&txt(p.querySelector('a[href="/daily-handicap"]'))==='work out the Daily Handicap'));
 const sk=h.w.GCSkins,st=sk.exampleState(),r=sk.compute(st);ok('S4: regression: skins Load example −75/−75/−35/+185',r.balances.join()==='-75,-75,-35,185');}
// ================= /ambrose-handicap-calculator =================
const AF=path.join(SITE,'ambrose-handicap-calculator.html'),AURL='https://golfcalculators.com/ambrose-handicap-calculator';
const amk=(url=AURL,opt={})=>boot(AF,{url,beforeParse(w){zip(w);if(opt.before)opt.before(w);},storage:opt.storage});
{const s=rd('ambrose-handicap-calculator.html'),d=doc('ambrose-handicap-calculator.html');
 ok('A1: canonical is the extensionless URL; og:url and og:image point at the Ambrose page',(d.querySelector('link[rel=canonical]')||{}).href==='https://golfcalculators.com/ambrose-handicap-calculator'&&/og:url" content="https:\/\/golfcalculators\.com\/ambrose-handicap-calculator"/.test(s)&&/og:image" content="https:\/\/golfcalculators\.com\/og\/ambrose-handicap-calculator\.png"/.test(s)&&!/name="robots"[^>]*noindex/.test(s));
 ok('A1: _redirects 301s /ambrose-handicap-calculator.html to the clean URL',/^\/ambrose-handicap-calculator\.html \/ambrose-handicap-calculator 301!$/m.test(rd('_redirects')));
 const png=fs.readFileSync(path.join(SITE,'og/ambrose-handicap-calculator.png'));ok('A1: OG image is a 1200×630 PNG under 300 KB',png.slice(0,8).toString('hex')==='89504e470d0a1a0a'&&png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<300*1024);
 ok('A1: og/twitter tags present',['og:title','og:description','og:image','og:url'].every(p=>d.querySelector(`meta[property="${p}"]`))&&['twitter:card','twitter:title','twitter:description','twitter:image'].every(p=>d.querySelector(`meta[name="${p}"]`)));
 // A2: engine verbatim + default
 const blk=x=>{const i=x.indexOf('var USGA = '),j=x.indexOf('window.GCScramble = {');return i<0||j<0?null:x.slice(i,x.indexOf('\n',j));};
 ok('A2: the engine block (USGA … window.GCScramble) is byte-identical to the scramble page (drift test)',!!blk(s)&&blk(s)===blk(rd('scramble-handicap-calculator.html')));
 const h=amk();ok('A2: default method is Ambrose (÷ 8 for 4)',h.d.querySelector('input[name=mode]:checked').value==='ambrose'&&/÷ 8/.test(txt(h.$('mode-help'))));
 const SC=boot(path.join(SITE,'scramble-handicap-calculator.html'),{url:'https://golfcalculators.com/scramble-handicap-calculator',beforeParse:zip}).w.GCScramble,AM=h.w.GCScramble;
 let seed=21,rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};let diff=0;
 for(let k=0;k<200;k++){const n=2+Math.floor(rnd()*3);const ps=Array.from({length:n},(_,i)=>({name:'P'+i,ch:Math.floor(rnd()*56)-2}));for(const dp of [0,1]){const a=AM.team(ps,'ambrose'),b=SC.team(ps,'ambrose');if(a.raw!==b.raw||AM.roundTo(a.raw,dp)!==SC.roundTo(b.raw,dp))diff++;}}
 ok('A2: parity: 200 random 2/3/4-player Daily Handicap sets give the scramble page\'s Ambrose result (whole and one decimal)',diff===0,diff+' differ');
 // A3 fixtures through the engine and the served examples
 const FX=[['a2',[12,19],31,'7.75','8','7.8'],['a3',[10,15,20],45,'7.5','8','7.5'],['a4',[10,15,28,38],91,'11.375','11','11.4'],['a4b',[6,14,22,27],69,'8.625','9','8.6']];
 for(const [id,hs,tot,raw,w,dp] of FX){const r=AM.team(hs.map((c,i)=>({name:'P'+i,ch:c})),'ambrose');const ex=k=>txt(d.querySelector(`[data-ex="${id}-${k}"]`));
   ok(`A3: ${id.toUpperCase()} ${hs.join(' + ')} = ${tot} ÷ ${2*hs.length} = ${raw} → ${w} / ${dp} (engine and served example)`,String(r.raw)===raw&&String(AM.roundTo(r.raw,0))===w&&AM.roundTo(r.raw,1).toFixed(1)===dp&&ex('total')===String(tot)&&ex('raw')===raw&&ex('team')===w&&ex('dp')===dp,`${r.raw} ${AM.roundTo(r.raw,0)} ${AM.roundTo(r.raw,1)} | ${ex('total')} ${ex('raw')} ${ex('team')} ${ex('dp')}`);}
 ok('A3: H2 "Ambrose handicap examples"; every data-ex on the page is one of the 16 checked values',txt(d.getElementById('amb-ex-h'))==='Ambrose handicap examples'&&d.querySelectorAll('[data-ex]').length===16);
 h.$('btn-example').click();ok('A3: Load example = 10/15/28/38 → 11.375 → 11 (the home tile sample)',txt(h.$('sc-raw'))==='11.375'&&txt(h.$('sc-out'))==='11',txt(h.$('sc-result')));
 radio(h,'round','1');ok('A3: one decimal: 11.4',txt(h.$('sc-out'))==='11.4');radio(h,'round','0');
 for(const [n,hs,w] of [[2,[12,19],'8'],[3,[10,15,20],'8']]){const x=amk();radio(x,'size',String(n));hs.forEach((v,i)=>x.set('ph'+i,String(v)));ok(`A3: typed into the page: ${n} players ${hs.join('/')} → ${w}`,txt(x.$('sc-out'))===w,txt(x.$('sc-result')));}
 // A4: % allowances match scramble
 {const x=amk(),y=boot(path.join(SITE,'scramble-handicap-calculator.html'),{url:'https://golfcalculators.com/scramble-handicap-calculator',beforeParse:zip});
  for(const z of [x,y]){[10,15,28,38].forEach((v,i)=>z.set('ph'+i,String(v)));radio(z,'mode','usga');}
  ok('A4: % allowances (25/20/15/10) give the same team handicap as the scramble page',txt(x.$('sc-out'))===txt(y.$('sc-out'))&&txt(x.$('sc-raw'))===txt(y.$('sc-raw')),txt(x.$('sc-result'))+' vs '+txt(y.$('sc-result')));
  y.w.GCScrambleUI.loadExample();ok('A4: scramble regression: Load example 13.65 → 14',txt(y.$('sc-raw'))==='13.65'&&txt(y.$('sc-out'))==='14');
  const code='1.'+Buffer.from(JSON.stringify({v:1,s:2,m:'ambrose',k:'ch',r:0,p:[['Me',5],['You',9]]})).toString('base64url');
  const v=boot(path.join(SITE,'scramble-handicap-calculator.html'),{url:'https://golfcalculators.com/scramble-handicap-calculator#r='+code,beforeParse:zip});await tick(60);
  ok('A4: an existing scramble Ambrose #r= link still opens on the scramble page',v.d.documentElement.classList.contains('sc-view')&&/Team handicap: 3\.5 → 4/.test(txt(v.$('sc-result'))),txt(v.$('sc-result')));}
 // A5
 const q=d.getElementById(V23?'am-quick':'amb-quick');const all=[...d.body.querySelectorAll('*')];
 ok('A5: quick answer served under the H1',!!q&&all.indexOf(d.querySelector('h1'))<all.indexOf(q)&&txt(q)===(V23?"Ambrose team handicap: add the players' Daily Handicaps and divide by 8 for a 4-person team, 6 for 3 players or 4 for 2 players. Golf Australia also allows 25/20/15/10% (4 players) or 35/15% (2 players).":"Ambrose team handicap = the players' Daily Handicaps added together ÷ 4 for a 2-person team, ÷ 6 for 3 and ÷ 8 for 4. Example: 10 + 15 + 28 + 38 = 91 ÷ 8 = 11.375, so 11."));
 const vf=visFaq(d),lf=ldFaq(d);ok('A5: about 6 FAQs; JSON-LD = visible text',vf.length>=5&&vf.length<=7&&JSON.stringify(vf)===JSON.stringify(lf),vf.length+'');
 const sents=t=>t.split(/(?<=[.?!])\s+/).map(norm).filter(x=>x.split(' ').length>=12);const scr=new Set(visFaq(doc('scramble-handicap-calculator.html')).flatMap(([,a])=>sents(a)));
 const dup=vf.flatMap(([,a])=>sents(a)).filter(x=>scr.has(x));ok('A5: no FAQ sentence of 12+ words identical to the scramble FAQ',!dup.length,dup.join(' | '));
 ok('A5: the GA guide citation reads section 10(A)',/section 10\(A\)/.test(Object.fromEntries(vf)['Does Golf Australia use ÷ 8 or percentages for Ambrose?']||'')&&/section 10\(A\)/.test(txt(d.getElementById('rules-source'))));
 // A6
 const hr=mainHrefs(d);ok('A6: links to /daily-handicap, /scramble-handicap-calculator, /4bbb-handicap-calculator, /stableford, /handicap-calculator',['/daily-handicap','/scramble-handicap-calculator','/4bbb-handicap-calculator','/stableford','/handicap-calculator'].every(x=>hr.has(x)));
 ok('A6: "work out each player\'s Daily Handicap first" links /daily-handicap',[...d.querySelectorAll('main a[href="/daily-handicap"]')].some(a=>txt(a)==="work out each player's Daily Handicap first"));
 const sd=doc('scramble-handicap-calculator.html');ok('A6: scramble has the served Ambrose line near the method picker',txt(sd.getElementById('amb-line'))==='Playing Ambrose in Australia? Use the Ambrose handicap calculator.'&&!!sd.querySelector('#amb-line a[href="/ambrose-handicap-calculator"]')&&sd.getElementById('mode-help').nextElementSibling===sd.getElementById('amb-line'));
 const sa=[...sd.querySelectorAll('.gc-faq-item')].filter(it=>/Ambrose/.test(txt(it)));ok('A6: every scramble FAQ that mentions Ambrose links to the Ambrose page',sa.length>=3&&sa.every(it=>it.querySelector('a[href="/ambrose-handicap-calculator"]')),sa.length+'');
 // A7: validation and states
 {const x=amk();x.set('ph0','abc');ok('A7: text in a Daily Handicap → inline error, no result',/enter a Daily Handicap like 14/.test(txt(x.$('err')))&&x.$('ph0').getAttribute('aria-invalid')==='true'&&!x.$('sc-result'));
  x.set('ph0','80');ok('A7: out of range (80) → inline error, no result',/up to 72/.test(txt(x.$('err')))&&!x.$('sc-result'));
  x.set('ph0','');[1,2,3].forEach(i=>x.set('ph'+i,'10'));ok('A7: a blank Daily Handicap → "Enter 1 more handicap", no result',/Enter 1 more handicap/.test(txt(x.$('hero')))&&!x.$('sc-result'));
  ok('A7: the team size picker only offers 2, 3 or 4 players',JSON.stringify([...x.d.querySelectorAll('input[name=size]')].map(r=>r.value))==='["2","3","4"]');
  for(const [lab,obj] of [['1 player',{v:1,s:1,m:'ambrose',k:'ch',r:0,p:[['a',10]]}],['5 players',{v:1,s:4,m:'ambrose',k:'ch',r:0,p:[['a',1],['b',2],['c',3],['d',4],['e',5]]}]]){
    const code='1.'+Buffer.from(JSON.stringify(obj)).toString('base64url');const v=amk(AURL+'#r='+code);await tick(40);
    ok(`A7: a ${lab} link → "can't be opened" error panel, no result`,v.d.documentElement.classList.contains('sc-err')&&/can’t be opened/.test(txt(v.$('sc-shared')))&&!v.$('sc-result'));
    const st=amk(AURL,{storage:{gc_ambrose_v1:JSON.stringify(obj)}});ok(`A7: a saved ${lab} team is ignored (fresh form, no result)`,!st.$('sc-result')&&st.$('ph0').value==='');}
  ok('A7: storage key gc_ambrose_v1, distinct from scramble\'s gc_scramble_v1',/var KEY = 'gc_ambrose_v1'/.test(s)&&(()=>{const y=amk();y.set('ph0','12');return y.w.localStorage.getItem('gc_ambrose_v1')!==null&&y.w.localStorage.getItem('gc_scramble_v1')===null;})());
  const code='1.'+Buffer.from(JSON.stringify({v:1,s:4,m:'ambrose',k:'ch',r:0,p:[['<img src=x onerror="window.pwned=1">'+'z'.repeat(30),10],['\u202Eevil<b>x</b>',15],['Casey',28],['Drew',38]]})).toString('base64url');
  const v=amk(AURL+'#r='+code);await tick(60);const ns=[...v.$('sc-break').querySelectorAll('.sc-n')];
  ok('A7: #r= view with a hostile name: read-only, names shown as text (no HTML), cut to 24, result 11',v.d.documentElement.classList.contains('sc-view')&&!v.w.pwned&&!v.$('sc-break').querySelector('.sc-n *')&&ns.some(n=>txt(n).startsWith('<img src=x')&&Array.from(txt(n)).length===24)&&txt(v.$('sc-out'))==='11');}
 // four 24-character names render without breaking the breakdown (overflow itself is measured in browser-checks)
 {const x=amk();['A','B','C','D'].forEach((c,i)=>{x.set('pn'+i,c.repeat(24));x.set('ph'+i,String(10+i));});ok('F7: four 24-character names are kept whole in the breakdown',[...x.$('sc-break').querySelectorAll('.sc-n')].every(n=>txt(n).length===24));}
 ok('A1: newsletter tool "ambrose" (card and footer) and GA tool "ambrose"; feedback ?from=ambrose-handicap-calculator',(s.match(/name="tool" value="ambrose"/g)||[]).length===2&&/gcTrack\(name, 'ambrose', item\)/.test(s)&&/\/feedback\?from=ambrose-handicap-calculator/.test(s));
 ok('A1: affiliates.json has an "ambrose" gear list',Array.isArray(JSON.parse(rd('affiliates.json')).tools.ambrose));}
// ================= Sitewide =================
{const bad=[],wrap=[];for(const n of HTML){const d=doc(n);const nav=[...d.querySelectorAll('nav.gc-nav a')].map(a=>txt(a)+'='+a.getAttribute('href')).join('|');
  if(nav!=='Skins=/skins|Stableford=/stableford|Daily Hcp=/daily-handicap|Handicap=/handicap-calculator')bad.push(n+': '+nav);}
 ok('L1: header nav on every page reads Skins | Stableford | Daily Hcp | Handicap (→ /handicap-calculator)',!bad.length,bad.join(' ; '));
 ok('L1: aria-current is on Handicap on /handicap-calculator only',[...doc('handicap-calculator.html').querySelectorAll('nav a[aria-current="page"]')].map(a=>a.getAttribute('href')).join()==='/handicap-calculator'&&HTML.filter(n=>n!=='handicap-calculator.html').every(n=>!doc(n).querySelector('nav a[aria-current="page"][href="/handicap-calculator"]')));}
{const d=doc('index.html');const all=[...d.body.querySelectorAll('*')];const strip=d.getElementById('lp-hcp');
 ok('L2: home "Handicaps" strip right after the lp-rules line, with the 3 links',!!strip&&d.getElementById('lp-rules').nextElementSibling===strip&&txt(strip.querySelector('h2'))==='Handicaps'&&JSON.stringify([...strip.querySelectorAll('a')].map(a=>[txt(a),a.getAttribute('href')]))===JSON.stringify([['Daily Handicap calculator & lookup chart →','/daily-handicap'],['GA Handicap calculator →','/handicap-calculator'],["Handicap by score: if I shoot 80, 90 or 100 →",'/handicap-calculator#if-i-shoot']]));
 ok('L2: the #if-i-shoot anchor exists on the HI page and is the H2 section',!!doc('handicap-calculator.html').querySelector('section#if-i-shoot > h2'));
 ok('L2: the skins hero is unchanged from 42b460f',d.getElementById('lp-cta').outerHTML===B.homeSkinsHeroCta&&txt(d.getElementById('lp-sample'))===B.homeSkinsHeroSampleText);
 const cards=[...d.querySelectorAll('.lp-cards a')];const i=cards.findIndex(a=>a.getAttribute('href')==='/ambrose-handicap-calculator');
 const V22T=fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'));ok('L3: 11 tiles in .lp-cards plus the Skins start card = 12 calculators (v22: 12 tiles, 13 calculators); Ambrose right after Scramble & Ambrose',cards.length===(V23?13:V22T?12:11)&&!!d.getElementById('lp-cta')&&i>0&&cards[i-1].getAttribute('href')==='/scramble-handicap-calculator');
 const a=cards[i];ok('L3: Ambrose tile copy and sample "Team handicap 11" (= AMB-4)',txt(a.querySelector('strong'))==='Ambrose Handicap →'&&txt(a.querySelector('span'))==='Team handicap for 2, 3 or 4: ÷ 4, ÷ 6 or ÷ 8.'&&txt(a.querySelector('.lp-eg'))==='Team handicap 11'&&!!a.querySelector('svg.lp-ic[width="32"][height="32"]'));
 ok('L3: no lone tile: at 2 columns the 11th tile spans the row (3/3/3/2 at ≥900px is checked in browser-checks)',/@media \(min-width:560px\) and \(max-width:899px\)\{\.lp-cards a:last-child:nth-child\(odd\)\{grid-column:1\/-1\}\}/.test(rd('index.html')));}
{const GAME=['skins','stableford','scramble-handicap-calculator','ambrose-handicap-calculator','match-play-handicap-calculator','4bbb-handicap-calculator','nassau-calculator','wolf-golf-calculator','las-vegas-golf-calculator','nines-calculator'];
 const miss=GAME.filter(p=>{const hr=mainHrefs(doc(p+'.html'));return !hr.has('/daily-handicap')||!hr.has('/handicap-calculator');});
 ok('L4: each of the 10 game pages links in the body (not the footer) to /daily-handicap and /handicap-calculator',!miss.length,miss.join());
 const C=require(path.join(SITE,'tools/seo/content.js'));const M={exports:B.contentKeys};
 const TRIP=/\n  <p class="gc-trip-link">[^\n]*<\/p>$/; // v22: the trip body link appended to the how text is the only allowed change
 const FS=/ Team handicaps: <a href="\/foursomes-handicap-calculator">foursomes &amp; greensomes calculator<\/a>\./; // v23: the one foursomes line on match play
 const unTrip=c=>c&&Object.assign({},c,{how:c.how.replace(TRIP,'').replace(FS,'')});
 const unV26=(k,c)=>k==='nines-calculator'&&c?JSON.parse(JSON.stringify(c).split(' and choose Course Handicap').join('')):c; // v26 A2.2: the only allowed Nines change
 const ch=['nassau-calculator','wolf-golf-calculator','las-vegas-golf-calculator','nines-calculator','match-play-handicap-calculator','4bbb-handicap-calculator','stableford'].filter(k=>JSON.stringify(unV26(k,unTrip(C[k])))!==JSON.stringify(unV26(k,unTrip(M.exports[k]))));
 ok('L4: content.js keys for nassau, wolf, las-vegas, nines, match-play, 4bbb and stableford unchanged from 42b460f (v22: apart from the appended trip body link)',!ch.length,ch.join());}
{const sm=rd('sitemap.xml');const urls=[...sm.matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>/g)].map(m=>[m[1],m[2]]);
 const NU=V23?17:fs.existsSync(path.join(SITE,'golf-trip-settle-up.html'))?16:15; // v23: 17 with the foursomes pageok('L5: sitemap.xml has exactly 15 URLs, including the Ambrose page (v22: 16 with the trip page)',urls.length===NU&&(sm.match(/<url>/g)||[]).length===NU&&urls.some(([u])=>u==='https://golfcalculators.com/ambrose-handicap-calculator'));
 const lm=Object.fromEntries(urls);const bad=[];
 for(const n of HTML){const d=doc(n);const can=(d.querySelector('link[rel=canonical]')||{}).href;const g=ld(d);if(!g)continue;
   const app=g['@graph']&&g['@graph'].find(x=>x['@type']==='WebApplication');if(app&&app.dateModified!==lm[can])bad.push(`${n}: ${app.dateModified} vs ${lm[can]}`);}
 ok('L6: WebApplication dateModified = that page\'s sitemap lastmod on every calculator',!bad.length,bad.join(' ; '));}
{const bad=[];for(const n of HTML){const s=rd(n);const blocks=[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];if(!blocks.length)continue;
  let g=null;try{g=JSON.parse(blocks[0][1]);}catch(e){bad.push(n+' parse');continue;}
  if(blocks.length!==1||!Array.isArray(g['@graph'])||(s.match(/"@graph"/g)||[]).length!==1)bad.push(n+' graph');
  if(/"(Review|AggregateRating|HowTo)"/.test(blocks[0][1]))bad.push(n+' forbidden type');
  const app=g['@graph']&&g['@graph'].find(x=>x['@type']==='WebApplication');
  if(n!=='index.html'){if(!app||app.isAccessibleForFree!==true||app.operatingSystem!=='Any'||app.browserRequirements!=='Requires JavaScript'||JSON.stringify(app.publisher)!=='{"@type":"Organization","name":"Golf Calculators","url":"https://golfcalculators.com/"}'||!/^\d{4}-\d\d-\d\d$/.test(app.dateModified||''))bad.push(n+' app');
   const bc=g['@graph'].find(x=>x['@type']==='BreadcrumbList');if(!bc||!bc.name||!/ breadcrumb$/.test(bc.name))bad.push(n+' breadcrumb');
   if(!g['@graph'].some(x=>x['@type']==='FAQPage'))bad.push(n+' faq');}}
 ok('L6: every JSON-LD block parses, one @graph each; WebApplication isAccessibleForFree, operatingSystem Any, browserRequirements, publisher, dateModified; named BreadcrumbList; FAQPage kept; no Review/AggregateRating/HowTo',!bad.length,bad.join(' ; '));}
// ================= Regressions (light anchors; the full sets run in their own suites) =================
{const h=boot(path.join(SITE,'stableford.html'),{url:'https://golfcalculators.com/stableford'});const E=h.w.GCStableford;
 ok('R1: Stableford engine still exported (31/41/37/26 run in stableford-v2)',!!E&&typeof E.compute==='function');
 const s=rd('match-play-handicap-calculator.html');ok('R2: match play AU copy says "section 10(B)"; no § in served HTML anywhere',/section 10\(B\)/.test(s)&&!HTML.some(n=>/§/.test(rd(n).replace(/<script[\s\S]*?<\/script>/g,''))));
 ok('R8: the social-scoring sentence is unchanged on every calculator footer',HTML.filter(n=>/gc-footer-social/.test(rd(n))).every(n=>txt(doc(n).querySelector('.gc-footer-social'))==='These tools are for social scoring, not for submitting an official handicap score.'));}
process.exitCode=report('v21-handicap-seo')?1:0;
})();
