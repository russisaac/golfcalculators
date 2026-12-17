// usage: node lib/lh.js <url> <out.json>  -> prints a one-line JSON summary
const {execFileSync}=require('child_process');const fs=require('fs');
const [url,out]=process.argv.slice(2);
const CHROME=process.env.CHROME_PATH||'/usr/bin/google-chrome';
execFileSync(process.execPath,[require.resolve('lighthouse/cli/index.js'),url,'--only-categories=performance,accessibility,best-practices,seo','--form-factor=mobile','--chrome-flags=--headless=new --no-sandbox','--output=json','--output-path='+out,'--quiet','--blocked-url-patterns=*/.netlify/scripts/*'].concat(process.env.LH_SHIFTS?['--save-assets']:[]),{env:{...process.env,CHROME_PATH:CHROME},stdio:'inherit'});
const r=JSON.parse(fs.readFileSync(out,'utf8'));if(r.runtimeError)throw new Error(url+': '+r.runtimeError.message);const c=r.categories;
const s={url,perf:Math.round(c.performance.score*100),a11y:Math.round(c.accessibility.score*100),bp:Math.round(c['best-practices'].score*100),seo:Math.round(c.seo.score*100),
 lcpMs:Math.round(r.audits['largest-contentful-paint'].numericValue),cls:+r.audits['cumulative-layout-shift'].numericValue.toFixed(3),LCP:r.audits['largest-contentful-paint'].displayValue,FCP:r.audits['first-contentful-paint'].displayValue,CLS:r.audits['cumulative-layout-shift'].displayValue,TBT:r.audits['total-blocking-time'].displayValue,bytes:r.audits['total-byte-weight'].displayValue};
const fails=[];for(const k of Object.keys(c))for(const a of c[k].auditRefs){const au=r.audits[a.id];if(a.weight>0&&au.score!==null&&au.score<1)fails.push(`${k}:${a.id}(${au.score})`);}
s.fails=fails;
// v22 §5: when CLS is not 0 (the Skins x5 CI flake), log the layout-shift sources into the artifact: Lighthouse's
// layout-shifts audit (node selector, snippet, score, causes) and, with LH_SHIFTS=1 (--save-assets), each LayoutShift
// trace event's impacted nodes with the previous and current rect. Never loosens a gate; report only.
if(s.cls>0){const it=((r.audits['layout-shifts']||{}).details||{}).items||[];
  s.shifts=it.map(x=>({score:+(x.score||0).toFixed(4),node:x.node&&(x.node.selector||x.node.nodeLabel),snippet:x.node&&x.node.snippet,rect:x.node&&x.node.boundingRect,causes:((x.subItems||{}).items||[]).map(y=>y.cause)}));
  try{const base=out.replace(/\.json$/,''),tf=[base+'-0.trace.json',base+'.trace.json'].find(f=>fs.existsSync(f));
    if(tf){const tr=JSON.parse(fs.readFileSync(tf,'utf8'));const ev=(tr.traceEvents||tr).filter(e=>e.name==='LayoutShift'&&e.args&&e.args.data);
      s.traceShifts=ev.map(e=>({score:+(e.args.data.score||0).toFixed(4),hadRecentInput:!!e.args.data.had_recent_input,nodes:(e.args.data.impacted_nodes||[]).map(n=>({node_id:n.node_id,prev:n.old_rect,cur:n.new_rect}))}));}}catch(e){s.traceShiftsError=String(e.message||e);}
  // v23 item 4: the gate value is the CLS definition: only layout shifts WITHOUT hadRecentInput count. Lighthouse's metric
  // already excludes them; when the trace is saved (LH_SHIFTS=1, the x5 gate) we recompute it from the trace so the gate never
  // depends on that: s.clsGate = sum of the scores of trace shifts with had_recent_input false.
  if(s.traceShifts)s.clsGate=+s.traceShifts.filter(x=>!x.hadRecentInput).reduce((a,x)=>a+x.score,0).toFixed(4);
  fs.writeFileSync(out.replace(/\.json$/,'')+'.shifts.json',JSON.stringify({url,cls:s.cls,shifts:s.shifts,traceShifts:s.traceShifts||null},null,1));}
if(process.env.LH_SHIFTS&&!(s.cls>0))for(const f of ['-0.trace.json','-0.devtoolslog.json'])try{fs.unlinkSync(out.replace(/\.json$/,'')+f);}catch(e){} // keep the trace only when it explains a shift
if(s.clsGate===undefined)s.clsGate=s.cls; // no shift, or no trace: Lighthouse's own CLS (already input-excluded)
console.log(JSON.stringify(s));
