// v22 §4: Las Vegas / Nines returning visitors paint their saved setup layout before the page script runs (CLS 0; the
// layout-shift lists are gated in lib/browser-checks.js). Here: the head script marks the saved state, render() applies the
// same state with [hidden] and drops the marker, a shared #r= link and a cold visit get no marker.
const {SITE,boot,ok,report,path}=require('../lib/harness');
const LV=path.join(SITE,'las-vegas-golf-calculator.html'),NN=path.join(SITE,'nines-calculator.html');
const lvSaved=JSON.stringify({v:1,nm:['','','',''],hl:18,st:5,fl:1,cp:0,ro:0,net:1,hc:[0,0,0,0],si:[...Array(18).keys()].map(i=>i+1),cur:1,scr:'setup'});
const nnSaved=JSON.stringify({v:1,md:'split6',n:4,nm:['','','',''],hl:18,st:5,net:1,hc:[0,0,0,0],si:[...Array(18).keys()].map(i=>i+1),cur:1,scr:'setup'});
const {JSDOM}=require('jsdom'),fs=require('fs');
// the head marker script runs on its own here (in the page it runs before <main> is parsed); the full page then boots normally
const headScript=file=>{const m=fs.readFileSync(file,'utf8').match(/<script>(if \(\/\^#r=\/\.test\(location\.hash\)\)[^<]*)<\/script>/);return m?m[1]:'';};
const seen=(file,url,storage)=>{const d=new JSDOM('<!doctype html><html><head></head><body></body></html>',{url,runScripts:'outside-only'});for(const k in storage)d.window.localStorage.setItem(k,storage[k]);
  let at;try{d.window.eval(headScript(file));at=d.window.document.documentElement.className;}catch(e){at='EXC '+e.message;}return {h:boot(file,{url,storage}),at};};
{const {h,at}=seen(LV,'https://golfcalculators.com/las-vegas-golf-calculator',{gc_vegas_v1:lvSaved});
 ok('Las Vegas saved Net round: html has lv-pre-net when the setup is parsed (before the page script)',/\blv-pre-net\b/.test(at||''),at);
 ok('Las Vegas: render() applied Net (steppers and help shown) and dropped lv-pre-net',!h.d.documentElement.classList.contains('lv-pre-net')&&[...h.d.querySelectorAll('.lv-hc')].every(x=>!x.hidden)&&!h.$('hc-help').hidden);
 const src=h.d.documentElement.outerHTML;ok('Las Vegas CSS: html.lv-pre-net shows .lv-hc and #hc-help over main [hidden]',/html\.lv-pre-net main \.lv-hc\[hidden\]\{display:inline-flex!important\}/.test(src)&&/html\.lv-pre-net main #hc-help\[hidden\]\{display:block!important\}/.test(src));}
{const {at}=seen(LV,'https://golfcalculators.com/las-vegas-golf-calculator',{});ok('Las Vegas cold visit: no pre-state marker',!/lv-pre/.test(at||''),at);}
{const {at}=seen(LV,'https://golfcalculators.com/las-vegas-golf-calculator#r=1.x',{gc_vegas_v1:lvSaved});ok('Las Vegas shared #r= link: viewer marker only, no pre-state marker',/lv-view/.test(at||'')&&!/lv-pre/.test(at||''),at);}
{const {at}=seen(LV,'https://golfcalculators.com/las-vegas-golf-calculator',{gc_vegas_v1:'{bad json'});ok('Las Vegas corrupt storage: no marker, no exception',!/lv-pre/.test(at||''),at);}
{const {h,at}=seen(NN,'https://golfcalculators.com/nines-calculator',{gc_nines_v1:nnSaved});
 ok('Nines saved 4-player Net round: html has nn-pre-net and nn-pre-n4 before the page script',/\bnn-pre-net\b/.test(at||'')&&/\bnn-pre-n4\b/.test(at||''),at);
 ok('Nines: render() shows row 4, steppers, help and "Stroke index (net)", and drops the markers',!/nn-pre/.test(h.d.documentElement.className)&&!h.$('row3').hidden&&!h.$('hc-help').hidden&&!h.$('more').hidden&&[...h.d.querySelectorAll('.nn-hc')].every(x=>!x.hidden));}
{const {at}=seen(NN,'https://golfcalculators.com/nines-calculator',{});ok('Nines cold visit: no pre-state marker',!/nn-pre/.test(at||''),at);}
process.exitCode=report('v22-returning')?1:0;
