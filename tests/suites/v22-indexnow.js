// v22 §3 IndexNow: the key file at the site root, not in the sitemap, not blocked by robots.txt, and tools/indexnow.sh
// (PO-run after publish) builds the right JSON body in --dry-run. Nothing here talks to the network.
const {SITE,ok,report,path,fs}=require('../lib/harness');const {execFileSync}=require('child_process');
const keys=fs.readdirSync(SITE).filter(f=>/^[0-9a-f]{32}\.txt$/.test(f));
ok('exactly one IndexNow key file (<32 hex>.txt) at the site root',keys.length===1,keys.join());
const kf=keys[0]||'',key=kf.replace(/\.txt$/,''),body=kf?fs.readFileSync(path.join(SITE,kf),'utf8'):'';
ok('key file content equals its file name (no other bytes)',body===key&&/^[0-9a-f]{32}$/.test(body),JSON.stringify(body));
const sm=fs.readFileSync(path.join(SITE,'sitemap.xml'),'utf8');
ok('key file is not in sitemap.xml',!!kf&&!sm.includes(kf)&&!sm.includes(key));
const rb=fs.readFileSync(path.join(SITE,'robots.txt'),'utf8');
const dis=rb.split('\n').filter(l=>/^\s*disallow\s*:/i.test(l)).map(l=>l.split(':').slice(1).join(':').trim()).filter(Boolean);
ok('robots.txt has no Disallow covering the key file',!dis.some(d=>('/'+kf).startsWith(d.replace(/\*.*$/,''))),dis.join(' ')||'no Disallow lines');
const red=fs.readFileSync(path.join(SITE,'_redirects'),'utf8');ok('_redirects does not touch the key file',!red.includes(key));
const toml=fs.readFileSync(path.join(SITE,'netlify.toml'),'utf8');ok('netlify.toml does not hide *.txt or the root (static .txt serves as text/plain)',!/from\s*=\s*"\/\*\.txt"/.test(toml)&&!toml.includes(key));
const sh=path.join(SITE,'tools/indexnow.sh');ok('tools/indexnow.sh exists and is executable',fs.existsSync(sh)&&(fs.statSync(sh).mode&0o111)!==0);
let out='';try{out=execFileSync('bash',[sh,'--dry-run','/skins','https://golfcalculators.com/golf-trip-settle-up'],{encoding:'utf8',env:{...process.env,PATH:process.env.PATH}});}catch(e){out='ERR '+e.message;}
const lines=out.trim().split('\n');let j=null;try{j=JSON.parse(lines[lines.length-1]);}catch(e){}
ok('indexnow.sh --dry-run says nothing is sent',/dry run: nothing sent/.test(lines[0]||''),lines[0]);
ok('indexnow.sh --dry-run prints the JSON body for 2 sample URLs',!!j&&j.host==='golfcalculators.com'&&j.key===key&&j.keyLocation==='https://golfcalculators.com/'+kf&&JSON.stringify(j.urlList)==='["https://golfcalculators.com/skins","https://golfcalculators.com/golf-trip-settle-up"]',out.trim());
let bad='';try{execFileSync('bash',[sh,'--dry-run','https://example.com/x'],{encoding:'utf8',stdio:'pipe'});bad='accepted';}catch(e){bad='rejected';}
ok('indexnow.sh rejects a URL on another host',bad==='rejected');
const src=fs.readFileSync(sh,'utf8');
ok('indexnow.sh posts only to https://api.indexnow.org/indexnow, and only without --dry-run',/ENDPOINT="https:\/\/api\.indexnow\.org\/indexnow"/.test(src)&&/if \[ \$DRY -eq 1 \]; then .*exit 0; fi/.test(src)&&(src.match(/curl /g)||[]).length===1);
process.exitCode=report('v22-indexnow')?1:0;
