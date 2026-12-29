  var ERAS = [{ name: 'Ideas', color: '#7c3aed' }, { name: 'Bets', color: '#d97706' }, { name: 'Ruin', color: '#dc2626' }];
  var EVENTS = [
    { year: '1738', icon: '🎩', era: 0, sec: 5, title: 'The beggar and the prince', text: 'Daniel Bernoulli measures the value of money by its logarithm.' },
    { year: '1956', icon: '📞', era: 0, sec: 4, title: 'A tip by telephone', text: 'John Kelly connects betting with the theory of information.' },
    { year: '1962', icon: '🃏', era: 1, sec: 6, title: 'Against the dealer', text: 'Edward Thorp publishes a method of winning at blackjack and chooses the stakes according to Kelly.' },
    { year: '1998', icon: '💥', era: 2, sec: 1, title: 'Good bets, too large', text: 'Long-Term Capital Management loses 4.6 billion dollars in less than four months.' },
    { year: '2016', icon: '🪙', era: 1, sec: 1, title: 'The loaded coin', text: 'In an experiment 28% of the players go broke with a coin that is on their side.' },
    { year: '2019', icon: '🧍', era: 0, sec: 5, title: 'One life, one row', text: 'Ole Peters argues that economics has confused the average over people with the average over time.' }
  ];
/* figures */
  /* Figure: game */
  mk('fig-fn7-game', function (q) {
    var f = 50, r = warm(Date.now() % 100000 + 1), Y = [25], K = [25], T = [], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn7-f', 'Your stake', 0, 100, 1, f, '% of your money', function (v) { f = v; draw(); });
    function toss() { if (T.length >= 300) return; var h = r() < 0.6 ? 1 : 0, y = Y[Y.length - 1], k = K[K.length - 1]; T.push(h); y *= 1 + (h ? 1 : -1) * f / 100; Y.push(y < 0.01 ? 0 : y); K.push(k * (h ? 1.2 : 0.8)); }
    acts(ctr, ['Toss once', 'Toss 20 times', 'Start again'], function (i) { if (i === 2) { Y = [25]; K = [25]; T = []; } else for (var n = i ? 20 : 1; n > 0; n--) toss(); draw(); }); var out = readout(q);
    function draw() {
      var n = T.length, y = Y[n], al = Y.concat(K).filter(function (v) { return v > 0; }).map(lg), lo = Math.max(-2, Math.min(0, Math.floor(minOf(al)))), hi = Math.max(3, Math.ceil(maxOf(al) + 0.1)), N = Math.max(20, n), tk = [], i; for (i = lo; i <= hi; i++) tk.push([i, i < 0 ? String(Math.pow(10, i)) : i < 6 ? Math.pow(10, i).toLocaleString('en-GB') : '10' + sup(i)]); var c = C(), S = newSVG(w, q, 320, 'Your fortune toss by toss'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 16, B: 244, x0: 0, x1: N, y0: lo, y1: hi, xl: '', yl: 'euros, ratio scale' }, S.W, 820, 58), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: tk })), g = clipO(svg, o), z = function (L) { return L.map(function (v, i) { return [i, v > 0 ? lg(v) : lo - 0.2]; }); };
      hline(svg, ax, o, lg(25), c.faint); poly(g, z(K), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.8 }); poly(g, z(Y), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); dot(svg, ax.X(n), Math.min(o.B, ax.Y(y > 0 ? Math.max(lo, lg(y)) : lo)), 5, y > 0 ? BLUE : RED, c.surface); vleg(svg, [[BLUE, 'you'], [c.muted, 'a player who always bets 20%']], o.L + 12, o.T + 8, fs, c.ink2);
      var L = T.slice(-24), s = Math.min(24, (S.W - 40) / 24), x0 = S.W / 2 - L.length * s / 2; L.forEach(function (h, i) { el('circle', { cx: x0 + (i + 0.5) * s, cy: 292, r: s * 0.4, fill: h ? GREEN : RED, 'fill-opacity': 0.85 }, svg); if (s > 15) txt(svg, x0 + (i + 0.5) * s, 296, h ? 'H' : 'T', { size: 10.5, fill: '#fff', weight: 700 }); }); if (!n) txt(svg, S.W / 2, 296, 'press “Toss once”', { size: fs(10.5), fill: c.muted });
      out.innerHTML = !n ? 'You have <strong>25 euros</strong>. The coin comes up heads 60% of the time. Heads doubles your stake.' : 'After ' + n + ' tosses you have <strong>' + (y ? eur(y) : 'nothing') + '</strong>, the other player ' + eur(K[n]) + '.<br>Heads: ' + Math.round(100 * T.reduce(function (a, b) { return a + b; }, 0) / n) + '%. Your highest amount was ' + eur(maxOf(Y)) + '.' + (n >= 300 ? ' The evening is over.' : ''); out.innerHTML += NOTE + 'You may change the stake at any time. Below one cent you are out. The evening ends after 300 tosses.</span>';
    }
    live(draw);
  });

  /* Figure: summit */
  mk('fig-fn7-summit', function (q) {
    var p = 60, b = 1, f = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn7-p', 'Chance of winning', 20, 90, 1, p, '%', function (v) { p = v; draw(); }); sld(ctr, 'fn7-b', 'Profit per euro staked', 0.5, 4, 0.25, b, ' €', function (v) { b = v; draw(); }); sld(ctr, 'fn7-s', 'Your stake', 0, 99, 1, f, '% of your money', function (v) { f = v; draw(); }); var out = readout(q);
    function draw() {
      var P = p / 100, g = function (x) { return 100 * (Math.exp(P * Math.log(1 + b * x) + (1 - P) * Math.log(Math.max(1e-12, 1 - x))) - 1); }, k = Math.max(0, (P * b - (1 - P)) / b), gm = g(k), F = f / 100, z = null, lo = k, hi = 0.9999, i; if (k > 0) { for (i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } z = lo; }
      var top = Math.max(1, gm * 1.35), bot = -Math.max(2, gm * 1.3), c = C(), S = newSVG(w, q, 300, 'Growth per bet against the stake'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 20, B: 252, x0: 0, x1: 100, y0: bot, y1: top, xl: 'stake, % of your money', yl: 'growth per bet, %' }, S.W, 820, 54), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(bot, top, 5) })), G = clipO(svg, o); if (z) { box(G, ax.X(0), o.T, ax.X(100 * z) - ax.X(0), o.B - o.T, GREEN, 0.07); box(G, ax.X(100 * z), o.T, o.R - ax.X(100 * z), o.B - o.T, RED, 0.07); } else box(G, o.L, o.T, o.R - o.L, o.B - o.T, RED, 0.07);
      line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1.2); var Q = []; for (i = 0; i <= 199; i++) Q.push([i / 2, Math.max(bot * 3, g(i / 200))]); poly(G, Q, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); if (k > 0) { dot(svg, ax.X(100 * k), ax.Y(gm), 5, GREEN, c.surface); txt(svg, ax.X(100 * k), ax.Y(gm) - 10, 'Kelly', { size: fs(10), fill: GREEN, weight: 700 }); } var gf = g(F); dot(svg, ax.X(f), Math.min(o.B - 3, ax.Y(gf)), 6.5, RED, c.surface);
      out.innerHTML = 'Best stake: <strong>' + (100 * k).toFixed(1) + '%</strong>' + (k > 0 ? '. The growth disappears at ' + (100 * z).toFixed(1) + '%.' : '. The game is not in your favour. <strong>Do not play</strong>.') + '<br>With ' + f + '% your money ' + (Math.abs(gf) < 0.005 ? 'stands still' : (gf > 0 ? 'grows by ' : 'shrinks by ') + Math.abs(gf).toFixed(2) + '% per bet') + '. After 100 bets one euro has typically become ' + (function (v) { return v < 0.01 ? 'less than a cent' : eur(v); })(Math.pow(1 + gf / 100, 100)) + '.' + NOTE + 'Your average advantage is ' + (100 * (P * b - 1 + P)).toFixed(0).replace('-', '−') + ' cents per euro staked.</span>';
    }
    live(draw);
  });

  /* Figure: crowd */
  mk('fig-fn7-crowd', function (q) {
    var f = 60, n = 50, seed = 8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn7-cf', 'Everyone stakes', 5, 90, 5, f, '%', function (v) { f = v; draw(); }); sld(ctr, 'fn7-cn', 'Tosses', 10, 100, 5, n, '', function (v) { n = v; draw(); }); acts(ctr, ['Another evening'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), M = 300, F = f / 100, U = lg(1 + F), D = lg(1 - F), E = [], c = C(), i, j, H = [], P = []; for (i = 0; i < M; i++) { var x = 0, a = [[0, 0]]; for (j = 1; j <= n; j++) { x += r() < 0.6 ? U : D; a.push([j, x]); } E.push(x); P.push(a); } var av = lg(1 + 0.2 * F), md = 0.6 * U + 0.4 * D, lo = Math.max(-12, Math.min(-1, minOf(E))), hi = Math.max(1, maxOf(E), av * n) * 1.05, tk = []; for (i = Math.ceil(lo); i <= hi; i++) if (hi - lo < 9 || i % 2 === 0) tk.push([i, i === 0 ? '1' : Math.abs(i) < 4 ? (i < 0 ? '1/' : '') + Math.pow(10, Math.abs(i)).toLocaleString('en-GB') : '10' + sup(i)]);
      var S = newSVG(w, q, 310, 'Fortunes of three hundred players'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 16, B: 262, x0: 0, x1: n, y0: lo, y1: hi, xl: 'tosses', yl: 'fortune, start = 1' }, S.W, 820, 58), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, n, 5), yt: tk })), g = clipO(svg, o); for (i = 0; i < M; i += 2) poly(g, P[i], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.7, 'stroke-opacity': 0.22 }); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1); poly(g, [[0, 0], [n, av * n]], ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.6, 'stroke-dasharray': '7 4' }); poly(g, [[0, 0], [n, md * n]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.8 }); vleg(svg, [[AMBER, 'expected average', '7 4'], [RED, 'player in the middle']], o.L + 12, o.B - 26, fs, c.ink2);
      var poor = E.filter(function (v) { return v < 0; }).length, sum = 0; E.forEach(function (v) { sum += Math.pow(10, v); }); var mx = Math.pow(10, maxOf(E)), sh = function (v) { return v >= 100 ? big0(v) : v >= 0.01 ? p2(v) : 'less than a hundredth'; }, big0 = function (v) { return v < 1e6 ? Math.round(v).toLocaleString('en-GB') : sci(v, 2); };
      out.innerHTML = 'Expected average: <strong>' + sh(Math.pow(10, av * n)) + '</strong> times the start. Player in the middle: <strong>' + sh(Math.pow(10, md * n)) + '</strong>.<br>' + Math.round(100 * poor / M) + '% have less than at the start. The luckiest one owns ' + Math.round(100 * mx / sum) + '% of everything.' + NOTE + 'The coin is always on the players’ side with 60 to 40. Blue: every second one of the 300.</span>';
    }
    live(draw);
  });

  /* Figure: half */
  mk('fig-fn7-half', function (q) {
    var k = 50, a = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn7-k', 'Your stake', 5, 200, 5, k, '% of Kelly', function (v) { k = v; draw(); }); sld(ctr, 'fn7-a', 'Your true advantage', 10, 150, 10, a, '% of what you think', function (v) { a = v; draw(); }); var out = readout(q);
    function draw() {
      var A = a / 100, g = function (x) { return 100 * (2 * A * x / 100 - x * x / 1e4); }, h = function (x) { var e = 2 * A / (x / 100) - 1; return e <= 0 ? 100 : 100 * Math.pow(0.5, e); }, c = C(), S = newSVG(w, q, 300, 'Growth and chance of halving against the stake'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 200, y0: -40, y1: Math.max(128, 100 * A * A * 1.1), xl: 'stake, % of the Kelly stake you calculated', yl: '%' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 200, 4), yt: niceTicks(-40, o.y1, 6) })), G = clipO(svg, o); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1.2);
      var P = [], Q = [], x; for (x = 1; x <= 200; x++) { P.push([x, g(x)]); Q.push([x, h(x)]); } poly(G, P, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 2.8 }); poly(G, Q, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }); vline(svg, ax, o, k, c.muted); dot(svg, ax.X(k), Math.min(o.B, ax.Y(g(k))), 6, GREEN, c.surface); dot(svg, ax.X(k), ax.Y(h(k)), 6, RED, c.surface); vleg(svg, [[GREEN, 'growth'], [RED, 'chance of ever halving', '6 4']], o.L + 12, o.T + 6, fs, c.ink2); var v = g(k);
      out.innerHTML = 'Growth: <strong>' + v.toFixed(0).replace('-', '−') + '%</strong> of the possible. Chance of seeing your money halved at some time: <strong>' + (h(k) < 0.05 ? 'almost 0' : h(k) >= 99.95 ? '100' : h(k).toFixed(h(k) < 9.95 ? 1 : 0)) + '%</strong>.<br>' + (v < -0.01 ? 'You bet so much that you lose in the long run.' : k > 100 * A ? 'You are beyond the summit. Less would bring more.' : 'The summit is at ' + Math.round(100 * A) + '% of the calculated stake.') + NOTE + 'Calculated for many small bets. ' + (a < 100 ? 'You think your advantage is larger than it is.' : a > 100 ? 'For once you were too modest.' : 'Here your estimate is exactly right.') + '</span>';
    }
    live(draw);
  });

  quiz([
    ['You lose 50% and then gain 50%. Where do you stand?', 'At 75% of the start', 'At the start', 'At 125%', 'At 50%', '0.5 × 1.5 = 0.75.'],
    ['A coin comes up heads 60% of the time and doubles the stake. What is Kelly’s stake?', '20% of the money', '60%', '100%', '5%', 'Probability of winning minus probability of losing.'],
    ['What happens at about twice the Kelly stake?', 'Growth falls to zero', 'Growth doubles', 'Nothing changes', 'One can no longer lose', 'Beyond that one loses in the long run.'],
    ['How much should be bet on a game without an advantage?', 'Nothing', 'Half', 'Everything at once', 'Twice as much after each loss', 'No system of stakes makes a bad game good.'],
    ['How did 61 players do with the loaded coin?', 'About a quarter lost everything', 'All became rich', 'Nobody lost', 'All lost everything', '28% went broke with a coin on their side.'],
    ['Why can the average rise while almost everyone loses?', 'A few very lucky players pull it up', 'The average is calculated wrongly', 'The coin changes', 'Money is created', 'The player in the middle shows the usual fate.'],
    ['How much growth does half the Kelly stake give?', 'Three quarters', 'Half', 'A quarter', 'None', 'The summit is flat.'],
    ['Why should one rather bet too little?', 'One’s own advantage is usually overestimated', 'Because of taxes', 'Small bets always win', 'It is the law', 'On the right of the summit it goes down steeply.'],
    ['Where did John Kelly work?', 'In the laboratories of a telephone company', 'In a casino', 'In a bank', 'In an observatory', 'He was thinking about information on noisy lines.'],
    ['What went wrong at Long-Term Capital Management?', 'Good bets that were far too large', 'All bets were nonsense', 'The computers failed', 'The money was stolen', 'With borrowed money a small wrong move was enough.']
  ]);
