  var ERAS = [{ name: 'Ore and noise', color: '#d97706' }, { name: 'The idea matures', color: '#2563eb' }, { name: 'In the laboratory', color: '#16a34a' }];
  var EVENTS = [
    { year: '1951', icon: '⛏️', era: 0, sec: 3, title: 'Between the drill holes', text: 'Danie Krige estimates ore from a few expensive drill holes in South Africa.' },
    { year: '1964', icon: '📡', era: 0, sec: 4, title: 'Where to look next?', text: 'Harold Kushner describes how to find the highest point of an unknown curve in the presence of noise.' },
    { year: '1975', icon: '⚖️', era: 1, sec: 4, title: 'Expected improvement', text: 'Jonas Mockus in Lithuania works out methods that weigh how much a next try may bring.' },
    { year: '1998', icon: '🚗', era: 1, sec: 4, title: 'For expensive calculations', text: 'Donald Jones, Matthias Schonlau and William Welch make the method known among engineers.' },
    { year: '2016', icon: '🎛️', era: 1, sec: 5, title: 'Out of the loop', text: 'A review describes how machines tune machines, from websites to robots.' },
    { year: '2021', icon: '🧪', era: 2, sec: 6, title: 'Against the chemists', text: 'In a game with real reactions a program from Princeton needs fewer experiments than expert chemists.' }
  ];
/* figures */
  function truth(x) { return 52 + 20 * Math.sin(1.05 * x + 0.4) + 16 * Math.sin(2.3 * x + 2.1) + 6 * Math.sin(4.1 * x); } // invented, x from 0 to 10
  // Gaussian process: points X, values Z, length l, noise sd e (in units of the spread S); returns function x -> [mean, sd]
  function gp(X, Z, l, e) { var n = X.length, S = 20, m = n ? sum(Z) / n : 52, L = [], i, j, k, a = [], K = function (u, v) { return Math.exp(-(u - v) * (u - v) / (2 * l * l)); }; for (i = 0; i < n; i++) { L.push([]); for (j = 0; j <= i; j++) { var s = K(X[i], X[j]) + (i === j ? e * e / (S * S) + 1e-7 : 0); for (k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(Math.max(1e-9, s)) : s / L[j][j]; } } for (i = 0; i < n; i++) { var t = (Z[i] - m) / S; for (k = 0; k < i; k++) t -= L[i][k] * a[k]; a.push(t / L[i][i]); }
    return function (x) { var v = [], mu = 0, q = 1; for (var i = 0; i < n; i++) { var s = K(x, X[i]); for (var k = 0; k < i; k++) s -= L[i][k] * v[k]; v.push(s / L[i][i]); mu += v[i] * a[i]; q -= v[i] * v[i]; } return [m + S * mu, S * Math.sqrt(Math.max(0, q))]; }; }
  function bandOf(h, g, col) { var U = [], D = [], M = [], x; for (x = 0; x <= 10.001; x += 0.05) { var p = g(x); U.push([x, p[0] + 2 * p[1]]); D.push([x, p[0] - 2 * p[1]]); M.push([x, p[0]]); } poly(h.g, U.concat(D.reverse()), h.ax.X, h.ax.Y, { fill: col, 'fill-opacity': 0.16, stroke: 'none' }); pts(h, M, col, 2.6); }

  /* Figure: guess */
  mk('fig-sd8-guess', function (q) {
    var X = [2.1, 7.4, 4.9, 9.3, 0.4, 6.1, 3.4, 8.4, 1.2, 5.5, 9.9, 2.8];
    fig(q, 'sd8-guess', { n: 4, l: 0.8, on: [0] }, [['s', 'n', 'Experiments done', 0, 12, 1, ''], ['s', 'l', 'How far one result reaches', 0.2, 3, 0.1, ''], ['t', 'on', ['Show the truth']]], function (s, out) {
      var x = X.slice(0, s.n), z = x.map(truth), g = gp(x, z, s.l, 0), h = chart(s, 300, 'Guess with honest limits', { x0: 0, x1: 10, y0: 0, y1: 110, xl: 'setting of the machine', yl: 'yield, %' }), miss = 0, N = 0, w = 0, t; bandOf(h, g, BLUE); if (s.on[0]) crv(h, truth, h.c.ink, 2, '5 4'); x.forEach(function (v, i) { mark(h, v, z[i], RED, 5); }); for (t = 0; t <= 10; t += 0.05) { var p = g(t); N++; w += 4 * p[1]; if (Math.abs(truth(t) - p[0]) > 2 * p[1] + 0.01) miss++; }
      say(out, 'Average width of the blue band: <strong>' + num(w / N, 0) + '</strong> points.' + (s.on[0] ? ' The truth lies outside on <strong>' + Math.round(100 * miss / N) + '%</strong> of the range.' : '') + '<br>' + (s.n === 0 ? 'Without an experiment the model knows nothing, and says so.' : s.l > 1.7 ? 'It believes that one result says much about far places. Too sure of itself.' : s.l < 0.5 ? 'It believes that results say nothing about their neighbours. Too timid.' : 'Narrow near the red points, wide in between.'), 'Gaussian process for an invented experiment. The band covers the truth in about 95% of cases if the reach is chosen well.');
    });
  });

  /* Figure: next */
  mk('fig-sd8-next', function (q) {
    fig(q, 'sd8-next', { n: 3, k: 2 }, [['s', 'n', 'Experiments done', 2, 16, 1, ''], ['s', 'k', 'Curiosity', 0, 5, 0.5, '']], function (s, out) {
      var X = [3.2, 6.4], Z = X.map(truth), g, b, bx, t, pick = function () { g = gp(X, Z, 0.8, 0); b = -1e9; for (t = 0; t <= 10.001; t += 0.05) { var p = g(t), u = p[0] + s.k * p[1]; if (u > b + 1e-6) { b = u; bx = t; } } }; while (X.length < s.n) { pick(); X.push(bx); Z.push(truth(bx)); } pick();
      var top = 0; for (t = 0; t <= 10; t += 0.01) top = Math.max(top, truth(t)); var h = chart(s, 310, 'Where to measure next', { x0: 0, x1: 10, y0: 0, y1: 130, yt: [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], xl: 'setting of the machine', yl: 'yield, %' }); bandOf(h, g, BLUE); crv(h, function (x) { var p = g(x); return p[0] + s.k * p[1]; }, GREEN, 2, '5 4'); X.forEach(function (v, i) { mark(h, v, Z[i], RED, 5); }); vline(h.svg, h.ax, h.o, bx, AMBER); txt(h.svg, Math.min(h.o.R - 26, Math.max(h.o.L + 26, h.ax.X(bx))), h.o.T + 10, 'next', { size: h.fs(11), fill: AMBER, weight: 700 }); var m = Math.max.apply(null, Z);
      say(out, 'Best yield so far: <strong>' + num(m, 1) + '%</strong>. The best possible is ' + num(top, 1) + '%.<br>' + (m > top - 0.7 ? 'Found, after ' + s.n + ' experiments at most.' : s.k < 1 ? 'Without curiosity it stays near the first good place.' : s.k > 3.5 ? 'Very curious: it mostly fills gaps.' : 'It weighs: promising or unknown?'), 'Green: guess plus curiosity times uncertainty. The next experiment is done where green is highest.');
    });
  });

  /* Figure: race */
  mk('fig-sd8-race', function (q) {
    var D = [['model decides', BLUE, [0.499, 0.62, 0.683, 0.727, 0.784, 0.834, 0.877, 0.9, 0.921, 0.937, 0.953, 0.965, 0.972, 0.978, 0.984, 0.989, 0.992, 0.993, 0.995, 0.995, 0.996, 0.997, 0.998, 0.998, 0.998, 0.998, 0.998, 0.998, 0.998, 0.998, 0.998, 0.998, 0.999, 0.999, 0.999, 0.999, 1, 1, 1, 1], [64, 96, 98, 100]], ['one knob at a time', RED, [0.498, 0.565, 0.634, 0.667, 0.695, 0.729, 0.75, 0.788, 0.804, 0.82, 0.82, 0.853, 0.867, 0.878, 0.891, 0.903, 0.905, 0.909, 0.911, 0.913, 0.916, 0.918, 0.919, 0.921, 0.924, 0.925, 0.927, 0.927, 0.929, 0.93, 0.931, 0.931, 0.932, 0.932, 0.932, 0.932, 0.933, 0.933, 0.933, 0.933], [24, 59, 66, 67]], ['grid', AMBER, [0.499, 0.616, 0.682, 0.708, 0.734, 0.761, 0.781, 0.795, 0.81, 0.819, 0.828, 0.836, 0.847, 0.855, 0.86, 0.867, 0.87, 0.876, 0.88, 0.885, 0.889, 0.89, 0.893, 0.899, 0.9, 0.904, 0.908, 0.912, 0.914, 0.916, 0.919, 0.921, 0.922, 0.922, 0.924, 0.924, 0.925, 0.927, 0.929, 0.931], [16, 30, 39, 50]], ['chance', null, [0.493, 0.626, 0.682, 0.717, 0.75, 0.77, 0.787, 0.802, 0.816, 0.824, 0.839, 0.848, 0.855, 0.861, 0.865, 0.87, 0.875, 0.88, 0.882, 0.886, 0.89, 0.894, 0.899, 0.901, 0.904, 0.909, 0.91, 0.912, 0.915, 0.917, 0.918, 0.921, 0.923, 0.925, 0.927, 0.929, 0.93, 0.932, 0.934, 0.935], [14, 29, 43, 53]]];
    fig(q, 'sd8-race', { i: 2 }, [['s', 'i', 'Experiments you can pay for', 1, 4, 1, function (v) { return String(10 * v); }]], function (s, out) {
      var n = 10 * s.i, h = chart(s, 300, 'Best result against number of experiments', { x0: 1, x1: 40, y0: 0.45, y1: 1.02, yt: [[0.5, '50'], [0.6, '60'], [0.7, '70'], [0.8, '80'], [0.9, '90'], [1, '100']], xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], xl: 'experiments', yl: 'best so far, % of possible' }); D.forEach(function (d) { pts(h, d[2].map(function (v, i) { return [i + 1, v]; }), d[1] || h.c.muted, 2.8, d[1] ? '' : '6 4'); mark(h, n, d[2][n - 1], d[1] || h.c.muted, 5); }); vline(h.svg, h.ax, h.o, n, h.c.muted); vleg(h.svg, D.map(function (d) { return [d[1] || h.c.muted, d[0]]; }), h.o.R - 140, h.o.B - 76, h.fs, h.c.ink2);
      say(out, 'After ' + n + ' experiments this share of the runs has come within 5% of the best: ' + D.map(function (d, i) { return (i ? '' : '<strong>') + d[0] + ' ' + d[3][s.i - 1] + '%' + (i ? '' : '</strong>'); }).join(', ') + '.', 'Average of 300 invented landscapes with two knobs, without noise. The model was told how smooth they are. In real life it has to find that out, and its lead is smaller.');
    });
  });

  /* Figure: noise */
  mk('fig-sd8-noise', function (q) {
    var B = 24, RR = [1, 2, 3, 4, 6, 8, 12];
    fig(q, 'sd8-noise', { e: 10, r: 0 }, [['s', 'e', 'Scatter of a single experiment', 0, 30, 1, 'points'], ['s', 'r', 'Repeats of each recipe', 0, 6, 1, function (v) { return String(RR[v]); }]], function (s, out) {
      var run = function (r) { var g = warm(40), k = B / r, n = 1500, t, i, a = 0, b = 0; for (t = 0; t < n; t++) { var m = -1e9, v = 0; for (i = 0; i < k; i++) { var x = 10 * gauss(g), y = x + s.e / Math.sqrt(r) * gauss(g); if (y > m) { m = y; v = x; } } a += m; b += v; } return [50 + a / n, 50 + b / n]; }, A = RR.map(run), h = chart(s, 290, 'Few recipes often or many recipes once', { x0: 0, x1: 12.6, y0: 48, y1: Math.max(80, Math.ceil(A[0][0] / 10) * 10 + 5), xt: RR.map(function (r) { return [r, String(r)]; }), xl: 'repeats of each recipe', yl: 'yield, %' }); pts(h, A.map(function (a, i) { return [RR[i], a[0]]; }), h.c.muted, 2.4, '6 4'); pts(h, A.map(function (a, i) { return [RR[i], a[1]]; }), GREEN, 3); mark(h, RR[s.r], A[s.r][0], h.c.muted, 5); mark(h, RR[s.r], A[s.r][1], GREEN, 6); vleg(h.svg, [[h.c.muted, 'what one believes'], [GREEN, 'what one really has']], h.o.R - 150, h.o.T + 8, h.fs, h.c.ink2); var b = 0; A.forEach(function (a, i) { if (a[1] > A[b][1]) b = i; });
      say(out, RR[s.r] === 1 ? 'All 24 experiments on different recipes:' : B / RR[s.r] + ' recipes, each ' + RR[s.r] + ' times:', ''); out.innerHTML += ' one believes in <strong>' + num(A[s.r][0], 1) + '%</strong> and has <strong>' + num(A[s.r][1], 1) + '%</strong>.<br>' + (A[s.r][0] - A[s.r][1] > 4 ? 'The winner was partly just lucky. Repeat it before you tell anyone.' : 'Promise and truth are close together.') + ' Best plan here: ' + plural(RR[b], 'repeat') + '.' + NOTE + 'Simulated: recipes have a true yield of 50 ± 10%, and there is money for 24 experiments. Average of 1,500 rounds.</span>';
    });
  });

  quiz([
    ['When is Bayesian optimisation worthwhile?', 'When each try is expensive', 'When tries are free', 'When there are a million sliders', 'When the formula is known', 'It thinks long in order to try little.'],
    ['What does a Gaussian process give for each place?', 'A guess and how uncertain it is', 'Only a guess', 'The truth', 'A random number', 'The uncertainty makes the difference.'],
    ['Where is the band narrow?', 'Near places that have been measured', 'Far from all measurements', 'Everywhere', 'Only at the edge', 'With distance the knowledge fades.'],
    ['What does the method weigh when it chooses the next experiment?', 'Promising against unknown', 'Cheap against expensive only', 'Left against right', 'Old against new', 'Too little curiosity gets stuck, too much wastes money.'],
    ['What happens without curiosity?', 'One stays near the first good result', 'One finds the best surely', 'One measures everywhere', 'Nothing', 'This is the local optimum of Part 3 again.'],
    ['Why is “one knob at a time” risky?', 'The best setting of one knob can depend on the other', 'Knobs wear out', 'It is forbidden', 'It needs a computer', 'Then one ends on a ridge beside the summit.'],
    ['Why does the best single result usually disappoint when repeated?', 'The choice also favoured luck', 'The machine gets tired', 'The model is broken', 'It never does', 'Again the curse from Part 7.'],
    ['What limits the method?', 'With many knobs there is too much unknown space', 'It works only for gold', 'It needs a quantum computer', 'It cannot handle noise', 'Up to about twenty knobs is a common rule of thumb.'],
    ['What did the study with chemists show?', 'The program needed fewer experiments on average than the experts', 'Chemists are not needed', 'The program failed', 'Nobody won', 'The authors stress that it works best together with human knowledge.'],
    ['What is active learning?', 'The model chooses itself from which example it wants to learn next', 'Learning while running', 'Learning by heart', 'Learning without examples', 'It asks where it is unsure or where it matters.']
  ]);
