  var ERAS = [{ name: 'Markets', color: '#0d9488' }, { name: 'Theory', color: '#2563eb' }, { name: 'Counting', color: '#d97706' }];
  var EVENTS = [
    { year: '1602', icon: '⛵', era: 0, sec: 1, title: 'A book lies open', text: 'The Dutch East India Company lets everyone sign up for shares, which can be sold on.' },
    { year: '1609', icon: '🐻', era: 0, sec: 1, title: 'Betting on a fall', text: 'Isaac Le Maire sells shares that he does not own. The next year such sales are forbidden.' },
    { year: '1610', icon: '🌶️', era: 0, sec: 1, title: 'Paid in spice', text: 'The company pays its first dividend, partly in mace.' },
    { year: '1938', icon: '🐄', era: 1, sec: 4, title: 'A cow for her milk', text: 'John Burr Williams defines the value of a share by its dividends.' },
    { year: '1959', icon: '➗', era: 1, sec: 4, title: 'The short formula', text: 'Myron Gordon publishes his work on dividends, growth and price.' },
    { year: '1981', icon: '🎢', era: 2, sec: 6, title: 'Too much movement', text: 'Robert Shiller shows that prices swing far more than the dividends that follow.' },
    { year: '2018', icon: '🏆', era: 2, sec: 7, title: 'Four in a hundred', text: 'Hendrik Bessembinder finds that a few shares account for the whole gain of the market.' }
  ];
/* figures */
  /* Figure: book */
  mk('fig-fn4-book', function (q) {
    var side = 0, thin = 0, n = 600, w = div('', q), ctr = div('fig-controls', q), s1 = buttons(ctr, ['Buy', 'Sell'], function (i) { side = i; draw(); }), s2 = buttons(ctr, ['Quiet market', 'Nervous market'], function (i) { thin = i; draw(); }); sld(ctr, 'fn4-n', 'Your order', 0, 3000, 50, n, ' shares', function (v) { n = v; draw(); }); var out = readout(q), V = [200, 320, 450, 380, 620, 540, 700, 660, 810, 900], B = [260, 300, 400, 520, 470, 690, 610, 780, 740, 880];
    function draw() {
      s1(side); s2(thin); var f = thin ? 0.3 : 1, A = V.map(function (v, i) { return [100.1 + 0.1 * i * (1 + thin), v * f]; }), D = B.map(function (v, i) { return [99.9 - 0.1 * i * (1 + thin), v * f]; }), L = side ? D : A, left = n, cost = 0, last = null, E = L.map(function (o) { var t = Math.min(left, o[1]); left -= t; cost += t * o[0]; if (t > 0) last = o[0]; return t; }), got = n - left;
      var c = C(), S = newSVG(w, q, 300, 'Orders waiting to buy and to sell at each price'), svg = S.svg, fs = S.fs, x0 = 98 , x1 = 102, o = wide({ L: 50, R: S.W - 14, T: 34, B: 252, x0: x0 - 0.1, x1: x1 + 0.1, y0: 0, y1: 950, xl: 'price in euros', yl: 'shares waiting' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(98, 102, 4), yt: niceTicks(0, 900, 3) })), bw = (ax.X(0.2) - ax.X(0)) * (thin ? 0.8 : 0.42);
      [[D, BLUE, side], [A, RED, !side]].forEach(function (p) { p[0].forEach(function (z, i) { var e = p[2] ? E[i] : 0, x = ax.X(z[0]) - bw / 2; box(svg, x, ax.Y(z[1]), bw, o.B - ax.Y(z[1]), p[1], 0.65); if (e > 0) { box(svg, x, ax.Y(z[1]), bw, ax.Y(z[1] - e) - ax.Y(z[1]), c.surface, 0.8); el('rect', { x: x, y: ax.Y(z[1]), width: bw, height: ax.Y(z[1] - e) - ax.Y(z[1]), fill: 'none', stroke: p[1], 'stroke-dasharray': '3 2' }, svg); } }); });
      txt(svg, ax.X(99), 22, 'want to buy', { size: fs(10.5), fill: BLUE, weight: 700 }); txt(svg, ax.X(101), 22, 'want to sell', { size: fs(10.5), fill: RED, weight: 700 }); if (last) { arrow(svg, ax.X(100), 40, ax.X(last), 40, AMBER, 2.2, 7); }
      out.innerHTML = got ? 'You ' + (side ? 'sell' : 'buy') + ' ' + Math.round(got).toLocaleString('en-GB') + ' shares for <strong>' + (cost / got).toFixed(2) + '</strong> euros on average. The last one goes at <strong>' + last.toFixed(2) + '</strong>.<br>Your haste cost ' + eur(Math.abs(cost - 100 * got)) + ' compared with a price of 100.' + (left > 0.5 ? ' For ' + Math.round(left) + ' shares there was <strong>nobody left</strong>.' : '') : 'No order, no trade. The highest bid and the lowest offer do not meet.'; out.innerHTML += NOTE + 'Dashed: what your order takes away. The arrow shows how far the price has moved.</span>';
    }
    live(draw);
  });

  /* Figure: stairs */
  mk('fig-fn4-stairs', function (q) {
    var g = 3, r = 7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-g', 'Growth of the dividend', 0, 7, 0.25, g, '% a year', function (v) { g = v; draw(); }); sld(ctr, 'fn4-r', 'The rate you ask for', 3, 12, 0.25, r, '% a year', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      var N = 60, V = [], t, a = (1 + g / 100) / (1 + r / 100); for (t = 1; t <= N; t++) V.push(4 / (1 + r / 100) * Math.pow(a, t - 1)); var ok = r > g + 1e-9, P = ok ? 400 / (r - g) : Infinity, ten = ok ? 1 - Math.pow(a, 10) : 0, rest = ok ? Math.pow(a, N) : 1, top = Math.max(4, maxOf(V)) * 1.08;
      var c = C(), S = newSVG(w, q, 290, 'Present value of the dividend of each year'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 20, B: 242, x0: 0, x1: N, y0: 0, y1: top, xl: 'year', yl: 'euros, value today' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 6), yt: niceTicks(0, top, 4) })), bw = (o.R - o.L) / N;
      V.forEach(function (v, i) { box(svg, ax.X(i) + bw * 0.1, ax.Y(v), bw * 0.8, o.B - ax.Y(v), i < 10 ? BLUE : TEAL, i < 10 ? 0.85 : 0.6); }); vleg(svg, [[BLUE, 'the first ten years'], [TEAL, 'later years']], o.R - (S.W < 500 ? 130 : 165), o.T + 22, fs, c.ink2);
      out.innerHTML = ok ? 'All dividends together are worth <strong>' + eur(P) + '</strong> today.<br>The first ten years make up ' + Math.round(100 * ten) + '%. ' + (rest > 0.005 ? Math.round(100 * rest) + '% comes only after year 60.' : 'After year 60 hardly anything comes.') : 'The dividend grows as fast as you discount, or faster. The sum has <strong>no end</strong>.<br>No company can grow faster than everything else for ever, so the assumption is wrong.'; out.innerHTML += NOTE + 'Next year’s dividend is 4 euros. One point more growth would make ' + (r - g > 1.001 ? eur(400 / (r - g - 1)) + ' of it' : 'the sum endless') + '.</span>';
    }
    live(draw);
  });

  /* Figure: expect */
  mk('fig-fn4-expect', function (q) {
    var m = 40, T = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-m', 'Price', 8, 100, 1, m, ' × yearly profit', function (v) { m = v; draw(); }); sld(ctr, 'fn4-T', 'Fast growth lasts', 3, 20, 1, T, ' years', function (v) { T = v; draw(); }); var out = readout(q), r = 0.08, gl_ = 0.02;
    function val(g) { var s = 0, t; for (t = 1; t <= T; t++) s += Math.pow((1 + g) / (1 + r), t); return s + Math.pow((1 + g) / (1 + r), T) * (1 + gl_) / (r - gl_); }
    function draw() {
      var lo = -0.5, hi = 2, k; for (k = 0; k < 60; k++) { var g = (lo + hi) / 2; if (val(g) > m) hi = g; else lo = g; } g = lo; var N = 20, E = [], F = [], t; for (t = 0; t <= N; t++) { E.push(t <= T ? Math.pow(1 + g, t) : Math.pow(1 + g, T) * Math.pow(1 + gl_, t - T)); F.push(Math.pow(1 + gl_, t)); } var top = Math.max(2, maxOf(E)) * 1.08;
      var c = C(), S = newSVG(w, q, 290, 'Profits that the price assumes'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 20, B: 242, x0: -0.5, x1: N + 0.5, y0: 0, y1: top, xl: 'years from now', yl: 'yearly profit, today = 1' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: niceTicks(0, top, 5) })), bw = (o.R - o.L) / (N + 1);
      E.forEach(function (v, i) { box(svg, ax.X(i) - bw * 0.38, ax.Y(v), bw * 0.76, o.B - ax.Y(v), i && i <= T ? BLUE : TEAL, 0.7); }); poly(svg, F.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.4 }); vleg(svg, [[BLUE, 'fast growth'], [AMBER, 'steady business, 2% a year']], o.L + 12, o.T + 8, fs, c.ink2);
      out.innerHTML = 'For this price to be right, profits must ' + (g >= 0 ? 'grow' : 'shrink') + ' by <strong>' + (100 * Math.abs(g)).toFixed(1) + '% a year</strong> for ' + T + ' years.<br>Then they are ' + p2(Math.pow(1 + g, T)) + ' times today’s.' + (g > 0.25 ? ' Very few companies have ever managed that.' : g < gl_ ? ' The market expects less than steady business.' : '') + NOTE + 'Assumed: the owners ask for 8% a year, can take out the whole profit, and after the fast years growth is 2%. A steady business would then cost 17 times its profit.</span>';
    }
    live(draw);
  });

  /* Figure: moods */
  mk('fig-fn4-moods', function (q) {
    var s = 0.25, seed = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn4-s', 'Strength of the moods', 0, 60, 5, 25, '%', function (v) { s = v / 100; draw(); }); acts(ctr, ['Another century'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 160, D = [4], i, x = 0, u = 0; for (i = 1; i <= N; i++) { u = 0.95 * u + 0.09 * gauss(r); D.push(4 * Math.pow(1.02, i) * Math.exp(u)); } var V = new Array(N + 1); V[N] = D[N] * 1.02 / 0.04; for (i = N - 1; i >= 0; i--) V[i] = (V[i + 1] + D[i + 1]) / 1.06; var P = [], ph = Math.exp(-1 / 6), k = Math.sqrt(1 - ph * ph); x = gauss(r); for (i = 0; i <= 100; i++) { P.push(V[i] * Math.exp(s * x)); x = ph * x + k * gauss(r); }
      var Tn = function (a) { return a.slice(0, 101).map(function (v, i) { return v / Math.pow(1.02, i); }); }, v = Tn(V), p = Tn(P), dd = Tn(D).map(function (z) { return 25 * z; }), hi = Math.max(160, maxOf(p.concat(dd)) * 1.28), sd = function (a) { var l = []; for (var j = 1; j < a.length; j++) l.push(Math.log(a[j] / a[j - 1])); var m = l.reduce(function (z, y) { return z + y; }, 0) / l.length; return Math.sqrt(l.reduce(function (z, y) { return z + (y - m) * (y - m); }, 0) / l.length); };
      var c = C(), S = newSVG(w, q, 300, 'Price and later known value over a hundred years'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 100, y0: 0, y1: hi, xl: 'years', yl: 'euros, long-term growth removed' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, hi, 5) })), g = clipO(svg, o);
      [[p, RED, 1.8], [v, BLUE, 2.6], [dd, GREEN, 1.6]].forEach(function (z) { poly(g, z[0].map(function (y, i) { return [i, y]; }), ax.X, ax.Y, { stroke: z[1], 'stroke-width': z[2] }); }); vleg(svg, [[RED, 'price'], [BLUE, 'value, known afterwards'], [GREEN, 'dividend × 25']], o.L + 12, o.T + 6, fs, c.ink2); var a = sd(p), b = sd(v), mx = 0, mn = 9; p.forEach(function (y, i) { mx = Math.max(mx, y / v[i]); mn = Math.min(mn, y / v[i]); });
      out.innerHTML = 'From year to year the value moves by ' + (100 * b).toFixed(1) + '%, the price by <strong>' + (100 * a).toFixed(1) + '%</strong>, ' + (a / b).toFixed(a / b < 9.95 ? 1 : 0) + ' times as much.<br>At its dearest the share cost ' + p2(mx) + ' times its value, at its cheapest ' + p2(mn) + ' times.' + NOTE + 'An invented market. Even with strong moods the price keeps coming back to the value, but it often takes years.</span>';
    }
    live(draw);
  });

  quiz([
    ['Who fixes the price of a share?', 'Buyers and sellers whose orders meet', 'The state', 'The company', 'The newspaper', 'The price in the news is that of the last trade.'],
    ['What happens with a very large order to buy?', 'It uses up the cheap offers and drives the price up', 'It lowers the price', 'It is always refused', 'Nothing', 'One eats one’s way up the list.'],
    ['What is a share worth according to Williams?', 'The sum of all future dividends, discounted', 'The price of the factory', 'The highest price of the year', 'The number of employees', 'Only the dividends really come out of the company.'],
    ['Dividend 4 euros, rate 7%, growth 3%. What is the value?', '100 euros', '40 euros', '57 euros', '133 euros', '4 divided by 0.04.'],
    ['Why do experts disagree about the value?', 'Small differences in growth change it greatly', 'They cannot calculate', 'Dividends are secret', 'Shares have no price', 'What counts is the difference between rate and growth.'],
    ['A company reports a record profit and its share falls. How can this be?', 'Even more had been expected', 'The report was printed badly', 'Profits do not matter', 'Shares always fall in the evening', 'The price already contained the expectation.'],
    ['What did Robert Shiller find in 1981?', 'Prices swing far more than later dividends', 'Prices never change', 'Dividends swing more than prices', 'Shares are worthless', 'Five to thirteen times too much.'],
    ['Where does the money go when you buy a share on the market?', 'To the previous owner', 'To the company', 'To the state', 'It disappears', 'The company gets money only for new shares.'],
    ['Which shares account for the whole gain of the American market since 1926?', 'About 4% of them', 'About half', 'Almost all of them equally', 'Those with the longest names', 'Most earned less than safe loans to the state.'],
    ['What was new about the company of 1602?', 'Its shares could be sold on easily', 'It had ships', 'It made profits', 'It belonged to the king', 'So a stock market came into being.']
  ]);
