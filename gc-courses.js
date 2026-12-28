/* gc-courses.js: golfcalculators.com "Your courses" (v1, Nov 2026). Inlined verbatim into skins.html and
   stableford.html as <script data-src="/gc-courses.js">; tests/run fails if a copy drifts from this file.
   Saved course cards live in this browser's localStorage only (key gc_courses_v1, shared by both tools), by
   course name and tee. No server, nothing is sent anywhere. A saved card is only replaced when the golfer says
   so ("Update saved course?"); today's edits change today's round only. */
(function () {
  var KEY = 'gc_courses_v1', MAX = 20;
  function str(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n); }
  function clean(c) { // whitelist rebuild of one card; null if it is not a usable card
    if (!c || typeof c !== 'object') return null;
    var name = str(c.name, 40), holes = +c.holes === 9 ? 9 : 18;
    if (!name) return null;
    var nums = function (a, lo, hi) { return Array.isArray(a) && a.length === holes && a.every(function (x) { return +x === Math.round(+x) && +x >= lo && +x <= hi; }) ? a.map(Number) : null; };
    var par = nums(c.par, 3, 6), si = nums(c.si, 1, holes);
    if (!par || !si) return null;
    return { name: name, tee: str(c.tee, 20), holes: holes, par: par, si: si };
  }
  function key(c) { return str(c && c.name, 40).toLowerCase() + '|' + str(c && c.tee, 20).toLowerCase(); }
  function label(c) { return str(c.name, 40) + (str(c.tee, 20) ? ' \u00b7 ' + str(c.tee, 20) : ''); }
  function list() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(a)) return []; var seen = {}, out = [];
      a.forEach(function (x) { var c = clean(x); if (c && !seen[key(c)]) { seen[key(c)] = 1; out.push(c); } }); return out; } catch (e) { return []; }
  }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, MAX))); return true; } catch (e) { return false; } }
  function find(c) { var k = key(c), a = list(); for (var i = 0; i < a.length; i++) if (key(a[i]) === k) return a[i]; return null; }
  function put(c) { var x = clean(c); if (!x) return null; var k = key(x); write([x].concat(list().filter(function (y) { return key(y) !== k; }))); return x; }
  function remove(k) { var a = list(), b = a.filter(function (y) { return key(y) !== k; }); write(b); return a.length !== b.length; }
  function diff(a, b) { // holes whose par or SI differ (1-based); null if the cards are not comparable
    if (!a || !b || +a.holes !== +b.holes) return null; var out = [];
    for (var i = 0; i < a.par.length; i++) if (+a.par[i] !== +b.par[i] || +a.si[i] !== +b.si[i]) out.push(i + 1);
    return out;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  // "Your courses" list: one tap fills the card (data-cuse=<index in list()>), a delete asks first (data-cdel, then
  // data-cdel-yes / data-cdel-no). Course names are escaped (they are typed by the golfer).
  function listHtml(cards, asking, use) { // use: data attribute for the fill button (default "cuse"); a custom one has no delete
    var ua = use || 'cuse';
    return '<ul class="gc-courses">' + cards.map(function (c, i) {
      var l = esc(label(c));
      if (asking === key(c)) return '<li class="gc-courses-ask"><span id="cdq' + i + '">Delete <b>' + l + '</b> from Your courses?</span>' +
        '<span class="gc-courses-yn" role="group" aria-labelledby="cdq' + i + '"><button type="button" class="gc-btn gc-btn-secondary" data-cdel-yes="' + i + '">Delete</button><button type="button" class="gc-btn gc-btn-ghost" data-cdel-no="' + i + '">Keep</button></span></li>';
      return '<li><button type="button" class="gc-btn gc-btn-secondary gc-courses-use" data-' + ua + '="' + i + '"><b>' + l + '</b> <span>' + c.holes + ' holes · par ' + par(c) + '</span></button>' +
        (use ? '' : '<button type="button" class="gc-btn gc-btn-ghost gc-courses-del" data-cdel="' + i + '" aria-label="Delete ' + l + ' from Your courses">✕</button>') + '</li>';
    }).join('') + '</ul>';
  }
  function par(c) { return c.par.reduce(function (s, x) { return s + x; }, 0); }
  window.GCCourses = { KEY: KEY, clean: clean, key: key, label: label, list: list, find: find, put: put, remove: remove, diff: diff, par: par, listHtml: listHtml, esc: esc };
})();
/* v26: "Your courses" on the other Net games (Nines/Split Sixes, Wolf, Las Vegas, Nassau, 4BBB, Match Play).
   Same rules as Skins/Stableford: localStorage only, one tap fills par/SI, today's edits never overwrite the saved
   card, "Update saved course?" at the end, delete a course. Saving a new card or accepting the update fires
   course_saved once through gcTrack with the tool only (never the course name, tee, pars or stroke indexes). */
(function () {
  var G = window.GCCourses; if (!G) return;
  var TOOLS = { '/skins': 'skins', '/stableford': 'stableford', '/nines-calculator': 'nines', '/wolf-golf-calculator': 'wolf',
    '/las-vegas-golf-calculator': 'vegas', '/nassau-calculator': 'nassau', '/4bbb-handicap-calculator': 'fourbbb', '/match-play-handicap-calculator': 'matchplay' };
  function pageTool() { var p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/skins'; if (p === '/index') p = '/'; return TOOLS[p] || null; }
  G.saved = function (tool) { var t = tool || pageTool(); try { if (t && typeof window.gcTrack === 'function') window.gcTrack('course_saved', t); } catch (e) {} };
  var put0 = G.put;
  G.put = function (c) { var x = put0(c); if (x) G.saved(); return x; }; // every save of a card (new, updated, Stableford auto-save) goes through put

  // Generic picker + end-of-round prompt for pages that call GCCourses.attach(adapter).
  // adapter: { tool, id, holes(): 9|18, si(): [18], setSi(a18), par: null | { kind:'holes', get(h), set(h,v) } | { kind:'total', set(n) },
  //            net(): bool (picker only shown for Net), ended(): bool, view(): bool, rerender() }
  G.attach = function (A) {
    var MK = 'gc_course_pick_' + A.id, M = { name: '', tee: '', nine: 'front', ask: null };
    try { var m0 = JSON.parse(localStorage.getItem(MK) || 'null'); if (m0 && typeof m0 === 'object') { M.name = G.clean({ name: m0.name, tee: m0.tee, holes: 18, par: [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4], si: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18] }) ? String(m0.name).slice(0, 40) : ''; M.tee = typeof m0.tee === 'string' ? m0.tee.slice(0, 20) : ''; M.nine = m0.nine === 'back' ? 'back' : 'front'; M.ask = typeof m0.ask === 'string' ? m0.ask : null; } } catch (e) {}
    function msave() { try { localStorage.setItem(MK, JSON.stringify(M)); } catch (e) {} }
    var askDel = null, nine = function () { return A.holes() === 9; }, off = function () { return nine() && M.nine === 'back' ? 9 : 0; };
    var anchor = document.getElementById('si-cue') || document.getElementById('more');
    if (!anchor || !anchor.parentNode) return null;
    var box = document.createElement('div'); box.id = 'gcc-box'; box.className = 'gc-gcc';
    box.innerHTML = '<div id="gcc-saved-wrap" style="margin-top:var(--s3)" hidden><h3 class="gc-label" id="gcc-saved-l">Your courses</h3><div id="gcc-saved" role="group" aria-labelledby="gcc-saved-l"></div></div>' +
      '<div class="gcc-names" style="margin-top:var(--s3);display:grid;grid-template-columns:1fr 7.5em;gap:var(--s2)"><div><label class="gc-label" for="gcc-name">Course name <span class="gc-muted" style="font-weight:400">(optional)</span></label><input class="gc-input" id="gcc-name" type="text" inputmode="text" autocomplete="off" autocapitalize="words" maxlength="40" placeholder="e.g. Royal Pines"></div>' +
      '<div><label class="gc-label" for="gcc-tee">Tee</label><input class="gc-input" id="gcc-tee" type="text" inputmode="text" autocomplete="off" autocapitalize="words" maxlength="20" placeholder="e.g. Blue"></div></div>' +
      '<div id="gcc-nine-wrap" style="margin-top:var(--s2)" hidden><span class="gc-label" id="gcc-nine-l">Nine played</span><div class="gc-seg" role="radiogroup" aria-labelledby="gcc-nine-l"><label><input type="radio" name="gcc-nine" value="front"><span>Front 9</span></label><label><input type="radio" name="gcc-nine" value="back"><span>Back 9</span></label></div></div>' +
      '<p class="gc-muted" id="gcc-help" style="margin-top:var(--s2)">Pick a saved course and the stroke index' + (A.par ? ' and par' : '') + ' fill in with one tap. Name the course and you can save the card at the end. Stored on this device only.</p>';
    anchor.parentNode.insertBefore(box, anchor);
    var ask = document.createElement('div'); ask.id = 'course-ask'; ask.className = 'gc-card gc-ask'; ask.style.marginTop = 'var(--s3)'; ask.hidden = true;
    var res = document.getElementById('result') || document.getElementById('play');
    if (A.askHost) res = document.getElementById(A.askHost) || res;
    if (res && res.parentNode) { if (A.askInside) res.appendChild(ask); else res.parentNode.insertBefore(ask, res.nextSibling); }
    var $ = function (id) { return document.getElementById(id); };
    function cards() { return G.list().filter(function (c) { return c.holes === 18; }); }
    function cur() { // today's card as an 18-hole card: the holes played map onto the front or back nine
      var si = A.si().map(Number), par = [], i;
      for (i = 0; i < 18; i++) par.push(4);
      var saved = M.name ? G.find({ name: M.name, tee: M.tee }) : null;
      if (saved) { par = saved.par.slice(); si = saved.si.slice(); }
      var n = nine() ? 9 : 18, o = off(), today = A.si().map(Number);
      for (i = 0; i < n; i++) { si[o + i] = today[i]; if (A.par && A.par.kind === 'holes') par[o + i] = +A.par.get(i + 1) || 4; }
      if (!saved && nine()) { for (i = 0; i < 9; i++) si[9 - o + i] = i + 1; } // the other nine is unknown: default
      return { name: M.name.trim(), tee: M.tee.trim(), holes: 18, par: par, si: si, saved: saved };
    }
    function use(c) {
      var n = nine() ? 9 : 18, o = off(), si = A.si().slice(), i;
      if (nine()) { for (i = 0; i < 9; i++) si[i] = c.si[o + i]; } // the nine's own stroke indexes, exactly as on the saved card
      else for (i = 0; i < 18; i++) si[i] = c.si[i];
      A.setSi(si);
      if (A.par && A.par.kind === 'holes') for (i = 0; i < n; i++) A.par.set(i + 1, c.par[o + i]);
      if (A.par && A.par.kind === 'total') A.par.set(c.par.reduce(function (s, x) { return s + x; }, 0));
      M.name = c.name; M.tee = c.tee; M.ask = null; msave(); A.rerender();
    }
    function uniq(a) { var s = {}; for (var i = 0; i < a.length; i++) { if (s[a[i]]) return false; s[a[i]] = 1; } return true; }
    function askState() {
      if (A.view() || !M.name.trim() || !A.ended()) return null;
      var c = cur(), n = nine() ? 9 : 18, o = off();
      if (!uniq(c.si.slice(o, o + n))) return null;
      var sig = JSON.stringify([G.key(c), c.par, c.si, n, o]);
      if (M.ask === sig) return null;
      if (!c.saved) return nine() ? null : (uniq(c.si) ? { kind: 'new', sig: sig } : null); // a new card needs all 18 holes
      var d = (G.diff(c.saved, c) || []).filter(function (h) { return h > o && h <= o + n; });
      if (d.length && !uniq(c.si)) return null;
      return d.length ? { kind: 'update', sig: sig, holes: d } : null;
    }
    function renderAsk() {
      var a = askState(); ask.hidden = !a; if (!a) { ask.innerHTML = ''; return; }
      var l = G.esc(G.label({ name: M.name, tee: M.tee }));
      ask.innerHTML = a.kind === 'update'
        ? '<h2 id="cask-h">Update saved course?</h2><p>Today\u2019s card for <b>' + l + '</b> differs from your saved one on hole' + (a.holes.length > 1 ? 's ' : ' ') + a.holes.join(', ') + '. Your saved card stays as it is unless you update it.</p>' +
          '<div class="gc-ask-btns" role="group" aria-labelledby="cask-h"><button type="button" class="gc-btn gc-btn-primary" id="gcc-yes">Update saved course</button><button type="button" class="gc-btn gc-btn-secondary" id="gcc-no">Keep saved card</button></div>'
        : '<h2 id="cask-h">Save this course?</h2><p>Save <b>' + l + '</b> to Your courses, so next time par and stroke index fill in with one tap. Stored on this device only.</p>' +
          '<div class="gc-ask-btns" role="group" aria-labelledby="cask-h"><button type="button" class="gc-btn gc-btn-primary" id="gcc-yes">Save course</button><button type="button" class="gc-btn gc-btn-secondary" id="gcc-no">Not now</button></div>';
      ask.setAttribute('data-sig', a.sig); ask.setAttribute('data-holes', a.holes ? a.holes.join(',') : '');
    }
    function answer(yes) {
      var c = cur();
      if (yes) { var hs = (ask.getAttribute('data-holes') || '').split(',').filter(Boolean).map(Number);
        if (c.saved && hs.length) { hs.forEach(function (h) { c.saved.par[h - 1] = c.par[h - 1]; c.saved.si[h - 1] = c.si[h - 1]; }); G.put(c.saved); }
        else G.put({ name: c.name, tee: c.tee, holes: 18, par: c.par, si: c.si }); }
      M.ask = ask.getAttribute('data-sig'); msave(); render();
    }
    function render() {
      var show = !A.view() && A.net(), list = cards();
      box.hidden = !show;
      $('gcc-saved-wrap').hidden = !list.length;
      $('gcc-saved').innerHTML = G.listHtml(list, askDel);
      if (document.activeElement !== $('gcc-name')) $('gcc-name').value = M.name;
      if (document.activeElement !== $('gcc-tee')) $('gcc-tee').value = M.tee;
      $('gcc-nine-wrap').hidden = !nine();
      [].forEach.call(box.querySelectorAll('input[name=gcc-nine]'), function (r) { r.checked = r.value === M.nine; });
      renderAsk();
    }
    box.addEventListener('input', function (e) { if (e.target.id === 'gcc-name') { M.name = e.target.value.slice(0, 40); msave(); renderAsk(); } else if (e.target.id === 'gcc-tee') { M.tee = e.target.value.slice(0, 20); msave(); renderAsk(); } });
    box.addEventListener('change', function (e) { if (e.target.name === 'gcc-nine') { M.nine = e.target.value === 'back' ? 'back' : 'front'; msave(); } });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'gcc-yes') { answer(true); return; }
      if (b.id === 'gcc-no') { answer(false); return; }
      if (!box.contains(b)) return;
      var list = cards();
      if (b.hasAttribute('data-cuse')) { var cu = list[+b.getAttribute('data-cuse')]; askDel = null; if (cu) use(cu); return; }
      if (b.hasAttribute('data-cdel')) { var cd = list[+b.getAttribute('data-cdel')]; if (cd) { askDel = G.key(cd); render(); var y = box.querySelector('[data-cdel-yes]'); if (y) y.focus(); } return; }
      if (b.hasAttribute('data-cdel-yes')) { var cy = list[+b.getAttribute('data-cdel-yes')]; askDel = null; if (cy) G.remove(G.key(cy)); render(); $('gcc-name').focus(); return; }
      if (b.hasAttribute('data-cdel-no')) { askDel = null; render(); return; }
    });
    render();
    return { render: render, meta: function () { return M; } };
  };
})();
