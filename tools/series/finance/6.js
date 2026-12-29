  var ERAS = [{ name: 'Old wisdom', color: '#7c3aed' }, { name: 'Theory', color: '#2563eb' }, { name: 'Practice', color: '#d97706' }];
  var EVENTS = [
    { year: 'Antiquity', icon: '🥚', era: 0, sec: 1, title: 'Three parts', text: 'The Talmud advises dividing one’s money between land, goods and cash.' },
    { year: '1952', icon: '📐', era: 1, sec: 1, title: 'Fifteen pages', text: 'Harry Markowitz treats gain and risk together for the first time.' },
    { year: '1964', icon: '🌊', era: 1, sec: 4, title: 'The common part', text: 'William Sharpe shows that only risk which cannot be spread away is rewarded.' },
    { year: '1968', icon: '🔟', era: 2, sec: 4, title: 'Ten are nearly enough', text: 'John Evans and Stephen Archer fill baskets at random and measure the swing.' },
    { year: '1990', icon: '🏅', era: 1, sec: 1, title: 'Nobel Prize', text: 'Markowitz, Sharpe and Merton Miller share the prize for economics.' },
    { year: '2008', icon: '⛈️', era: 2, sec: 6, title: 'All together', text: 'In the financial crisis shares fall all over the world at the same time.' },
    { year: '2009', icon: '🟰', era: 2, sec: 5, title: 'Equal parts', text: 'None of fourteen clever methods is reliably better than the same amount in everything.' }
  ];
/* figures */
  /* Figure: mix */
  mk('fig-fn6-mix', function (q) {
    var rho = -0.3, b = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn6-r', 'Correlation', -1, 1, 0.1, rho, '', function (v) { rho = v; draw(); }); sld(ctr, 'fn6-b', 'Share of ice cream', 0, 100, 5, b, '%', function (v) { b = v; draw(); }); var out = readout(q), sA = 18, sB = 26, mA = 5, mB = 8;
    function pt(x, R) { return [Math.sqrt(Math.max(0, x * x * sB * sB + (1 - x) * (1 - x) * sA * sA + 2 * x * (1 - x) * R * sA * sB)), (1 - x) * mA + x * mB]; }
    function draw() {
      setVal(ctr, 'fn6-r', rho.toFixed(1).replace('-', '−')); var c = C(), S = newSVG(w, q, 300, 'Swing and expected gain of mixtures of two companies'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 32, y0: 4, y1: 9, xl: 'swing, % a year', yl: 'expected gain, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: niceTicks(4, 9, 5) })), cur = function (R, a) { var P = [], i; for (i = 0; i <= 100; i++) P.push(pt(i / 100, R)); poly(svg, P, ax.X, ax.Y, a); };
      cur(1, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }); cur(-1, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }); cur(rho, { stroke: BLUE, 'stroke-width': 2.8 }); var xm = Math.max(0, Math.min(1, (sA * sA - rho * sA * sB) / (sA * sA + sB * sB - 2 * rho * sA * sB))), m = pt(xm, rho), p = pt(b / 100, rho); dot(svg, ax.X(m[0]), ax.Y(m[1]), 5, GREEN, c.surface);
      [[0, 'umbrellas'], [1, 'ice cream']].forEach(function (z) { var e = pt(z[0], rho); dot(svg, ax.X(e[0]), ax.Y(e[1]), 5, AMBER, c.surface); txt(svg, ax.X(e[0]), ax.Y(e[1]) + (z[0] ? -10 : 18), z[1], { size: fs(10), fill: AMBER, weight: 700 }); }); dot(svg, ax.X(p[0]), ax.Y(p[1]), 7, RED, c.surface); txt(svg, ax.X(3.2), ax.Y(6.62), '−1', { size: fs(9.5), fill: c.muted }); txt(svg, ax.X(23), ax.Y(6.05), '+1', { size: fs(9.5), fill: c.muted });
      var av = (1 - b / 100) * sA + b / 100 * sB; out.innerHTML = 'Your mixture: expected gain ' + p[1].toFixed(2) + '%, swing <strong>' + p[0].toFixed(1) + '%</strong>. The average of the two would be ' + av.toFixed(1) + '%.<br>The calmest mixture (green) has ' + Math.round(100 * xm) + '% ice cream and a swing of ' + m[0].toFixed(1) + '%.' + NOTE + (rho >= 0.999 ? 'In step: nothing is gained by mixing.' : rho <= -0.999 ? 'In exact opposition the swing can be removed entirely.' : 'Red: your mixture. Dashed: what would be possible with correlations of +1 and −1.') + '</span>';
    }
    live(draw);
  });

  /* Figure: many */
  mk('fig-fn6-many', function (q) {
    var n = 10, rho = 0.25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn6-n', 'Shares in the basket', 1, 60, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'fn6-c', 'Correlation between them', 0, 0.9, 0.05, rho, '', function (v) { rho = v; draw(); }); var out = readout(q), s = 30;
    function draw() {
      var f = function (k) { return s * Math.sqrt(rho + (1 - rho) / k); }, fl = s * Math.sqrt(rho), c = C(), S = newSVG(w, q, 290, 'Swing of a basket against the number of shares'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 242, x0: 0.4, x1: 60.6, y0: 0, y1: 33, xl: 'number of shares', yl: 'swing, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60']], yt: niceTicks(0, 30, 3) })), bw = (o.R - o.L) / 60.2, k;
      for (k = 1; k <= 60; k++) { var x = ax.X(k) - bw * 0.4, a = k === n ? 1 : 0.45; box(svg, x, ax.Y(f(k)), bw * 0.8, ax.Y(fl) - ax.Y(f(k)), BLUE, a); box(svg, x, ax.Y(fl), bw * 0.8, o.B - ax.Y(fl), RED, a); } [[BLUE, 'can be spread away'], [RED, 'common to all, remains']].forEach(function (p, i) { var xx = o.R - (S.W < 500 ? 165 : 190), yy = 14 + 18 * i; box(svg, xx, yy, 12, 12, p[0], 0.8); txt(svg, xx + 17, yy + 10, p[1], { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      var gone = rho < 1 ? 100 * (s - f(n)) / (s - fl) : 0; out.innerHTML = 'One share alone: 30%. A basket of ' + n + ': <strong>' + f(n).toFixed(1) + '%</strong>. With endlessly many: ' + fl.toFixed(1) + '%.<br>With ' + n + (n > 1 ? ' shares' : ' share') + ', ' + Math.round(gone) + '% of what can be spread away is gone.' + NOTE + (rho === 0 ? 'Without anything in common the swing falls with the square root of the number, without a floor.' : 'More shares cannot break through the red floor.') + '</span>';
    }
    live(draw);
  });

  /* Figure: own */
  mk('fig-fn6-own', function (q) {
    var NM = ['Umbrellas', 'Ice cream', 'Safe bonds', 'Machines'], M = [5, 7, 2.5, 9], SD = [18, 24, 6, 30], R = [[1, -0.3, 0.1, 0.2], [-0.3, 1, 0, 0.35], [0.1, 0, 1, -0.2], [0.2, 0.35, -0.2, 1]], W = [40, 10, 10, 60], w = div('', q), ctr = div('fig-controls', q);
    function pf(x) { var s = 0, m = 0, v = 0, i, j; x.forEach(function (a) { s += a; }); if (s <= 0) { x = [1, 1, 1, 1]; s = 4; } for (i = 0; i < 4; i++) { m += x[i] / s * M[i]; for (j = 0; j < 4; j++) v += x[i] * x[j] / s / s * R[i][j] * SD[i] * SD[j]; } return [Math.sqrt(v), m]; }
    var A = [], i, j, k; for (i = 0; i <= 20; i++) for (j = 0; i + j <= 20; j++) for (k = 0; i + j + k <= 20; k++) { var x = [5 * i, 5 * j, 5 * k, 100 - 5 * (i + j + k)]; A.push([x, pf(x)]); } var calm = A.reduce(function (a, b) { return b[1][0] < a[1][0] ? b : a; }), best = A.reduce(function (a, b) { return (b[1][1] - 2) / b[1][0] > (a[1][1] - 2) / a[1][0] ? b : a; });
    acts(ctr, ['Equal parts', 'Calmest', 'Most gain per swing'], function (i) { W = [[25, 25, 25, 25], calm[0], best[0]][i].slice(); W.forEach(function (v, k) { setR(ctr, 'fn6-w' + k, v); setVal(ctr, 'fn6-w' + k, v + ' parts'); }); draw(); }); NM.forEach(function (n, i) { sld(ctr, 'fn6-w' + i, n, 0, 100, 5, W[i], ' parts', function (v) { W[i] = v; draw(); }); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 310, 'Swing and expected gain of 1771 mixtures of four investments'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 33, y0: 2, y1: 9.8, xl: 'swing, % a year', yl: 'expected gain, % a year' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: niceTicks(2, 9, 7) })), p = pf(W), d = '', up = -9, lo = 99, alt = null;
      A.forEach(function (a) { d += 'M' + ax.X(a[1][0]).toFixed(1) + ' ' + ax.Y(a[1][1]).toFixed(1) + 'h2v2h-2z'; if (a[1][0] <= p[0] + 0.05 && a[1][1] > up) up = a[1][1]; }); el('path', { d: d, fill: BLUE, 'fill-opacity': 0.4 }, svg); NM.forEach(function (n, i) { dot(svg, ax.X(SD[i]), ax.Y(M[i]), 4.5, AMBER, c.surface); txt(svg, ax.X(SD[i]) + (i === 3 ? -4 : 8), ax.Y(M[i]) + (i === 3 ? -10 : 14), n.toLowerCase(), { size: fs(9.5), fill: AMBER, weight: 700, anchor: i === 3 ? 'end' : 'start' }); }); dot(svg, ax.X(calm[1][0]), ax.Y(calm[1][1]), 5, GREEN, c.surface); dot(svg, ax.X(p[0]), ax.Y(p[1]), 7.5, RED, c.surface);
      var s = W.reduce(function (a, b) { return a + b; }, 0), sh = s ? W.map(function (v) { return Math.round(100 * v / s) + '%'; }) : ['25%', '25%', '25%', '25%'], miss = up - p[1]; out.innerHTML = 'Your mixture (' + sh.join(', ') + '): expected gain <strong>' + p[1].toFixed(1) + '%</strong>, swing <strong>' + p[0].toFixed(1) + '%</strong>.<br>' + (miss > 0.12 ? 'With the same swing up to ' + up.toFixed(1) + '% would be possible.' : 'You are <strong>on the edge</strong>. Nothing better is possible at this swing.') + NOTE + 'Green: the calmest mixture. All figures are invented, and in reality nobody knows them so exactly.</span>';
    }
    live(draw);
  });

  /* Figure: storm */
  mk('fig-fn6-storm', function (q) {
    var cr = 1, seed = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Quiet year', 'Year with a crisis'], function (i) { cr = i; draw(); }); acts(ctr, ['Another year'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      set(cr); var r = warm(seed), N = 250, K = 30, X = [], P = [], B = [[0, 100]], Rt = [], i, t; for (i = 0; i < K; i++) { X.push(100); P.push([[0, 100]]); Rt.push([]); } for (t = 1; t <= N; t++) { var st = cr && t > 120 && t <= 155, f = (st ? -0.011 + 0.028 * gauss(r) : 0.0003 + 0.006 * gauss(r)), s = 0; for (i = 0; i < K; i++) { var z = f * (0.7 + 0.6 * i / K) + 0.0135 * gauss(r); Rt[i].push(z); X[i] *= 1 + Math.max(-0.4, z); s += X[i] / K; if (t % 2 === 0) P[i].push([t, X[i]]); } B.push([t, s]); }
      var cor = function (a, b) { var s = 0, n = 0, V = Rt.map(function (R) { var x = R.slice(a, b), m = x.reduce(function (p, q) { return p + q; }, 0) / x.length, v = 0; x = x.map(function (y) { v += (y - m) * (y - m); return y - m; }); return [x, Math.sqrt(v)]; }), i, j, k; for (i = 0; i < K; i++) for (j = 0; j < i; j++) { var c = 0; for (k = 0; k < b - a; k++) c += V[i][0][k] * V[j][0][k]; s += c / V[i][1] / V[j][1]; n++; } return s / n; }, all = P.map(function (p) { return maxOf(p.map(function (z) { return z[1]; })); }), hi = Math.min(260, maxOf(all) * 1.04);
      var c = C(), S = newSVG(w, q, 310, 'Thirty shares and their average during a year'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 250, y0: 20, y1: hi, xl: 'trading days', yl: 'price, start = 100' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 250, 5), yt: niceTicks(20, hi, 5) })), g = clipO(svg, o); if (cr) { box(g, ax.X(120), o.T, ax.X(155) - ax.X(120), o.B - o.T, RED, 0.08); txt(svg, ax.X(137), o.T + 12, 'crisis', { size: fs(10), fill: RED, weight: 700 }); } P.forEach(function (p) { poly(g, p, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.4 }); }); poly(g, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 });
      var dd = function (L) { var m = 0, x = 0; L.forEach(function (p) { m = Math.max(m, p[1]); x = Math.max(x, 1 - p[1] / m); }); return 100 * x; }, md = median(P.map(dd)), co = cor(0, 120), cs = cr ? cor(120, 155) : 0; out.innerHTML = 'Deepest fall: <strong>' + Math.round(dd(B)) + '%</strong> for the basket, ' + Math.round(md) + '% for a typical single share.<br>Average correlation: ' + co.toFixed(2) + ' on quiet days' + (cr ? ', <strong>' + cs.toFixed(2) + '</strong> in the crisis. The basket falls with its contents.' : '. The basket is far calmer than its contents.') + NOTE + 'Red: equal parts of all thirty. Blue: the single shares. An invented year.</span>';
    }
    live(draw);
  });

  quiz([
    ['What decides about the risk of a mixture?', 'How strongly the parts move together', 'Only the number of parts', 'The names of the companies', 'The highest gain', 'Many baskets that fall together are of no use.'],
    ['What does a correlation of −1 mean?', 'One rises exactly when the other falls', 'They have nothing in common', 'They move in step', 'Both always fall', 'Then the swing can be removed entirely.'],
    ['Two independent shares with a swing of 20% each: how large is it with half of each?', 'About 14%', '20%', '40%', '0%', '20 divided by the square root of 2.'],
    ['What remains with very many shares?', 'The risk that all have in common', 'Nothing', 'The risk of the smallest company', 'Twice the risk', 'War, interest rates and hard times affect all.'],
    ['Which risk is rewarded in the long run, according to Sharpe?', 'The one that cannot be spread away', 'Every risk', 'The one of a single company', 'None', 'Nobody pays for something that can be avoided free of charge.'],
    ['What is an efficient mixture?', 'One with the highest gain for its swing', 'The cheapest one', 'One without any risk', 'One with only one share', 'It lies on the upper left edge.'],
    ['Why does the calculated best mixture often disappoint?', 'The data about the future are estimates', 'The mathematics is wrong', 'Computers are too slow', 'Shares cannot be divided', 'Errors in the data are even magnified.'],
    ['How did equal parts do against fourteen clever methods?', 'None was reliably better', 'All were much better', 'Equal parts lost everything', 'It was never tested', 'The study appeared in 2009.'],
    ['What happens to correlations in a crisis?', 'They rise', 'They fall to zero', 'They become negative', 'They stay the same', 'Everybody sells everything at the same time.'],
    ['You own only a calm share and add a little of a wild, independent one. What happens to the swing?', 'It usually falls', 'It always rises', 'It doubles', 'It stays the same', 'At first the cancelling outweighs the wildness.']
  ]);
