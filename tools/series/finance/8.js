  var ERAS = [{ name: 'Contracts', color: '#7c3aed' }, { name: 'The formula', color: '#2563eb' }, { name: 'Limits', color: '#dc2626' }];
  var EVENTS = [
    { year: '6th century BC', icon: '🫒', era: 0, sec: 1, title: 'The olive presses', text: 'According to Aristotle, Thales reserves the presses in winter and makes a fortune in autumn.' },
    { year: '1900', icon: '🎓', era: 1, sec: 6, title: 'A first formula', text: 'Louis Bachelier calculates the prices of options in Paris and meets the equation of heat.' },
    { year: '1973', icon: '🧮', era: 1, sec: 5, title: 'Black, Scholes and Merton', text: 'They hedge away the risk and find the price. In the same year an exchange for options opens in Chicago.' },
    { year: '1979', icon: '🌿', era: 1, sec: 4, title: 'Two futures', text: 'Cox, Ross and Rubinstein explain the idea with a tree of small steps.' },
    { year: '1987', icon: '😨', era: 2, sec: 6, title: 'A smile of fear', text: 'After the crash, protection against a crash costs more than the formula says.' },
    { year: '1997', icon: '🏅', era: 1, sec: 7, title: 'Nobel Prize', text: 'Scholes and Merton are honoured. Black had died in 1995.' },
    { year: '1998', icon: '💥', era: 2, sec: 7, title: 'No buyers', text: 'The fund of the two laureates collapses when everybody wants to sell at the same time.' }
  ];
/* figures */
  function Phi(x) { return 1 - Qf(x); }
  // Black–Scholes without interest: {c: call, d: delta}
  function bs(S, K, s, T) { if (T <= 1e-9 || s <= 0) return { c: Math.max(0, S - K), d: S > K ? 1 : 0 }; if (S <= 0) return { c: 0, d: 0 }; var v = s * Math.sqrt(T), a = Math.log(S / K) / v + v / 2; return { c: S * Phi(a) - K * Phi(a - v), d: Phi(a) }; }
  /* Figure: kink */
  mk('fig-fn8-kink', function (q) {
    var put = 0, sell = 0, K = 100, x = 115, w = div('', q), ctr = div('fig-controls', q), s1 = buttons(ctr, ['Call: right to buy', 'Put: right to sell'], function (i) { put = i; draw(); }), s2 = buttons(ctr, ['You bought it', 'You sold it'], function (i) { sell = i; draw(); }); sld(ctr, 'fn8-K', 'Strike price', 80, 120, 1, K, ' €', function (v) { K = v; draw(); }); sld(ctr, 'fn8-x', 'Share on the last day', 50, 150, 1, x, ' €', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      s1(put); s2(sell); var c0 = bs(100, K, 0.2, 1).c, P = put ? c0 - 100 + K : c0, sg = sell ? -1 : 1, f = function (s) { return sg * (Math.max(0, put ? K - s : s - K) - P); }, c = C(), S = newSVG(w, q, 300, 'Profit of an option on its last day against the share price'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 50, x1: 150, y0: sell ? -52 : -32, y1: sell ? 32 : 52, xl: 'share on the last day, euros', yl: 'your profit, euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(50, 150, 5), yt: niceTicks(o.y0, o.y1, 5) })), g = clipO(svg, o), i, be = put ? K - P : K + P;
      var A = [], B = []; for (i = 0; i <= 200; i++) { var s = 50 + i / 2; A.push([s, f(s)]); } var pos = [[50, 0]].concat(A.map(function (p) { return [p[0], Math.max(0, p[1])]; })).concat([[150, 0]]), neg = [[50, 0]].concat(A.map(function (p) { return [p[0], Math.min(0, p[1])]; })).concat([[150, 0]]); shape(g, pos.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { fill: GREEN, 'fill-opacity': 0.2 }); shape(g, neg.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { fill: RED, 'fill-opacity': 0.2 });
      line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1.2); vline(svg, ax, o, K, c.faint); poly(g, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.8 }); var y = f(x); dot(svg, ax.X(x), Math.max(o.T, Math.min(o.B, ax.Y(y))), 6, y >= 0 ? GREEN : RED, c.surface); var used = put ? x < K : x > K;
      out.innerHTML = 'Premium: ' + eur(P) + '. The share ends at ' + x + ': the right is ' + (used ? 'used' : 'worthless') + '. You ' + (y >= 0 ? 'gain' : 'lose') + ' <strong>' + eur(Math.abs(y)) + '</strong>.<br>' + (sell ? 'At best you keep the premium. At worst you lose ' + (put ? 'up to ' + eur(K - P) + '.' : '<strong>without limit</strong>.') : 'At worst you lose the premium. The gain begins ' + (put ? 'below ' : 'above ') + be.toFixed(2) + ' euros.') + NOTE + 'The premium is that of the formula for a share at 100 euros, a volatility of 20% and one year.</span>';
    }
    live(draw);
  });

  /* Figure: two */
  mk('fig-fn8-two', function (q) {
    var U = 120, D = 90, p = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn8-U', 'Good future', 102, 160, 1, U, ' €', function (v) { U = v; draw(); }); sld(ctr, 'fn8-D', 'Bad future', 50, 98, 1, D, ' €', function (v) { D = v; draw(); }); sld(ctr, 'fn8-p', 'Chance of the good one', 5, 95, 5, p, '%', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var d = (U - 100) / (U - D), L = d * D, P = 100 * d - L, c = C(), S = newSVG(w, q, 300, 'Two futures of a share and the hedge'), svg = S.svg, fs = S.fs, nar = S.W < 560, W = Math.min(S.W, 760), x0 = (S.W - W) / 2, bw = nar ? W * 0.36 : 230, lx = x0 + 8, rx = x0 + W - bw - 8, card = function (x, y, h, col, L) { el('rect', { x: x, y: y, width: bw, height: h, rx: 8, fill: col, 'fill-opacity': 0.1, stroke: col }, svg); L.forEach(function (t, i) { txt(svg, x + bw / 2, y + 20 + i * 19, t[0], { size: fs(nar ? 9 : 10.5), fill: t[1] || c.ink2, weight: t[2] ? 700 : 400 }); }); };
      var f = function (v) { return v.toFixed(2).replace('-', '−'); }; card(lx, 92, 118, BLUE, [['today: 100.00', c.ink, 1], [f(d) + ' share: ' + f(100 * d)], ['loan: −' + f(L)], ['own money needed:'], [f(P), BLUE, 1]]); card(rx, 10, 118, GREEN, [['share: ' + f(U), c.ink, 1], [f(d) + ' share: ' + f(d * U)], ['loan back: −' + f(L)], ['left over: ' + f(d * U - L), GREEN, 1], [(nar ? 'owed: ' : 'owed to the buyer: ') + f(U - 100)]]); card(rx, 174, 118, RED, [['share: ' + f(D), c.ink, 1], [f(d) + ' share: ' + f(d * D)], ['loan back: −' + f(L)], ['left over: ' + f(0), RED, 1], [(nar ? 'owed: ' : 'owed to the buyer: ') + f(0)]]);
      var a = lx + bw + 5, b = rx - 7; arrow(svg, a, 140, b, 74, GREEN, 1 + 4 * p / 100, 9); arrow(svg, a, 162, b, 228, RED, 1 + 4 * (1 - p / 100), 9); txt(svg, (a + b) / 2, 92, p + '%', { size: fs(10.5), fill: GREEN, weight: 700 }); txt(svg, (a + b) / 2, 222, (100 - p) + '%', { size: fs(10.5), fill: RED, weight: 700 });
      out.innerHTML = 'The right to buy at 100 costs <strong>' + eur(P) + '</strong>, whatever the chance.<br>The average payout would be ' + eur(p / 100 * (U - 100)) + '. Whoever asked for that instead would ' + (Math.abs(p / 100 * (U - 100) - P) < 0.005 ? 'happen to be right.' : p / 100 * (U - 100) > P ? 'be undercut by somebody with this trick.' : 'give money away to somebody with this trick.') + NOTE + 'Buy ' + f(d) + ' of a share, borrow ' + eur(L) + '. In both futures exactly what is owed is left over. Without interest.</span>';
    }
    live(draw);
  });

  /* Figure: hedge */
  mk('fig-fn8-hedge', function (q) {
    var NS = [4, 12, 52, 250], m = 1, seed = 5, k = 12, s = 0.2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['4 steps', '12 steps', '52 steps', '250 steps'], function (i) { m = i; k = NS[m]; draw(); }), B = acts(ctr, ['Next step', 'To the end', 'New year'], function (i) { var n = NS[m]; if (i === 0) k = k >= n ? 0 : k + 1; else if (i === 1) k = n; else { seed++; k = 0; } draw(); }), out = readout(q);
    function path(r, n) { var P = [100], sd = s / Math.sqrt(1000), x = Math.log(100), i; for (i = 1; i <= 1000; i++) { x += sd * gauss(r) - sd * sd / 2; P.push(Math.exp(x)); } return P; }
    function run(P, n, upto) { var cash = bs(100, 100, s, 1).c, d = 0, i, H = [], pr = cash; for (i = 0; i <= upto; i++) { var S = P[Math.round(i * 1000 / n)], e = i === n ? 0 : bs(S, 100, s, 1 - i / n).d; if (i === n) { cash += d * S - Math.max(0, S - 100); H.push([i / n, d]); d = 0; } else { cash -= (e - d) * S; d = e; H.push([i / n, d]); } } return { cash: cash, d: d, H: H, pr: pr }; }
    var hc = {}; function errs(n) { if (hc[n]) return hc[n]; var r = warm(77), E = [], j, t; for (j = 0; j < 400; j++) { var P = [100], x = Math.log(100), sd = s / Math.sqrt(n), cash = bs(100, 100, s, 1).c, d = 0, S = 100; for (t = 0; t < n; t++) { var e = bs(S, 100, s, 1 - t / n).d; cash -= (e - d) * S; d = e; x += sd * gauss(r) - sd * sd / 2; S = Math.exp(x); } E.push(cash + d * S - Math.max(0, S - 100)); } return hc[n] = E; }
    function draw() {
      set(m); var n = NS[m]; k = Math.min(k, n); var P = path(warm(seed), n), Z = run(P, n, k), E = errs(n), c = C(), S = newSVG(w, q, 380, 'Share price, number of shares held and the remainder of the hedge'), svg = S.svg, fs = S.fs, i, T = Math.round(k * 1000 / n), hi = Math.max(112, maxOf(P)) * 1.03, lo = Math.min(88, minOf(P)) * 0.97, st = S.W < 560, W = Math.min(S.W, 860), x0 = (S.W - W) / 2, R = st ? S.W - 14 : x0 + W * 0.66;
      var o = { L: x0 + 50, R: R, T: 14, B: 160, x0: 0, x1: 1, y0: lo, y1: hi, yl: 'share, euros' }, ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(lo, hi, 4) })); hline(svg, ax, o, 100, c.muted); poly(svg, P.slice(0, T + 1).filter(function (v, i) { return i % 4 === 0 || i === T; }).map(function (v, i, a) { return [i === a.length - 1 ? T / 1000 : i * 4 / 1000, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.8 }); for (i = 0; i <= k && n <= 52; i++) dot(svg, ax.X(i / n), ax.Y(P[Math.round(i * 1000 / n)]), 2.6, BLUE, 'none');
      var o2 = { L: x0 + 50, R: R, T: 184, B: st ? 262 : 330, x0: 0, x1: 1, y0: 0, y1: 1.05, xl: 'time in years', yl: 'shares held' }, a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 1, 5), yt: niceTicks(0, 1, 2) })), Q = []; Z.H.forEach(function (h, i) { var nx = i + 1 < Z.H.length ? Z.H[i + 1][0] : h[0]; Q.push([h[0], h[1]], [nx, h[1]]); }); poly(svg, Q, a2.X, a2.Y, { stroke: GREEN, 'stroke-width': 2 });
      var M = 9, h = hist(E.map(function (e) { return Math.max(-M + 0.01, Math.min(M - 0.01, e)); }), -M, M, 36), o3 = st ? { L: x0 + 50, R: R, T: 326, B: 360 } : { L: x0 + W * 0.66 + 56, R: x0 + W - 12, T: 40, B: 330 }; o3.x0 = -M; o3.x1 = M; o3.y0 = 0; o3.y1 = maxOf(h) * 1.08; var a3 = axes(svg, c, fs, ext(o3, { xt: niceTicks(-8, 8, 4), yt: [], xl: st ? '' : 'left over, euros' })); bars(svg, a3, h, -M, M, 1, AMBER, 0.75); txt(svg, (o3.L + o3.R) / 2, o3.T - 8, 'what is left in 400 years', { size: fs(9.5), fill: c.ink2 }); if (k === n) { var xe = a3.X(Math.max(-M, Math.min(M, Z.cash))); line(svg, xe, o3.T, xe, o3.B, RED, 2.2); }
      var Sn = P[T], sd = Math.sqrt(E.reduce(function (a, b) { return a + b * b; }, 0) / E.length); out.innerHTML = (k < n ? (k ? 'Step ' + k + ' of ' + n : 'Start') + ': the share stands at ' + Sn.toFixed(2) + '. You now hold <strong>' + Z.d.toFixed(2) + '</strong> shares and ' + (Z.cash < 0 ? 'owe ' : 'have ') + eur(Math.abs(Z.cash)) + '.' : 'The year is over. The share stands at ' + Sn.toFixed(2) + ', and you owed the buyer ' + eur(Math.max(0, Sn - 100)) + '. Left over: <strong>' + eur(Z.cash) + '</strong>.') + '<br>You received ' + eur(Z.pr) + ' as a premium. With ' + n + ' steps the usual remainder is ±' + sd.toFixed(2) + ' euros.' + NOTE + 'Without hedging, a rise to 140 would cost you 32 euros. Press “Next step” to begin again after the end.</span>';
    }
    live(draw);
  });

  /* Figure: heat */
  mk('fig-fn8-heat', function (q) {
    var TT = 1, s = 25, x = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn8-T', 'Time left', 0, 24, 0.5, 12, ' months', function (v) { TT = v / 12; draw(); }); sld(ctr, 'fn8-s', 'Volatility', 5, 80, 5, s, '% a year', function (v) { s = v; draw(); }); sld(ctr, 'fn8-S', 'Share today', 50, 150, 1, x, ' €', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 310, 'Value of a call against the share price for different times'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 50, x1: 150, y0: 0, y1: 62, xl: 'share today, euros', yl: 'value of the right, euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(50, 150, 5), yt: niceTicks(0, 60, 6) })), g = clipO(svg, o), cur = function (T, a) { var P = [], i; for (i = 0; i <= 200; i++) { var z = 50 + i / 2; P.push([z, bs(z, 100, s / 100, T).c]); } poly(g, P, ax.X, ax.Y, a); };
      [1, 2, 3, 4, 5].forEach(function (i) { cur(TT * i / 6, { stroke: AMBER, 'stroke-width': 1, 'stroke-opacity': 0.55 }); }); cur(0, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); cur(TT, { stroke: RED, 'stroke-width': 2.8 }); var V = bs(x, 100, s / 100, TT), e = 22; if (TT > 0) line(g, ax.X(x - e), ax.Y(V.c - V.d * e), ax.X(x + e), ax.Y(V.c + V.d * e), GREEN, 1.6); dot(svg, ax.X(x), ax.Y(Math.min(62, V.c)), 6, RED, c.surface); vleg(svg, [[RED, 'value today'], [c.muted, 'value on the last day', '5 4'], [GREEN, 'slope: shares to hold']], o.L + 12, o.T + 8, fs, c.ink2);
      var now = Math.max(0, x - 100); out.innerHTML = 'The right to buy at 100 is worth <strong>' + eur(V.c) + '</strong> today.<br>If it had to be used at once, it would bring ' + eur(now) + '. The rest, ' + eur(Math.max(0, V.c - now)) + ', is the value of <strong>waiting</strong>. To hedge it one holds ' + V.d.toFixed(2) + ' shares.' + NOTE + 'Orange: the time in between. The kink spreads like heat, faster with more volatility.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is an option?', 'A right without a duty', 'A duty without a right', 'A share in a company', 'A loan', 'One may, but one does not have to.'],
    ['What is the most the buyer of a call can lose?', 'The premium', 'The price of the share', 'There is no limit', 'Nothing', 'That is what makes it like insurance.'],
    ['Who takes the unlimited risk?', 'The seller of a call without a hedge', 'The buyer of a call', 'The buyer of a put', 'Nobody', 'The share can rise as high as it likes.'],
    ['Why does the chance of rising not occur in the price?', 'It is already contained in the price of the share', 'It is always 50%', 'It has been forgotten', 'It is secret', 'A share and a loan imitate the option in every future.'],
    ['What is delta?', 'The number of shares one holds as a hedge', 'The fee of the exchange', 'The last day', 'The rate of interest', 'It is the slope of the curve of values.'],
    ['What happens to the value of an option if the share swings more?', 'It rises', 'It falls', 'It stays the same', 'It becomes negative', 'One takes part in the good swings and not in the bad ones.'],
    ['Which physical process obeys the same equation?', 'Heat spreading in a bar', 'A stone falling', 'A planet orbiting', 'Light in a lens', 'With time running backwards from the last day.'],
    ['What happens to the remainder if one hedges more often?', 'It becomes smaller', 'It becomes larger', 'It stays the same', 'It is always zero', 'It falls with the square root of the number of steps.'],
    ['What does an airline buy a call on fuel for?', 'As protection against rising prices', 'To sell fuel', 'To save taxes', 'As decoration', 'If the price falls, it lets the right lapse.'],
    ['When does the hedge fail?', 'When prices jump or there are no buyers', 'On Mondays', 'When the share stands still', 'When interest rates are low', 'The formula assumes that one can always trade.']
  ]);
