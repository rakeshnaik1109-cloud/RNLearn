  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Machines', color: '#d97706' }, { name: 'On the pitch', color: '#16a34a' }];
  var EVENTS = [
    { year: '1713', icon: '✉️', era: 0, sec: 1, title: 'A letter about cards', text: 'James Waldegrave finds the first mixed strategy, for a card game called le Her.' },
    { year: '1921', icon: '🎲', era: 0, sec: 1, title: 'Borel', text: 'Émile Borel studies games in which one should mix.' },
    { year: '1928', icon: '📐', era: 0, sec: 1, title: 'The theorem', text: 'John von Neumann proves that there is always a best pair of mixtures.' },
    { year: '1944', icon: '🃏', era: 0, sec: 5, title: 'Poker in the book', text: 'Von Neumann and Morgenstern explain why bluffing is rational.' },
    { year: '2003', icon: '⚽', era: 2, sec: 4, title: '1,417 penalties', text: 'Professionals mix nearly as the theory demands.' },
    { year: '2015', icon: '🤖', era: 1, sec: 5, title: 'A game of poker solved', text: 'A program for two players that is as good as unbeatable.' }
  ];
/* figures */
  /* Figure: shoot */
  mk('fig-gs4-shoot', function (q) {
    var H = [], K = [], G = [], r = warm(Math.floor(performance.now()) % 9973), w = div('', q), ctr = div('fig-controls', q), NM = ['left', 'in the middle', 'right']; acts(ctr, ['◀ Left', 'Middle', 'Right ▶'], function (i) { shot(i); draw(); }); acts(ctr, ['Chance shoots 10', 'New game'], function (i) { if (i) { H = []; K = []; G = []; } else for (var k = 0; k < 10; k++) shot(r() < 0.4 ? 0 : r() < 1 / 3 ? 1 : 2); draw(); }); var out = readout(q), CUT = [0.4, 0.8, 0.4];
    // the keeper counts what followed the last two shots before, together with the plain frequencies
    function guess() { var n = H.length, f = [1, 0.5, 1], g, i; H.forEach(function (h) { f[h] += 0.35; }); for (i = 1; i < n; i++) if (H[i - 1] === H[n - 1]) f[H[i]] += 1; for (i = 2; i < n; i++) if (H[i - 1] === H[n - 1] && H[i - 2] === H[n - 2]) f[H[i]] += 2; g = f.map(function (v, j) { return v * CUT[j] * (1 + 0.12 * r()); }); return g.indexOf(maxOf(g)); }
    function shot(s) { var k = guess(), p = s === k ? 0.95 - CUT[s] : 0.95; H.push(s); K.push(k); G.push(r() < p ? 1 : 0); }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'A football goal and the record of shots'), svg = S.svg, fs = S.fs, W0 = Math.min(360, S.W - 40), x0 = (S.W - W0) / 2, n = H.length, i; for (i = 0; i <= 12; i++) line(svg, x0 + W0 * i / 12, 20, x0 + W0 * i / 12, 130, c.border, 1); for (i = 0; i <= 4; i++) line(svg, x0, 20 + i * 27, x0 + W0, 20 + i * 27, c.border, 1); polyline(svg, [[x0, 132], [x0, 18], [x0 + W0, 18], [x0 + W0, 132]], { stroke: c.ink2, 'stroke-width': 6 }); line(svg, x0 - 30, 134, x0 + W0 + 30, 134, GREEN, 3); var P = [0.17, 0.5, 0.83], k = n ? K[n - 1] : 1, kx = x0 + W0 * P[k], g = el('g', { transform: 'translate(' + kx + ',88) rotate(' + [-62, 0, 62][k] + ')' }, svg); el('rect', { x: -11, y: -16, width: 22, height: 40, rx: 7, fill: AMBER }, g); el('circle', { cx: 0, cy: -26, r: 9, fill: '#e7c9a9', stroke: c.ink2 }, g); line(g, -8, -10, -22, -34, AMBER, 6); line(g, 8, -10, 22, -34, AMBER, 6); line(g, -5, 24, -7, 42, c.ink2, 6); line(g, 5, 24, 7, 42, c.ink2, 6);
      if (n) { var bx = x0 + W0 * P[H[n - 1]], gl = G[n - 1]; el('circle', { cx: bx, cy: gl ? 46 : 60, r: 10, fill: '#fff', stroke: c.ink, 'stroke-width': 2 }, svg); line(svg, x0 + W0 / 2, 176, bx, gl ? 56 : 70, gl ? GREEN : RED, 1.5, '5 4'); } else el('circle', { cx: x0 + W0 / 2, cy: 168, r: 10, fill: '#fff', stroke: c.ink, 'stroke-width': 2 }, svg); var m = Math.min(n, 30), d = Math.min(20, (S.W - 40) / 30), xs = (S.W - 30 * d) / 2; for (i = 0; i < m; i++) { var j = n - m + i; box(svg, xs + d * i + 1, 196, d - 2, 24, G[j] ? GREEN : RED, 0.75); txt(svg, xs + d * (i + 0.5), 213, 'LMR'[H[j]], { size: Math.min(fs(10), d * 0.75), fill: '#fff', weight: 700 }); } txt(svg, S.W / 2, 240, n ? 'last shots: green in, red saved or missed' : 'choose a corner', { size: fs(10), fill: c.muted });
      var s = sum(G), hit = 0; for (i = 0; i < n; i++) if (H[i] === K[i]) hit++; out.innerHTML = n ? (G[n - 1] ? '<strong>Goal!</strong>' : '<strong>No goal.</strong>') + ' ' + s + ' of ' + n + ' in: <strong>' + Math.round(100 * s / n) + '%</strong>. The keeper guessed your corner ' + hit + ' times (' + Math.round(100 * hit / n) + '%).<br>' + (n < 20 ? 'The keeper is still learning.' : s / n > 0.84 ? 'Better than the perfect mixture. Luck, or you are reading the keeper.' : s / n > 0.72 ? 'Close to the perfect mixture (79%).' : 'The keeper has found your pattern. Let chance shoot.') : 'The keeper does not know you yet.<br>The perfect mixture brings 79%.'; out.innerHTML += NOTE + 'Invented rates: 95% go in if the keeper is elsewhere. With the right guess it is 55% at the sides and 15% in the middle. The keeper bets on your habits.</span>';
    }
    live(draw);
  });

  /* Figure: mix */
  mk('fig-gs4-mix', function (q) {
    var A = [58, 95, 93, 70], p = 60, w = div('', q), ctr = div('fig-controls', q), I = ['ll', 'lr', 'rl', 'rr']; sld(ctr, 'gs4-p', 'You shoot left', 0, 100, 1, p, '%', function (v) { p = v; draw(); }); ['Left, keeper left', 'Left, keeper right', 'Right, keeper left', 'Right, keeper right'].forEach(function (n, i) { sld(ctr, 'gs4-' + I[i], n, 20, 100, 1, A[i], '%', function (v) { A[i] = v; draw(); }); }); var out = readout(q);
    function draw() {
      var f = function (x) { return A[0] * x + A[2] * (1 - x); }, g = function (x) { return A[1] * x + A[3] * (1 - x); }, m = function (x) { return Math.min(f(x), g(x)); }, best = 0, i; for (i = 0; i <= 1000; i++) if (m(i / 1000) > m(best) + 1e-9) best = i / 1000; var c = C(), S = newSVG(w, q, 260, 'Scoring rate against share of shots to the left'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 1, y0: 20, y1: 100, xl: 'share of your shots to the left', yl: 'goals, %' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(20, 100, 4) })), P = []; for (i = 0; i <= 100; i++) P.push([ax.X(i / 100), ax.Y(m(i / 100))]); shape(svg, P.concat([[o.R, o.B], [o.L, o.B]]), { fill: GREEN, 'fill-opacity': 0.12 }); poly(svg, [[0, f(0)], [1, f(1)]], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(svg, [[0, g(0)], [1, g(1)]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); vline(svg, ax, o, best, GREEN); dot(svg, ax.X(best), ax.Y(m(best)), 7, GREEN, c.surface); dot(svg, ax.X(p / 100), ax.Y(m(p / 100)), 7, AMBER, c.surface); vleg(svg, [[BLUE, 'keeper dives left'], [RED, 'keeper dives right']], o.L + 12, o.B - 26, fs, c.ink2);
      var u = p / 100; out.innerHTML = 'With ' + p + '% to the left a clever keeper dives <strong>' + (Math.abs(f(u) - g(u)) < 1 ? 'either way' : f(u) < g(u) ? 'left' : 'right') + '</strong>, and you score <strong>' + m(u).toFixed(1) + '%</strong>.<br>Best is <strong>' + (100 * best).toFixed(0) + '%</strong> to the left: ' + m(best).toFixed(1) + '% goals. ' + (best > 0.005 && best < 0.995 ? 'There the keeper’s choice no longer matters.' : 'Here one side is always better: no mixture needed.') + NOTE + 'Left is the weaker side of the kicker here. The first values are rounded from the study by Palacios-Huerta.</span>';
    }
    live(draw);
  });

  /* Figure: bluff */
  mk('fig-gs4-bluff', function (q) {
    var B = 100, b = 20, k = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs4-B', 'Your bet', 25, 300, 25, B, '% of the pot', function (v) { B = v; draw(); }); sld(ctr, 'gs4-b', 'Bluffs among your bets', 0, 80, 1, b, '%', function (v) { b = v; draw(); }); sld(ctr, 'gs4-k', 'The other calls', 0, 100, 1, k, '%', function (v) { k = v; draw(); }); var out = readout(q);
    // value for the bettor per bet, pot = 1: strong hands win, bluffs lose if called
    function ev(b, k) { var s = B / 100; return (1 - b) * (1 + k * s) + b * ((1 - k) * 1 - k * s); }
    function draw() {
      var s = B / 100, bs = s / (1 + 2 * s), ks = 1 / (1 + s), c = C(), S = newSVG(w, q, 260, 'Your gain against the share of bluffs'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 0.8, y0: -0.5, y1: Math.max(2, 1.1 * (1 + s)), xl: 'share of bluffs among your bets', yl: 'your average gain (pot = 1)' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.2, 0.4, 0.6, 0.8].map(function (v) { return [v, Math.round(100 * v) + '%']; }), yt: niceTicks(0, Math.max(2, 1.1 * (1 + s)), 4) })), g = clipO(svg, o), i, P = []; poly(g, [[0, ev(0, 0)], [0.8, ev(0.8, 0)]], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 }); poly(g, [[0, ev(0, 1)], [0.8, ev(0.8, 1)]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 }); poly(g, [[0, ev(0, k / 100)], [0.8, ev(0.8, k / 100)]], ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); vline(svg, ax, o, bs, GREEN); dot(svg, ax.X(bs), ax.Y(ev(bs, 1)), 6, GREEN, c.surface); dot(g, ax.X(b / 100), ax.Y(ev(b / 100, k / 100)), 7, AMBER, c.surface); vleg(svg, [[BLUE, 'always folds'], [RED, 'always calls'], [AMBER, 'as chosen', '6 4']], o.R - 110, o.T + 8, fs, c.ink2);
      out.innerHTML = 'You gain <strong>' + ev(b / 100, k / 100).toFixed(2) + ' pots</strong> per bet on average. A clever opponent would now <strong>' + (Math.abs(b / 100 - bs) < 0.008 ? 'not care' : b / 100 < bs ? 'always fold' : 'always call') + '</strong>, and leave you ' + Math.min(ev(b / 100, 0), ev(b / 100, 1)).toFixed(2) + '.<br>For this bet, <strong>' + Math.round(100 * bs) + '%</strong> bluffs are right, and ' + Math.round(100 * ks) + '% calls by the other.' + NOTE + 'Simplified: you either have the best hand or nothing, and the other can only beat a bluff. Green: here it makes no difference what the other does.</span>';
    }
    live(draw);
  });

  /* Figure: fare */
  mk('fig-gs4-fare', function (q) {
    var F = 60, C0 = 2, to = [0], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs4-F', 'Fine', 10, 200, 5, F, '€', function (v) { F = v; draw(); }); sld(ctr, 'gs4-C', 'A check costs', 1, 10, 0.5, C0, '€ per person', function (v) { C0 = v; draw(); }); toggles(ctr, ['Fine goes to the company'], to, function () { draw(); }); var out = readout(q), T = 3, HA = 20;
    // a check brings back the fine, or, if the fine goes to the state, a fixed value to the company
    function eq() { return [Math.min(1, C0 / (to[0] ? F : HA)), Math.min(1, T / F)]; }
    function draw() {
      var c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, 270, 'Dodgers and checks over time'), svg = S.svg, fs = S.fs, e = eq(), o = wide({ L: 50, R: S.W - 14, T: 18, B: 220, x0: 0, x1: 0.32, y0: 0, y1: 0.6, xl: 'passengers checked', yl: 'passengers without a ticket' }, S.W, 640, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.1, 0.2, 0.3].map(function (v) { return [v, Math.round(100 * v) + '%']; }), yt: [0, 0.2, 0.4, 0.6].map(function (v) { return [v, Math.round(100 * v) + '%']; }) })), g = clipO(svg, o), i, j; for (i = 0; i < (big ? 14 : 8); i++) for (j = 0; j < 9; j++) { var x = 0.32 * (i + 0.5) / (big ? 14 : 8), y = 0.6 * (j + 0.5) / 9, dx = y > e[0] ? 1 : -1, dy = x > e[1] ? -1 : 1, X = ax.X(x), Y = ax.Y(y); arrow(g, X - 5 * dx, Y + 5 * dy, X + 5 * dx, Y - 5 * dy, c.muted, 1); } vline(svg, ax, o, e[1], BLUE); hline(svg, ax, o, e[0], RED); dot(svg, ax.X(e[1]), ax.Y(Math.min(0.6, e[0])), 8, GREEN, c.surface);
      out.innerHTML = 'In balance <strong>' + pct(e[0], 0) + '</strong> ride without a ticket and <strong>' + pct(e[1], 1) + '</strong> are checked.<br>' + (to[0] ? 'The company earns from the fine. So a higher fine lowers both numbers.' : 'The fine goes to the state. Change it: only the number of checks moves. The dodgers depend on what a check costs.') + NOTE + 'Ticket €3. If the fine does not go to the company, a dodger who is caught is worth €20 to it in some other way. Arrows: in which direction both sides change.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why does the penalty have no balance point with fixed moves?', 'Whatever one always does, the other can adapt to it', 'The goal is too large', 'Keepers do not think', 'It has several', 'One runs round in circles.'],
    ['What is a mixed strategy?', 'Choosing by chance with fixed proportions', 'Changing the plan each time', 'Playing two games', 'Copying the other', 'The proportions are planned, the single move is not.'],
    ['What did von Neumann prove in 1928?', 'Every finite zero-sum game of two has a best pair of mixtures', 'Bluffing never pays', 'Chess is a draw', 'Chance is always best', 'It was the beginning of game theory.'],
    ['How do you find the best mixture?', 'Make the opponent indifferent', 'Use your best shot most', 'Always mix half and half', 'Copy the opponent', 'It is where the two lines cross.'],
    ['May the opponent know your mixture?', 'Yes, only the next move must be secret', 'No, never', 'Only half of it', 'Only in football', 'A perfect mixture cannot be exploited.'],
    ['What did the study of 1,417 penalties show?', 'Professionals come close to the best mixture', 'Players always shoot right', 'Keepers never move', 'Penalties are pure luck', 'And they score equally often on both sides.'],
    ['How often may you bluff if you bet the size of the pot?', 'One bet in three', 'Never', 'Always', 'One in ten', 'The other pays 1 to win 2.'],
    ['What happens to bluffing when the bet is larger?', 'One may bluff more often', 'One must bluff less', 'Nothing', 'Bluffing becomes forbidden', 'The other pays more for the same information.'],
    ['What does a higher fine do in the inspector’s game if it goes to the state?', 'Fewer checks, just as many dodgers', 'No dodgers', 'More checks', 'Cheaper tickets', 'Dodgers depend on what a check costs the company.'],
    ['What are people bad at?', 'Behaving randomly', 'Finding patterns', 'Counting to ten', 'Copying others', 'They change too often and avoid long runs.']
  ]);
