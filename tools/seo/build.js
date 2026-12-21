#!/usr/bin/env node
// Writes P3 search content into the static HTML (run from anywhere; no dependencies):
//  - <title>, meta description, og:title/og:description, twitter:title/description and og/twitter image alt from
//    tools/og-images/pages.json (one source, so they stay in sync);
//  - on skins/stableford/daily-handicap: the "How it's calculated" section, rules source,
//    body links and visible FAQ (optionally with one link per answer) from content.js between <!-- seo:content:start/end -->, and
//    one JSON-LD @graph (WebApplication, FAQPage from the same FAQ strings, BreadcrumbList)
//    between <!-- seo:jsonld:start/end -->. No ratings or reviews.
// usage: node tools/seo/build.js [--check]   (--check: exit 1 if any page would change)
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');
const pages=require('../og-images/pages.json');const C=require('./content.js');const T=require('../tables/tables.js'); // v21: served lookup tables
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const escText=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const between=(s,tag,body,ns='seo')=>{const a=`<!-- ${ns}:${tag}:start -->`,b=`<!-- ${ns}:${tag}:end -->`;const i=s.indexOf(a),j=s.indexOf(b);if(i<0||j<i)throw new Error('missing markers '+tag);return s.slice(0,i+a.length)+body+s.slice(j);};
const setMeta=(s,re,val,label)=>{if(!re.test(s))throw new Error('missing '+label);return s.replace(re,(m,p1,_v,p3)=>p1+esc(val)+p3);};
// An FAQ entry may be [question, answer, {text, href}]: the first occurrence of `text` in the
// visible answer becomes a link; JSON-LD keeps the same plain text.
const faqAnswer=(a,ln)=>{if(!ln)return escText(a);const i=a.indexOf(ln.text);if(i<0)throw new Error('FAQ link text not in answer: '+ln.text);
  return escText(a.slice(0,i))+`<a href="${esc(ln.href)}">${escText(ln.text)}</a>`+escText(a.slice(i+ln.text.length));};
// v21: WebApplication dateModified = the page's sitemap lastmod: the Sydney date of the last commit that touched the file
// whose subject doesn't start "inline sync:" (today if the file has uncommitted changes), as prs/v15-sitemap.py and
// tests/suites/v12-anchors.js work it out. Without git, the page keeps the date it already has.
const {execFileSync}=require('child_process');
const sydToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function lastmod(file,cur){try{const env={...process.env,TZ:'Australia/Sydney'},g=(...a)=>execFileSync('git',a,{cwd:ROOT,env,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  if(g('status','--porcelain','--',file))return sydToday();
  // v22: on a shallow clone (depth 1) git attributes every file to the boundary commit, so its date is not the page's real change: keep the served date
  if(g('rev-parse','--is-shallow-repository')==='true')return cur||sydToday();
  // v24: a commit counts only if it changed the page's own content. A commit whose subject starts "inline sync:" is skipped, and so is
  // so is a v23 API-pushed commit "v23 (n/12): ..." that only refreshed the inlined shared copies (<script/style data-src=...>).
  // Older releases counted shared-copy refreshes (e.g. privacy, v22 d46bfcf, lastmod 2026-12-10), so only the v23 push is skipped
  // and every untouched page keeps its served dateModified.
  const strip=t=>t.replace(/(<(script|style)\b[^>]*\bdata-src="[^"]+"[^>]*>)[\s\S]*?(<\/\2>)/g,'$1$3');
  const show=rev=>{try{return execFileSync('git',['show',rev+':'+file],{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','ignore']});}catch(e){return null;}};
  const log=g('log','--format=%H\t%cd\t%s','--date=format-local:%Y-%m-%d','--',file).split('\n').map(l=>l.split('\t')).filter(([h])=>h);
  for(const [h,d,sub] of log){
    if(String(sub).startsWith('inline sync:'))continue;
    const now=show(h),prev=show(h+'^');
    if(/^v23 \(\d+\/12\)/.test(String(sub))&&now!==null&&prev!==null&&strip(now)===strip(prev))continue; // v23 API push re-inlined shared copies only
    return d;}
  return cur||(log.length?log[log.length-1][1]:sydToday());}catch(e){return cur||sydToday();}}
const GEAR={'daily-handicap':'daily-handicap','handicap-calculator':'handicap','ambrose-handicap-calculator':'ambrose','foursomes-handicap-calculator':'foursomes'};
function gearHtml(tool){const A=JSON.parse(fs.readFileSync(path.join(ROOT,'affiliates.json'),'utf8')),R=A.region,by={};A.items.forEach(it=>by[it.id]=it);
  const list=((A.tools||{})[tool]||[]).map(id=>by[id]).filter(it=>it&&/^https:\/\//.test((it.url||{})[R]||'')&&/^[a-z][a-z0-9-]{0,31}$/.test(it.id)).slice(0,3);
  if(!list.length)throw new Error('no gear items for '+tool);
  return '\n  <h2>Gear for this game</h2>\n  <ul class="gc-gear-list">'+list.map(it=>`<li><a href="${esc(it.url[R])}" target="_blank" rel="sponsored nofollow noopener" data-aff="${esc(it.id)}" data-tool="${esc(tool)}" data-store="${esc(R)}"><strong>${escText(it.label)} \u2197</strong><span>${escText(it.note||'')}</span></a></li>`).join('')+'</ul>\n  <p class="gc-gear-disc">'+escText(A.disclosure||'We may earn a commission from links on this page.')+'</p>\n';}
const PUBLISHER={'@type':'Organization','name':'Golf Calculators','url':'https://golfcalculators.com/'};
let changed=0;
for(const p of pages){
  const f=path.join(ROOT,p.file);let s=fs.readFileSync(f,'utf8');const before=s;
  s=s.replace(/<title>[^<]*<\/title>/,`<title>${escText(p.ogTitle)}</title>`);
  s=setMeta(s,/(<meta name="description" content=")([^"]*)(">)/,p.ogDescription,'description');
  s=setMeta(s,/(<meta property="og:title" content=")([^"]*)(">)/,p.ogTitle,'og:title');
  s=setMeta(s,/(<meta property="og:description" content=")([^"]*)(">)/,p.ogDescription,'og:description');
  s=setMeta(s,/(<meta name="twitter:title" content=")([^"]*)(">)/,p.ogTitle,'twitter:title');
  s=setMeta(s,/(<meta name="twitter:description" content=")([^"]*)(">)/,p.ogDescription,'twitter:description');
  s=setMeta(s,/(<meta property="og:image:alt" content=")([^"]*)(">)/,p.alt,'og:image:alt');
  s=setMeta(s,/(<meta name="twitter:image:alt" content=")([^"]*)(">)/,p.alt,'twitter:image:alt');
  const c=C[p.page];
  if(c){
    const faqHtml=`\n  <h2 id="faq-h">Frequently asked questions</h2>\n`+c.faq.map(([q,a,ln])=>`  <div class="gc-faq-item"><h3>${escText(q)}</h3><p>${faqAnswer(a,ln)}</p></div>`).join('\n')+'\n';
    s=between(s,'content',c.how+'\n'+faqHtml);
    const lang=(s.match(/<html lang="([^"]+)"/)||[])[1]||'en'; // v11: JSON-LD inLanguage = the page's own html lang
    const dm=lastmod(p.file,(s.match(/"dateModified": "(\d{4}-\d{2}-\d{2})"/)||[])[1]);
    const ld={'@context':'https://schema.org','@graph':[
      {'@type':'WebApplication','@id':p.url+'#app','name':c.name,'url':p.url,'description':p.ogDescription,'applicationCategory':c.category||'SportsApplication','operatingSystem':'Any','browserRequirements':'Requires JavaScript','isAccessibleForFree':true,'offers':{'@type':'Offer','price':0,'priceCurrency':'AUD'},'publisher':PUBLISHER,'dateModified':dm,'inLanguage':lang},
      {'@type':'FAQPage','@id':p.url+'#faq','url':p.url,'inLanguage':lang,'mainEntity':c.faq.map(([q,a])=>({'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}}))},
      {'@type':'BreadcrumbList','@id':p.url+'#breadcrumb','name':c.name+' breadcrumb','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':'https://golfcalculators.com/'},{'@type':'ListItem','position':2,'name':c.name,'item':p.url}]}]};
    s=between(s,'jsonld',`\n<script type="application/ld+json">\n${JSON.stringify(ld,null,1).replace(/</g,'\\u003c')}\n</script>\n`);
  }
  // v21: the served Daily Handicap chart and the "if I shoot" table, rows generated from the pages' own functions
  if(p.page==='daily-handicap'&&s.includes('<!-- dh:table:start -->'))s=between(s,'table',T.dhTbody(),'dh');
  if(p.page==='handicap-calculator'&&s.includes('<!-- hi:table:start -->'))s=between(s,'table',T.hiTbody(),'hi');
  // v23 item 3: the served "Gear for this game" block on the reference pages, from affiliates.json (default region links;
  // gc-grow.js swaps each link's store on load). The same markup gc-grow.js draws, so a result never needs a second block.
  if(GEAR[p.page]&&s.includes('<!-- gear:static:start -->'))s=between(s,'static',gearHtml(GEAR[p.page]),'gear');
  if(s!==before){changed++;if(!process.argv.includes('--check'))fs.writeFileSync(f,s);console.log((process.argv.includes('--check')?'would update ':'updated ')+p.file);}
}
if(process.argv.includes('--check')&&changed){console.error('pages are out of date: run node tools/seo/build.js');process.exit(1);}
console.log(changed?`${changed} page(s) ${process.argv.includes('--check')?'stale':'written'}`:'all pages up to date');
