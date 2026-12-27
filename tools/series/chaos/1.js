  var ERAS = [{ name: 'Clockwork', color: '#2563eb' }, { name: 'First cracks', color: '#d97706' }, { name: 'Chaos', color: '#0d9488' }];
  var EVENTS = [
    { year: '1687', icon: '🍎', era: 0, sec: 1, title: 'Exact laws', text: 'Isaac Newton publishes laws of motion that hold for apples and planets alike.' },
    { year: '1814', icon: '😈', era: 0, sec: 1, title: 'A mind that knows all', text: 'Pierre-Simon Laplace describes a mind for which the future is as clear as the past.' },
    { year: '1890', icon: '🪢', era: 1, sec: 7, title: 'The tangle', text: 'Henri Poincaré finds paths of three bodies that are too intricate to draw.' },
    { year: '1892', icon: '📏', era: 1, sec: 5, title: 'How errors grow', text: 'Aleksandr Lyapunov publishes his general theory of the stability of motion.' },
    { year: '1908', icon: '🌧️', era: 1, sec: 4, title: 'Small causes', text: 'Poincaré explains to a broad public why the weather is hard to predict.' },
    { year: '1963', icon: '🖨️', era: 2, sec: 7, title: 'Seen on a computer', text: 'Edward Lorenz publishes a tiny model of moving air that never repeats itself.' },
    { year: '1975', icon: '🏷️', era: 2, sec: 7, title: 'A name', text: 'Tien-Yien Li and James Yorke use the word chaos in the title of a mathematical paper.' }
  ];
/* figures */
  /* Figure: spring and pendulum */
  mk('fig-cx1-spring', function (q) {
    var A = 90, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx1-A', 'Size of the swing', 5, 175, 5, A, '°', function (v) { A = v; draw(); }); var out = readout(q);
    function agm(a, b) { for (var i = 0; i < 30; i++) { var m = (a + b) / 2; b = Math.sqrt(a * b); a = m; } return a; }
    function draw() {
      var c = C(), S = newSVG(w, q, 244, 'Swing of a spring and of a pendulum over time'), svg = S.svg, fs = S.fs, W = S.W, a0 = A * Math.PI / 180, y = [a0, 0], h = 0.02, P = [[0, 1]], i, k = 1 / agm(1, Math.cos(a0 / 2)), o = { L: 54, R: W - 14, T: 34, B: 200, x0: 0, x1: 6, y0: -1.1, y1: 1.1, xl: 'time (swings of the spring)', yl: 'position' }, ax; for (i = 1; i <= 6 * 2 * Math.PI / h; i++) { y = rk4(function (u) { return [u[1], -Math.sin(u[0])]; }, y, 0, h); if (i % 4 === 0) P.push([i * h / (2 * Math.PI), y[0] / a0]); }
      ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 6, 6), yt: [[-1, '−1'], [0, '0'], [1, '1']] })); fplot(svg, ax, o, function (t) { return Math.cos(2 * Math.PI * t); }, { stroke: BLUE, 'stroke-width': 2 }, 500); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 }); legend(svg, [[BLUE, 'spring'], [RED, 'pendulum']], o.L + 6, 20, fs, c);
      out.innerHTML = 'The spring always takes the same time. The pendulum, let go at <strong>' + A + '°</strong>, takes <strong>' + (k < 1.0995 ? num(100 * (k - 1), 1) + ' %' : num(k, 2) + ' times as long') + '</strong>' + (k < 1.0995 ? ' longer' : '') + ' for each swing. ' + (A < 25 ? 'For small swings the two can hardly be told apart. Here nature is linear, or nearly so.' : A > 150 ? 'Close to the top it hesitates, and its curve becomes angular.' : 'The error adds up from swing to swing.') + NOTE + 'Both curves are drawn with the same height. No friction.</span>';
    }
    live(draw);
  });

  /* Figure: two almost equal starts */
  mk('fig-cx1-twins', function (q) {
    var d = 4, x0 = 0.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx1-d', 'Decimal place of the difference', 2, 12, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'cx1-x', 'Start', 0.05, 0.95, 0.01, x0, '', function (v) { x0 = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Two series of numbers from nearly equal starts'), svg = S.svg, fs = S.fs, W = S.W, N = 50, a = x0, b = x0 + Math.pow(10, -d), A = [], B = [], i, brk = -1, o = { L: 54, R: W - 14, T: 34, B: 206, x0: 0, x1: N, y0: 0, y1: 1, xl: 'step', yl: 'number' }, ax; for (i = 0; i <= N; i++) { A.push([i, a]); B.push([i, b]); if (brk < 0 && Math.abs(a - b) > 0.1) brk = i; a = 4 * a * (1 - a); b = 4 * b * (1 - b); }
      if (brk > 0) el('rect', { x: o.L, y: o.T, width: (o.R - o.L) * brk / N, height: o.B - o.T, fill: GREEN, 'fill-opacity': 0.09 }, svg); ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })); poly(svg, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(svg, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.5 }); legend(svg, [[BLUE, 'start ' + num(x0, 2)], [RED, 'almost the same start']], o.L + 6, 20, fs, c);
      out.innerHTML = 'The starts differ only in decimal place <strong>' + d + '</strong>. ' + (brk < 0 ? 'Over 50 steps the two stay together. That is a rare exception.' : 'After <strong>' + brk + '</strong> steps the two are clearly apart (end of the green field). From then on each goes its own way.') + ' As a rule of thumb: ' + num(d * Math.log(10) / Math.LN2 - 3, 0) + ' steps, for each step doubles the gap on average.' + NOTE + '“Clearly apart” means by more than 0.1.</span>';
    }
    live(draw);
  });

  /* Figure: prediction horizon */
  mk('fig-cx1-horizon', function (q) {
    var k = 0, e = 3, Q = [['Weather', 2, 'days', 1, 'Errors on the scale of storms double in about two days.'], ['Double pendulum', 0.1, 'seconds', 1, 'The doubling time depends on the size and the push.'], ['Planets', 3.5, 'million years', 1, 'The inner planets lose the memory of their exact places in this way.']], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'cx1-e', 'First error: 1 part in 10 to the', 1, 15, 1, e, '', function (v) { e = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), T = Q[k][1], u = Q[k][2], S = newSVG(w, q, 250, 'Growth of an error over time'), svg = S.svg, fs = S.fs, W = S.W, hz = e * Math.log2(10) * T, m = 15 * Math.log2(10) * T, o = wide({ L: 54, R: W - 14, T: 14, B: 206, x0: 0, x1: m, y0: -15, y1: 1, xl: 'time (' + u + ')', yl: 'error' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, m, 5), yt: [[-15, '10⁻¹⁵'], [-10, '10⁻¹⁰'], [-5, '10⁻⁵'], [0, '1']] })), i; hline(svg, ax, o, 0, c.muted); for (i = 1; i < 16; i += 2) if (i !== e) poly(svg, [[0, -i], [i * Math.log2(10) * T, 0]], ax.X, ax.Y, { stroke: c.border, 'stroke-width': 1.2 }); poly(svg, [[0, -e], [hz, 0], [m, 0]], ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); vline(svg, ax, o, hz, AMBER); txt(svg, ax.X(hz) + (hz > m * 0.7 ? -6 : 6), o.B - 10, 'horizon', { anchor: hz > m * 0.7 ? 'end' : 'start', size: fs(10.5), weight: 600, fill: AMBER });
      out.innerHTML = 'With a first error of 1 part in 10' + sup(e) + ' the forecast lasts <strong>' + p2(hz) + ' ' + u + '</strong>. Ten times the accuracy always buys just <strong>' + p2(Math.log2(10) * T) + ' ' + u + '</strong> more. ' + Q[k][4] + NOTE + 'Constant doubling times of ' + p2(T) + ' ' + u + ', round values. In real weather small errors grow faster still, so the gain is smaller than shown.</span>';
    }
    live(draw);
  });

  /* Figure: chaos or dice */
  mk('fig-cx1-dice', function (q) {
    var k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Series A', 'Series B'], function (i) { k = i; draw(); }), out = readout(q), r = warm(31), D = [[], []], x = 0.2345, i; for (i = 0; i < 400; i++) { D[1].push(x); x = 4 * x * (1 - x); D[0].push(Math.pow(Math.sin(Math.PI / 2 * r()), 2)); }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 236, [1.5, 1]), S = newSVG(w, q, pn.H, 'A series of numbers, and each number against the one before'), svg = S.svg, fs = S.fs, d = D[k], o = ext(pn.P[0], { x0: 0, x1: 80, y0: 0, y1: 1, xl: 'step', yl: 'number' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 80, 4), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), o2 = ext(pn.P[1], { x0: 0, x1: 1, y0: 0, y1: 1, xl: 'one number', yl: 'the next' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), i; poly(svg, d.slice(0, 81).map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: k ? PURPLE : TEAL, 'stroke-width': 1.6 }); for (i = 0; i < 399; i++) dot(svg, a2.X(d[i]), a2.Y(d[i + 1]), 2, k ? PURPLE : TEAL);
      out.innerHTML = k ? 'All points lie on <strong>one curve</strong>. The next number follows from the last. This is chaos, and the curve is its law, 4x(1 − x).' : 'The points form a <strong>cloud</strong>. The last number says nothing about the next. This is chance, from a random generator.'; out.innerHTML += NOTE + 'Both series contain high, middle and low numbers equally often. So the first picture does not give them away.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does deterministic mean?', 'The state now fixes what follows', 'Everything can be predicted', 'Nothing changes', 'Chance decides', 'Predictability would also need perfect knowledge of the start.'],
    ['What is typical of a linear system?', 'Twice the cause gives twice the effect', 'It is always at rest', 'It is always chaotic', 'It has no laws', 'And several causes simply add up.'],
    ['What does a pendulum do for large swings?', 'It takes longer', 'It takes less time', 'It stops', 'Nothing changes', 'So it is nonlinear.'],
    ['What does the rule 4x(1 − x) do to a small error on average?', 'It doubles it at each step', 'It halves it', 'It leaves it alone', 'It removes it', 'After some steps the error is as large as the number itself.'],
    ['What do you gain from a ten times better measurement?', 'A little more than three doubling times', 'A ten times longer forecast', 'Nothing at all', 'An endless forecast', 'The gain adds while the effort multiplies.'],
    ['How can chaos be told from chance?', 'By plotting each value against the last', 'By its colour', 'By counting', 'It cannot', 'With chaos the points lie on a curve.'],
    ['Whose mind could foresee the whole future?', 'The one Laplace imagined', 'Newton’s', 'A computer’s', 'Poincaré’s', 'It was a thought, not a person.'],
    ['What did Poincaré find in his own prize essay?', 'A grave mistake', 'A misprint only', 'Gold', 'A new planet', 'Correcting it led him to the first chaotic motion.'],
    ['What is the Lyapunov time?', 'The time in which an error grows by a factor of about 2.7', 'A Russian time zone', 'The length of a day', 'The age of the universe', 'It sets the horizon for prediction.'],
    ['When was the word chaos given its scientific meaning?', 'In 1975', 'In 1687', 'In 1814', 'In 2001', 'In a paper by Li and Yorke.']
  ]);
