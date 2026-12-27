  var ERAS = [{ name: 'Populations', color: '#16a34a' }, { name: 'Mathematics', color: '#7c3aed' }, { name: 'Experiments', color: '#d97706' }];
  var EVENTS = [
    { year: '1838', icon: '📈', era: 0, sec: 1, title: 'Growth with a limit', text: 'Pierre-François Verhulst writes down the smooth forerunner of the rule.' },
    { year: '1964', icon: '🔢', era: 1, sec: 5, title: 'A new order of numbers', text: 'Oleksandr Sharkovsky finds out which periods imply which others.' },
    { year: '1975', icon: '3️⃣', era: 1, sec: 5, title: 'Period three', text: 'Tien-Yien Li and James Yorke show that a cycle of three brings chaos with it.' },
    { year: '1975', icon: '🧮', era: 1, sec: 6, title: '4.669', text: 'Mitchell Feigenbaum finds a universal number with a pocket calculator. It is published in 1978.' },
    { year: '1976', icon: '🐟', era: 0, sec: 1, title: 'A call to teachers', text: 'Robert May explains in Nature how wild simple rules can be.' },
    { year: '1982', icon: '🌡️', era: 2, sec: 7, title: 'Doublings in mercury', text: 'Albert Libchaber and colleagues measure the cascade in a tiny cell of heated liquid.' },
    { year: '1997', icon: '🪲', era: 2, sec: 8, title: 'Chaotic beetles', text: 'Robert Costantino and colleagues drive a laboratory population of flour beetles into chaos.' }
  ];
/* figures */
  function fm(r, x) { return r * x * (1 - x); }
  function cyc(f, x) { var a = [], i, p; for (i = 0; i < 6000; i++) x = f(x); for (i = 0; i < 130; i++) { a.push(x); x = f(x); } for (p = 1; p <= 64; p++) { for (i = 0; i < 64 && Math.abs(a[i + p] - a[i]) < 1e-6; i++); if (i === 64) return a.slice(0, p); } return null; }

  /* Figure: cobweb */
  mk('fig-cx5-web', function (q) {
    var r = 3.2, s = 0.12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx5-r', 'Fertility r', 0.5, 4, 0.01, r, '', function (v) { r = v; draw(); }); sld(ctr, 'cx5-s', 'Start', 0.02, 0.98, 0.01, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 256, [1, 1.5]), S = newSVG(w, q, pn.H, 'Cobweb of the rule, and the numbers year by year'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 1, y0: 0, y1: 1, xl: 'this year', yl: 'next year' }), t = [[0, '0'], [0.5, '0.5'], [1, '1']], ax = axes(svg, c, fs, ext(o, { xt: t, yt: t })), i, x = s, P = [[s, 0]], A = [[0, s]], y, L; poly(svg, [[0, 0], [1, 1]], ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.5 }); fplot(svg, ax, o, function (u) { return fm(r, u); }, { stroke: PURPLE, 'stroke-width': 3 }, 100); for (i = 1; i <= 160; i++) { y = fm(r, x); P.push([x, y], [y, y]); if (i <= 60) A.push([i, y]); x = y; } poly(svg, P.slice(0, 60), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 1, 'stroke-opacity': 0.8 }); poly(svg, P.slice(200), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.7 }); dot(svg, ax.X(s), ax.Y(0), 5, GREEN, c.surface);
      var o2 = ext(pn.P[1], { x0: 0, x1: 60, y0: 0, y1: 1, xl: 'year', yl: 'number' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 60, 6), yt: t })); poly(svg, A, a2.X, a2.Y, { stroke: c.muted, 'stroke-width': 1.2 }); A.forEach(function (p) { dot(svg, a2.X(p[0]), a2.Y(p[1]), 2.8, RED); }); L = cyc(function (u) { return fm(r, u); }, s);
      out.innerHTML = r < 1 ? 'The animals <strong>die out</strong>. Everyone has too few young.' : Math.abs(r - 3) < 0.006 ? 'Exactly at the first <strong>doubling</strong>. The numbers settle painfully slowly.' : L && L.length === 1 ? 'The number settles at <strong>' + num(L[0], 3) + '</strong>.' + (r < 2 ? '' : ' The web winds inwards, by turns too much and too little.') : L ? 'The numbers repeat every <strong>' + L.length + '</strong> years' + (L.length <= 4 ? ': ' + L.map(function (v) { return num(v, 3); }).join(', ') : '') + '.' : 'No repetition: <strong>chaos</strong>. The web never closes.'; out.innerHTML += NOTE + 'Amber the beginning, red the long run.</span>';
    }
    live(draw);
  });

  /* Figure: bifurcation diagram with Lyapunov exponent */
  mk('fig-cx5-tree', function (q) {
    var Z = [['All of it', 2.6, 4, 0, 1], ['The cascade', 3.4, 3.6, 0.3, 0.92], ['Window of three', 3.82, 3.87, 0.1, 1], ['Copy in the window', 3.843, 3.857, 0.44, 0.56]], k = 0, u = 0.55, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Z.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'cx5-u', 'Move the line', 0, 1, 0.002, u, '', function (v) { u = v; draw(); }); var out = readout(q), memo = {};
    function calc(nx, ny) { var key = k + '/' + nx; if (memo[key]) return memo[key]; var z = Z[k], N = new Float64Array(nx * ny), L = [], i, j, x, r, s, n = k > 1 ? 900 : 400; for (i = 0; i < nx; i++) { r = z[1] + (i + 0.5) / nx * (z[2] - z[1]); x = 0.37; for (j = 0; j < 500; j++) x = r * x * (1 - x); s = 0; for (j = 0; j < n; j++) { x = r * x * (1 - x); s += Math.log(Math.max(1e-9, Math.abs(r * (1 - 2 * x)))); var b = Math.floor((x - z[3]) / (z[4] - z[3]) * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } L.push([r, s / n]); } return memo[key] = { N: N, L: L, lim: n / 25 }; }
    function draw() {
      set(k); var c = C(), z = Z[k], S = newSVG(w, q, 376, 'Bifurcation diagram and growth rate of errors'), svg = S.svg, fs = S.fs, W = S.W, o = { L: 54, R: W - 14, T: 12, B: 244, x0: z[1], x1: z[2], y0: z[3], y1: z[4], xl: '', yl: 'number' }, nx = Math.min(700, Math.round(o.R - o.L)), D = calc(nx, 232), r = z[1] + u * (z[2] - z[1]); density(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, 232, D.N, BLUE, D.lim); var dg = Math.max(1, Math.ceil(-Math.log10((z[2] - z[1]) / 4))), tk = niceTicks(z[1], z[2], W < 500 ? 3 : 5), ax = axes(svg, c, fs, ext(o, { xt: tk, yt: niceTicks(z[3], z[4], 4) })); void dg; vline(svg, ax, o, r, RED);
      var o2 = { L: o.L, R: o.R, T: 272, B: 332, x0: z[1], x1: z[2], y0: -1.5, y1: 0.8, xl: 'fertility r', yl: 'growth' }, a2 = axes(svg, c, fs, ext(o2, { xt: tk, yt: [[0, '0']] })), g = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T); el('rect', { x: o2.L, y: o2.T, width: o2.R - o2.L, height: a2.Y(0) - o2.T, fill: RED, 'fill-opacity': 0.08 }, svg); poly(g, D.L, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 1.3 }); hline(svg, a2, o2, 0, c.muted); vline(svg, a2, o2, r, RED);
      var L = cyc(function (x) { return fm(r, x); }, 0.37), x = 0.37, s = 0, i; for (i = 0; i < 500; i++) x = fm(r, x); for (i = 0; i < 4000; i++) { x = fm(r, x); s += Math.log(Math.max(1e-12, Math.abs(r * (1 - 2 * x)))) / 4000; }
      out.innerHTML = 'At r = <strong>' + num(r, k ? 4 : 3) + '</strong>: ' + (L ? 'a cycle of <strong>' + L.length + '</strong>. Errors shrink.' : s > 0.003 ? '<strong>chaos</strong>. Errors grow on average by the factor ' + num(Math.exp(s), 2) + ' per step.' : 'on the verge. The numbers hardly settle, or have a very long period.') + NOTE + 'Dark: numbers that occur often. Lower curve: positive (pink) means that errors grow.</span>';
    }
    live(draw);
  });

  /* Figure: self-similarity at the threshold */
  mk('fig-cx5-delta', function (q) {
    var k = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx5-k', 'Enlargement steps', 0, 5, 1, k, '', function (v) { k = v; draw(); }); var out = readout(q), RI = 3.5699456719, DE = 4.66920161, AL = 2.50290788, R = [3, 3.4494897428, 3.5440903596, 3.5644072661, 3.5687594196, 3.5696916098, 3.5698912594, 3.5699340187], memo = {};
    function calc(nx, ny) { var key = k + '/' + nx; if (memo[key]) return memo[key]; var N = new Float64Array(nx * ny), z = Math.pow(DE, k), h = Math.pow(AL, k), sg = k % 2 ? -1 : 1, i, j, x, r, n = 260 * Math.pow(2, k); for (i = 0; i < nx; i++) { r = RI + (-0.62 + (i + 0.5) / nx * 1.02) / z; x = 0.5; for (j = 0; j < 200 * Math.pow(2, k); j++) x = r * x * (1 - x); for (j = 0; j < n; j++) { x = r * x * (1 - x); var b = Math.floor((0.5 + sg * (x - 0.5) * h) * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } } return memo[key] = N; }
    function draw() {
      var c = C(), pn = panes(q, 2, 256, [1.6, 1]), S = newSVG(w, q, pn.H, 'Enlarged tree and distances between doublings'), svg = S.svg, fs = S.fs, z = Math.pow(DE, k), o = ext(pn.P[0], { x0: -0.62, x1: 0.4, y0: 0, y1: 1, xl: 'r around 3.5699', yl: 'number' }), nx = Math.min(420, Math.round(o.R - o.L)); density(svg, o.L, o.T, o.R - o.L, o.B - o.T, nx, 190, calc(nx, 190), BLUE, 12); var ax = axes(svg, c, fs, ext(o, { xt: [[0, 'chaos begins']], yt: [] })); vline(svg, ax, o, 0, RED); R.forEach(function (r, i) { var u = (r - RI) * z; if (u > -0.62 && u < -0.02) { vline(svg, ax, o, u, c.muted); txt(svg, ax.X(u) + 3, o.B - 6, String(Math.pow(2, i + 1)), { anchor: 'start', size: fs(9.5), fill: c.ink2, weight: 600 }); } });
      var o2 = ext(pn.P[1], { x0: 0.5, x1: 7.5, y0: -5, y1: 0, xl: 'which distance', yl: 'its length' }), a2 = axes(svg, c, fs, ext(o2, { xt: [1, 2, 3, 4, 5, 6, 7].map(function (v) { return [v, String(v)]; }), yt: [[0, '1'], [-2, '0.01'], [-4, '10⁻⁴']] })); poly(svg, [[1, Math.log10(R[1] - R[0])], [7.4, Math.log10(R[1] - R[0]) - 6.4 * Math.log10(DE)]], a2.X, a2.Y, { stroke: AMBER, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); for (var i = 1; i < 8; i++) dot(svg, a2.X(i), a2.Y(Math.log10(R[i] - R[i - 1])), i === k + 1 ? 7 : 4.5, i === k + 1 ? RED : PURPLE, c.surface);
      out.innerHTML = 'Step <strong>' + k + '</strong>: enlarged ' + p3(z) + ' times in width and ' + p3(Math.pow(AL, k)) + ' times in height' + (k % 2 ? ', and flipped' : '') + '. ' + (k ? 'Distance ' + k + ' divided by distance ' + (k + 1) + ' is <strong>' + num((R[k] - R[k - 1]) / (R[k + 1] - R[k]), 3) + '</strong>. ' : '') + (k > 1 ? 'The picture hardly changes any more.' : 'Go one step further.') + NOTE + 'The numbers at the dashed lines say how long the cycle is to the right of them.</span>';
    }
    live(draw);
  });

  /* Figure: three rules */
  mk('fig-cx5-three', function (q) {
    var Q = [{ n: 'Parabola', f: function (r, x) { return r * x * (1 - x); }, a: 2.6, b: 4, s: 0.4, m: 1, t: 'r·x(1 − x)', R: [2, 3.23606798, 3.49856170, 3.55464086, 3.56666738, 3.56924353, 3.56979529] }, { n: 'Sine', f: function (r, x) { return r * Math.sin(Math.PI * x); }, a: 0.65, b: 1, s: 0.4, m: 1, t: 'r·sin(πx)', R: [0.5, 0.77773377, 0.84638217, 0.86145035, 0.86469418, 0.86538967, 0.86553866] }, { n: 'Fish stock', f: function (r, x) { return x * Math.exp(r * (1 - x)); }, a: 1.7, b: 3.2, s: 0.7, m: 3, t: 'x·exp(r(1 − x))', R: [1, 2.25643121, 2.59351893, 2.67100426, 2.68778264, 2.69138619, 2.69215838] }], k = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a.n; }), function (i) { k = i; draw(); }), out = readout(q);
    function draw() {
      set(k); var z = Q[k], c = C(), pn = panes(q, 3, 228, [1, 1.5, 1.1]), S = newSVG(w, q, pn.H, 'Curve, tree and ratios of a rule'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: z.m, y0: 0, y1: z.m === 1 ? 1 : 2.8, xl: 'this year', yl: 'next year' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, z.m, 2), yt: niceTicks(0, z.m, 2).filter(function (t) { return t[0] <= o.y1; }) })), rm = z.a + 0.75 * (z.b - z.a), i, j; fplot(svg, ax, o, function (x) { return z.f(rm, x); }, { stroke: PURPLE, 'stroke-width': 3 }, 100);
      var o2 = ext(pn.P[1], { x0: z.a, x1: z.b, y0: 0, y1: z.m === 1 ? 1 : 4, xl: 'r', yl: 'long run' }), nx = Math.min(420, Math.round(o2.R - o2.L)), ny = 160, N = new Float64Array(nx * ny); for (i = 0; i < nx; i++) { var r = z.a + (i + 0.5) / nx * (z.b - z.a), x = z.s; for (j = 0; j < 300; j++) x = z.f(r, x); for (j = 0; j < 220; j++) { x = z.f(r, x); var b = Math.floor(x / o2.y1 * ny); if (b >= 0 && b < ny) N[b * nx + i]++; } } density(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T, nx, ny, N, BLUE, 10); axes(svg, c, fs, ext(o2, { xt: niceTicks(z.a, z.b, 3), yt: niceTicks(0, o2.y1, 2) }));
      var o3 = ext(pn.P[2], { x0: 0.5, x1: 5.5, y0: 3.5, y1: 5, xl: 'which ratio', yl: 'ratio' }), a3 = axes(svg, c, fs, ext(o3, { xt: [1, 2, 3, 4, 5].map(function (v) { return [v, String(v)]; }), yt: [[3.5, '3.5'], [4, '4'], [4.5, '4.5'], [5, '5']] })), T = []; hline(svg, a3, o3, 4.6692, AMBER); for (i = 1; i < 6; i++) { T.push((z.R[i] - z.R[i - 1]) / (z.R[i + 1] - z.R[i])); dot(svg, a3.X(i), a3.Y(T[i - 1]), 5, RED, c.surface); }
      out.innerHTML = 'The rule <strong>' + z.t + '</strong>. The ratios of successive distances: ' + T.map(function (v) { return num(v, 3); }).join(', ') + ' … They tend to <strong>4.669</strong>' + (k === 2 ? ', although this curve is lopsided and never comes back to zero.' : '.') + NOTE + 'Measured between the values of r at which the cycles of 1, 2, 4, 8 … are most stable. The tree is drawn for each rule in its own units.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does the logistic map describe?', 'A number from year to year with a limit to growth', 'Goods traffic', 'The orbit of the Moon', 'The speed of light', 'Many parents, many young, but limited food.'],
    ['What is a cobweb diagram?', 'A way to follow a rule by drawing', 'A spider’s home', 'A tree of species', 'A weather map', 'One goes to and fro between the curve and the diagonal.'],
    ['What happens at r = 3?', 'The numbers begin to alternate', 'The animals die out', 'Chaos begins', 'Nothing', 'It is the first period doubling.'],
    ['In which order do the cycles appear?', '1, 2, 4, 8, 16 …', '1, 2, 3, 4, 5 …', '3, 2, 1', 'At random', 'Each step doubles the period.'],
    ['Where does chaos begin in the logistic map?', 'At about 3.57', 'At 1', 'At 10', 'It never does', 'There infinitely many doublings are done.'],
    ['What lies in the midst of chaos?', 'Windows of order', 'Only more chaos', 'Nothing', 'The start', 'The widest has a period of three.'],
    ['What is special about 4.669?', 'It is the same for very many rules', 'It is a whole number', 'It is the number of beetles', 'It is the speed of sound', 'A rounded hump is all that matters.'],
    ['Why did Feigenbaum notice his constant?', 'He guessed the next value to save time', 'He dreamt of it', 'He had a supercomputer', 'He read it in Newton', 'His calculator was slow.'],
    ['Where was the number measured?', 'In heated mercury', 'In the Sun', 'On the Moon', 'Nowhere', 'The first value was about 4.4.'],
    ['What did Robert May want?', 'That this equation be taught in schools', 'That it be kept secret', 'That fish be banned', 'That calculators be abolished', 'It would teach us that simple rules can behave wildly.']
  ]);
