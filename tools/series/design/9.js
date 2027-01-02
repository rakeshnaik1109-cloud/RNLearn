  var ERAS = [{ name: 'One to many', color: '#d97706' }, { name: 'Generators', color: '#7c3aed' }, { name: 'With physics inside', color: '#16a34a' }];
  var EVENTS = [
    { year: '2014', icon: '🎭', era: 1, sec: 5, title: 'Forger and detective', text: 'Ian Goodfellow and colleagues let two networks compete. One invents pictures, the other tries to unmask them.' },
    { year: '2018', icon: '🚲', era: 0, sec: 4, title: 'The tandem', text: 'Dianjing Liu and colleagues couple two networks, so that the trouble with many answers disappears.' },
    { year: '2018', icon: '🎨', era: 1, sec: 5, title: 'Invented surfaces', text: 'A group in Atlanta uses such a pair of networks for surfaces with tiny structures.' },
    { year: '2019', icon: '🧭', era: 2, sec: 6, title: 'Learning without examples', text: 'Jiaqi Jiang and Jonathan Fan train a generator with the advice of the waves instead of a collection of examples.' },
    { year: '2023', icon: '🌫️', era: 1, sec: 5, title: 'Designs out of noise', text: 'Zezhou Zhang and colleagues apply diffusion models to the design of such surfaces.' }
  ];
/* figures */
  var NF = 2, TOP = 137.5; function rf(d) { return stackR([[NF, d]], 550, 1.52); }
  function two2(x, y) { return band([[1.38, x], [2.3, y]], 420, 680, 14, 1.52); }
  function slide(x, y) { var st = 20, v = two2(x, y), n = 0; while (st > 1 && n < 60) { n++; var gx = two2(x + 0.5, y) - two2(x - 0.5, y), gy = two2(x, y + 0.5) - two2(x, y - 0.5), q = Math.hypot(gx, gy) || 1, X = Math.max(0, Math.min(400, x - st * gx / q)), Y = Math.max(0, Math.min(400, y - st * gy / q)), w = two2(X, Y); if (w < v) { x = X; y = Y; v = w; st *= 1.2; } else st *= 0.5; } return v; }

  /* Figure: mean */
  mk('fig-sd9-mean', function (q) {
    fig(q, 'sd9-mean', { w: 12 }, [['s', 'w', 'Wanted reflection', 5, 20, 0.5, '%']], function (s, out) {
      var lo = 0, hi = TOP / 2, i; for (i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (100 * rf(m) < s.w) lo = m; else hi = m; } var a = lo, b = TOP - lo, c = (a + b) / 2, h = chart(s, 290, 'Two right answers and their average', { x0: 0, x1: TOP, y0: 0, y1: 25, xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90'], [120, '120']], xl: 'thickness of the film, nm', yl: 'green reflected, %' }); crv(h, function (x) { return 100 * rf(x); }, BLUE, 3); hline(h.svg, h.ax, h.o, s.w, AMBER); mark(h, a, s.w, GREEN, 7); mark(h, b, s.w, GREEN, 7); mark(h, c, 100 * rf(c), RED, 7); vleg(h.svg, [[GREEN, 'right answers'], [RED, 'their average']], h.o.L + 12, h.o.T + 6, h.fs, h.c.ink2);
      say(out, 'Right answers: <strong>' + num(a, 0) + ' nm and ' + num(b, 0) + ' nm</strong>. A network that averages says <strong>' + num(c, 0) + ' nm</strong>.<br>That reflects ' + num(100 * rf(c), 1) + '% instead of ' + num(s.w, 1) + '%. ' + (s.w > 19.4 ? 'Here the two answers meet, and for once the average is right.' : 'The middle between two right answers is wrong.'), 'A film of index 2 on glass, exactly calculated. A network trained to keep the average squared error small learns the average of all answers.');
    });
  });

  /* Figure: tandem */
  mk('fig-sd9-tandem', function (q) {
    var W = [], i; for (i = 0; i <= 15; i++) W.push(0.045 + 0.155 * i / 15); var memo = {};
    function train(d0) { if (memo[d0]) return memo[d0]; var D = W.map(function () { return d0; }), H = [D.slice()], t; for (t = 1; t <= 200; t++) { D = D.map(function (d, i) { var g = (rf(d + 0.1) - rf(d - 0.1)) / 0.2; return Math.max(0, Math.min(TOP, d - 2500 * g * (rf(d) - W[i]))); }); D = D.map(function (d, i) { return i && i < 15 ? 0.99 * d + 0.005 * (D[i - 1] + D[i + 1]) : d; }); H.push(D.slice()); } return memo[d0] = H; }
    fig(q, 'sd9-tandem', { t: 20, d: 40 }, [['s', 't', 'Rounds of training', 0, 200, 5, ''], ['s', 'd', 'First guess of the network', 20, 120, 5, 'nm']], function (s, out) {
      var D = train(s.d)[s.t], h = two(s, 290, 'What the tandem proposes and what it reflects', { x0: 4, x1: 21, y0: 0, y1: TOP, xl: 'wish, %', yl: 'proposed thickness, nm' }, { x0: 4, x1: 21, y0: 0, y1: 25, xl: 'wish, %', yl: 'result, %' }), P = [], x; for (x = 0; x <= TOP; x += 1) P.push([100 * rf(x), x]); pts(h.A, P, h.c.muted, 2, '5 4'); hline(h.svg, h.A.ax, h.A.o, TOP / 2, RED); pts(h.A, D.map(function (d, i) { return [100 * W[i], d]; }), GREEN, 3); pts(h.B, [[4, 4], [21, 21]], h.c.muted, 2, '5 4'); hline(h.svg, h.B.ax, h.B.o, 100 * rf(TOP / 2), RED); pts(h.B, D.map(function (d, i) { return [100 * W[i], 100 * rf(d)]; }), GREEN, 3); vleg(h.svg, [[GREEN, 'tandem'], [RED, 'average']], h.B.o.R - 84, h.B.o.B - 40, h.fs, h.c.ink2);
      var e = 0; D.forEach(function (d, i) { e += Math.abs(rf(d) - W[i]) / 16; });
      say(out, 'The tandem misses its wishes by <strong>' + num(100 * e, 1) + '</strong> points on average, the averaging network by ' + num(100 * sum(W.map(function (w) { return Math.abs(rf(TOP / 2) - w); })) / 16, 1) + '.<br>' + (s.t < 10 ? 'It has hardly learned yet.' : Math.abs(s.d - TOP / 2) < 4 ? 'It started almost exactly in the middle, where there is hardly a slope.' : s.d < TOP / 2 ? 'It has settled on the thin films. The thick ones it will never propose.' : 'It has settled on the thick films. The thin ones it will never propose.'), 'Left, dashed: all correct pairs. Trained here step by step: the proposal is judged by its effect, not by its thickness.');
    });
  });

  /* Figure: dream */
  mk('fig-sd9-dream', function (q) {
    var M = null, nx = 50, EX = [], memo = {}, SG = [], k, NN = [3, 10, 40, 300]; for (k = 0; k <= 30; k++) SG.push(160 * Math.pow(3 / 160, k / 30));
    function prep() { var r = warm(8), i, j; M = []; for (i = 0; i < nx; i++) { M.push([]); for (j = 0; j < nx; j++) M[i].push(two2(400 * (i + 0.5) / nx, 400 * (j + 0.5) / nx)); } while (EX.length < 300) { var x = 400 * r(), y = 400 * r(); if (two2(x, y) < 0.025) EX.push([x, y]); } }
    function run(n) { if (memo[n]) return memo[n]; var r = warm(77), E = EX.slice(0, n), P = [], T = [], i; for (i = 0; i < 120; i++) P.push([200 + 165 * gauss(r), 200 + 165 * gauss(r)]); T.push(P); for (k = 0; k < 30; k++) { var a = SG[k], b = SG[k + 1]; P = P.map(function (p) { var w = 0, x = 0, y = 0, m = 1e9; E.forEach(function (e) { m = Math.min(m, (p[0] - e[0]) * (p[0] - e[0]) + (p[1] - e[1]) * (p[1] - e[1])); }); E.forEach(function (e) { var g = Math.exp(-((p[0] - e[0]) * (p[0] - e[0]) + (p[1] - e[1]) * (p[1] - e[1]) - m) / (2 * a * a)); w += g; x += g * e[0]; y += g * e[1]; }); return [p[0] + (x / w - p[0]) * (1 - b / a), p[1] + (y / w - p[1]) * (1 - b / a)]; }); T.push(P); } return memo[n] = T; }
    fig(q, 'sd9-dream', { t: 0, i: 3, on: [0] }, [['s', 't', 'Noise removed', 0, 30, 1, 'steps'], ['s', 'i', 'Good examples shown', 0, 3, 1, function (v) { return String(NN[v]); }], ['t', 'on', ['Show the examples']]], function (s, out) {
      if (!M) prep(); var n = NN[s.i], P = run(n)[s.t], w = Math.min(390, (s._w.clientWidth || 400) - 50), c = w / nx, h = canvas(s, w + 46, 'Designs that condense out of noise'), x0 = Math.max(44, (h.W - w) / 2), y0 = 6, X = function (v) { return x0 + v / 400 * w; }, Y = function (v) { return y0 + w - v / 400 * w; }; pic(h.svg, x0, y0, nx, nx, c, function (i, j) { return glow(1 - Math.pow(M[i][nx - 1 - j] / 0.3, 0.45)); }); [0, 200, 400].forEach(function (v) { txt(h.svg, X(v), y0 + w + 15, String(v), { size: h.fs(10), fill: h.c.muted }); txt(h.svg, x0 - 6, Y(v) + 4, String(v), { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); }); txt(h.svg, x0 + w / 2, y0 + w + 33, 'upper film, nm (lower film upwards)', { size: h.fs(11), fill: h.c.ink2 });
      var good = 0, near = 0, inb = 0; P.forEach(function (p) { var m = 1e9; EX.slice(0, n).forEach(function (e) { m = Math.min(m, Math.hypot(p[0] - e[0], p[1] - e[1])); }); near += m / 120; if (p[0] < -6 || p[1] < -6 || p[0] > 406 || p[1] > 406) return; inb++; if (two2(Math.max(0, p[0]), Math.max(0, p[1])) < 0.025) good++; dot(h.svg, X(Math.max(0, Math.min(400, p[0]))), Y(Math.max(0, Math.min(400, p[1]))), 3.6, BLUE, '#ffffff'); }); if (s.on[0]) EX.slice(0, n).forEach(function (e) { dot(h.svg, X(e[0]), Y(e[1]), 2.2, GREEN); });
      say(out, '<strong>' + Math.round(100 * good / 120) + '%</strong> of 120 proposals reflect less than 2.5%.<br>' + (s.t < 10 ? 'Still mostly noise.' : 'On average they lie ' + num(near, 0) + ' nm from the nearest example. ' + (n < 11 ? 'With so few examples the machine only repeats what it was shown.' : 'They gather in all the good regions it was shown.')), 'The denoising is calculated exactly from the examples, the ideal that a diffusion network tries to learn. The examples are coats with less than 2.5%. Drawn by chance, about one coat in ' + odds() + ' is as good.');
    });
    var OD = 0; function odds() { if (!OD) { var g = 0, i, j; for (i = 0; i < nx; i++) for (j = 0; j < nx; j++) if (M[i][j] < 0.025) g++; OD = Math.round(nx * nx / g); } return OD; }
  });

  /* Figure: pick */
  mk('fig-sd9-pick', function (q) {
    var Z = null; function prep() { var r = warm(19), R = [], G = [], RD = [], GD = [], x, y; while (G.length < 400) { x = 400 * r(); y = 400 * r(); if (R.length < 400) { R.push(two2(x, y)); if (RD.length < 90) RD.push(slide(x, y)); } if (two2(x, y) < 0.025) { x = Math.max(0, x + 6 * gauss(r)); y = Math.max(0, y + 6 * gauss(r)); G.push(two2(x, y)); if (GD.length < 90) GD.push(slide(x, y)); } } Z = [R, G, RD, GD].map(function (a) { return a.sort(function (x, y) { return x - y; }); }); }
    function bestOf(a, n) { var N = a.length, s = 0, i; for (i = 0; i < N; i++) s += a[i] * (Math.pow(1 - i / N, n) - Math.pow(1 - (i + 1) / N, n)); return 100 * s; }
    fig(q, 'sd9-pick', { n: 3 }, [['s', 'n', 'Proposals checked', 1, 30, 1, '']], function (s, out) {
      if (!Z) prep(); var nm = ['chance', 'generator', 'chance, then downhill', 'generator, then downhill'], cs = [C().muted, BLUE, AMBER, GREEN], h = chart(s, 300, 'Best of several proposals', { x0: 1, x1: 30, y0: 0, y1: 12, xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30']], xl: 'proposals checked', yl: 'best coat reflects, %' }); Z.forEach(function (a, j) { var P = []; for (var n = 1; n <= 30; n++) P.push([n, bestOf(a, n)]); pts(h, P, cs[j], 2.8, j ? '' : '6 4'); mark(h, s.n, bestOf(a, s.n), cs[j], 5); }); vleg(h.svg, nm.map(function (t, j) { return [cs[j], t]; }), h.o.R - 168, h.o.T + 6, h.fs, h.c.ink2);
      say(out, 'Best of ' + s.n + ': ' + Z.map(function (a, j) { return (j === 3 ? '<strong>' : '') + nm[j] + ' ' + num(bestOf(a, s.n), 2) + '%' + (j === 3 ? '</strong>' : ''); }).join(', ') + '.', 'Coats of two films as above. The best possible reflects 0.80%. Going downhill costs some hundred further calculations per proposal.');
    });
  });

  quiz([
    ['Why can a network not simply learn the way from the wish to the design?', 'One wish has several right answers', 'Networks cannot read wishes', 'There are no wishes', 'Designs are secret', 'So the examples contradict each other.'],
    ['What does a network do that is punished for squared errors?', 'It learns the average of the answers', 'It learns the best answer', 'It learns all answers', 'It refuses', 'And the average of two right answers can be wrong.'],
    ['What is a tandem network?', 'A proposer coupled to a fixed network that predicts the effect', 'Two equal networks', 'A network with two screens', 'A network for bicycles', 'Only the effect is judged.'],
    ['What is the price of the tandem?', 'It knows only one answer for each wish', 'It is always wrong', 'It needs two lamps', 'It cannot be trained', 'Other, perhaps better designs stay unknown.'],
    ['How does a diffusion model create something?', 'It removes noise step by step', 'It copies and pastes', 'It melts designs', 'It tries everything', 'It has learned what good examples look like.'],
    ['What happens with too few examples?', 'The machine repeats what it was shown', 'It becomes creative', 'It gets better', 'It stops', 'Then it is an expensive copier.'],
    ['What is mode collapse in a pair of competing networks?', 'The forger keeps producing the same few things', 'The building falls down', 'The detective goes to sleep', 'All designs are different', 'If one trick works, it is used for ever.'],
    ['What is a good way to use a generator?', 'Take several proposals, check them exactly and improve them', 'Believe the first proposal', 'Ask only once', 'Switch off the physics', 'Generators are good at starting points.'],
    ['How did Jiang and Fan train without examples?', 'With the slope from wave calculations', 'With pictures of cats', 'By asking people', 'With random numbers only', 'That is the advice from Part 5.'],
    ['When is the large effort for a generator worthwhile?', 'If many similar parts are needed', 'For one single part', 'Never', 'For parts without a wish', 'As with every stand-in, the training must be earned back.']
  ]);
