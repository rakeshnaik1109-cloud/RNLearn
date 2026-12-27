  var ERAS = [{ name: 'Weather', color: '#2563eb' }, { name: 'Chaos', color: '#0d9488' }, { name: 'Mathematics', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1922', icon: '✍️', era: 0, sec: 1, title: 'Weather by hand', text: 'Lewis Fry Richardson describes how one could calculate the weather with many people and slide rules.' },
    { year: '1950', icon: '🖥️', era: 0, sec: 1, title: 'The first computer forecast', text: 'Jule Charney and colleagues let the ENIAC calculate a day of weather.' },
    { year: '1961', icon: '☕', era: 1, sec: 1, title: 'A rounded number', text: 'Edward Lorenz restarts a calculation in the middle and gets a different weather.' },
    { year: '1963', icon: '🦋', era: 1, sec: 3, title: 'Two wings', text: 'His paper on three equations appears in a journal for meteorologists.' },
    { year: '1971', icon: '🌀', era: 2, sec: 4, title: 'Strange attractors', text: 'David Ruelle and Floris Takens give a name to a new kind of motion.' },
    { year: '1992', icon: '☂️', era: 0, sec: 6, title: 'Many forecasts at once', text: 'Weather centres in Europe and America begin to calculate whole bundles of forecasts every day.' },
    { year: '1999', icon: '✅', era: 2, sec: 4, title: 'It really exists', text: 'Warwick Tucker proves that the Lorenz attractor is no artefact of the computer.' }
  ];
/* figures */
  /* Figure: Lorenz attractor */
  mk('fig-cx6-wings', function (q) {
    var a = 20, r = 28, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx6-a', 'Turn', 0, 180, 2, a, '°', function (v) { a = v; draw(); }); sld(ctr, 'cx6-r', 'Heating r', 0.5, 60, 0.5, r, '', function (v) { r = v; draw(); }); var out = readout(q), memo = {};
    function path() { if (memo[r]) return memo[r]; var y = [2, 3, 15], f = lorenz(r), P = [], i; for (i = 0; i < 9000; i++) { y = rk4(f, y, 0, 0.006); if (i > 300 || r < 24.5) P.push(y); } return memo[r] = P; }
    function draw() {
      var c = C(), S = newSVG(w, q, 330, 'The Lorenz attractor in space'), svg = S.svg, fs = S.fs, W = S.W, P = path(), t = a * Math.PI / 180, z = r > 32 ? 28 / (r - 4) : 1, k = Math.min(5.6, (W - 24) / 48) * z, cx = W / 2, i, j, n = 18, seg = Math.ceil(P.length / n), zo = r > 1 ? r - 1 : 0; for (i = 0; i < n; i++) polyline(svg, P.slice(i * seg, (i + 1) * seg + 1).map(function (y) { return [cx + (y[0] * Math.cos(t) + y[1] * Math.sin(t)) * k, 300 - (y[2] + (r < 15 ? 12 : 0)) * k * 0.98]; }), { stroke: rgbmix([37, 99, 235], [220, 38, 38], i / (n - 1)), 'stroke-width': 1.1, 'stroke-opacity': 0.85 }); void j; if (r > 1) { var X = Math.sqrt(8 / 3 * (r - 1)); [-1, 1].forEach(function (s) { dot(svg, cx + s * X * (Math.cos(t) + Math.sin(t)) * k, 300 - (zo + (r < 15 ? 12 : 0)) * k * 0.98, 4.5, c.ink, c.surface); }); } var e = P[P.length - 1]; dot(svg, cx + (e[0] * Math.cos(t) + e[1] * Math.sin(t)) * k, 300 - (e[2] + (r < 15 ? 12 : 0)) * k * 0.98, 6, RED, c.surface);
      var set = Math.hypot(P[P.length - 1][0] - P[P.length - 260][0], P[P.length - 1][2] - P[P.length - 260][2]) < 0.4 && Math.abs(P[P.length - 1][2] - Math.max(0, r - 1)) < 1.5; out.innerHTML = 'Heating <strong>' + num(r, 1) + '</strong>: ' + (r <= 1 ? 'the air is at <strong>rest</strong>.' : set ? 'after some to and fro the air turns <strong>steadily</strong>, always the same way round.' : r < 24.74 ? 'this path whirls about for a long time, but the steady rolls would be stable too.' : '<strong>chaos</strong>. The point changes from wing to wing without a pattern and never returns to the same place.') + NOTE + 'Blue the beginning, red the end of the path. Black dots: steady rolls.</span>';
    }
    live(draw);
  });

  /* Figure: twins */
  mk('fig-cx6-twins', function (q) {
    var e = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx6-e', 'First difference: 1 in 10 to the', 1, 12, 1, e, '', function (v) { e = v; draw(); }); var out = readout(q), f = lorenz(28), y0 = [2, 3, 15], i; for (i = 0; i < 2500; i++) y0 = rk4(f, y0, 0, 0.01);
    function draw() {
      var a = y0, b = [y0[0] + Math.pow(10, -e), y0[1], y0[2]], A = [], B = [], D = [], i, brk = -1, T = 40, h = 0.01; for (i = 0; i <= T / h; i++) { var d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (brk < 0 && d > 5) brk = i * h; if (i % 4 === 0) { A.push([i * h, a[0]]); B.push([i * h, b[0]]); D.push([i * h, Math.log10(Math.max(1e-13, d))]); } a = rk4(f, a, 0, h); b = rk4(f, b, 0, h); } var c = C(), S = newSVG(w, q, 356, 'Two paths and their distance'), svg = S.svg, fs = S.fs, W = S.W, o = { L: 54, R: W - 14, T: 12, B: 146, x0: 0, x1: T, y0: -22, y1: 22, xl: '', yl: 'circulation' }, xt = niceTicks(0, T, 4), ax = axes(svg, c, fs, ext(o, { xt: xt, yt: [[-20, '−20'], [0, '0'], [20, '20']] })); poly(svg, A, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(svg, B, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.3 }); if (brk > 0) vline(svg, ax, o, brk, AMBER);
      var o2 = { L: 54, R: W - 14, T: 180, B: 312, x0: 0, x1: T, y0: -12.5, y1: 2.5, xl: 'time', yl: 'distance' }, a2 = axes(svg, c, fs, ext(o2, { xt: xt, yt: [[-12, '10⁻¹²'], [-8, '10⁻⁸'], [-4, '10⁻⁴'], [0, '1']] })); poly(svg, D, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 2 }); var te = (1.3 + e) * Math.LN10 / 0.906; poly(clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), [[0, -e], [te, 1.3]], a2.X, a2.Y, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); if (brk > 0) vline(svg, a2, o2, brk, AMBER);
      out.innerHTML = 'The twins stay together until about <strong>' + num(brk, 1) + '</strong>. ' + (e < 12 ? 'Make the difference ten times smaller, and on average you gain just ' + num(Math.LN10 / 0.906, 1) + ' units of time.' : 'One part in a million millions, and yet they part.') + NOTE + 'Upper picture: how fast the air circulates. Lower picture: distance in powers of ten; dashed, the average slope of 0.906.</span>';
    }
    live(draw);
  });

  /* Figure: cloud of forecasts */
  mk('fig-cx6-cloud', function (q) {
    var Q = [['Good day', [1.92, 6.22, 26.59]], ['Ordinary day', [10.83, 6.22, 34.6]], ['Bad day', [-7.91, -13.3, 16.05]]], k = 2, t = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'cx6-t', 'Time', 0, 10, 0.1, t, '', function (v) { t = v; draw(); }); var out = readout(q), f = lorenz(28), bg = [], y = [2, 3, 15], i, memo = {}; for (i = 0; i < 7000; i++) { y = rk4(f, y, 0, 0.008); if (i > 500) bg.push(y); }
    function run() { if (memo[k]) return memo[k]; var r = warm(5), E = [], F = [], i, j, s = Q[k][1]; for (i = 0; i < 300; i++) E.push([s[0] + 0.25 * gauss(r), s[1] + 0.25 * gauss(r), s[2] + 0.25 * gauss(r)]); for (j = 0; j <= 100; j++) { F.push(E); for (var m = 0; m < 5; m++) E = E.map(function (u) { return rk4(f, u, 0, 0.02); }); } return memo[k] = F; }
    function draw() {
      set(k); var c = C(), E = run()[Math.round(t * 10)], pn = panes(q, 2, 270, [1.5, 1]), S = newSVG(w, q, pn.H, 'A cloud of points on the attractor and the share on each wing'), svg = S.svg, fs = S.fs, p = pn.P[0], X = function (x) { return p.x + p.w / 2 + x * Math.min(p.w / 46, 8.5); }, Y = function (z) { return p.y + 256 - z * 4.9; }; polyline(svg, bg.map(function (u) { return [X(u[0]), Y(u[2])]; }), { stroke: c.muted, 'stroke-width': 0.6, 'stroke-opacity': 0.4 }); E.forEach(function (u) { dot(svg, X(u[0]), Y(u[2]), 2.6, u[0] < 0 ? BLUE : RED); });
      var nl = E.filter(function (u) { return u[0] < 0; }).length / 300, o = ext(pn.P[1], { x0: -22, x1: 22, y0: 0, y1: 0.6, xl: 'circulation', yl: 'share' }), ax = axes(svg, c, fs, ext(o, { xt: [[-20, '−20'], [0, '0'], [20, '20']], yt: [[0, '0'], [0.3, '30 %'], [0.6, '60 %']] })); var h = hist(E.map(function (u) { return u[0]; }), -22, 22, 22).map(function (v) { return Math.min(0.6, v / 300); }); bars(svg, ax, h, -22, 22, 1, PURPLE, 0.7); vline(svg, ax, o, 0, c.muted);
      var sp = Math.max(nl, 1 - nl); out.innerHTML = 'Time <strong>' + num(t, 1) + '</strong>: ' + num(100 * nl, 0) + ' % of the forecasts are on the left wing, ' + num(100 - 100 * nl, 0) + ' % on the right. ' + (sp > 0.97 ? 'All agree. One can <strong>rely</strong> on this.' : sp > 0.75 ? 'Most agree, with some doubt.' : 'The forecasts <strong>contradict</strong> one another. An honest forecaster says so.') + NOTE + 'Three hundred starts within the same small error. Only the place differs. Grey: the attractor.</span>';
    }
    live(draw);
  });

  /* Figure: tent of the maxima */
  mk('fig-cx6-tent', function (q) {
    var n = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx6-n', 'Which peak', 1, 30, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q), f = lorenz(28), y = [2, 3, 15], M = [], i, p0 = 0, p1 = 0; for (i = 0; i < 42000; i++) { y = rk4(f, y, 0, 0.008); if (p1 > p0 && p1 >= y[2] && i > 1500) { var den = p0 - 2 * p1 + y[2], sh = den ? 0.5 * (p0 - y[2]) / den : 0; M.push(p1 - 0.25 * (p0 - y[2]) * sh); } p0 = p1; p1 = y[2]; }
    function draw() {
      var c = C(), pn = panes(q, 2, 256, [1.3, 1]), S = newSVG(w, q, pn.H, 'Successive peaks, and each against the one before'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 32, y0: 28, y1: 48, xl: 'number of the peak', yl: 'height' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 3), yt: niceTicks(30, 45, 3) })), i; poly(svg, M.slice(0, 32).map(function (v, i) { return [i + 1, v]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1.2 }); M.slice(0, 32).forEach(function (v, i) { dot(svg, ax.X(i + 1), ax.Y(v), i === n - 1 ? 6.5 : i === n ? 6.5 : 3.2, i === n - 1 ? BLUE : i === n ? RED : TEAL); });
      var o2 = ext(pn.P[1], { x0: 28, x1: 48, y0: 28, y1: 48, xl: 'one peak', yl: 'the next' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(30, 45, 3), yt: niceTicks(30, 45, 3) })); poly(svg, [[28, 28], [48, 48]], a2.X, a2.Y, { stroke: c.muted, 'stroke-width': 1.3 }); for (i = 0; i < M.length - 1; i++) dot(svg, a2.X(M[i]), a2.Y(M[i + 1]), 1.8, TEAL); var a = M[n - 1], b = M[n]; polyline(svg, [[a2.X(a), o2.B], [a2.X(a), a2.Y(b)], [o2.L, a2.Y(b)]], { stroke: RED, 'stroke-width': 1.8 }); dot(svg, a2.X(a), a2.Y(b), 6, RED, c.surface);
      out.innerHTML = 'Peak ' + n + ' has a height of <strong>' + num(a, 1) + '</strong> (blue). From the tent one reads off the next: <strong>' + num(b, 1) + '</strong> (red). ' + (a > 38.55 ? 'After a high peak comes a lower one, and the point changes wings.' : 'After a low peak comes a higher one, on the same wing.') + NOTE + M.length + ' peaks in all. The tent is steeper than the diagonal everywhere, so errors grow with each turn.</span>';
    }
    live(draw);
  });

  quiz([
    ['What had Lorenz typed in?', 'A rounded number', 'A wrong equation', 'His telephone number', 'Nothing', 'Three decimals instead of six.'],
    ['What do Lorenz’s three equations describe?', 'Air heated from below, much simplified', 'The whole weather', 'The flight of butterflies', 'Three planets', 'They come from the rolls in a heated layer.'],
    ['What is a strange attractor?', 'A shape that attracts, but on which neighbours part', 'A strong magnet', 'A resting point', 'A closed loop', 'Stretching and folding work together.'],
    ['What keeps chaos within bounds?', 'Folding', 'Stretching', 'Rounding', 'Cooling', 'As when kneading dough.'],
    ['How does the distance between the twins grow at first?', 'Exponentially', 'Steadily by the same amount', 'Not at all', 'It shrinks', 'In powers of ten it is a straight line.'],
    ['Why does the distance stop growing?', 'It is as large as the attractor', 'The computer stops', 'The twins meet again for good', 'It gets cold', 'Both stay on the same shape.'],
    ['Why does one calculate many forecasts?', 'To see how certain the forecast is', 'To pass the time', 'To take the prettiest', 'Because one is too short', 'If they scatter, the future is uncertain.'],
    ['What did Lorenz find among the peaks?', 'A tent-shaped rule', 'Pure chance', 'A circle', 'A butterfly', 'Each peak gives away the next.'],
    ['What does the butterfly do, according to Lorenz?', 'It shuffles when and where storms occur', 'It makes storms more frequent', 'It creates energy', 'Nothing whatever', 'It can just as well prevent one.'],
    ['Where does the limit for weather forecasts probably lie?', 'At about two weeks', 'At one hour', 'At ten years', 'There is none', 'The exact figure is still debated.']
  ]);
