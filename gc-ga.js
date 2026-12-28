/* gc-ga.js: golfcalculators.com Google Analytics 4 (G-DH32H3GWKE), v9 P6, Nov 2026. Inlined verbatim into every page
   as <script data-src="/gc-ga.js">; tests/run fails if a copy drifts from this file.
   - Loads only on the production hostnames (golfcalculators.com, www.): previews, drafts and localhost send nothing.
   - page_location is always origin + path + the utm_* parameters only: never the #fragment (shared result links
     carry names and scores in #r=) and never other query values (such as a handicap passed back with ?dh=).
   - Anonymous events, each with one parameter, the tool ("skins", "stableford", "handicap", "daily-handicap", or "site"
     for a page that is not a calculator): round_settled, result_shared, shared_link_opened, start_own_from_viewer,
     hi_calculate (v10: a Handicap Index was worked out; never the scores, differentials or the index itself),
     dh_calculate (v11: a Daily Handicap was worked out; never the handicap, ratings or result), email_signup and
     email_dismiss (v11: never the email address). affiliate_click (v11) adds one more parameter, item: the gear id
     from affiliates.json (lowercase letters, digits and hyphens only), and (v12) store: "au" or "us", the Amazon store
     the link went to. The tool may also be "scramble" (v12).
     scramble_calculate (v12: a scramble or Ambrose team handicap was worked out) carries one parameter only, mode:
     "usga", "ambrose" or "custom"; never the tool, names, handicaps or the team handicap.
     v13: the tool may also be "matchplay" or "nassau". matchplay_calculate (match play strokes were worked out) carries
     one parameter only, format: "singles", "fourball-match", "foursomes" or "fourball-stroke"; nassau_settle (a Nassau
     was settled) carries one parameter only, format: "1v1" or "2v2". Never names, handicaps, scores or money.
     v16: the tool may also be "wolf". wolf_settle (a Wolf round was settled; never the Load example) carries one
     parameter only, players: "3", "4" or "5". Never names, handicaps, scores or money.
     v17: dh_chart_generated (a Daily Handicap lookup chart was made by the user, tool "daily-handicap"; never from an
     opened share link or the example) carries {tool} only, like every standard event. Never slope, ratings or handicaps.
     v19: the tool may also be "vegas" or "nines". vegas_settle (a Las Vegas round was settled; never the Load example)
     carries one parameter only, players: "4". nines_settle (a Nines or Split Sixes round was settled; never the Load
     example) carries two parameters only, mode: "nines" or "split6", and players: "3" or "4" (Nines is 3 players only).
     Never names, handicaps, scores or money.
     v20: the tool may also be "fourbbb". fourbbb_calculate (4BBB allowances were worked out after a user edit; once per
     page load; never the Load example, an opened share link or a restore with no edit) carries one parameter only,
     players: "4". Never names, handicaps, ratings or the allowances.
     v21: the tool may also be "ambrose" (the Ambrose page). It uses the scramble page's event names and parameters
     (scramble_calculate with mode, plus tool "ambrose" so it can be told from the scramble page; result_shared,
     shared_link_opened, start_own_from_viewer); scramble_calculate never fires on Load example or a #r= link.
     v22: the tool may also be "trip" (Golf Trip Settle-Up). trip_settled (a trip was settled with at least one
     payment; once per distinct trip; never the example or an opened #t= link) and trip_shared carry {tool} only, and
     only with tool "trip". trip_game_added carries one parameter only, item: "skins", "nassau", "wolf", "vegas",
     "nines" or "manual" (the kind of bet result added). Never names, amounts, the trip or the URL fragment.
     v23: foursomes_calculate (the Foursomes page shows a team handicap) carries one parameter only, mode: "stroke" or
     "match"; the page's other events and affiliate_click use tool "foursomes".
     Anything else is dropped. */
/* v24: gear_view and newsletter_view ({tool} only) are sent once per page load when the gear block or a
   newsletter form is at least half visible (IntersectionObserver, threshold 0.5). Production hostnames only. */
(function () {
  var ID = 'G-DH32H3GWKE', ON = location.hostname === 'golfcalculators.com' || location.hostname === 'www.golfcalculators.com';
  var EVENTS = ['round_settled', 'result_shared', 'shared_link_opened', 'start_own_from_viewer', 'hi_calculate', 'dh_calculate', 'email_signup', 'email_dismiss', 'affiliate_click', 'scramble_calculate', 'matchplay_calculate', 'nassau_settle', 'wolf_settle', 'dh_chart_generated', 'vegas_settle', 'nines_settle', 'fourbbb_calculate', 'trip_settled', 'trip_shared', 'foursomes_calculate', 'gear_view', 'newsletter_view', 'course_saved'],
    TOOLS = ['skins', 'stableford', 'handicap', 'daily-handicap', 'scramble', 'matchplay', 'nassau', 'wolf', 'vegas', 'nines', 'fourbbb', 'ambrose', 'trip', 'foursomes', 'site'], ITEM = /^[a-z][a-z0-9-]{0,31}$/, MODES = ['usga', 'ambrose', 'custom'], STORES = ['au', 'us'],
    FORMATS = { matchplay_calculate: ['matchplay', ['singles', 'fourball-match', 'foursomes', 'fourball-stroke']], nassau_settle: ['nassau', ['1v1', '2v2']] },
    PLAYERS = { wolf_settle: ['wolf', ['3', '4', '5']], vegas_settle: ['vegas', ['4']], fourbbb_calculate: ['fourbbb', ['4']] };
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  function pageLocation() {
    var keep = (location.search || '').replace(/^\?/, '').split('&').filter(function (kv) { return /^utm_(source|medium|campaign|term|content)=[A-Za-z0-9_.-]*$/.test(kv); });
    return location.origin + location.pathname + (keep.length ? '?' + keep.join('&') : '');
  }
  if (ON) {
    window.gtag = gtag;
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
    gtag('js', new Date());
    gtag('config', ID, { page_location: pageLocation() });
    var reset = function () { gtag('set', { page_location: pageLocation() }); };
    addEventListener('popstate', reset);
    addEventListener('hashchange', reset);
  }
  window.gcTrack = function (name, tool, item, store) {
    if (name === 'scramble_calculate') { // v12: {mode} only
      if (!ON || (tool !== 'scramble' && tool !== 'ambrose') || MODES.indexOf(item) < 0) return false;
      gtag('event', name, tool === 'ambrose' ? { mode: item, tool: 'ambrose' } : { mode: item }); // v21: the Ambrose page adds {tool} so the two pages can be told apart
      return true;
    }
    if (Object.prototype.hasOwnProperty.call(FORMATS, name)) { // v13: {format} only
      var F = FORMATS[name];
      if (!ON || tool !== F[0] || typeof item !== 'string' || F[1].indexOf(item) < 0) return false;
      gtag('event', name, { format: item });
      return true;
    }
    if (Object.prototype.hasOwnProperty.call(PLAYERS, name)) { // v16: {players} only
      var P = PLAYERS[name];
      if (!ON || tool !== P[0] || typeof item !== 'string' || P[1].indexOf(item) < 0) return false;
      gtag('event', name, { players: item });
      return true;
    }
    if (name === 'nines_settle') { // v19: {mode, players} only; Nines is 3 players, Split Sixes 3 or 4
      if (!ON || tool !== 'nines' || !((item === 'nines' && store === '3') || (item === 'split6' && (store === '3' || store === '4')))) return false;
      gtag('event', name, { mode: item, players: store });
      return true;
    }
    if (name === 'trip_game_added') { // v22: {item} only, the kind of bet result
      if (!ON || tool !== 'trip' || ['skins', 'nassau', 'wolf', 'vegas', 'nines', 'manual'].indexOf(item) < 0) return false;
      gtag('event', name, { item: item });
      return true;
    }
    if (name === 'foursomes_calculate') { // v23: {mode} only, "stroke" or "match"; never handicaps or names
      if (!ON || tool !== 'foursomes' || ['stroke', 'match'].indexOf(item) < 0) return false;
      gtag('event', name, { mode: item });
      return true;
    }
    if (/^trip_/.test(name) && tool !== 'trip') return false; // v22: trip events come from the trip page only
    if (!ON || EVENTS.indexOf(name) < 0 || TOOLS.indexOf(tool) < 0) return false;
    var p = { tool: tool };
    if (name === 'affiliate_click') { if (typeof item !== 'string' || !ITEM.test(item) || STORES.indexOf(store) < 0) return false; p.item = item; p.store = store; }
    gtag('event', name, p);
    return true;
  };
  // v24 (Analytics Upgrade A, approved by Russ 21 Dec 2026): funnel visibility. gear_view when #gc-gear with rendered links is at least
  // half in view, newsletter_view when a newsletter form (the result card or the footer form) is; each at most once per page load,
  // {tool} only (the form's tool, or the gear link's data-tool). Production hostnames only; no-op without IntersectionObserver.
  (function () {
    if (!ON || typeof IntersectionObserver !== 'function') return;
    var sent = {}, gear = null, io = null, mo = null; // gear is looked up in start(): this script runs in <head>
    var toolOf = function (form) { var t = form && form.querySelector('input[name="tool"]'), v = t ? t.value : 'site'; return TOOLS.indexOf(v) < 0 ? 'site' : v; };
    var gearReady = function () { return !!gear && !gear.hidden && gear.querySelectorAll('a[data-aff]').length > 0; };
    var gearTool = function () { var a = gear.querySelector('a[data-tool]'), v = gear.getAttribute('data-tool') || (a && a.getAttribute('data-tool')); if (TOOLS.indexOf(v) >= 0) return v;
      var f = document.querySelector('form.gc-nl-form'); return toolOf(f); };
    var fire = function (name, tool) { if (sent[name]) return; sent[name] = true; window.gcTrack(name, tool); };
    var watchGear = function () { if (sent.gear_view || !gearReady()) return; if (mo) { mo.disconnect(); mo = null; } io.observe(gear); };
    var start = function () {
      gear = document.getElementById('gc-gear');
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || e.intersectionRatio < 0.5) return;
          var t = e.target;
          if (t === gear) { if (gearReady()) { fire('gear_view', gearTool()); io.unobserve(gear); } }
          else { fire('newsletter_view', toolOf(t)); io.unobserve(t); }
        });
      }, { threshold: 0.5 });
      [].forEach.call(document.querySelectorAll('form.gc-nl-form'), function (f) { io.observe(f); });
      if (gear && !gearReady() && typeof MutationObserver === 'function') { // a result-gated block: start watching once it has links
        mo = new MutationObserver(watchGear); mo.observe(gear, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
        if (gear.parentNode) mo.observe(gear.parentNode, { childList: true });
      }
      watchGear();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
})();
