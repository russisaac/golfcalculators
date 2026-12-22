// v22 §4 copy guard (no copy work in v22; PO checked production 10 Dec 16:55 AEDT): "Scratch Rating" and "section 3(H)"
// stay, no "§" anywhere, no bare "Scratch" outside the accepted Daily Handicap meta/OG/Twitter/JSON-LD descriptions
// ("Scratch − Par", PO exemption), and the Daily Handicap title, meta, H1 and FAQ are held (tests/baseline/v22-dh-hold.json).
const {SITE,ok,report,path,fs}=require('../lib/harness');
const pages=fs.readdirSync(SITE).filter(f=>f.endsWith('.html')).sort();
const rd=f=>fs.readFileSync(path.join(SITE,f),'utf8');
ok('pages found',pages.length>=15,pages.length+' pages');
const sect=pages.filter(f=>rd(f).includes('\u00a7'));
ok('no "§" in any built page (visible text or HTML)',!sect.length,sect.join());
const EXEMPT=[/<meta name="description" content="[^"]*">/g,/<meta property="og:description" content="[^"]*">/g,/<meta name="twitter:description" content="[^"]*">/g,/"description": "[^"]*"/g];
const bare=[];for(const f of pages){let s=rd(f);if(f==='daily-handicap.html')for(const re of EXEMPT)s=s.replace(re,'');
  // "Scratch and Slope Ratings" (Handicap Index page) is the full term for both ratings, not a bare "Scratch"
  const re=/Scratch(?! Rating)(?! and Slope Rating)/g;let m;while((m=re.exec(s)))bare.push(f+': …'+s.slice(Math.max(0,m.index-40),m.index+30).replace(/\s+/g,' ')+'…');}
ok('no bare "Scratch" outside the Daily Handicap meta/OG/Twitter/JSON-LD descriptions',!bare.length,bare.join(' | '));
for(const [f,min] of [['daily-handicap.html',1],['handicap-calculator.html',1],['4bbb-handicap-calculator.html',1],['match-play-handicap-calculator.html',1],['index.html',1]])
  ok(`"Scratch Rating" still on ${f}`,(rd(f).match(/Scratch Rating/g)||[]).length>=min,String((rd(f).match(/Scratch Rating/g)||[]).length));
for(const f of ['daily-handicap.html','stableford.html','index.html'])ok(`"section 3(H)" still on ${f}`,rd(f).includes('section 3(H)'));
// Daily Handicap copy hold (PO, until ~16 Dec data): title, meta, H1 and FAQ exactly as live on main 576eb91
const hold=JSON.parse(fs.readFileSync(path.join(__dirname,'../baseline/v22-dh-hold.json'),'utf8')),dh=rd('daily-handicap.html');
const cur={title:(dh.match(/<title>([^<]*)<\/title>/)||[])[1],meta:(dh.match(/<meta name="description" content="([^"]*)">/)||[])[1],h1:(dh.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1],
  faq:[...dh.matchAll(/"@type": "Question",\s*"name": "([^"]*)",\s*"acceptedAnswer": \{\s*"@type": "Answer",\s*"text": "([^"]*)"/g)].map(m=>[m[1],m[2]])};
for(const k of ['title','meta','h1'])ok(`Daily Handicap ${k} held (unchanged)`,cur[k]===hold[k],cur[k]);
if(!fs.existsSync(path.join(SITE,'foursomes-handicap-calculator.html')))ok('Daily Handicap FAQ held (same questions and answers)',JSON.stringify(cur.faq)===JSON.stringify(hold.faq)&&hold.faq.length>0,cur.faq.length+' Q&As');
else{ // v23 item 2B lifts the FAQ hold (title, meta and H1 stay held, test 2.4): the lookup question replaces PCC and the chart-finding answer says free and printable; every other Q&A unchanged
  const Q=x=>x[0],changed=['Does PCC change my Daily Handicap?','What is the Consistency Factor?',,'How do I look up my Daily Handicap?',"Where do I find my club's Daily Handicap lookup chart?"];
  const same=hold.faq.filter(x=>!changed.includes(Q(x))).every(x=>cur.faq.some(y=>y[0]===x[0]&&y[1]===x[1]));
  ok('Daily Handicap FAQ (v23 2B): "How do I look up my Daily Handicap?" added in place of the PCC question, 14 Q&As, the rest unchanged',cur.faq.some(x=>x[0]==='How do I look up my Daily Handicap?')&&!cur.faq.some(x=>/PCC change/.test(x[0]))&&cur.faq.length===14&&same&&/free, printable chart/.test((cur.faq.find(x=>/Where do I find my club/.test(x[0]))||[])[1]||''),cur.faq.length+' Q&As');}
process.exitCode=report('v22-copy-guard')?1:0;
