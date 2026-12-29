  var ERAS = [{ name: 'Measuring', color: '#2563eb' }, { name: 'The simple way', color: '#0d9488' }, { name: 'Warnings', color: '#dc2626' }];
  var EVENTS = [
    { year: '1968', icon: '📏', era: 0, sec: 3, title: '115 funds', text: 'Michael Jensen finds that the funds on average do not even earn back their costs.' },
    { year: '1976', icon: '⛵', era: 1, sec: 3, title: 'Bogle’s folly', text: 'John Bogle opens the first index fund for the public. Experts make fun of it.' },
    { year: '1980', icon: '♾️', era: 0, sec: 7, title: 'Not entirely perfect', text: 'Grossman and Stiglitz show that prices cannot contain everything, or nobody would look for information.' },
    { year: '1991', icon: '➕', era: 0, sec: 3, title: 'Three pages', text: 'William Sharpe explains with simple arithmetic why active investors as a group must lag behind.' },
    { year: '1996', icon: '🪦', era: 2, sec: 5, title: 'The lost funds', text: 'Elton, Gruber and Blake add the closed funds to the statistics again.' },
    { year: '2010', icon: '🎲', era: 0, sec: 4, title: 'Luck or skill?', text: 'Fama and French compare real funds with simulated ones.' },
    { year: '2014', icon: '⚠️', era: 2, sec: 6, title: 'Pseudo-mathematics', text: 'Four mathematicians warn against rules that have been fitted to the past.' },
    { year: '2017', icon: '🤝', era: 1, sec: 1, title: 'The bet is decided', text: 'After ten years Warren Buffett’s index fund is far ahead of five funds of hedge funds.' }
  ];
/* figures */
  /* Figure: fees */
  mk('fig-fn10-fees', function (q) {
    var f = 1.5, T = 40, r = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn10-f', 'Yearly fee', 0, 3, 0.1, f, '%', function (v) { f = v; draw(); }); sld(ctr, 'fn10-T', 'Years', 5, 50, 1, T, '', function (v) { T = v; draw(); }); sld(ctr, 'fn10-r', 'The market earns', 1, 10, 0.5, r, '% a year', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      var A = function (t) { return 10000 * Math.pow(1 + r / 100, t); }, B = function (t) { return 10000 * Math.pow((1 + r / 100) * (1 - f / 100), t); }, P = [], Q = [], i, top = A(T) * 1.05; for (i = 0; i <= 100; i++) { P.push([T * i / 100, A(T * i / 100)]); Q.push([T * i / 100, B(T * i / 100)]); } var c = C(), S = newSVG(w, q, 300, 'Growth with and without fees'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 14, T: 16, B: 252, x0: 0, x1: T, y0: 0, y1: top, xl: 'years', yl: 'euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 5), yt: mTicks(0, top, 5) })), px = function (L) { return L.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }); };
      shape(svg, px(P).concat(px(Q).reverse()), { fill: RED, 'fill-opacity': 0.22 }); shape(svg, px(Q).concat([[o.R, o.B], [o.L, o.B]]), { fill: BLUE, 'fill-opacity': 0.14 }); poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 }); poly(svg, Q, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); vleg(svg, [[RED, 'without a fee'], [BLUE, 'what is left for you']], o.L + 12, o.T + 8, fs, c.ink2); var a = A(T), b = B(T);
      out.innerHTML = '10,000 euros become <strong>' + eur(b) + '</strong> instead of ' + eur(a) + '. The fee has eaten <strong>' + Math.round(100 * (1 - b / a)) + '%</strong> of the final amount.<br>Of the gain alone it is ' + Math.round(100 * (a - b) / (a - 10000)) + '%.' + NOTE + 'The red area is not all paid as fees. Over long times most of it is growth that the fees would have earned.</span>';
    }
    live(draw);
  });

  /* Figure: stars */
  mk('fig-fn10-stars', function (q) {
    var y = 5, seed = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn10-y', 'Years', 0, 12, 1, y, '', function (v) { y = v; draw(); }); acts(ctr, ['One more year', 'A thousand new managers'], function (i) { if (i) { seed++; y = 0; } else y = Math.min(12, y + 1); setR(ctr, 'fn10-y', y); setVal(ctr, 'fn10-y', String(y)); draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), M = 1000, L = [], i, j; for (i = 0; i < M; i++) { var a = []; for (j = 0; j < 13; j++) a.push(r() < 0.5 ? 1 : 0); L.push(a); } var str = L.map(function (a) { var k = 0; while (k < y && a[k]) k++; return k; }), n = 0, nx = 0; str.forEach(function (k, i) { if (k === y) { n++; nx += L[i][y]; } });
      var c = C(), S = newSVG(w, q, 290, 'A thousand managers, those still unbeaten in gold'), svg = S.svg, fs = S.fs, cols = S.W < 560 ? 40 : 50, rows = M / cols, d = Math.min(17, (S.W - 20) / cols), h = Math.min(d, 250 / rows), x0 = (S.W - cols * d) / 2, D = '', E = '', R = Math.min(d, h) * 0.32; str.forEach(function (k, i) { var x = x0 + (i % cols + 0.5) * d, yy = 12 + (Math.floor(i / cols) + 0.5) * h; if (k < y) { D += 'M' + (x - R).toFixed(1) + ' ' + yy.toFixed(1) + 'a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 -' + 2 * R + ' 0'; } else { var Q = R * (n > 100 ? 1.25 : n > 20 ? 1.7 : 2.4); E += 'M' + (x - Q).toFixed(1) + ' ' + yy.toFixed(1) + 'a' + Q + ' ' + Q + ' 0 1 0 ' + 2 * Q + ' 0a' + Q + ' ' + Q + ' 0 1 0 -' + 2 * Q + ' 0'; } }); if (D) el('path', { d: D, fill: c.muted, 'fill-opacity': 0.35 }, svg); if (E) el('path', { d: E, fill: AMBER, stroke: c.surface, 'stroke-width': 0.8 }, svg); txt(svg, S.W / 2, 282, 'orange: ahead of the market in every year so far', { size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'After ' + y + ' year' + (y === 1 ? '' : 's') + ' <strong>' + n + '</strong> of 1,000 are still unbeaten. ' + (1000 / Math.pow(2, y)).toFixed(y > 3 ? 1 : 0) + ' are expected.<br>' + (n ? 'And the following year? <strong>' + nx + '</strong> of these ' + n + ' will win again.' : 'This time chance has not produced a star. Try a thousand others.') + NOTE + 'Every one of them tosses a coin. Nobody can do anything.</span>';
    }
    live(draw);
  });

  /* Figure: grave */
  mk('fig-fn10-grave', function (q) {
    var lim = 20, seed = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn10-l', 'Closed when behind by', 10, 60, 5, lim, '%', function (v) { lim = v; draw(); }); acts(ctr, ['Two hundred others'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 200, T = 15, F = [], i, t, sa = 0, na = 0, sl = 0, nl = 0; for (i = 0; i < N; i++) { var x = 0, P = [[0, 100]], dead = 0, R = []; for (t = 1; t <= T; t++) { var z = -0.01 + 0.08 * gauss(r); if (dead) continue; x += Math.log(1 + z); R.push(z); P.push([t, 100 * Math.exp(x)]); if (t < T && Math.exp(x) < 1 - lim / 100) dead = t; } F.push({ P: P, dead: dead }); R.forEach(function (v) { sa += v; na++; if (!dead) { sl += v; nl++; } }); }
      var a = 100 * sa / na, b = 100 * sl / nl, k = F.filter(function (f) { return f.dead; }).length, c = C(), S = newSVG(w, q, 310, 'Two hundred funds relative to the market'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: T, y0: 30, y1: 230, xl: 'years', yl: 'compared with the market = 100' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 5), yt: niceTicks(50, 200, 3) })), g = clipO(svg, o); F.forEach(function (f) { if (!f.dead) poly(g, f.P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.45 }); }); F.forEach(function (f) { if (f.dead) { poly(g, f.P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 0.8, 'stroke-opacity': 0.4 }); var e = f.P[f.P.length - 1]; txt(g, ax.X(e[0]), ax.Y(e[1]) + 4, '×', { size: 12, fill: RED, weight: 700 }); } }); hline(svg, ax, o, 100, c.ink2); vleg(svg, [[BLUE, 'still there'], [RED, 'closed']], o.L + 12, o.T + 8, fs, c.ink2);
      var f = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'; }; out.innerHTML = 'The leaflet, counting only the ' + (N - k) + ' that still exist: <strong>' + f(b) + '</strong> a year against the market.<br>The truth, with the ' + k + ' closed ones: <strong>' + f(a) + '</strong> a year.' + NOTE + 'No fund here has any skill. Each lags behind by 1% a year on average because of its costs, and the rest is chance.</span>';
    }
    live(draw);
  });

  /* Figure: test */
  mk('fig-fn10-test', function (q) {
    var K = 100, seed = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn10-K', 'Rules tried', 1, 500, 1, K, '', function (v) { K = v; draw(); }); acts(ctr, ['Other prices'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), N = 2000, H = 1000, R = new Float64Array(N + 40), i, k, t; for (i = 0; i < N + 40; i++) R[i] = 0.01 * gauss(r); var best = null, bs_ = -1e9, r2 = warm(seed + 500), G = []; for (k = 0; k < K; k++) { var a = 1 + Math.floor(r2() * 30), b = 1 + Math.floor(r2() * 30), d = 1 + Math.floor(r2() * 30), u = r2() < 0.5 ? 1 : -1, v = r2() < 0.5 ? 1 : -1, s = 0; for (t = 40; t < 40 + H; t++) s += (R[t - a] + u * R[t - b] + v * R[t - d] > 0 ? 1 : -1) * R[t]; G.push(s); if (s > bs_) { bs_ = s; best = [a, b, d, u, v]; } }
      var x = 0, P = [[0, 100]], M = [[0, 100]], y = 0, e1 = 0; for (t = 40; t < 40 + N; t++) { var g = R[t - best[0]] + best[3] * R[t - best[1]] + best[4] * R[t - best[2]] > 0 ? 1 : -1; x += g * R[t]; y += R[t]; var n = t - 39; if (n === H) e1 = x; if (n % 5 === 0) { P.push([n / 250, 100 + 100 * x]); M.push([n / 250, 100 + 100 * y]); } }
      var al = P.concat(M).map(function (p) { return p[1]; }), lo = minOf(al) - 6, hi = maxOf(al) + 22, c = C(), S = newSVG(w, q, 310, 'The best rule before and after the test'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 262, x0: 0, x1: 8, y0: lo, y1: hi, xl: 'years', yl: 'result, start = 100' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 8, 8), yt: niceTicks(lo, hi, 5) })); box(svg, ax.X(4), o.T, o.R - ax.X(4), o.B - o.T, AMBER, 0.09); line(svg, ax.X(4), o.T, ax.X(4), o.B, AMBER, 2, '6 4'); txt(svg, ax.X(2), o.T + 12, 'the past, searched', { size: fs(10), fill: c.ink2, weight: 700 }); txt(svg, ax.X(6), o.T + 12, 'the future', { size: fs(10), fill: AMBER, weight: 700 }); poly(svg, M, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.2 }); poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      var f = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'; }; out.innerHTML = 'Best of ' + K + ' rule' + (K > 1 ? 's' : '') + ' in the past: <strong>' + f(25 * e1) + ' a year</strong>. Afterwards: <strong>' + f(25 * (x - e1)) + ' a year</strong>.<br>An average rule brought ' + f(25 * G.reduce(function (p, z) { return p + z; }, 0) / K) + ' in the past.' + NOTE + 'Blue: the best rule. Grey: the price itself, a random walk in which there is nothing to find. Each rule bets on a rise or a fall according to three earlier days.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why can active investors as a group not beat the market?', 'Together with the passive ones they are the market', 'They work too little', 'It is forbidden', 'They have too little money', 'Before costs each group gets the average.'],
    ['What did Buffett’s bet compare?', 'An index fund and a selection of hedge funds', 'Gold and silver', 'Two banks', 'Houses and shares', 'After ten years it was 7.1% against 2.2% a year.'],
    ['How much do fees of 1.5% take from the final amount in 40 years?', 'More than two fifths', '1.5%', 'About a tenth', 'Everything', 'It is compound interest in reverse.'],
    ['Of 1,000 coin tossers, how many win ten times in a row?', 'About one', 'None at all', 'About 100', 'About 500', '1,000 divided by 1,024.'],
    ['How do the stars made of chance do the following year?', 'Half of them win', 'All win again', 'All lose', 'Three quarters win', 'The coin knows nothing of its fame.'],
    ['What is survivorship bias?', 'Looking only at what is left', 'Fear of losses', 'A tax', 'Believing in stars', 'The failures have vanished from the list.'],
    ['What happens if one tests ever more rules on the same past?', 'The best looks better and means less', 'The best becomes more reliable', 'Nothing', 'All rules become good', 'With enough attempts chance always delivers something.'],
    ['How should a rule be tested?', 'On data that were not used to find it', 'On the same data again', 'By asking its inventor', 'Not at all', 'And only once.'],
    ['Why can prices not contain quite everything?', 'Otherwise nobody would be paid for looking for information', 'Because computers are slow', 'Because banks forbid it', 'They do contain everything', 'Grossman and Stiglitz showed this in 1980.'],
    ['What is a good question to ask about a success story?', 'How many tried it and failed?', 'What does the winner wear?', 'Is the book expensive?', 'Was it a Tuesday?', 'Only then can one judge what luck would have produced.']
  ]);
