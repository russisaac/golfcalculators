// v14 item 3 (netlify.toml, its own commit; needs Russ's OK): branch deploys and Deploy Previews send
// X-Robots-Tag: noindex, nofollow; production stays indexable. Netlify cannot scope [[headers]] by context, so the two
// contexts' build commands write a _headers file; production has no build command and no _headers in the repo.
const {SITE,ok,report,path,fs}=require('../lib/harness');
const {execFileSync}=require('child_process');const os=require('os');
const toml=fs.readFileSync(path.join(SITE,'netlify.toml'),'utf8');
const sect=name=>{const m=toml.match(new RegExp('^\\['+name.replace(/[.\-]/g,'\\$&')+'\\]\\s*\\n([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))','m'));return m?m[1]:null;};
const cmd=s=>{const m=s&&s.match(/^\s*command\s*=\s*"((?:[^"\\]|\\.)*)"\s*$/m);return m?JSON.parse('"'+m[1]+'"'):null;};
for(const c of ['context.deploy-preview','context.branch-deploy']){const s=sect(c),k=cmd(s);
  ok(`netlify.toml: [${c}] exists with a build command`,!!k,k||'');
  let out='';try{const d=fs.mkdtempSync(path.join(os.tmpdir(),'v14h-'));execFileSync('sh',['-c',k],{cwd:d});out=fs.readFileSync(path.join(d,'_headers'),'utf8');}catch(e){out='ERR '+e.message;}
  ok(`[${c}]: the command writes _headers "/*" → X-Robots-Tag: noindex, nofollow`,/^\/\*\n\s+X-Robots-Tag: noindex, nofollow\n$/.test(out),JSON.stringify(out));}
ok('production: no [context.production], [build] command stays empty, publish "."',!sect('context.production')&&/^\[build\]\s*\n\s*publish = "\."\s*\n\s*command = ""/m.test(toml));
ok('production: no X-Robots-Tag in any global [[headers]] and no _headers file in the repo',!/^\[\[headers\]\][\s\S]*X-Robots-Tag/m.test(toml.replace(/\[context\.[\s\S]*/,''))&&!fs.existsSync(path.join(SITE,'_headers')));
const pages=fs.readdirSync(SITE).filter(n=>n.endsWith('.html'));
const noidx=pages.filter(n=>/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(fs.readFileSync(path.join(SITE,n),'utf8')));
ok('production pages ship no noindex meta (only feedback-thanks, a post-submit page that was noindex before v14)',JSON.stringify(noidx)==='["feedback-thanks.html"]',noidx.join());
const sm=fs.readFileSync(path.join(SITE,'sitemap.xml'),'utf8');
ok('every sitemap page is free of a robots noindex meta',[...sm.matchAll(/<loc>https:\/\/golfcalculators\.com(\/[^<]*)<\/loc>/g)].map(m=>m[1]==='/'?'index.html':m[1].slice(1)+'.html').every(n=>fs.existsSync(path.join(SITE,n))&&!noidx.includes(n)));
process.exitCode=report('v14-noindex')?1:0;
