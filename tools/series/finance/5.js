  var ERAS = [{ name: 'Random walks', color: '#2563eb' }, { name: 'Wild days', color: '#dc2626' }, { name: 'Theory of markets', color: '#d97706' }];
  var EVENTS = [
    { year: '1900', icon: '🎓', era: 0, sec: 1, title: 'A strange thesis', text: 'Louis Bachelier describes prices as a matter of chance and finds the equation of heat.' },
    { year: '1905', icon: '🍺', era: 0, sec: 3, title: 'The drunkard', text: 'Karl Pearson asks about the random walk. In the same year Einstein explains the dance of pollen grains.' },
    { year: '1953', icon: '🌾', era: 0, sec: 3, title: 'No pattern', text: 'Maurice Kendall looks for rhythms in prices and finds almost none.' },
    { year: '1963', icon: '☁️', era: 1, sec: 4, title: 'Cotton', text: 'Benoit Mandelbrot shows that extreme moves are far too frequent for the bell curve.' },
    { year: '1970', icon: '📚', era: 2, sec: 7, title: 'All that is known', text: 'Eugene Fama sums up the evidence that prices contain all known information.' },
    { year: '1982', icon: '🌩️', era: 2, sec: 6, title: 'Storms come in groups', text: 'Robert Engle publishes a formula for volatility that remembers.' },
    { year: '1987', icon: '⬇️', era: 1, sec: 4, title: 'Black Monday', text: 'On 19 October the American market falls by 22.6% in a day.' }
  ];
/* figures */
  // Student t with nu degrees of freedom, scaled to unit variance (nu > 2); large nu: normal
  function tdist(r, nu) { if (nu >= 30) return gauss(r); var s = 0, i, g; for (i = 0; i < nu; i++) { g = gauss(r); s += g * g; } return gauss(r) / Math.sqrt(s / nu) * Math.sqrt((nu - 2) / nu); }
  /* Figure: walks */
  mk('fig-fn5-walks', function (q) {
    var s = 20, seed = 2, k = 0, all = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['All forty', 'Only one'], function (i) { all = 1 - i; draw(); }); sld(ctr, 'fn5-s', 'Volatility', 5, 60, 5, s, '% a year', function (v) { s = v; draw(); }); acts(ctr, ['Another drunkard', 'New market'], function (i) { if (i) seed++; else k = (k + 1) % 40; draw(); }); var out = readout(q);
    function draw() {
      set(1 - all); var r = warm(seed), N = 1000, sd = s / 100 / Math.sqrt(250), P = [], i, j; for (i = 0; i < 40; i++) { var x = 0, a = [[0, 100]]; for (j = 1; j <= N; j++) { x += sd * gauss(r) - sd * sd / 2; if (j % 5 === 0) a.push([j / 250, 100 * Math.exp(x)]); } P.push(a); }
      var f = function (z, t) { return 100 * Math.exp(z * s / 100 * Math.sqrt(t) - s * s / 2e4 * t); }, hi = Math.max(f(2.7, 4), 130), lo = Math.max(0, f(-2.7, 4) * 0.95), c = C(), S = newSVG(w, q, 320, 'Random walks of prices'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 272, x0: 0, x1: 4, y0: lo, y1: hi, xl: 'years', yl: 'price in euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 4, 4), yt: niceTicks(lo, hi, 5) })), g = clipO(svg, o);
      if (all) { P.forEach(function (a, i) { if (i !== k) poly(g, a, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.35 }); }); [-2, 2].forEach(function (z) { fplot(svg, ax, o, function (t) { return f(z, t); }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 120); }); } poly(g, P[k], ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 });
      var inn = P.filter(function (a) { var e = a[a.length - 1][1]; return e > f(-2, 4) && e < f(2, 4); }).length, e = P[k][P[k].length - 1][1]; out.innerHTML = 'The red one ends at <strong>' + eur(e) + '</strong>. ' + (all ? inn + ' of 40 end between the dashed lines. About 38 are expected.' : 'Do you see a trend? It is pure chance.') + '<br>Usual distance after one year: ' + s + '%, after four years: ' + 2 * s + '%, twice as much.' + NOTE + 'The dashed lines open like a square root: fast at first, then ever more slowly. All prices are invented.</span>';
    }
    live(draw);
  });

  /* Figure: tails */
  mk('fig-fn5-tails', function (q) {
    var nu = 3, seed = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn5-nu', 'Thinness of the tails', 3, 15, 1, nu, '', function (v) { nu = v; draw(); }); acts(ctr, ['Ten new years'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 2500, A = [], B = [], i; for (i = 0; i < N; i++) { A.push(gauss(r)); B.push(tdist(r, nu)); } var c = C(), S = newSVG(w, q, 340, 'Daily moves in two markets'), svg = S.svg, fs = S.fs, M = Math.min(14, Math.max(8, maxOf(B.map(Math.abs)) * 1.05)), st = function (D) { var m = maxOf(D.map(Math.abs)); return { m: m, n4: D.filter(function (v) { return Math.abs(v) > 4; }).length, q: D.filter(function (v) { return Math.abs(v) < 0.5; }).length }; };
      [[A, 'bell curve', BLUE], [B, 'fat tails', RED]].forEach(function (p, k) { var o = wide({ L: 50, R: S.W - 14, T: 24 + 146 * k, B: 150 + 146 * k, x0: 0, x1: 10, y0: -M, y1: M, xl: k ? 'years' : '', yl: 'day’s move, %' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: k ? niceTicks(0, 10, 5) : [], yt: niceTicks(-M, M, 4) })), d = '', y0 = ax.Y(0); p[0].forEach(function (v, i) { d += 'M' + ax.X(i / 250).toFixed(1) + ' ' + y0.toFixed(1) + 'V' + ax.Y(Math.max(-M, Math.min(M, v))).toFixed(1); }); el('path', { d: d, stroke: p[2], 'stroke-width': 0.9, 'stroke-opacity': 0.75, fill: 'none' }, svg); txt(svg, o.L + 8, o.T + 2, p[1], { size: fs(10.5), fill: p[2], weight: 700, anchor: 'start' }); });
      var a = st(A), b = st(B); out.innerHTML = 'Largest day: ' + a.m.toFixed(1) + '% with the bell curve, <strong>' + b.m.toFixed(1) + '%</strong> with fat tails.<br>Days beyond 4%: ' + a.n4 + ' and <strong>' + b.n4 + '</strong>. Quiet days below 0.5%: ' + a.q + ' and ' + b.q + '.' + NOTE + 'Both markets have a volatility of 1% a day. ' + (nu === 3 ? 'With 3 a move twice as large is about eight times as rare, as in real markets.' : 'The larger the number, the more the lower one resembles the bell curve.') + '</span>';
    }
    live(draw);
  });

  /* Figure: days */
  mk('fig-fn5-days', function (q) {
    var b = 10, wo = 0, seed = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn5-b', 'Leave out the best', 0, 30, 1, b, ' days', function (v) { b = v; draw(); }); sld(ctr, 'fn5-w', 'Leave out the worst', 0, 30, 1, wo, ' days', function (v) { wo = v; draw(); }); acts(ctr, ['Another market'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 5000, R = [], i; for (i = 0; i < N; i++) R.push(Math.max(-0.25, Math.min(0.25, 0.00035 + 0.011 * tdist(r, 3)))); var ix = R.map(function (v, i) { return i; }).sort(function (x, y) { return R[x] - R[y]; }), no = {}, lose = {}; for (i = 0; i < b; i++) no[ix[N - 1 - i]] = 1; for (i = 0; i < wo; i++) { no[ix[i]] = 1; } var A = [[0, 0]], B = [[0, 0]], x = 0, y = 0; for (i = 0; i < N; i++) { var l = Math.log(1 + R[i]); x += l; if (!no[i]) y += l; if (i % 10 === 9) { A.push([(i + 1) / 250, x / Math.LN10]); B.push([(i + 1) / 250, y / Math.LN10]); } }
      var al = A.concat(B).map(function (p) { return p[1]; }), lo = Math.min(-0.4, minOf(al) - 0.08), hi = Math.max(0.7, maxOf(al) + 0.1), tk = []; [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].forEach(function (v) { if (lg(v) >= lo && lg(v) <= hi) tk.push([lg(v), String(v * 100 >= 1000 ? (v * 100).toLocaleString('en-GB') : Math.round(v * 100))]); });
      var c = C(), S = newSVG(w, q, 310, 'Value of 100 euros over twenty years with and without the extreme days'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 20, y0: lo, y1: hi, xl: 'years', yl: 'euros, ratio scale' }, S.W, 820, 54), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 20, 4), yt: tk })); poly(svg, A, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.8 }); poly(svg, B, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 }); for (i = 0; i < b; i++) line(svg, ax.X(ix[N - 1 - i] / 250), o.B, ax.X(ix[N - 1 - i] / 250), o.B - 9, GREEN, 1.6); for (i = 0; i < wo; i++) line(svg, ax.X(ix[i] / 250), o.B, ax.X(ix[i] / 250), o.B - 9, RED, 1.6); vleg(svg, [[c.muted, 'all 5,000 days'], [BLUE, 'without the days left out']], o.L + 12, o.T + 8, fs, c.ink2);
      var ea = 100 * Math.exp(x), eb = 100 * Math.exp(y); out.innerHTML = '100 euros become ' + eur(ea) + '. Without ' + (b + wo) + ' of 5,000 days: <strong>' + eur(eb) + '</strong>.' + (b && !wo ? '<br>The ' + b + ' best days make ' + Math.round(100 * (1 - eb / ea)) + '% of the final result.' : b && wo ? '<br>Both together largely cancel out.' : wo ? '<br>That is ' + (eb / ea).toFixed(1) + ' times as much.' : '') + NOTE + 'Ticks at the bottom: the days left out. The best day here was +' + (100 * R[ix[N - 1]]).toFixed(1) + '%, the worst −' + (-100 * R[ix[0]]).toFixed(1) + '%.</span>';
    }
    live(draw);
  });

  /* Figure: memory */
  mk('fig-fn5-memory', function (q) {
    var m = 0, seed = 2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['With a memory', 'Without a memory'], function (i) { m = i; draw(); }); acts(ctr, ['New days'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      set(m); var r = warm(seed), N = 6000, R = [], h = 1, x = 0, i, k; for (i = 0; i < N; i++) { x = Math.sqrt(h) * gauss(r); R.push(x); h = m ? 1 : 0.02 + 0.09 * x * x + 0.89 * h; } var ac = function (D) { var mu = 0, v = 0, a = []; D.forEach(function (z) { mu += z / N; }); D.forEach(function (z) { v += (z - mu) * (z - mu); }); for (k = 1; k <= 40; k++) { var s = 0; for (i = k; i < N; i++) s += (D[i] - mu) * (D[i - k] - mu); a.push(s / v); } return a; }, a = ac(R), b = ac(R.map(Math.abs));
      var c = C(), S = newSVG(w, q, 350, 'Daily moves and their similarity to earlier days'), svg = S.svg, fs = S.fs, D = R.slice(1000, 2500), M = Math.max(5, maxOf(D.map(Math.abs)) * 1.05), o1 = wide({ L: 50, R: S.W - 14, T: 14, B: 130, x0: 0, x1: 6, y0: -M, y1: M, yl: 'day’s move, %' }, S.W, 820, 50), a1 = axes(svg, c, fs, ext(o1, { xt: niceTicks(0, 6, 6), yt: niceTicks(-M, M, 4) })), d = ''; D.forEach(function (v, i) { d += 'M' + a1.X(i / 250).toFixed(1) + ' ' + a1.Y(0).toFixed(1) + 'V' + a1.Y(v).toFixed(1); }); el('path', { d: d, stroke: AMBER, 'stroke-width': 0.9, 'stroke-opacity': 0.8, fill: 'none' }, svg); txt(svg, o1.R, o1.B + 28, 'years', { size: fs(9.5), fill: c.ink2, anchor: 'end' });
      var o = wide({ L: 50, R: S.W - 14, T: 176, B: 302, x0: 0, x1: 41, y0: -0.1, y1: 0.4, xl: 'days back', yl: 'similarity' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 40, 4), yt: niceTicks(0, 0.4, 4) })), bw = (o.R - o.L) / 41 * 0.36; line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted, 1); for (k = 0; k < 40; k++) { var y = ax.Y(a[k]), z = ax.Y(b[k]), y0 = ax.Y(0); box(svg, ax.X(k + 1) - bw, Math.min(y, y0), bw, Math.abs(y - y0), BLUE, 0.85); box(svg, ax.X(k + 1), Math.min(z, y0), bw, Math.abs(z - y0), RED, 0.75); } vleg(svg, [[BLUE, 'direction'], [RED, 'size of the move']], o.R - (S.W < 500 ? 115 : 145), o.T + 4, fs, c.ink2);
      var av = function (z) { return z.slice(0, 20).reduce(function (s, v) { return s + v; }, 0) / 20; }; out.innerHTML = m ? 'Every day is thrown afresh. Neither direction nor size resembles the days before.' : 'The direction does not resemble the days before: ' + av(a).toFixed(2).replace('-', '−') + ' on average. The size does: <strong>' + av(b).toFixed(2) + '</strong>.<br>Wild days come in groups.'; out.innerHTML += NOTE + 'Similarity: 1 would be a perfect echo, 0 none at all. Calculated from 6,000 invented days, of which six years are shown.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why, according to Bachelier, can the next move not be foreseen?', 'What is known is already in the price', 'Prices are secret', 'Computers are too slow', 'Buyers are always right', 'If a rise were certain, it would already have happened.'],
    ['How does uncertainty grow with time?', 'With the square root', 'In proportion', 'With the square', 'Not at all', 'In four times the time, twice as much.'],
    ['A share moves by 1% a day. How much is it in a year of 250 days?', 'About 16%', 'About 250%', 'About 1%', 'About 50%', 'The square root of 250 is about 16.'],
    ['What are fat tails?', 'Extreme days are far more frequent than expected', 'Prices that only rise', 'Days without trading', 'Large companies', 'The bell curve falls off too fast.'],
    ['How strongly did the American market fall on 19 October 1987?', 'By 22.6%', 'By 2.3%', 'By 90%', 'By 7%', 'According to the bell curve this could never happen.'],
    ['Twice the size, eight times as rare: what is this?', 'A rule for large moves in real markets', 'The bell curve', 'A law of 1900', 'The rule of 72', 'It is a power law.'],
    ['What happens if the ten best of 5,000 days are left out?', 'A large part of the gain is often missing', 'Nothing noticeable', 'The gain doubles', 'The price becomes negative', 'A few days decide a great deal.'],
    ['What has a memory in the market?', 'The size of the moves', 'The direction of the moves', 'Both', 'Neither', 'Wild days come in groups.'],
    ['Which equation did Bachelier find?', 'That of heat conduction', 'That of gravity', 'E = mc²', 'That of a lens', 'Five years before Einstein used it for pollen grains.'],
    ['A chart shows a “clear trend”. What should one think of first?', 'That chance draws such pictures as well', 'That one must buy', 'That one must sell', 'That the chart is forged', 'Look at a few random walks to see for yourself.']
  ]);
