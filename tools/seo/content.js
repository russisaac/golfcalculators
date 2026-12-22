// P3 search-depth content for the three tool pages: worked examples, rules sources,
// body links and FAQs. build.js writes it into each page's static HTML (visible FAQ and
// the JSON-LD FAQPage come from the same strings, so they always match).
// Numbers inside data-ex="..." are checked against the page's own calculator code by
// tests/suites/worked-examples.js.
const GA_PDF = 'https://static.golf.com.au/clubs/1000/uploads/resources/whs%20reference%20guide%20for%20australian%20administrators%20(1-1-2026).pdf';
const GA_CITE = `Golf Australia, <a href="${GA_PDF}" rel="noopener"><cite>WHS Official reference guide for Australian administrators, Operational Guidance &amp; Supporting Regulations</cite></a>, Edition January 2026`;
const RULE21 = 'https://www.randa.org/en/rog/the-rules-of-golf/rule-21';
const CP5 = 'https://www.randa.org/en/rog/committee-procedures/5';

module.exports = {
  GA_PDF,
  skins: {
    name: 'Golf Skins Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Skins has no governing rulebook, so this calculator uses the common club format. Each hole is worth one skin and the lowest score wins it outright. If the lowest score is tied, the skin carries to the next hole. Each skin is worth the stake from every other player.</p>
  <h3>Worked example</h3>
  <p>Four players play for $5 a skin, net, with full handicaps and carryovers on. Their handicaps (Course or Daily Handicap) are Alex <span data-ex="play-0">0</span>, Blake <span data-ex="play-1">4</span>, Casey <span data-ex="play-2">8</span> and Drew <span data-ex="play-3">12</span>. Strokes go by stroke index (SI), so Drew gets one stroke on SI 1–12, Casey on SI 1–8 and Blake on SI 1–4.</p>
  <ul class="gc-learn-list">
    <li>Hole 1 (par 4, SI 5): the nets are Alex <span data-ex="h1-net-0">4</span>, Blake <span data-ex="h1-net-1">5</span>, Casey <span data-ex="h1-net-2">3</span> and Drew <span data-ex="h1-net-3">4</span>. Casey wins <span data-ex="h1-value">1</span> skin.</li>
    <li>Holes 2–4: two or more players tie for the low net on each, so <span data-ex="h5-carry">3</span> skins carry.</li>
    <li>Hole 5 (par 4, SI 9) is the carryover hole. Drew scores <span data-ex="h5-gross-3">3</span>, gets a stroke and nets <span data-ex="h5-net-3">2</span>, the only low net. He wins <span data-ex="h5-value">4</span> skins: hole 5 plus the 3 carried.</li>
  </ul>
  <p>After 18 holes Casey has <span data-ex="skins-2">2</span> skins and Drew <span data-ex="skins-3">13</span>. <span data-ex="left">3</span> skins are still carried after the last hole, so nobody wins them. Each balance is $5 × (4 × the player's skins − <span data-ex="total">15</span> skins won):</p>
  <p class="gc-learn-result">Alex <span data-ex="bal-0">−$75.00</span> · Blake <span data-ex="bal-1">−$75.00</span> · Casey <span data-ex="bal-2">−$35.00</span> · Drew <span data-ex="bal-3">+$185.00</span></p>
  <p>Alex pays Drew <span data-ex="pay-0">$75.00</span>, Blake pays Drew <span data-ex="pay-1">$75.00</span> and Casey pays Drew <span data-ex="pay-2">$35.00</span>. Tap <strong>Load example</strong> at the top to see every hole.</p>
  <p class="gc-learn-src" id="rules-source">Rules source: no governing body publishes skins rules, so this is the common club format. As with any competition, your group decides before the round how tied holes and leftover skins are settled (<a href="${CP5}" rel="noopener">R&amp;A Rules of Golf, Committee Procedures 5A(6)</a>).</p>
  <h2 id="skins-who-pays-who">Skins: who pays who?</h2>
  <p>Skins settles between the players themselves, with no pot and no banker. Every skin a player wins is paid for by each of the other players, so in a four-ball a single skin collects the stake three times. The calculator turns that into one balance per player: the stake × (the number of players × your skins − the total skins won). A positive balance is money to collect, a negative balance is money to pay, and all the balances add up to $0.</p>
  <p>Working out who pays who comes next. The biggest debtor pays the biggest winner, then the next, until every balance is cleared, so the group makes as few payments as possible. In the example above Drew is the only winner, so Alex, Blake and Casey each make one payment to Drew and nobody else has to move any money.</p>
  <h3>Worked example: one skin changes every payment</h3>
  <p>In the same round, 3 skins are still carrying after the 18th, so nobody wins them. Now imagine Alex had won the 18th outright. He would collect all 3 carried skins and the totals become Alex 3, Blake 0, Casey 2 and Drew 13, which is 18 skins won.</p>
  <ul class="gc-learn-list">
    <li>Alex: $5 × (4 × 3 − 18) = −$30.00</li>
    <li>Blake: $5 × (4 × 0 − 18) = −$90.00</li>
    <li>Casey: $5 × (4 × 2 − 18) = −$50.00</li>
    <li>Drew: $5 × (4 × 13 − 18) = +$170.00</li>
  </ul>
  <p>Blake pays Drew $90.00, Casey pays Drew $50.00 and Alex pays Drew $30.00. The balances still add up to $0 and every skin has an owner. Alex lost less because three of the skins are now his, even though he still finishes behind Drew.</p>
  <p>Two things change the answer. Switching carryovers off means a tied hole is simply dead, so fewer skins are won and the balances shrink. Changing the stake scales every payment by the same amount. The calculator recalculates the settle-up the moment you change either one. To share the result, use <strong>Share result</strong> or <strong>Copy link</strong> and the group sees the same payments.</p>
  <p>Playing net? Use each player's Course Handicap or Daily Handicap. In Australia, <a href="/daily-handicap">work out the Daily Handicap</a> first, then <a href="/stableford">count Stableford points from the same round</a>.</p>`,
    faq: [
      ['How do carryovers work in a skins game?', 'If two or more players tie for the lowest score on a hole, nobody wins that skin and it carries to the next hole, which is then worth two skins. Carries keep adding up until one player wins a hole outright. You can switch carryovers off under More options.'],
      ['Should we play net or gross skins?', 'Gross skins compare actual strokes, which suits players of similar ability. Net skins take handicap strokes off first, by stroke index, so higher handicaps can win holes. Off the low gives each player the difference between their handicap and the lowest in the group. Agree on one before you tee off.'],
      ['What happens to skins still carried after the 18th?', 'Your group decides before the round. Common choices are that nobody wins them, or that a playoff, such as a chip-off or an extra hole, decides who takes them all. Both are under More options, and the calculator asks for the playoff winner when one is needed.'],
      ['How much should a skin be worth?', 'Whatever your group agrees. Remember that each skin is paid by every other player: at $5 a skin in a four-ball, winning one skin collects $15. Small stakes keep it social, and the calculator handles any amount.'],
      ['How are skins payouts split?', 'Each player\'s balance is the stake × (number of players × their skins − total skins won), so the balances always add up to $0. The calculator then lists who pays whom, matching the biggest debts with the biggest winnings so the group needs only a few payments.'],
      ['How are handicap strokes given in net skins?', 'Each player gets a stroke where the stroke index is at or below their Course Handicap (Daily Handicap in Australia), and two on the hardest holes above 18. Plus handicaps give strokes back from index 18. For 9 holes, use each player\'s 9-hole Course or Daily Handicap (in Australia, from the Daily Handicap calculator), not half the 18-hole one.', {text:'Daily Handicap calculator', href:'/daily-handicap'}],
      ['Pot or pay each other?', 'Paying each other is the classic way: every skin is worth the stake from each of the other players. With a pot, everyone puts in an equal share of the skins won × the stake, and each winner takes the stake for every skin. Pot amounts are smaller: a quarter of pay-each-other in a four-ball. Choose under More options.'],
      ['Can players on different tees play skins together?', 'Yes. Each player gets shots by their own tee\'s stroke index, and a hole is decided on net score against each player\'s own par, so a net 6 on a par 5 ties a net 5 on a par 4 (Golf Australia WHS guide, January 2026, section 3(I)). Turn on “Players on different tees” in setup.']
    ]
  },
  stableford: {
    name: 'Stableford Points Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>On each hole your handicap strokes come off your score to give a net score, which is then compared with par: net double bogey or worse scores 0 points, net bogey 1, net par 2, net birdie 3 and net eagle 4 (<a href="${RULE21}" rel="noopener">Rules of Golf, Rule 21.1b</a>). Strokes go by stroke index (SI), hardest hole first. Ties on the leaderboard are split with the Australian Countback Method: the last 9 holes, then the last 6, the last 3 and then hole by hole.</p>
  <h3>Worked example</h3>
  <p>One player with a Daily Handicap of <span data-ex="hcp">20</span> plays the first 3 holes of the calculator's standard card. A handicap of 20 gives one stroke on every hole, plus a second stroke on SI 1 and SI 2.</p>
  <ul class="gc-learn-list">
    <li>Hole 1 (par 4, SI 5): <span data-ex="st-1">1</span> stroke. A score of <span data-ex="sc-1">5</span> is net 4, a net par: <span data-ex="pt-1">2</span> points.</li>
    <li>Hole 2 (par 4, SI 3): <span data-ex="st-2">1</span> stroke. A score of <span data-ex="sc-2">4</span> is net 3, a net birdie: <span data-ex="pt-2">3</span> points.</li>
    <li>Hole 3 (par 3, SI 1): <span data-ex="st-3">2</span> strokes. A score of <span data-ex="sc-3">6</span> is net 4, a net bogey: <span data-ex="pt-3">1</span> point.</li>
  </ul>
  <p class="gc-learn-result">Total: <span data-ex="total">6</span> points from 3 holes.</p>
  <p>Two points a hole for 18 holes is 36, which means you played to your handicap.</p>
  <p class="gc-learn-src" id="rules-source">Rules source: points from the <a href="${RULE21}" rel="noopener">R&amp;A Rules of Golf, Rule 21.1b</a>. Strokes, 9-hole rounds, plus handicaps and countback from ${GA_CITE}, section 3(H)(iii), section 10(C) and section 11.</p>
  <h2 id="stableford-countback">Stableford countback: how are ties split?</h2>
  <p>Two players often finish on the same Stableford total. Golf Australia's default tiebreak is the Australian Countback Method: compare the points scored on the last 9 holes (10–18) first. If those are level, compare the last 6 (13–18), then the last 3 (16–18), and finally hole by hole backwards from the 18th. The first stage where the two totals differ decides the tie, and the player with more points ranks higher. The calculator runs this for every tie on the leaderboard and tells you which stage settled it.</p>
  <h3>Worked example: Mel v Sam</h3>
  <p>Tap <strong>Load example</strong> for a four-player round. Mel has a Daily Handicap of 12, Sam 2, Jo 24 and Al −2, a plus handicap. Their Stableford totals are Mel 37, Sam 37, Jo 33 and Al 32, so Mel and Sam are tied on 37 for first.</p>
  <ul class="gc-learn-list">
    <li>Last 9 holes (10–18): Mel scored 20 points and Sam scored 18.</li>
    <li>Mel is ahead at the first stage, so there is no need to look at the last 6, the last 3 or any single hole.</li>
    <li>Mel finishes 1st and Sam 2nd. Jo (33) and Al (32) are not tied, so countback never touches them.</li>
  </ul>
  <p class="gc-learn-result">Mel wins on countback: 20 v 18 on holes 10–18.</p>
  <p>Had the last 9 been level, the next check is holes 13–18, then 16–18, then hole 18 on its own, then 17, then 16 and so on. If every one of those comparisons is level, the players are shown as tied after countback, and the Terms of the Competition decide what happens next, such as a shared prize or a playoff.</p>
  <p>Countback uses the same net points as the leaderboard, hole by hole, after handicap strokes. If the whole field started on the 10th tee, tick that option in setup so the last nine become holes 1–9. In a 9-hole round countback starts with the last 6 holes.</p>
  <p>Need your strokes? <a href="/daily-handicap">Work out your Daily Handicap first</a>. Playing for money too? <a href="/skins">Settle skins from the same round</a>.</p>`,
    faq: [
      ['How do you calculate Stableford points with a handicap?', 'Take your handicap strokes off your score on each hole to get a net score, then compare it with par: net double bogey or worse 0 points, net bogey 1, net par 2, net birdie 3, net eagle 4 (Rules of Golf, Rule 21.1b). Add up the points for every hole.'],
      ['How many shots do I get on each hole?', 'Use your Daily Handicap and the stroke index on the card. You get one shot on each hole whose stroke index is at or below your Daily Handicap. Over 18, you get one on every hole plus a second from stroke index 1. A plus handicap gives shots back from stroke index 18 (Golf Australia, section 10(C)).'],
      ['How does the Stableford countback work?', 'Golf Australia\'s default, the Australian Countback Method, compares points on the last 9 holes (10–18), then the last 6 (13–18), then the last 3 (16–18), then hole by hole from the 18th. After a shotgun start it uses the same holes, whichever hole each player started on (GA WHS guide, January 2026, section 11).'],
      ['What if the whole field started on the 10th tee?', 'Then the countback uses the last nine (holes 1–9), then the last six (holes 4–9), then the last three (holes 7–9), then hole by hole from the 9th. Tick “Whole field started on the 10th tee” in setup. It applies only when everyone teed off on the 10th, not to a shotgun start.'],
      ['How does Stableford work over 9 holes?', 'Use your 9-hole Daily Handicap, which is usually about half your 18-hole one. Your shots go to the 9 holes in order of their 18-hole stroke index, lowest first. A 9-hole countback compares the last 6 holes, then the last 3, then hole by hole from the 9th (Golf Australia, section 3(H) and section 11).'],
      ['What is a good Stableford score?', 'Two points a hole is net par, so 36 points over 18 holes means you played exactly to your handicap. Anything above 36 is better than your handicap, and below 36 is worse. Over 9 holes, 18 points is playing to handicap.'],
      ['What if players are still tied after the countback?', 'If the last 9, last 6 and last 3 holes and every single hole are all level, the calculator shows the players as tied after countback (joint). Golf Australia says the Terms of the Competition should say what happens then, such as a shared prize or a playoff (WHS reference guide, January 2026, section 11).'],
      ['What if players are on different tees?', 'Each player scores points from their own tee\'s par and stroke index, and no extra strokes are added for the par difference (Golf Australia WHS guide, January 2026, section 3(I)). Turn on “Players on different tees” in setup, enter the second tee\'s card, and pick each player\'s tee.'],
    ]
  },
  'handicap-calculator': {
    name: 'Golf Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Each round becomes a Gross Differential: (adjusted gross score − Scratch Rating − PCC) × 113 ÷ Slope Rating, rounded to one decimal place. Your GA Handicap (the World Handicap System Handicap Index) is the average of the lowest 8 of your most recent 20 differentials, rounded to one decimal place. With fewer than 20 rounds, a smaller number counts:</p>
  <ul class="gc-learn-list">
    <li>3 rounds: the lowest 1, minus 2.0. 4 rounds: the lowest 1, minus 1.0. 5 rounds: the lowest 1.</li>
    <li>6 rounds: the average of the lowest 2, minus 1.0. 7 or 8 rounds: the lowest 2.</li>
    <li>9 to 11 rounds: the lowest 3. 12 to 14: the lowest 4. 15 or 16: the lowest 5. 17 or 18: the lowest 6. 19: the lowest 7. 20: the lowest 8.</li>
  </ul>
  <h3>Worked example</h3>
  <p>Round 1: a score of <span data-ex="r1-score">92</span> off a Scratch Rating of <span data-ex="r1-cr">71.3</span> and a Slope Rating of <span data-ex="r1-sl">129</span>, with no PCC. <span data-ex="r1-score-b">92</span> − 71.3 = <span data-ex="r1-step">20.7</span>, and 20.7 × 113 ÷ 129 = <span data-ex="r1-raw">18.133</span>, so the Gross Differential is <strong data-ex="r1-diff">18.1</strong>.</p>
  <p>After <span data-ex="n">8</span> rounds the differentials are <span data-ex="diffs">18.1, 20.8, 16.4, 18.1, 21.6, 17.3, 21.8, 23.6</span>. With 7 or 8 rounds the lowest <span data-ex="count">2</span> count: <span data-ex="low">16.4 and 17.3</span>. Their average is <span data-ex="avg">16.85</span>, which rounds up to:</p>
  <p class="gc-learn-result">GA Handicap estimate <span data-ex="hi">16.9</span></p>
  <p>Round 9 lowers it if its differential is <span data-ex="beat">16.8</span> or better, because the lowest 3 of 9 rounds count from then on. Tap <strong>Load example</strong> at the top to see every round.</p>
  <h3>Best 8 of 20: a full example</h3>
  <p>With a full 20 rounds the lowest 8 differentials always count. To keep the maths simple, suppose all 20 rounds were played off a Scratch Rating of 71.3 and a Slope Rating of 129, so only the score changes. Scores of 88, 92, 85, 90, 95, 87, 91, 84, 89, 93, 86, 94, 90, 88, 97, 85, 91, 87, 92 and 89 give these Gross Differentials, in the same order:</p>
  <p>14.6, 18.1, 12.0, 16.4, 20.8, 13.8, 17.3, 11.1, 15.5, 19.0, 12.9, 19.9, 16.4, 14.6, 22.5, 12.0, 17.3, 13.8, 18.1, 15.5</p>
  <ol class="gc-learn-list">
    <li>Sort them and keep the lowest 8: 11.1, 12.0, 12.0, 12.9, 13.8, 13.8, 14.6 and 14.6.</li>
    <li>Add them: 11.1 + 12.0 + 12.0 + 12.9 + 13.8 + 13.8 + 14.6 + 14.6 = 104.8.</li>
    <li>Divide by 8: 104.8 ÷ 8 = 13.1.</li>
  </ol>
  <p>The other 12 differentials, from 15.5 up to 22.5, do not count today. When round 21 is added, the oldest round drops out and the best 8 of the newest 20 are worked out again. The GA Handicap estimate for this player is <strong>13.1</strong>.</p>
  <p class="gc-learn-src" id="rules-source">Rules source: ${GA_CITE}, section 3(B) Gross Differential, section 3(C) and section 3(D) the GA Handicap calculation, section 3(E) rounding and the 54.0 limit; <a href="https://www.randa.org/roh/the-rules-of-handicapping/rule-5" rel="noopener">R&amp;A Rules of Handicapping, Rule 5</a>. This is an estimate: Golf Australia calculates your official GA Handicap.</p>
  <p>Got your GA Handicap? <a href="/daily-handicap">Work out your Daily Handicap for today's tees</a>, then <a href="/stableford">count your Stableford points for the round</a>. Playing a team game? <a href="/scramble-handicap-calculator">Work out a scramble or Ambrose team handicap</a>, <a href="/match-play-handicap-calculator">see match play strokes</a> or <a href="/nassau-calculator">score a Nassau</a>.</p>
  <h2 id="hi-games-h">Play a game with your GA Handicap</h2>
  <div class="gc-next hi-games">
    <a href="/skins"><strong>Skins →</strong><span>Net skins by stroke index, and who pays whom.</span></a>
    <a href="/4bbb-handicap-calculator"><strong>4BBB →</strong><span>Four-ball allowances at 85% or 90% of each Daily Handicap.</span></a>
    <a href="/ambrose-handicap-calculator"><strong>Ambrose →</strong><span>Team handicap for 2, 3 or 4: ÷ 4, ÷ 6 or ÷ 8.</span></a>
    <a href="/wolf-golf-calculator"><strong>Wolf →</strong><span>Wolf for 3, 4 or 5 players, net or gross.</span></a>
  </div>
  <p class="hi-more-games">More games: <a href="/las-vegas-golf-calculator">Las Vegas</a> · <a href="/nines-calculator">Nines and Split Sixes</a>.</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['How is a golf handicap calculated?', 'Each round becomes a Gross Differential: (adjusted gross score − Scratch Rating − PCC) × 113 ÷ Slope Rating, to one decimal place. Your GA Handicap is the average of the lowest 8 of your most recent 20 differentials, rounded to one decimal place (Golf Australia WHS guide, January 2026, section 3(B) and section 3(C)).'],
      ['What if I have fewer than 20 rounds?', 'You need at least 3. With 3 rounds the lowest counts, minus 2.0; with 4, the lowest minus 1.0; with 5, the lowest; with 6, the lowest 2 averaged, minus 1.0. Then the number counted grows: 2 at 7, 3 at 9, 4 at 12, 5 at 15, 6 at 17, 7 at 19, 8 at 20 (section 3(D)).'],
      ['Is a GA Handicap the same as a Handicap Index?', 'Yes. Golf Australia calls the World Handicap System Handicap Index your GA Handicap. It is the same number on every course, and your Daily Handicap for each set of tees is worked out from it.'],
      ['Why might my official GA Handicap differ?', 'Golf Australia also applies the soft and hard caps on how far it can rise above your Low GA Handicap, exceptional score reductions, the daily PCC and 9-hole score combining. This calculator uses only the rounds you enter, so check the Golf Australia app for your official figure.'],
      ['How do I lower my handicap?', 'A new round lowers it only if its differential beats one that counts by enough to bring the average down. The calculator shows your next round to beat: the highest differential, and roughly the score at your last course, that would lower your estimate.'],
      // v21: two new questions; the score figures are the served "if I shoot" table (72 / 125, PCC 0)
      // v23 item 2A: two "if I shoot" questions from the served table rows (Scratch 72, Slope 125, Par 72, PCC 0); the highest-handicap and adjusted-gross-score questions removed (no matching queries)
      ['What is my handicap if I shoot 100?', 'On a course with Scratch Rating 72 and Slope 125, a 100 is a Score Differential of 25.3, so if your best 8 of 20 rounds were all 100s your GA Handicap would be 25.3, and your Daily Handicap on those tees about 26. The table above shows 70 to 120.', {text:'The table above', href:'#if-i-shoot'}],
      ['What is my handicap if I shoot 80?', 'On the same tees (Scratch Rating 72, Slope 125), an 80 is a Score Differential of 7.2, so best 8 rounds of 80 give a GA Handicap of 7.2 and a Daily Handicap of about 7. A harder course (higher Slope or Scratch Rating) gives a lower handicap for the same score.'],
      ['What is my handicap if I shoot 90?', 'On a course with Scratch Rating 72 and Slope 125, a 90 is a Score Differential of 16.3, so if your best 8 rounds were all 90s your handicap would be about 16.3. A 100 gives 25.3 and an 80 gives 7.2. Harder courses (higher Slope or Scratch Rating) give lower differentials for the same score.'],
      ['Is the GA Handicap the same as a Daily Handicap?', 'No. Your GA Handicap (Handicap Index) is the same on every course. Your Daily Handicap is the number of strokes you get on a particular set of tees, worked out from your GA Handicap with the Slope, Scratch Rating and Par. Work it out with the Daily Handicap calculator.', {text:'Daily Handicap calculator', href:'/daily-handicap'}]
    ]
  },
  'daily-handicap': {
    name: 'Daily Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Golf Australia's formula for an 18-hole Daily Handicap is ((GA Handicap × Slope Rating ÷ 113) + (Scratch Rating − Par)) × 0.93 × Consistency Factor, rounded to the nearest whole number. The Consistency Factor is 0.9986 for men and boys and 1.0483 for women and girls.</p>
  <h3>Worked example (illustrative numbers)</h3>
  <p>These tee ratings are made up to show the maths, so use the ratings on your own scorecard. GA Handicap <span data-ex="ga">14.2</span>, Slope Rating <span data-ex="slope">128</span>, Scratch Rating <span data-ex="scratch">71</span>, Par <span data-ex="par">72</span>.</p>
  <ol class="gc-learn-list">
    <li>14.2 × 128 ÷ 113 = <span data-ex="step-1">16.085</span></li>
    <li>Scratch Rating − Par = 71 − 72 = <span data-ex="step-2">−1</span>, so 16.085 − 1 = <span data-ex="step-3">15.085</span></li>
    <li>× 0.93 = <span data-ex="step-4">14.029</span></li>
    <li>Men and boys: × 0.9986 = <span data-ex="raw-men">14.009</span>, which rounds to <strong data-ex="dh-men">14</strong></li>
    <li>Women and girls: × 1.0483 = <span data-ex="raw-women">14.707</span>, which rounds to <strong data-ex="dh-women">15</strong></li>
  </ol>
  <p>The calculator keeps full precision until the final rounding. The steps above are shown to 3 decimal places.</p>
  <h3 id="dh-chart-how">Daily Handicap lookup chart</h3>
  <p>A Daily Handicap chart (the US calls the same figure a Course Handicap) lists every GA Handicap against the strokes it gets from one set of tees. It is the table many clubs put up near the first tee. Enter the Slope Rating, Scratch Rating and Par for the tees and the chart above runs every GA Handicap from +5.0 to 54.0 through the same formula, then groups the results into bands that share a Daily Handicap. You can print it or send the link.</p>
  <p>Worked example (illustrative numbers): slope 135, Scratch Rating 73.4, Par 72, men's tees. A GA Handicap of 14.2 gives 14.2 × 135 ÷ 113 = 16.965, plus 73.4 − 72 = 1.4 makes 18.365, × 0.93 = 17.079, × 0.9986 = 17.055, which rounds to 17. On the chart that is the row for GA Handicaps 13.7 to 14.6, a Daily Handicap of 17.</p>
  <p class="gc-learn-src" id="rules-source">Source: ${GA_CITE}, section 3(H) (Daily Handicap formulas and rounding).</p>
  <p>Got your strokes? <a href="/stableford">Count your Stableford points</a>, or <a href="/skins">settle skins with your group</a>. No GA Handicap yet? <a href="/handicap-calculator">Estimate it with the GA Handicap calculator</a>. Playing a team game? <a href="/scramble-handicap-calculator">Work out a scramble or Ambrose team handicap</a>, <a href="/match-play-handicap-calculator">see match play strokes</a> or <a href="/nassau-calculator">score a Nassau</a>.</p>
  <h2 id="dh-games-h">Play a game with your Daily Handicap</h2>
  <div class="gc-next dh-games">
    <a href="/stableford"><strong>Stableford →</strong><span>Points per hole with your strokes, plus the countback.</span></a>
    <a href="/skins"><strong>Skins →</strong><span>Net skins by stroke index, and who pays whom.</span></a>
    <a href="/4bbb-handicap-calculator"><strong>4BBB →</strong><span>Four-ball allowances at 85% or 90% of each Daily Handicap.</span></a>
    <a href="/ambrose-handicap-calculator"><strong>Ambrose →</strong><span>Team handicap for 2, 3 or 4: ÷ 4, ÷ 6 or ÷ 8.</span></a>
    <a href="/match-play-handicap-calculator"><strong>Match play →</strong><span>Who gets how many strokes, and on which holes.</span></a>
    <a href="/wolf-golf-calculator"><strong>Wolf →</strong><span>Wolf for 3, 4 or 5 players, net or gross.</span></a>
  </div>
  <p class="dh-more-games">More games: <a href="/las-vegas-golf-calculator">Las Vegas</a> · <a href="/nines-calculator">Nines and Split Sixes</a>.</p>`,
    faq: [
      ['What is a Daily Handicap?', 'It is the number of strokes you receive for one round on a particular course and set of tees. It comes from your GA Handicap, the tees\' Slope Rating and Scratch Rating, and Par. Your GA Handicap stays the same, but your Daily Handicap changes with the course and tees.'],
      ['How is a Daily Handicap calculated in 2026?', '((GA Handicap × Slope Rating ÷ 113) + (Scratch Rating − Par)) × 0.93 × Consistency Factor, rounded to the nearest whole number (Golf Australia WHS reference guide, Edition January 2026, section 3(H)). The 0.93 is called the Multiplier.'],
      ['Where do I find my GA Handicap?', 'Check your GA Handicap in the official Golf Australia App or by signing in directly to Golf Australia CONNECT. Enter that number above with your tees\' Slope and Scratch Rating to get your Daily Handicap.'], // v24: replaces "What is the Consistency Factor?" (FAQ cap 14)
      ['What is the 0.93 Multiplier (the 93% allowance)?', 'A balancing factor. Skilled golfers are generally more consistent than less-skilled golfers, so without the Multiplier higher handicaps would have a strong advantage in handicap competitions (Golf Australia, section 3(H)).'],
      ['How do I work out a 9-hole Daily Handicap?', 'Halve your GA Handicap and use the 9-hole ratings: (((GA Handicap ÷ 2) × 9-hole Slope Rating ÷ 113) + (9-hole Scratch Rating − 9-hole Par)) × 0.93 × Consistency Factor. It is usually about half your 18-hole Daily Handicap (section 3(H)). Choose 9 holes in the calculator.'],
      ['Where do I find the Slope Rating and Scratch Rating?', 'They are set for each set of tees, usually printed on the scorecard or on the club\'s Daily Handicap chart near the first tee. Use the ratings for the tees you are playing (and for 9 holes, the 9-hole ratings). If in doubt, ask the pro shop.'],
      ['How does rounding work?', 'The result is rounded to the nearest whole number, and .5 rounds up: 10.5 becomes 11. For plus handicaps .5 rounds towards scratch: +0.5 is scratch and +1.5 is +1, but +1.501 is +2 (Golf Australia, section 3(H)).'],
      ['What is a Daily Handicap chart?', 'A table of GA Handicaps against Daily Handicaps for one set of tees (also called a Daily Handicap lookup chart, table or handicap graph), so players can read their strokes at a glance. Enter the Slope Rating, Scratch Rating and Par, and the chart on this page builds it with the Golf Australia formula. You can print it or share the link.', {text:'the chart on this page', href:'#chart'}],
      ['Is a Daily Handicap the same as a Course Handicap?', 'Both are the strokes you get on a given course and set of tees. Course Handicap is the US term; in Australia it is called a Daily Handicap, and Golf Australia\'s formula includes the 0.93 Multiplier and the Consistency Factor. This calculator uses the Golf Australia formula.'],
      // v23 item 2B: lookup intent (replaces the PCC question to stay within the 14-question cap)
      ['How do I look up my Daily Handicap?', 'Enter your GA Handicap and the tees\' Slope and Scratch Rating above and the calculator gives your Daily Handicap, or print the free lookup chart below for your tees. Your club\'s chart near the first tee should match.', {text:'print the free lookup chart below', href:'#chart'}],
      ['What do women and mixed groups use?', 'Pick each player\'s gender: the Consistency Factor is 1.0483 for women and girls and 0.9986 for men and boys. Use the Slope and Scratch Ratings printed for that player on the tees played, as one set of tees can carry separate women\'s and men\'s ratings. Check your competition conditions for mixed events.'],
      // v21: three new questions (GA WHS reference guide, January 2026, section 6(A) for the new-handicap steps)
      ['Where do I find my club\'s Daily Handicap lookup chart?', 'Most clubs print a Daily Handicap chart for each set of tees and put it near the first tee, in the pro shop or on the club website, and the Golf Australia app shows your Daily Handicap when you pick the course and tees. If you can\'t find one, make a free, printable chart on this page from the Slope, Scratch Rating and Par on the scorecard; print it or save it as a PDF.', {text:'make a free, printable chart on this page', href:'#chart'}],
      ['How do I get a golf handicap in Australia?', 'Join a club (or other provider) affiliated with Golf Australia and submit scores for three 18-hole rounds; two 9-hole scores can count as one 18-hole round if your club allows. While you play those first rounds you get a Temporary Daily Handicap of 54 (27 for 9 holes). Once the three rounds are in, Golf Australia CONNECT gives you a GA Handicap. You can estimate it with the GA Handicap calculator.', {text:'GA Handicap calculator', href:'/handicap-calculator'}],
      ['Is there a Golf Australia Daily Handicap lookup chart PDF?', 'Golf Australia publishes the formula, and each club publishes the charts for its own tees, usually as a PDF or a printed sheet. To get one for any course, make a chart on this page and choose Print, then Save as PDF.', {text:'make a chart on this page', href:'#chart'}]
    ]
  },
  // v12: Scramble / Texas scramble / Ambrose team handicap. Sources checked 28 Nov 2026 (see the page's engine comment).
  'match-play-handicap-calculator': {
    name: 'Match Play Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Start from each player's Course Handicap for the tees being played (in Australia, Golf Australia's section 10(B) works from the Daily Handicap). From a Handicap Index it is Index × Slope ÷ 113 + (Course Rating − Par), kept unrounded. Then apply the allowance for the format and round once, to the nearest whole number (.5 up; a plus handicap moves toward zero):</p>
  <ul class="gc-learn-list">
    <li>Singles match play, 100%: the higher player receives the difference in Course Handicap; the lower plays off 0.</li>
    <li>Four-ball (4BBB, best-ball) match play, 90%: each player receives 90% of the difference between their Course Handicap and the lowest in the group. Since 2024 the 90% applies to the difference, not to each handicap first.</li>
    <li>Foursomes match play, 50%: the side with the higher combined Course Handicap receives half the difference between the two totals. Team handicaps: <a href="/foursomes-handicap-calculator">foursomes &amp; greensomes calculator</a>.</li>
    <li>Four-ball stroke play or Stableford, 85%: each player gets 85% of their own Course Handicap, not off the low player.</li>
  </ul>
  <p>Strokes fall on the lowest stroke indexes: 8 strokes go on stroke index 1 to 8, and a player receiving 19 gets one on every hole plus a second on stroke index 1.</p>
  <h3>Worked example</h3>
  <p>This is the four-ball example in Appendix C (C/2). Course Handicaps are A <span data-ex="ch-0">10</span>, B <span data-ex="ch-1">18</span>, C <span data-ex="ch-2">27</span> and D <span data-ex="ch-3">39</span>. A has the lowest, so A plays off 0 and the others take 90% of the difference from 10:</p>
  <ul class="gc-learn-list">
    <li>B: 90% × 8 = 7.2, so <span data-ex="fb-1">7</span> strokes, on stroke index 1 to 7</li>
    <li>C: 90% × 17 = 15.3, so <span data-ex="fb-2">15</span> strokes</li>
    <li>D: 90% × 29 = 26.1, so <span data-ex="fb-3">26</span> strokes (a second on stroke index 1 to 8)</li>
  </ul>
  <p class="gc-learn-result">Singles A v B: B receives <span data-ex="singles">8</span>. Foursomes A+B v C+D: 50% × (66 − 28) = <span data-ex="foursomes">19</span> for C and D.</p>
  <p>Appendix C's plus-handicap example (C/3), Course Handicaps +4, 16, 7 and 26: four-ball match play (90% off the lowest) gives 0, 18, 10 and 27; four-ball stroke play (85%) gives +3, 14, 6 and 22; foursomes, 12 v 33, gives 50% × 21 = 10.5, so 11.</p>
  <p>Before 2024, players of 11 and 16 got 4 strokes; now it is 90% × 5 = 4.5, so <span data-ex="old-new">5</span>. Tap <strong>Load example</strong> at the top to see the four-ball version with its stroke table.</p>
  <p class="gc-learn-src" id="rules-source">Rules sources, checked 28 Nov 2026: USGA, <a href="https://www.usga.org/handicapping/roh/Content/rules/Appendix%20C%20Handicap%20Allowances.htm" rel="noopener"><cite>Rules of Handicapping, Appendix C: Handicap Allowances</cite></a>, with Clarifications C/2 and C/3 (effective 1 January 2024); The R&amp;A, <a href="https://www.randa.org/roh/appendices/appendix-c" rel="noopener"><cite>Appendix C</cite></a> (the same table and examples); USGA, <a href="https://www.usga.org/content/usga/home-page/handicapping/roh/Content/rules/Committee%20Content/USGA/LG_R7g11.htm" rel="noopener"><cite>Four-Ball Match Play (90%)</cite></a> and <a href="https://www.usga.org/handicapping/roh/Content/rules/Committee%20Content/USGA/LG_R7h2.htm" rel="noopener"><cite>Foursomes Match Play</cite></a>; USGA, <a href="https://www.usga.org/content/dam/usga/pdf/Handicap/2024%20WHS%20Reference%20for%20Clubs.pdf" rel="noopener"><cite>2024 WHS Reference for Clubs</cite></a>; ${GA_CITE}, section 10(A)–(C).</p>
  <p>Need the handicaps first? <a href="/daily-handicap">Work out a Daily Handicap</a>, or <a href="/handicap-calculator">estimate a GA Handicap from recent rounds</a>. More games are on the <a href="/">Golf Calculators home page</a>.</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['How many strokes do you get in match play?', 'In singles match play the higher handicap receives the full difference in Course Handicap (100% allowance) and the lower player plays off 0. With Course Handicaps of 10 and 18, the 18 receives 8 strokes, on stroke index 1 to 8 (Rules of Handicapping, Appendix C, checked 28 Nov 2026).'],
      ['How do four-ball (4BBB) match play handicaps work since 2024?', 'Take each player\'s Course Handicap, find the difference from the lowest in the group, then apply 90% and round. Before 2024 the 90% came first. With 11 and 16 the difference is 5, 90% is 4.5, so 5 strokes; the old way gave 4 (USGA 2024 WHS Reference for Clubs, checked 28 Nov 2026).'],
      ['How are foursomes match play strokes worked out?', 'Add each side\'s Course Handicaps. The side with the higher total receives 50% of the difference, rounded once; the other side plays off 0. Course Handicaps 10 + 18 against 27 + 39 give 28 against 66, so the second side receives 19 strokes (Appendix C, C/2 Example 4).'],
      ['What allowance is used in four-ball stroke play or Stableford?', 'Each player gets 85% of their own Course Handicap, rounded. It is not worked out from the low player, because it is a stroke-play format. Course Handicaps of +4, 16, 7 and 26 become +3, 14, 6 and 22 (Appendix C, C/3).'],
      ['Should Australians enter their Daily Handicap?', 'Yes. Golf Australia\'s WHS guide (January 2026, section 10(B)) works match play strokes from the difference between the players\' Daily Handicaps, so enter each player\'s Daily Handicap for the tees being played (from your club chart or our Daily Handicap calculator) and choose Course Handicap. A Daily Handicap already includes Golf Australia\'s 0.93 multiplier and the Consistency Factor, so it is not the same number as a USGA Course Handicap and the strokes can differ by a stroke or so. To follow the USGA and R&A method instead, choose Handicap Index and enter the Slope, Scratch Rating and Par. If your competition conditions say otherwise, follow them.', {text:'Daily Handicap calculator', href:'/daily-handicap'}],
      ['What happens to a plus handicap in match play?', 'In match play the lowest handicap plays off 0 and everyone else receives the difference, so a plus player simply plays off 0 and the others get the extra strokes. In stroke play a plus player gives strokes back to the course, starting at stroke index 18. Allowances move a plus handicap toward zero, including when rounding.'],
      ['Do you round the Course Handicap before applying the allowance?', 'No. The allowance is applied to the unrounded Course Handicap and the result is rounded once (Rule 6.2a/1). Course Handicaps of 10.335 and 13.919 differ by 3.584; in four-ball, 90% of that is 3.23, so 3 strokes. Rounding them to 10 and 14 first would give 4.'],
      ['Where do the strokes fall if I receive more than 18?', 'One on every hole, then a second on the holes with the lowest stroke index. A player receiving 19 gets two strokes on stroke index 1; 26 strokes means two on stroke index 1 to 8. For 9 holes, strokes go on the 9 holes in stroke-index order.']
    ]
  },
  'nassau-calculator': {
    name: 'Nassau Golf Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>A Nassau is three bets at the same stake: the front nine, the back nine and the overall 18. Each is a match (holes won, halves allowed) or, if you choose aggregate, the lower total score for those holes. In 2 v 2, each side scores the better of its partners' scores on a hole, gross or net.</p>
  <ul class="gc-learn-list">
    <li>Automatic press (on by default): when a side goes 2 down in a bet, a new bet at the same stake starts on the next hole and runs to the end of that nine. Each bet starts at most one automatic press, and a press can itself be pressed.</li>
    <li>No press starts when the trigger is on the last hole of a nine. The overall 18 is not auto-pressed unless you switch it on under More options.</li>
    <li>The trailing side can also start a press by hand on any hole left in the nine.</li>
    <li>Net: strokes come off the low player, 90% of the difference for 2 v 2 (the four-ball match play allowance) and 100% for 1 v 1, then go on the holes with the lowest stroke index.</li>
  </ul>
  <p>Every bet won is worth the stake to the winning side. In 2 v 2 the side's result is split equally between partners, then the payments are settled in the fewest transfers, the same way as our Skins calculator.</p>
  <h3>Worked example</h3>
  <p>A $5 Nassau, 1 v 1, gross, with automatic presses. Alex wins holes 1 to 4, Blake 5 to 7, Alex 8 and 9. Alex is 2 up after hole 2, so a press starts on hole 3; 2 up on that press after hole 4, a second starts on hole 5; Blake goes 2 up on that one after hole 6, so a third starts on hole 7.</p>
  <ul class="gc-learn-list">
    <li>Front: Alex 3 up, +$5. Press 3–9: Alex 1 up, +$5. Press 5–9: Blake 1 up, −$5. Press 7–9: Alex 1 up, +$5.</li>
    <li>Back: Blake wins 10 and 11, the rest are halved. Blake 2 up, −$5 for Alex; the press from 12 is halved.</li>
    <li>Overall: Alex 1 up, +$5.</li>
  </ul>
  <p class="gc-learn-result">Alex <span data-ex="e2-a">+$10.00</span>, Blake <span data-ex="e2-b">−$10.00</span>: <span data-ex="e2-pay">Blake pays Alex $10.00</span>.</p>
  <p>Net, 1 v 1, Course Handicaps 5 and 15: Blake gets 10 strokes, on stroke index 1 to 10. With Alex on 4 and Blake on 6 every hole, Alex is Front 9 up, Back 9 up and Overall 18 up, so Blake pays Alex $15.00.</p>
  <p>Tap <strong>Load example</strong> at the top for a $5 Nassau with no presses: Blake pays Alex $5.</p>
  <p class="gc-learn-src" id="rules-source">A Nassau and its presses are house conventions, not part of the Rules of Golf; the 2-down automatic press is the usual convention (as at 28 Nov 2026). Net allowances, checked 28 Nov 2026: USGA, <a href="https://www.usga.org/handicapping/roh/Content/rules/Appendix%20C%20Handicap%20Allowances.htm" rel="noopener"><cite>Rules of Handicapping, Appendix C</cite></a> (four-ball match play 90%, individual 100%).</p>
  <p>Playing net? <a href="/daily-handicap">Work out a Daily Handicap</a> or <a href="/handicap-calculator">estimate a GA Handicap</a> first. More games are on the <a href="/">Golf Calculators home page</a>.</p>`,
    faq: [
      ['What is a Nassau in golf?', 'A Nassau is three bets in one round at the same stake: the front nine, the back nine and the overall 18. A $5 Nassau puts up to $15 at stake before any presses. It is a betting game with house rules, not part of the Rules of Golf.'],
      ['How does a 2-down automatic press work?', 'When a side goes 2 down in a bet, a new bet at the same stake starts on the next hole and runs to the end of that nine. Each bet starts at most one automatic press, and none starts on the 9th or 18th. This is the usual convention (28 Nov 2026), so agree it on the first tee.'],
      ['Can you press a press?', 'Yes. A press is a bet in its own right, so if a side goes 2 down on a press, that press starts its own press on the next hole. Presses can chain like this to the end of the nine.'],
      ['Is the overall 18 pressed too?', 'Not by default: automatic presses run on the front and back nines only. Switch on “Auto-press the overall 18” under More options if your group presses the overall as well; those presses run to the 18th.'],
      ['What is the difference between 1 v 1 and 2 v 2 better ball?', 'In 1 v 1 each player plays their own ball against the other. In 2 v 2 better ball, each side counts the better score of its two partners on every hole. Winnings and losses are split equally between partners and then settled in the fewest payments.'],
      ['Match play or aggregate?', 'Match play counts holes won, so a blow-up hole only loses that hole. Aggregate counts total strokes for the nine or the 18, so every shot matters. With aggregate, “2 down” for an automatic press means 2 strokes behind.'],
      ['How are handicaps used in a net Nassau?', 'Strokes come off the low player: 90% of the difference for 2 v 2 better ball, the four-ball match play allowance, and 100% for 1 v 1 (Appendix C, checked 28 Nov 2026). In Australia, enter each player\'s Daily Handicap. You can change the allowance under More options.'],
      ['Who pays whom in a Nassau?', 'Each bet won pays its stake from the loser. The calculator adds every front, back, overall and press result into one balance per player, then settles in the fewest payments. In the worked example Alex is +$10.00 and Blake −$10.00, so Blake pays Alex $10.00. In 2 v 2 each side\'s result is split between partners.']
    ]
  },
  'scramble-handicap-calculator': {
    name: 'Scramble Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Each player needs a Course Handicap for the tees being played (in Australia, the Daily Handicap). The team handicap takes a share of each and is rounded once:</p>
  <ul class="gc-learn-list">
    <li>USGA scramble (Rules of Handicapping, Appendix C): 2 players, 35% of the lower Course Handicap plus 15% of the higher; 3 players, 30%, 20% and 10%; 4 players, 25%, 20%, 15% and 10%, from the lowest Course Handicap to the highest.</li>
    <li>Ambrose, the traditional Australian club method: add the handicaps and divide by 4 for 2 players, 6 for 3 and 8 for 4.</li>
    <li>Custom: the percentages your event's terms set, lowest handicap first.</li>
  </ul>
  <p>From a Handicap Index, Course Handicap = Index × Slope ÷ 113 + (Course Rating − Par), kept unrounded. The team total is rounded to the nearest whole number with .5 rounding up (Rule 6.2a), or to one decimal place if your event says so.</p>
  <h3>Worked example</h3>
  <p>This is the USGA's own 4-player example. The Handicap Indexes are <span data-ex="hi-0">8.4</span>, <span data-ex="hi-1">12.6</span>, <span data-ex="hi-2">23.4</span> and <span data-ex="hi-3">31.2</span>, on tees with a Course Rating of <span data-ex="cr">72.3</span>, a Slope of <span data-ex="sl">135</span> and par <span data-ex="par">72</span>. The lowest Course Handicap is 8.4 × 135 ÷ 113 + 0.3 = <span data-ex="ch-0">10.34</span>; the others are <span data-ex="ch-1">15.35</span>, <span data-ex="ch-2">28.26</span> and <span data-ex="ch-3">37.57</span>.</p>
  <ul class="gc-learn-list">
    <li>25% × 10.34 = <span data-ex="share-0">2.58</span></li>
    <li>20% × 15.35 = <span data-ex="share-1">3.07</span></li>
    <li>15% × 28.26 = <span data-ex="share-2">4.24</span></li>
    <li>10% × 37.57 = <span data-ex="share-3">3.76</span></li>
  </ul>
  <p>25% × 10.34 + 20% × 15.35 + 15% × 28.26 + 10% × 37.57 = 13.65.</p>
  <p class="gc-learn-result">Team handicap: <span data-ex="raw">13.65</span> → <span data-ex="team">14</span></p>
  <p>Played as Ambrose off whole-number handicaps of 10, 15, 28 and 38, the same team gets (10 + 15 + 28 + 38) ÷ 8 = <span data-ex="amb-raw">11.38</span>, so <span data-ex="amb-team">11</span>. Tap <strong>Load example</strong> at the top to see the USGA version worked.</p>
  <p class="gc-learn-src" id="rules-source">Rules sources, checked 28 Nov 2026: USGA, <a href="https://www.usga.org/handicapping/roh/Content/rules/Committee%20Content/USGA/LG_R7h5.htm" rel="noopener"><cite>Rules of Handicapping, Appendix C: Scramble</cite></a> (effective 1 January 2024), with Rule 6.1 (Course Handicap) and Rule 6.2a (rounding); ${GA_CITE}, section 10(A) handicap allowances. Ambrose ÷ 8 is the traditional Australian club method, as in <a href="https://www.leuragolfclub.com.au/competition-rules-and-etiquette/" rel="noopener">Leura Golf Club's competition rules</a>.</p>
  <p>Need the handicaps first? <a href="/daily-handicap">Work out each player's Daily Handicap</a>, or <a href="/handicap-calculator">estimate a GA Handicap from recent rounds</a>. More games are on the <a href="/">Golf Calculators home page</a>.</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['How do you calculate a Texas scramble handicap?', 'Work out each player\'s Course Handicap, sort them lowest to highest, take the USGA share of each (2 players 35% and 15%; 3 players 30%, 20%, 10%; 4 players 25%, 20%, 15%, 10%), add the shares and round the total once (USGA, checked 28 Nov 2026).'],
      ['How do you work out a 4-person scramble handicap?', 'Sort the four Course Handicaps from lowest to highest. Take 25% of the lowest, 20% of the next, 15% of the third and 10% of the highest, add them and round to the nearest whole number. The USGA\'s example team of 10.34, 15.35, 28.26 and 37.57 gets 13.65, so 14.'],
      ['What is a 2-man or 4-man Texas scramble handicap?', 'It is the team\'s single handicap for the event. A 2-man team takes 35% of the lower Course Handicap plus 15% of the higher; a 4-man team takes 25%, 20%, 15% and 10%, lowest to highest. Choose 2 or 4 players, enter each Course Handicap and the calculator adds the shares.'],
      ['How is an Ambrose handicap calculated?', 'The traditional Australian method adds the players\' Daily Handicaps and divides by 4 for 2 players, 6 for 3 and 8 for 4. Daily Handicaps of 10, 15, 28 and 38 give 91 ÷ 8 = 11.375, shown as 11.38, so 11. Choose Ambrose here, or use the Ambrose handicap calculator.', {text:'Ambrose handicap calculator', href:'/ambrose-handicap-calculator'}],
      ['What is the difference between Ambrose and a Texas scramble?', 'They work the same way: everyone hits, the team picks the best shot and all play from there. Ambrose is the Australian name, often with a minimum number of drives from each player. Its traditional handicap is the combined Daily Handicaps ÷ 4, 6 or 8 (see the Ambrose handicap calculator).', {text:'Ambrose handicap calculator', href:'/ambrose-handicap-calculator'}],
      ['Does Golf Australia use ÷ 8 for Ambrose?', 'Golf Australia\'s WHS guide (January 2026, section 10(A)) lists the R&A and USGA allowances for “Ambrose or Scramble”: 25/20/15/10% for 4 golfers and 35/15% for 2, with team handicaps usually to one decimal place. Many clubs still use ÷ 8 (see the Ambrose handicap calculator). Use the method your event sheet names.', {text:'Ambrose handicap calculator', href:'/ambrose-handicap-calculator'}],
      ['Should I use Course Handicap or Handicap Index?', 'Course Handicap. In Australia, enter each player\'s Daily Handicap for the tees played (see our Daily Handicap calculator). It includes Golf Australia\'s 0.93 multiplier and the Consistency Factor, so it can differ by a stroke or so from a USGA Course Handicap. For the USGA method, choose Handicap Index and enter the Slope, Course Rating and Par.', {text:'Daily Handicap calculator', href:'/daily-handicap'}],
      ['Can our event use different percentages?', 'Yes. The Appendix C allowances are recommendations for a normal field, and a committee can set its own in the terms of the competition. Choose Custom % and enter them, lowest handicap first.']
    ]
  },
  // v21: the Ambrose page (12th calculator). Engine = the scramble page's, inlined verbatim (drift-tested); default Ambrose.
  'ambrose-handicap-calculator': {
    name: 'Ambrose Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>In Ambrose everyone tees off, the team picks the best shot and all play their next shot from there. Before the round, <a href="/daily-handicap">work out each player's Daily Handicap first</a> for the tees you're playing. Then:</p>
  <ul class="gc-learn-list">
    <li>Team of 2: add both Daily Handicaps and divide by 4.</li>
    <li>Team of 3: add all three and divide by 6.</li>
    <li>Team of 4: add all four and divide by 8.</li>
  </ul>
  <p>Round the team total once at the end: to the nearest whole number, with .5 going up, or to one decimal place if your event asks for it. A plus team handicap rounds toward zero. The team's net score is its gross score minus the team handicap.</p>
  <p>Some events use percentages instead. Golf Australia's guide lists 25%, 20%, 15% and 10% for 4 golfers and 35% and 15% for 2, lowest handicap first; the USGA adds 30%, 20% and 10% for 3. Choose <strong>% allowances</strong> to use them, or <strong>Custom %</strong> for your event's own.</p>
  <h2 id="amb-ex-h">Ambrose handicap examples</h2>
  <ul class="gc-learn-list amb-ex">
    <li>2-person team: 12 + 19 = <span data-ex="a2-total">31</span> ÷ 4 = <span data-ex="a2-raw">7.75</span> → <span data-ex="a2-team">8</span> (or <span data-ex="a2-dp">7.8</span> to one decimal)</li>
    <li>3-person team: 10 + 15 + 20 = <span data-ex="a3-total">45</span> ÷ 6 = <span data-ex="a3-raw">7.5</span> → <span data-ex="a3-team">8</span> (or <span data-ex="a3-dp">7.5</span>)</li>
    <li>4-person team: 10 + 15 + 28 + 38 = <span data-ex="a4-total">91</span> ÷ 8 = <span data-ex="a4-raw">11.375</span> → <span data-ex="a4-team">11</span> (or <span data-ex="a4-dp">11.4</span>)</li>
    <li>4-person team: 6 + 14 + 22 + 27 = <span data-ex="a4b-total">69</span> ÷ 8 = <span data-ex="a4b-raw">8.625</span> → <span data-ex="a4b-team">9</span> (or <span data-ex="a4b-dp">8.6</span>)</li>
  </ul>
  <p>A 7.5 rounds up to 8. Tap <strong>Load example</strong> at the top to see the 4-person team of 10, 15, 28 and 38 worked step by step.</p>
  <p class="gc-learn-src" id="rules-source">Rules sources, checked 9 Dec 2026: Golf Australia, <a href="https://static.golf.com.au/clubs/1000/uploads/resources/whs%20reference%20guide%20for%20australian%20administrators%20(1-1-2026).pdf" rel="noopener"><cite>WHS Official reference guide for Australian administrators, Operational Guidance &amp; Supporting Regulations</cite></a>, Edition January 2026, section 10(A) handicap allowances; USGA, <a href="https://www.usga.org/handicapping/roh/Content/rules/Committee%20Content/USGA/LG_R7h5.htm" rel="noopener"><cite>Rules of Handicapping, Appendix C: Scramble</cite></a>, with Rule 6.2a (rounding). Ambrose ÷ 4, ÷ 6 and ÷ 8 is the traditional Australian club method, as in <a href="https://www.leuragolfclub.com.au/competition-rules-and-etiquette/" rel="noopener">Leura Golf Club's competition rules</a>.</p>
  <p>Playing another format? <a href="/scramble-handicap-calculator">Work out a Texas scramble handicap (USGA %)</a>, <a href="/4bbb-handicap-calculator">get 4BBB allowances</a> or <a href="/stableford">count Stableford points</a>. No GA Handicap yet? <a href="/handicap-calculator">Estimate it with the GA Handicap calculator</a>.</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['How is an Ambrose handicap calculated?', 'Add up the Daily Handicaps of everyone in the team, then divide by twice the number of players: 4 for a pair, 6 for three, 8 for four. Round once at the end. A team on 10, 15, 28 and 38 totals 91, and 91 ÷ 8 = 11.375, so the team plays off 11.'],
      ['What is the Ambrose handicap for 3 players?', 'Divide the three players\' combined Daily Handicaps by 6. For example, 10 + 15 + 20 = 45, and 45 ÷ 6 = 7.5, which rounds up to 8 (or stays 7.5 to one decimal). Pick 3 players in the calculator and it does the sum for you.'],
      ['How do you work out a 2-person Ambrose handicap?', 'Add the two Daily Handicaps and divide by 4. Partners on 12 and 19 total 31, and 31 ÷ 4 = 7.75, so the pair plays off 8 (7.8 to one decimal). If your event uses percentages instead, a pair gets 35% of the lower handicap plus 15% of the higher.'],
      ['Does Golf Australia use ÷ 8 or percentages for Ambrose?', 'Clubs can use either. Golf Australia\'s WHS reference guide (January 2026 edition, section 10(A)) lists 25/20/15/10% for 4 golfers and 35/15% for 2, usually to one decimal. Many clubs still use the traditional ÷ 4, ÷ 6 or ÷ 8. Check your event\'s conditions.'],
      ['Is Ambrose the same as a Texas scramble?', 'On the course, yes: every player hits, the best ball is chosen and everyone plays the next shot from that spot. Ambrose is the Australian name, and its handicap is traditionally the total ÷ 4, 6 or 8. A US Texas scramble usually uses the USGA percentages instead, so for that use the scramble handicap calculator.', {text:'scramble handicap calculator', href:'/scramble-handicap-calculator'}],
      ['Does each player need a minimum number of drives?', 'Many Ambrose events say each player\'s drive must be used a set number of times, often 3 or 4 in 18 holes for a team of four. That is a condition of your club or event, not part of the handicap, and this calculator doesn\'t track or enforce it.']
    ]
  },
  'wolf-golf-calculator': {
    name: 'Wolf Golf Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Wolf is a betting game for 3, 4 or 5 players with house rules. There is no official rulebook (it is not in the Rules of Golf or the Rules of Handicapping), so groups play it differently. This calculator uses one common default, shown below, and lists every hole so you can check it.</p>
  <ul class="gc-learn-list">
    <li>Tee order is fixed and the Wolf rotates: player 1 is Wolf on hole 1, player 2 on hole 2, and so on. The Wolf tees off last, after watching everyone else.</li>
    <li>On each hole the Wolf calls one of three things. <strong>Partner</strong>: picks a named player after seeing their drive, and a pass on a drive is final. <strong>Lone Wolf</strong>: plays alone, decided after watching the drives. <strong>Blind Wolf</strong>: plays alone, declared before anyone tees off.</li>
    <li>The best ball of each side decides the hole (gross or net). With four players a Partner hole is 2 v 2 and a Lone or Blind hole is 1 v 3; with three it is 2 v 1 or 1 v 2; with five it is 2 v 3 or 1 v 4.</li>
    <li>Every winner takes N units from every loser. N is 1 on a Partner hole, 2 on Lone Wolf and 3 on Blind Wolf, win or lose. You can change the three rates under More options. Units always add to zero.</li>
    <li>A tie pays nothing. With <strong>Carry halved holes</strong> on, a halved hole adds its rate to a pot, and the next hole that is won or lost pays its own rate plus the pot. Consecutive halves stack, and a pot still open after the last hole is left on the table.</li>
    <li><strong>Catch-up</strong> (on by default): when the holes don't divide evenly by the players, the player with the lowest balance is Wolf on each leftover hole, recomputed after every hole. That is holes 17 and 18 with four players, 16 to 18 with five, and hole 9 of a nine-hole round with four. With three players there are no leftover holes. A tie for last goes to the earlier player in tee order.</li>
    <li>Net: strokes come off the lowest handicap in the group, 100% of the difference, on the stroke index (the same singles allowance as our match play and Nassau calculators; Rules of Handicapping, Appendix C). In Australia, enter each player's Daily Handicap and choose Course Handicap (Golf Australia's WHS guide, January 2026, section 10(B)).</li>
  </ul>
  <p>Units become dollars at your stake per unit ($5 by default), then the payments are settled in the fewest transfers, the same way as our Skins calculator. A lost Blind Wolf in a foursome costs 9 units, $45 at the default, so many groups play for less.</p>
  <h3>Worked example</h3>
  <p>$5 a unit, four players, gross, default rates, carry off. Hole 1: Alex is Wolf and takes Blake. The best ball is 4 against 5, so Alex and Blake each win 1 unit from each of Casey and Drew. Hole 2: Blake goes Lone Wolf and scores 3 against a best of 4, so Alex, Casey and Drew each pay Blake 2 units. Hole 3: Casey goes Blind Wolf and scores 3 against a best of 4, so each of the others pays Casey 3 units. Hole 4: Drew takes Alex and the best balls tie at 4, so nothing is paid.</p>
  <ul class="gc-learn-list">
    <li>Units: Alex −3, Blake +5, Casey +5, Drew −7.</li>
    <li>At $5 a unit: Alex −$15, Blake +$25, Casey +$25, Drew −$35.</li>
  </ul>
  <p class="gc-learn-result">Drew pays Blake $25.00, Alex pays Casey $15.00 and Drew pays Casey $10.00.</p>
  <p>Tap <strong>Load example</strong> at the top to see this round, with the reason for every hole.</p>
  <p class="gc-learn-src" id="rules-source">Wolf has no official rules; this is the default variant (every winner takes the units from every loser, Lone Wolf double, Blind Wolf triple). Sources checked 30 Nov 2026: Live Links Golf and WhyGolf (the same principle, for 3 to 5 players). Divot Golf (18 Nov 2026) and National Club Golfer (25 Jun 2025) describe a different points table (2/3/4/8, points only) that this calculator does not use. “Best ball of a side” as in <a href="https://www.randa.org/en/rog/the-rules-of-golf/rule-23" rel="noopener"><cite>R&amp;A Rule 23</cite></a>.</p>`,
    faq: [
      ['What is Wolf in golf?', 'Wolf is a betting game for 3 to 5 players. The players tee off in a fixed order and the Wolf rotates each hole, teeing off last. On each hole the Wolf picks a partner, or plays alone as a Lone Wolf or Blind Wolf, and the best ball of each side wins the hole. It is a house game, not part of the Rules of Golf.'],
      ['What is the difference between Lone Wolf and Blind Wolf?', 'A Lone Wolf decides to play alone after watching everyone drive. A Blind Wolf declares before anyone tees off, so it is riskier and pays more: by default a Partner hole is worth 1 unit, a Lone Wolf 2 and a Blind Wolf 3, from every opponent, win or lose.'],
      ['How much can a Blind Wolf lose?', 'In a foursome a lost Blind Wolf is 3 units to each of the other three players: 9 units, which is $45 at the default $5 a unit. You can lower the stake or change the three rates under More options.'],
      ['Can a player pass on a drive and pick them later?', 'No. In the default variant, passing on a player after their drive is final: the Wolf may not come back to them. Choose the call that matches what happened, then enter the scores.'],
      ['What happens when the best balls tie?', 'A tie pays nothing by default. Switch on “Carry halved holes” and a halved hole adds its rate to a pot, which the next hole that is won or lost pays on top of its own rate. Halves stack, and a pot still open after the last hole is left on the table.'],
      ['Who is Wolf on holes 17 and 18?', 'With four players over 18 holes the rotation covers 16 holes, so with Catch-up on (the default) the player with the lowest balance is Wolf on 17 and 18, recomputed after hole 17. Five players get this on 16, 17 and 18, and a nine-hole round with four players on hole 9. Three players have no leftover holes. Turn Catch-up off to keep rotating in tee order.'],
      ['Is there an official rulebook for Wolf?', 'No. Wolf is a social game and the rules vary by group. This calculator uses the most common default (checked 30 Nov 2026) and lists every hole. Other versions exist: a 2/3/4/8 points table, a Wolf who tees off first, or different names for Lone and Blind Wolf. They are not built in, so agree your rules on the first tee.'],
      ['Should Australians enter their Daily Handicap?', 'Yes. Golf Australia\'s WHS guide (January 2026, section 10(B)) works match play strokes from the difference between the players\' Daily Handicaps, so enter each player\'s Daily Handicap for the tees being played and choose Course Handicap. It already includes Golf Australia\'s 0.93 multiplier and the Consistency Factor, so it is not the same number as a USGA Course Handicap.'],
      ['How are handicaps used in a net Wolf?', 'Strokes come off the lowest handicap in the group: each player gets 100% of the difference, on the holes with the lowest stroke index, the same as singles match play. The calculator uses the net score of each player to find the best ball of each side. Our Match play strokes calculator shows the same strokes for a pair of players.', {text:'Match play strokes calculator', href:'/match-play-handicap-calculator'}],
      ['Can you play Wolf with 3 or 5 players?', 'Yes. With three players the sides are 2 v 1 (or 1 v 2) and everyone is Wolf equally often over 18 holes. With five players a Partner hole is 2 v 3 and a Lone or Blind hole is 1 v 4, and the Wolf still takes the same units from every loser.']
    ]
  },
  'las-vegas-golf-calculator': {
    name: 'Las Vegas Golf Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Las Vegas is a betting game for two teams of two. There is no official rulebook (it is not in the Rules of Golf or the Rules of Handicapping), so groups play it differently. This calculator uses one common default, shown below.</p>
  <ul class="gc-learn-list">
    <li>On each hole each team makes a two-digit number from its two scores, lower score first: 4 and 5 make 45. A score of 10 or more makes three or four digits: 4 and 10 make 410, 10 and 12 make 1012.</li>
    <li>The lower number wins the difference in points: 45 against 46 is 1 point.</li>
    <li><strong>Birdie flip</strong> (on by default): when exactly one team has a birdie or better, the other team's number is reversed, so 45 becomes 54. An eagle flips once, the same as a birdie. If both teams birdie, nothing flips.</li>
    <li><strong>Cap at 9</strong> (off by default): any score above 9 counts as 9 before the number is made, so 4 and 10 make 49.</li>
    <li><strong>Partners</strong> rotate every six holes by default: holes 1 to 6 are players 1 and 2 against 3 and 4, holes 7 to 12 are 1 and 3 against 2 and 4, and holes 13 to 18 are 1 and 4 against 2 and 3. Or choose Fixed teams.</li>
    <li>Net: strokes come off the lowest handicap in the group, 100% of the difference, on the stroke index (Rules of Handicapping, Appendix C). In Australia, enter each player's Daily Handicap and choose Course Handicap (Golf Australia's WHS guide, section 10(B)).</li>
  </ul>
  <p>Each point is worth the stake ($5 by default) to the winning team, split between the partners, settled in the fewest payments. Points add up fast: a one-sided flip is often 15 to 20 points ($75 to $100 a team, $37.50 to $50 a player, at $5), so many groups play for less.</p>
  <h3>Worked example</h3>
  <p>$5 a point, gross, fixed teams Alex and Blake against Casey and Drew, par 4 holes, flip on. Hole 1: 4 and 5 make 45 against 4 and 6 for 46, so Alex and Blake win 1 point. Hole 2: Alex birdies with a 3, so Casey and Drew's 45 flips to 54 against 35: Alex and Blake win 19. Hole 3: 55 against 45, so Casey and Drew win 10. Hole 4: 45 against 45 is halved.</p>
  <ul class="gc-learn-list">
    <li>Points: Alex and Blake +10, Casey and Drew −10.</li>
    <li>At $5 a point, split two ways: Alex +$25, Blake +$25, Casey −$25, Drew −$25.</li>
  </ul>
  <p class="gc-learn-result">Casey pays Alex $25.00 and Drew pays Blake $25.00.</p>
  <p>Tap <strong>Load example</strong> at the top to see this round, with the reason for every hole.</p>
  <p class="gc-learn-src" id="rules-source">Las Vegas has no official rules; this is the default variant (lower score first, birdie flip on, no cap, partners rotating every six holes). Sources checked 6 Dec 2026: Live Links Golf, Picnic Golf, 18Birdies and Golf Digest (the same team number and flip). Some put a 10 first (104, not 410), double for an eagle or keep fixed teams; those are house options.</p>`,
    faq: [
      ['What is Las Vegas in golf?', 'Las Vegas is a betting game for four players in two teams of two. On each hole each team puts its two scores together as a number, lower score first, so 4 and 5 make 45. The lower number wins the difference in points. It is a house game, not part of the Rules of Golf.'],
      ['How does the birdie flip work?', 'When exactly one team makes a birdie or better, the other team\'s number is reversed: 45 becomes 54, which usually swings the hole by 9 points or more. An eagle flips once, the same as a birdie. If both teams birdie, nothing flips. You can turn the flip off under More options.'],
      ['What happens when someone scores 10 or more?', 'The number grows: 4 and 10 make 410, so one blow-up hole can cost hundreds of points. Many groups cap scores at 9 to stop that; switch on Cap at 9 under More options and 4 and 10 make 49 instead.'],
      ['How much money can change hands?', 'A lot. A one-sided birdie flip is often 15 to 20 points: $75 to $100 a team, or $37.50 to $50 a player, at $5 a point. Many groups play for 50c or $1 a point, or cap scores at 9.'],
      ['Do partners change during the round?', 'By default, yes: partners rotate every six holes, so each player partners each other player once over 18 holes. Holes 1 to 6 are 1 and 2 against 3 and 4, 7 to 12 are 1 and 3 against 2 and 4, and 13 to 18 are 1 and 4 against 2 and 3. Or choose Fixed teams.'],
      ['Is there an official rulebook for Las Vegas?', 'No. Las Vegas is a social game and the rules vary by group. This calculator uses one common default (checked 6 Dec 2026) and lists every hole. Other versions double the flip for an eagle, give the halved points to nobody or play the cap from the start, so agree your rules on the first tee.'],
      ['How are handicaps used in a net game?', 'Strokes come off the lowest handicap in the group: each player gets 100% of the difference on the holes with the lowest stroke index, the same as singles match play. In Australia, enter each player\'s Daily Handicap and choose Course Handicap (Golf Australia\'s WHS guide, section 10(B)). Net scores make the numbers and decide any flip.', {text:'Daily Handicap', href:'/daily-handicap'}]
    ]
  },
  'nines-calculator': {
    name: 'Nines and Split Sixes Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>Nines and Split Sixes are points games for a small group, with house rules. There is no official rulebook (neither is in the Rules of Golf or the Rules of Handicapping), so groups play them differently. This calculator uses one common default for each, shown below, and lists every hole so you can check it.</p>
  <ul class="gc-learn-list">
    <li><strong>Nines</strong> (the default) is for three players. Each hole is worth 9 points: 5 for the best score, 3 for the next and 1 for the worst. Two tied for best score 4 each and the other 1; two tied for worst score 2 each and the best 5; all three tied score 3 each.</li>
    <li><strong>Split Sixes</strong> is worth 6 points a hole: 4, 2 and 0 for three players. Two tied for best score 3 each and the third 0; a winner and two tied score 4, 1 and 1; all three tied score 2 each.</li>
    <li>Split Sixes with four players scores 4, 2, 0 and 0: third and fourth both score 0 even if their scores differ. Two tied for best score 3 each, a winner and two tied second score 4, 1 and 1, three tied for best score 2 each, a winner and three tied score 3, 1, 1 and 1, and all four tied score 1.5 each.</li>
    <li>Net: strokes come off the lowest handicap in the group, 100% of the difference, on the stroke index (Rules of Handicapping, Appendix C). In Australia, enter each player's Daily Handicap and choose Course Handicap (Golf Australia's WHS guide, January 2026, section 10(B)).</li>
  </ul>
  <p>Every pair of players settles the difference in their points at the stake ($5 a point by default), then the payments are settled in the fewest transfers, as in our Skins calculator.</p>
  <h3>Worked example</h3>
  <p>Nines, three players, $5 a point, gross. Hole 1: Alex 4, Blake 5, Casey 6 score 5, 3 and 1. Hole 2: Alex and Blake tie on 4 and Casey has 5, so 4, 4 and 1. Hole 3: Alex 4, Blake and Casey tie on 5, so 5, 2 and 2. Hole 4: all three make 4, so 3 each, a halve.</p>
  <ul class="gc-learn-list">
    <li>Points: Alex 17, Blake 12, Casey 7.</li>
    <li>Pairwise: Alex is 5 ahead of Blake and 10 ahead of Casey (+15), Blake is 5 ahead of Casey (0 overall) and Casey is −15.</li>
    <li>At $5 a point: Alex +$75, Blake $0, Casey −$75.</li>
  </ul>
  <p class="gc-learn-result">Casey pays Alex $75.00.</p>
  <p>Tap <strong>Load example</strong> at the top to see this round, with the reason for every hole.</p>
  <p class="gc-learn-src" id="rules-source">Nines and Split Sixes have no official rules; these are the default variants (Nines 5-3-1 for three players, Split Sixes 4-2-0, or 4-2-0-0 with four, ties as listed). Sources checked 6 Dec 2026: 531 Golf, Settle Up Golf, Green Math Golf and Duck Hook Golf (the same points and tie splits for three players). The four-player Split Sixes split is this calculator's default; there is no common written rule for it.</p>`,
    faq: [
      ['What is Nines in golf?', 'Nines is a points game for three players. Each hole is worth 9 points: 5 for the best score, 3 for the next and 1 for the worst, with ties split 4-4-1, 5-2-2 or 3-3-3. At the end every pair settles the difference in their points at the stake.'],
      ['What is Split Sixes?', 'Split Sixes is a points game worth 6 points a hole: 4, 2 and 0 for three players, or 4, 2, 0 and 0 for four. Ties split as 3-3-0, 4-1-1 or 2-2-2 with three players. Choose Split Sixes in the calculator to score it.'],
      ['How are ties scored?', 'In Nines two tied for best score 4 each, two tied for worst score 2 each, and three tied score 3 each. In Split Sixes they score 3-3-0, 4-1-1 or 2-2-2 with three players; with four, 3-3-0-0, 4-1-1-0, 2-2-2-0, 3-1-1-1, or 1.5 each when all four tie.'],
      ['Can four players play Nines?', 'Nines is a three-player game here. For four players choose Split Sixes, which scores 4, 2, 0 and 0 a hole: third and fourth both score 0 even if their scores differ.'],
      ['How is the money worked out?', 'Every pair of players settles the difference in their points at the stake. Your balance is the sum of those pairs, then the calculator settles everything in the fewest payments. At $5 a point, a clear win in Nines (5 against 3 and 1) is worth $30 to the winner.'],
      ['Do Nines and Split Sixes pay the same?', 'With three players and a clear order on a hole, yes: 5-3-1 and 4-2-0 both put the winner 6 points ahead pairwise, so the money is the same. Tied holes can differ by variant, so pick the game you played.'],
      ['Is there an official rulebook for Nines?', 'No. Nines and Split Sixes are social games and the rules vary by group. This calculator uses one common default for each (checked 6 Dec 2026) and lists every hole, so agree your rules on the first tee.'],
      ['How are handicaps used in a net game?', 'Strokes come off the lowest handicap in the group: each player gets 100% of the difference on the holes with the lowest stroke index. In Australia, enter each player\'s Daily Handicap and choose Course Handicap (Golf Australia\'s WHS guide, section 10(B)).', {text:'Daily Handicap', href:'/daily-handicap'}]
    ]
  },
  '4bbb-handicap-calculator': {
    name: '4BBB Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>4BBB (four-ball better-ball) is played in pairs, but every player plays their own ball off their own handicap. This calculator turns each player's Daily Handicap into the handicap they play off, using the allowance for the format. The result is rounded once, to the nearest whole number: .5 rounds up, and a plus handicap moves toward zero.</p>
  <ul class="gc-learn-list">
    <li>Stableford or stroke play, 85%: each player gets 85% of their own Daily Handicap. Nobody plays off the lowest, because the pair is scored against par or the field, not against the other pair.</li>
    <li>Par or bogey, 90%: the same, at 90%.</li>
    <li>Match play, 90% off the lowest: the lowest Daily Handicap plays off 0. Everyone else receives 90% of the difference between their Daily Handicap and the lowest, rounded once. Since 2024 the 90% is applied to the difference, not to each handicap first.</li>
  </ul>
  <p>Strokes fall on the lowest stroke indexes: a player receiving 8 gets a stroke on stroke index 1 to 8, and a player receiving 19 gets a stroke on every hole plus a second on stroke index 1. A plus player gives strokes back, starting at stroke index 18.</p>
  <p>No Daily Handicap to hand? Choose GA Handicap and tees. Each Daily Handicap is then worked out as on our Daily Handicap calculator: ((GA Handicap × Slope ÷ 113) + (Scratch Rating − Par)) × 0.93 × Consistency Factor, with 0.9986 for men and 1.0483 for women, rounded to a whole number. The allowance is applied to that Daily Handicap.</p>
  <p>These are recommended allowances, not a rule. Golf Australia's January 2026 guide sets 90% for four-ball match play but lists no four-ball stroke or Stableford figure; 85% is the R&amp;A and USGA recommendation. The committee sets the allowance in the Terms of the Competition, so if your event says otherwise, change the allowance box.</p>
  <h3>Worked example</h3>
  <p>Daily Handicaps are Alex 10, Blake 14, Casey 19 and Drew 27. In 4BBB Stableford at 85% they become 8.5, 11.9, 16.15 and 22.95, so <span data-ex="sb-0">9</span>, <span data-ex="sb-1">12</span>, <span data-ex="sb-2">16</span> and <span data-ex="sb-3">23</span> (8.5 rounds up). In four-ball match play Alex plays off 0 and the others receive 90% of the difference: Blake 90% × 4 = 3.6, so <span data-ex="mt-1">4</span>; Casey 90% × 9 = 8.1, so <span data-ex="mt-2">8</span>; Drew 90% × 17 = 15.3, so <span data-ex="mt-3">15</span>. As a check on the tees mode, a GA Handicap of 14.2 on Slope 128, Scratch Rating 71 and Par 72 is a Daily Handicap of <span data-ex="ga-m">14</span> for a man and <span data-ex="ga-w">15</span> for a woman.</p>
  <p class="gc-learn-src" id="rules-source">Rules sources, checked 7 Dec 2026: ${GA_CITE}, section 10(A) to (C); R&amp;A and USGA, <a href="https://www.usga.org/handicapping/roh/Content/rules/Appendix%20C%20Handicap%20Allowances.htm" rel="noopener"><cite>Rules of Handicapping, Appendix C: Handicap Allowances</cite></a>, with Clarifications C/2 and C/3 (effective 1 January 2024).</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['What is 4BBB in golf?', '4BBB is four-ball better-ball. Two partners each play their own ball and the pair counts the better score on each hole. It can be Stableford, stroke play, par or match play, and the handicap allowance depends on which.'],
      ['What handicap allowance is used for 4BBB Stableford?', 'The R&A and USGA recommend 85% of each player\'s handicap for four-ball Stableford and stroke play, and 90% for par or bogey (Appendix C, checked 7 Dec 2026). Golf Australia\'s January 2026 guide lists no four-ball stroke figure, so your committee sets it.'],
      ['How many strokes do you get in 4BBB match play?', 'The lowest handicap plays off 0. Everyone else receives 90% of the difference from the lowest, rounded once. Daily Handicaps of 10, 14, 19 and 27 give 0, 4, 8 and 15 strokes (Golf Australia guide section 10(B); Appendix C, C/2, checked 7 Dec 2026).'],
      ['Do I enter a Daily Handicap or a GA Handicap?', 'Enter each player\'s Daily Handicap for the tees being played, as Golf Australia\'s section 10(B) works from it. If you only have a GA Handicap, choose GA Handicap and tees. A Daily Handicap already includes the 0.93 multiplier, so the allowance comes on top of it.'],
      ['What happens to a plus handicap in 4BBB?', 'In match play the lowest player, plus or not, plays off 0 and the others receive the extra strokes. In Stableford or stroke play a plus player gives strokes back from stroke index 18, and the allowance moves a plus handicap toward zero: +4 at 85% is +3 (Appendix C, C/3).'],
      ['Why did four-ball match play strokes change in 2024?', 'Before 2024 the 90% was applied to each handicap first. Now it is applied to the difference from the lowest. With 11 and 16 the difference is 5, 90% is 4.5, so 5 strokes; the old order gave 4. If your conditions name the older order, follow them.'],
      ['Does a 4BBB round count toward my handicap?', 'Sometimes. Under Golf Australia\'s section 5(E), a four-ball score can be used only if the pair is at least 6 better than par net (42 Stableford points), the player\'s own score is on the card at least 9 times, and the adjusted score is 36 points or better.']
    ]
  },
  'foursomes-handicap-calculator': { // v23
    name: 'Foursomes Handicap Calculator',
    how: `
  <h2 id="how-h">How it's calculated</h2>
  <p>In foursomes two partners play one ball, taking alternate shots. Start from each player's <a href="/daily-handicap">Daily Handicap for the tees they play</a>, then apply Golf Australia's allowance for the format:</p>
  <ul class="gc-learn-list">
    <li>Foursomes (alternate shot): 50% of the partners' combined Daily Handicaps. 10 + 20 = 30, and 50% is 15.0.</li>
    <li>Greensomes: both partners tee off, they pick one drive, then alternate. 60% of the lower Daily Handicap plus 40% of the higher: 60% × 10 + 40% × 20 = 14.0.</li>
    <li>Canadian foursomes is the common Australian name for greensomes, so it uses the same 60/40.</li>
    <li>Pinehurst or Chapman: both tee off, swap balls for the second shot, choose one ball, then alternate. Also 60% of the lower plus 40% of the higher.</li>
  </ul>
  <p>In stroke play or Stableford the team handicap is given to one decimal place. Clubs usually round it to the nearest whole number for the card: .5 rounds up, and a plus handicap rounds toward zero. Partners on 11 and 24 play off 17.5 in foursomes (18 on the card) and 16.2 in greensomes (16).</p>
  <p>In match play, work out each side's allowance the same way and round it to a whole number. The lower side plays off 0 and the other side receives the difference, on the holes with the lowest stroke index. A 10 + 20 pair (15.0) against an 8 + 16 pair (12.0) receives 3 strokes, on stroke index 1 to 3.</p>
  <p>Mixed foursomes works the same way: each player uses the Daily Handicap from their own tees, and the same percentages apply. Enter a plus handicap as a negative number, so +2 is −2: in greensomes, −2 and 12 give 60% × (−2) + 40% × 12 = 3.6.</p>
  <p class="gc-learn-src" id="rules-source">Rules source, checked 17 Dec 2026: ${GA_CITE}, section 10(A) handicap allowances (p45), 10(B) match play and 10(C) rounding. Your event's conditions set the allowance, so follow them if they differ.</p>
  <p>Playing another format? <a href="/match-play-handicap-calculator">Work out singles and four-ball match play strokes</a>, <a href="/4bbb-handicap-calculator">get 4BBB allowances</a> or <a href="/ambrose-handicap-calculator">work out an Ambrose team handicap</a>.</p>
  <p class="gc-trip-link">Playing a trip? <a href="/golf-trip-settle-up">Settle costs and bets together</a>.</p>`,
    faq: [
      ['What is the handicap allowance for foursomes?', 'Golf Australia\'s WHS reference guide (January 2026, section 10(A)) sets foursomes at 50% of the partners\' combined Daily Handicaps, to one decimal place. Partners on 10 and 20 total 30, so the team plays off 15.0, usually 15 on the card. Your event\'s conditions can set a different allowance.'],
      ['How do you work out a greensomes handicap?', 'Take 60% of the lower Daily Handicap and add 40% of the higher, as in Golf Australia\'s WHS reference guide (January 2026, section 10(A)). Partners on 10 and 20 get 6.0 + 8.0 = 14.0. Partners on 11 and 24 get 6.6 + 9.6 = 16.2, which is 16 on the card.'],
      ['What is Canadian foursomes and what handicap do you use?', 'Canadian foursomes is the common Australian name for greensomes: both partners tee off, they pick one drive, then play alternate shots. The handicap is the greensomes allowance in Golf Australia\'s WHS reference guide (January 2026, section 10(A)): 60% of the lower Daily Handicap plus 40% of the higher.'],
      ['How do handicaps work in mixed foursomes?', 'Each player uses the Daily Handicap for the tees they play, so a man and a woman on different tees each bring their own number. Then the usual allowance applies, per Golf Australia\'s WHS reference guide (January 2026, section 10(A)): 50% of the combined total for foursomes, or 60/40 for greensomes.'],
      ['How many strokes do you get in foursomes match play?', 'Work out each side\'s foursomes allowance, 50% of its combined Daily Handicaps (Golf Australia\'s WHS reference guide, January 2026, section 10(A)), and round it. The lower side plays off 0 and the other receives the difference (section 10(B)). Pairs on 15.0 and 12.0 mean 3 strokes, on stroke index 1 to 3.'],
      ['Is Chapman the same as greensomes?', 'Not on the course: in Chapman (Pinehurst) both partners tee off, swap balls for the second shot, choose one ball and then alternate. The handicap is the same, though. Golf Australia\'s WHS reference guide (January 2026, section 10(A)) gives both 60% of the lower Daily Handicap plus 40% of the higher.']
    ]
  },
  'golf-trip-settle-up': { // v22: the trip page (WebApplication category Utilities, not Sports)
    name: 'Golf Trip Settle-Up',
    category: 'UtilitiesApplication',
    how: `
  <h2 id="how-h">How it works</h2>
  <p>Each cost is split equally between the players who shared it, in whole cents. When a bill doesn't divide exactly, the first players ticked pay one cent more, so the shares always add up to the bill: $100.00 between three is $33.34, $33.33 and $33.33. Bet results from the game calculators, or entered by hand, go on top: what a player won is money they are owed.</p>
  <p>Each player's net is what they paid, minus their shares, plus their bet results, and the nets always add up to $0.00. Then the calculator finds the fewest payments that settle everyone. It looks for groups of players who already balance between themselves and settles each group on its own, so nobody pays someone they don't need to.</p>
  <h2 id="tr-ex-h">Golf trip expense splitter: a worked example</h2>
  <p>Alex, Blake, Casey and Drew go away for a weekend.</p>
  <ul class="gc-learn-list">
    <li>Casey paid the Airbnb, <span data-ex="air">$480.00</span>, shared by all four: <span data-ex="air-share">$120.00</span> each.</li>
    <li>Drew paid for the drinks, <span data-ex="drinks">$93.00</span>, shared by Alex, Blake and Casey (Drew doesn't drink): <span data-ex="drinks-share">$31.00</span> each.</li>
    <li>Skins on day one, added from the <a href="/skins">Skins calculator</a>: Alex <span data-ex="sk-0">−$75.00</span>, Blake <span data-ex="sk-1">−$75.00</span>, Casey <span data-ex="sk-2">−$35.00</span>, Drew <span data-ex="sk-3">+$185.00</span>.</li>
    <li>Nets (paid − shares + Skins): Alex <span data-ex="net-0">−$226.00</span>, Blake <span data-ex="net-1">−$226.00</span>, Casey <span data-ex="net-2">+$294.00</span>, Drew <span data-ex="net-3">+$158.00</span>. They add up to $0.00.</li>
  </ul>
  <p class="gc-learn-result">Alex pays Casey <span data-ex="pay-0">$226.00</span>, Blake pays Casey <span data-ex="pay-1">$68.00</span> and Blake pays Drew <span data-ex="pay-2">$158.00</span>: <span data-ex="count">3</span> payments settle trip costs of <span data-ex="total">$573.00</span> and the Skins.</p>
  <p>Tap <strong>Load example</strong> at the top to see this trip.</p>
  <p>Games that end in "who pays whom" can be added straight from the result: <a href="/skins">Skins</a>, <a href="/nassau-calculator">Nassau</a>, <a href="/wolf-golf-calculator">Wolf</a>, <a href="/las-vegas-golf-calculator">Las Vegas</a> and <a href="/nines-calculator">Nines</a>. Need strokes first? <a href="/daily-handicap">Work out each player's Daily Handicap</a>.</p>`,
    faq: [
      ['How do you split golf trip costs fairly?', 'Split each cost equally between the people who shared it, not the whole group: enter who paid and tick who it was for. Amounts are worked out in cents. When a bill doesn\'t divide evenly, the first players ticked pay one cent more, so $100.00 between three is $33.34, $33.33 and $33.33.'],
      ['Can I include Skins, Nassau, Wolf and Las Vegas results?', 'Yes. At the end of a round on our Skins, Nassau, Wolf, Las Vegas or Nines calculator, tap Add to Golf Trip Settle-Up and the result joins your trip, with players matched by name. For any other bet, enter what each player won or lost by hand; the results must add up to $0.00.'],
      ['How does it keep payments to a minimum?', 'It nets everything first, so each player\'s costs paid, shares and bet results become one number. Then it finds groups of players who already balance among themselves and settles each group on its own. That gives the fewest payments possible, and nobody pays someone they don\'t need to.'],
      ['Is my trip stored anywhere?', 'Not on our server, and there is no login. The trip is saved in this browser on this device. A shared link holds the trip after the # in the address, which browsers don\'t send to a server, so only people you send the link to can see it.'],
      ['What if someone didn\'t play or drink?', 'Untick them on that item. Each cost is split only between the players ticked under Split between, so a non-drinker pays nothing towards the bar tab and someone who skipped a round pays no green fee for it.']
    ]
  }
};
