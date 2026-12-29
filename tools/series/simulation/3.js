  var ERAS = [{ name: 'Ideas', color: '#7c3aed' }, { name: 'Methods', color: '#0d9488' }, { name: 'The planets', color: '#2563eb' }];
  var EVENTS = [
    { year: '1687', icon: '🍎', era: 0, sec: 5, title: 'Newton’s kicks', text: 'In the Principia a planet runs straight on between short kicks towards the Sun. It is the leapfrog.' },
    { year: '1838', icon: '📐', era: 0, sec: 4, title: 'An area that stays', text: 'Joseph Liouville’s theorem: a swarm of starting points keeps its size.' },
    { year: '1907', icon: '🌌', era: 1, sec: 5, title: 'Northern lights', text: 'Carl Størmer begins to calculate the paths of particles from the Sun by hand, for years.' },
    { year: '1967', icon: '🐸', era: 1, sec: 5, title: 'The leapfrog for atoms', text: 'Loup Verlet follows 864 atoms with it.' },
    { year: '1988', icon: '🪐', era: 2, sec: 6, title: 'Pluto is chaotic', text: 'Gerald Sussman and Jack Wisdom follow the outer planets for 845 million years on a computer they built themselves.' },
    { year: '1991', icon: '🥾', era: 1, sec: 6, title: 'Ellipses and kicks', text: 'Jack Wisdom and Matthew Holman make the calculation about ten times faster.' },
    { year: '2009', icon: '💫', era: 2, sec: 1, title: '2,501 futures', text: 'Jacques Laskar and Mickaël Gastineau find that Mercury’s orbit goes wrong in about one future of a hundred.' }
  ];
/* figures */
  /* Figure: drift */
  mk('fig-nu3-drift', function (q) {
    var k = 2, st = 50, on = [0, 1, 1], NM = ['Euler', 'Four looks', 'Leapfrog'], CL = [RED, BLUE, GREEN], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, NM, on, function () { draw(); }); sld(ctr, 'nu3-n', 'Orbits', 0, 3, 0.05, k, '', function (v) { k = v; draw(); }); sld(ctr, 'nu3-s', 'Steps per orbit', 24, 120, 2, st, '', function (v) { st = v; draw(); }); var out = readout(q), e = 0.3, E0 = -0.5;
    function run(m, N) {
      var h = 2 * Math.PI / st, x = 1 - e, y = 0, u = 0, v = Math.sqrt((1 + e) / (1 - e)), n = Math.round(N * st), i, D = [], O = [], ev = Math.max(1, Math.round(n / 500)), a = function (x, y) { var r = Math.pow(x * x + y * y, -1.5); return [-x * r, -y * r]; }, A = a(x, y), mx = 0;
      for (i = 1; i <= n; i++) {
        if (m === 0) { A = a(x, y); x += h * u; y += h * v; u += h * A[0]; v += h * A[1]; }
        else if (m === 2) { u += h / 2 * A[0]; v += h / 2 * A[1]; x += h * u; y += h * v; A = a(x, y); u += h / 2 * A[0]; v += h / 2 * A[1]; }
        else { var a1 = a(x, y), u2 = u + h / 2 * a1[0], v2 = v + h / 2 * a1[1], a2 = a(x + h / 2 * u, y + h / 2 * v), u3 = u + h / 2 * a2[0], v3 = v + h / 2 * a2[1], a3 = a(x + h / 2 * u2, y + h / 2 * v2), u4 = u + h * a3[0], v4 = v + h * a3[1], a4 = a(x + h * u3, y + h * v3); x += h / 6 * (u + 2 * u2 + 2 * u3 + u4); y += h / 6 * (v + 2 * v2 + 2 * v3 + v4); u += h / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]); v += h / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]); }
        var er = Math.abs(((u * u + v * v) / 2 - 1 / Math.hypot(x, y)) / E0 - 1); mx = Math.max(mx, er); if (i % ev === 0) { D.push([i / st, mx]); mx = 0; } if (i > n - 2 * st) O.push([x, y]);
      } return { D: D, O: O };
    }
    function draw() {
      var N = Math.pow(10, k), R = [0, 1, 2].map(function (m) { return on[m] ? run(m, N) : null; }), c = C(), P = panes(q, 2, 270, [0.85, 1.15]), S = newSVG(w, q, P.H, 'Orbits and the error of the energy'), svg = S.svg, fs = S.fs, A = P.P[0], B = P.P[1], cx = (A.L + A.R) / 2 - 10, cy = (A.T + A.B) / 2 + 8, sc = Math.min(A.R - A.L + 40, A.B - A.T + 30) / 3.6, X = function (x) { return cx + sc * (x + 0.3); }, Y = function (y) { return cy - sc * y; }, g = clipG(svg, A.L - 34, A.T - 14, A.R - A.L + 40, A.B - A.T + 44), p = [], j; setVal(ctr, 'nu3-n', big(Math.round(N)));
      for (j = 0; j <= 120; j++) { var t = j / 120 * 2 * Math.PI; p.push([X(Math.cos(t) - e), Y(Math.sqrt(1 - e * e) * Math.sin(t))]); } shape(g, p, { fill: 'none', stroke: c.faint, 'stroke-width': 6 }); R.forEach(function (r, m) { if (r) { poly(g, r.O, X, Y, { stroke: CL[m], 'stroke-width': 1.6 }); var l = r.O[r.O.length - 1]; dot(g, X(l[0]), Y(l[1]), 5, CL[m], c.surface); } }); dot(g, X(0), Y(0), 8, '#f59e0b');
      var o = ext(B, { x0: 0, x1: N, y0: -10, y1: 1, xl: 'orbits', yl: 'error of the energy' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 4), yt: logT(-10, 0, 2) })), cl = clipO(svg, o); R.forEach(function (r, m) { if (r) poly(cl, r.D.map(function (d) { return [d[0], lg(Math.max(1e-11, d[1]))]; }), ax.X, ax.Y, { stroke: CL[m], 'stroke-width': 2 }); }); vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), o.R - 96, o.B - 44, fs, c.ink2);
      var L = R.map(function (r) { return r ? r.D[r.D.length - 1][1] : 0; }), T = function (v) { return v >= 0.01 ? p2(100 * v) + '%' : sci(v, 2); }; out.innerHTML = 'After ' + big(Math.round(N)) + ' orbit' + (N < 1.5 ? '' : 's') + ' the energy is wrong by: ' + NM.map(function (n, m) { return R[m] ? n.toLowerCase() + ' <strong>' + T(L[m]) + '</strong>' : ''; }).filter(Boolean).join(', ') + '. ' + (on[1] && on[2] ? (L[1] < L[2] ? 'The method with four looks is still ahead, but its error <strong>keeps growing</strong>.' : 'The leapfrog has <strong>overtaken</strong> the more exact method.') : '') + NOTE + 'Thick grey: the true orbit. Coloured: the last two orbits. The right-hand scale goes in powers of ten. The leapfrog keeps size and shape, but its ellipse slowly turns. The method with four looks has four times the work.</span>';
    }
    live(draw);
  });

  /* Figure: area */
  mk('fig-nu3-area', function (q) {
    var m = 2, h = 0.2, n = 20, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Euler', 'Looking ahead', 'Leapfrog'], function (i) { m = i; draw(); }); sld(ctr, 'nu3-t', 'Steps', 0, 60, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu3-h', 'Length of a step', 0.05, 0.6, 0.01, h, '', function (v) { h = v; draw(); }); var out = readout(q);
    function step(p) { var x = p[0], v = p[1], i; if (m === 0) return [x + h * v, v - h * Math.sin(x)]; if (m === 2) { v -= h / 2 * Math.sin(x); x += h * v; return [x, v - h / 2 * Math.sin(x)]; } var y = x + h * v; for (i = 0; i < 12; i++) { var f = y - x - h * (v - h * Math.sin(y)); y -= f / (1 + h * h * Math.cos(y)); } return [y, v - h * Math.sin(y)]; }
    function area(P) { var a = 0, i; for (i = 0; i < P.length; i++) { var b = P[(i + 1) % P.length]; a += P[i][0] * b[1] - b[0] * P[i][1]; } return Math.abs(a / 2); }
    function draw() {
      set(m); var P = [], i, k; for (i = 0; i < 700; i++) { var t = i / 700 * 2 * Math.PI, r = 0.45; if (t > 1.1 && t < 2.04) r += 0.2 * (0.47 - Math.abs(Math.abs(t - 1.57) - 0.235) * 2); P.push([1.3 + r * Math.cos(t), r * Math.sin(t)]); } var a0 = area(P), Z = [P]; for (k = 0; k < n; k++) { P = P.map(step); Z.push(P); } var a = area(P) / a0, c = C(), S = newSVG(w, q, 310, 'A patch of pendulums in the plane of angle and speed'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 262, x0: -3.6, x1: 3.6, y0: -2.6, y1: 2.6, xl: 'angle', yl: 'speed' }, S.W, 700, 46), ax = axes(svg, c, fs, ext(o, { xt: [[-3.1416, '−180°'], [-1.5708, '−90°'], [0, '0'], [1.5708, '90°'], [3.1416, '180°']], yt: niceTicks(-2, 2, 4) })), g = clipO(svg, o);
      [0.3, 1, 1.7, 2.6].forEach(function (E) { [1, -1].forEach(function (s) { var L = [], x, i, m = E < 2 ? Math.acos(1 - E) : 3.6; for (i = 0; i <= 120; i++) { x = E < 2 ? -m * Math.cos(i / 120 * Math.PI) : -m + 2 * m * i / 120; L.push([x, s * Math.sqrt(Math.max(0, 2 * (E - 1 + Math.cos(x))))]); } poly(g, L, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1 }); }); }); var sh = Math.max(1, Math.round(n / 5)); for (k = 0; k <= n; k += sh) shape(g, Z[k].map(function (p) { return [ax.X(Math.max(-9, Math.min(9, p[0]))), ax.Y(Math.max(-9, Math.min(9, p[1])))]; }), { fill: PURPLE, 'fill-opacity': 0.12, stroke: PURPLE, 'stroke-opacity': 0.35 }); shape(g, P.map(function (p) { return [ax.X(Math.max(-9, Math.min(9, p[0]))), ax.Y(Math.max(-9, Math.min(9, p[1])))]; }), { fill: [RED, AMBER, GREEN][m], 'fill-opacity': 0.55, stroke: [RED, AMBER, GREEN][m] });
      out.innerHTML = 'After ' + n + ' steps the patch has <strong>' + p3(100 * a) + '%</strong> of its area. ' + (Math.abs(a - 1) < 0.004 ? (m === 2 ? 'It has been turned and bent but <strong>neither grown nor shrunk</strong>.' : 'Still almost as at the start.') : a > 1 ? 'It <strong>grows</strong>: the pendulums swing higher and higher, without anyone pushing.' : 'It <strong>shrinks</strong>: the pendulums come to rest, although there is no friction.') + NOTE + 'Each point of the patch is a pendulum without friction. Pale: earlier moments. Grey lines: true paths.</span>';
    }
    live(draw);
  });

  /* Figure: back */
  mk('fig-nu3-back', function (q) {
    var m = 1, n = 600, bk = 100, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Four looks', 'Leapfrog'], function (i) { m = i; draw(); }); sld(ctr, 'nu3-m', 'Steps forwards', 100, 6000, 50, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu3-b', 'Way back', 0, 100, 1, bk, '%', function (v) { bk = v; draw(); }); var out = readout(q), h = 0.02, U = [[-1, 0], [1, 0]];
    function acc(x, y) { var a = 0, b = 0; U.forEach(function (u) { var dx = x - u[0], dy = y - u[1], r = Math.pow(dx * dx + dy * dy + 0.02, -1.5); a -= dx * r; b -= dy * r; }); return [a, b]; }
    var f = function (t, y) { var a = acc(y[0], y[1]); return [y[2], y[3], a[0], a[1]]; };
    function step(y) { if (!m) return rk4(f, 0, y, h); var a = acc(y[0], y[1]), u = y[2] + h / 2 * a[0], v = y[3] + h / 2 * a[1], X = y[0] + h * u, Y = y[1] + h * v; a = acc(X, Y); return [X, Y, u + h / 2 * a[0], v + h / 2 * a[1]]; }
    function draw() {
      set(m); var y = [0.2, 1.5, 0.75, 0], s = y, A = [y], B, i; for (i = 0; i < n; i++) { y = step(y); A.push(y); } y = [y[0], y[1], -y[2], -y[3]]; B = [y]; for (i = 0; i < Math.round(n * bk / 100); i++) { y = step(y); B.push(y); } var d = Math.hypot(y[0] - s[0], y[1] - s[1]), c = C(), S = newSVG(w, q, 300, 'Path round two suns, forwards and back'), svg = S.svg, W = S.W, sc = Math.min(W / 6.4, 300 / 4.7), X = function (x) { return W / 2 + x * sc; }, Y = function (y) { return 150 - y * sc; }, tail = A.length > 2400 ? A.slice(0, 2400) : A; poly(svg, tail, X, Y, { stroke: BLUE, 'stroke-width': 1.2, 'stroke-opacity': 0.55 }); poly(svg, B.length > 2400 ? B.slice(-2400) : B, X, Y, { stroke: RED, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }); U.forEach(function (u) { dot(svg, X(u[0]), Y(u[1]), 8, '#f59e0b', c.surface); }); el('circle', { cx: X(s[0]), cy: Y(s[1]), r: 9, fill: 'none', stroke: GREEN, 'stroke-width': 3 }, svg); dot(svg, X(y[0]), Y(y[1]), 5, RED, c.surface); vleg(svg, [[BLUE, 'forwards'], [RED, 'back', '5 4'], [GREEN, 'start']], 12, 18, S.fs, c.ink2);
      out.innerHTML = n.toLocaleString('en-GB') + ' steps forwards' + (bk < 100 ? ', ' + bk + '% of the way back. Move the slider to the end.' : ' and as many back. The comet misses its start by <strong>' + (d < 1e-3 ? sci(d, 1) : p2(d)) + '</strong>. ' + (d < 1e-6 ? 'It has <strong>found its way home</strong>.' : d < 0.02 ? 'Close, but not the same.' : m ? 'Here chaos has blown up the <strong>rounding errors</strong> of Part 1.' : 'The film <strong>cannot be run backwards</strong>.')) + NOTE + 'Comet round two suns that stand still, one unit from the middle. This motion is chaotic. For long runs only the first part of each path, near the start, is drawn.</span>';
    }
    live(draw);
  });

  /* Figure: pair */
  mk('fig-nu3-pair', function (q) {
    var D = 0.45, lm = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu3-d', 'Gap between the orbits', 0.12, 0.8, 0.01, D, '', function (v) { D = v; draw(); }); sld(ctr, 'nu3-j', 'Mass of each planet', -1.5, 0.7, 0.05, lm, '', function (v) { lm = v; draw(); }); var out = readout(q);
    function run(mu, a2, T) {
      var h = 2 * Math.PI / 50, n = Math.round(T * 50), M = [1, mu, mu], x = [[0, 0], [1, 0], [-a2 * 0.6, a2 * 0.8]], v = [[0, 0], [0, 1], [-0.8 / Math.sqrt(a2), -0.6 / Math.sqrt(a2)]], A = [[0, 0], [0, 0], [0, 0]], i, j, k, R = [[], []], O = [[], []], px = 0, py = 0; for (j = 1; j < 3; j++) { px += mu * v[j][0]; py += mu * v[j][1]; } v[0] = [-px, -py];
      function acc() { A = [[0, 0], [0, 0], [0, 0]]; for (j = 0; j < 3; j++) for (k = j + 1; k < 3; k++) { var dx = x[k][0] - x[j][0], dy = x[k][1] - x[j][1], r = Math.pow(dx * dx + dy * dy + 1e-5, -1.5); A[j][0] += M[k] * dx * r; A[j][1] += M[k] * dy * r; A[k][0] -= M[j] * dx * r; A[k][1] -= M[j] * dy * r; } } acc();
      for (i = 1; i <= n; i++) { for (j = 0; j < 3; j++) { v[j][0] += h / 2 * A[j][0]; v[j][1] += h / 2 * A[j][1]; x[j][0] += h * v[j][0]; x[j][1] += h * v[j][1]; } acc(); for (j = 0; j < 3; j++) { v[j][0] += h / 2 * A[j][0]; v[j][1] += h / 2 * A[j][1]; } for (j = 1; j < 3; j++) { var rx = x[j][0] - x[0][0], ry = x[j][1] - x[0][1], d = Math.hypot(rx, ry); if (i % 7 === 0) R[j - 1].push([i / 50, d]); if (i > n - 700 && i % 2 === 0) O[j - 1].push([rx, ry]); } } return { R: R, O: O };
    }
    function draw() {
      var mu = Math.pow(10, lm) * 9.55e-4, a2 = 1 + D, T = 300, r = run(mu, a2, T), c = C(), P = panes(q, 2, 260, [0.8, 1.2]), S = newSVG(w, q, P.H, 'Orbits of two planets and their distances from the star'), svg = S.svg, fs = S.fs, a = P.P[0], b = P.P[1], cx = (a.L + a.R) / 2 - 14, cy = (a.T + a.B) / 2 + 10, sc = Math.min(a.R - a.L + 30, a.B - a.T + 24) / 4.4, g = clipG(svg, a.L - 34, a.T - 12, a.R - a.L + 40, a.B - a.T + 40), far = [0, 0], ch = 0; setVal(ctr, 'nu3-j', p2(Math.pow(10, lm)) + ' × Jupiter'); r.O.forEach(function (o, i) { poly(g, o, function (x) { return cx + sc * x; }, function (y) { return cy - sc * y; }, { stroke: [BLUE, RED][i], 'stroke-width': 1 }); }); dot(g, cx, cy, 7, '#f59e0b');
      r.R.forEach(function (R, i) { R.forEach(function (d) { far[i] = Math.max(far[i], d[1]); ch = Math.max(ch, Math.abs(d[1] / (i ? a2 : 1) - 1)); }); }); var ym = Math.min(6, Math.max(2, 1.1 * Math.max(far[0], far[1]))), o = ext(b, { x0: 0, x1: T, y0: 0, y1: ym, xl: 'years of the inner planet', yl: 'distance from the star' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 3), yt: niceTicks(0, ym, 4) })), cl = clipO(svg, o); r.R.forEach(function (R, i) { specks(cl, R.map(function (d) { return [ax.X(d[0]), ax.Y(Math.min(7, d[1]))]; }), 1.6, [BLUE, RED][i], 0.8); }); var lim = 2 * Math.sqrt(3) * Math.pow(2 * mu / 3, 1 / 3), l0 = r.R[0][r.R[0].length - 1][1], l1 = r.R[1][r.R[1].length - 1][1], gone = Math.max(l0, l1) > 6;
      out.innerHTML = (gone ? '<strong>One planet has been thrown out.</strong> ' : ch > 0.45 ? 'The orbits are <strong>in turmoil</strong>. The planets have come too close to each other.' : ch > 0.12 ? 'The orbits tremble clearly, but each planet keeps to its place.' : 'All is <strong>quiet</strong>. Each planet keeps to its orbit.') + ' For these masses the theory says that a gap of more than <strong>' + num(lim, 2) + '</strong> is safe for circular orbits. You have chosen ' + num(D, 2) + '.' + NOTE + 'Leapfrog with 50 steps per year, 300 years. Star of one solar mass. Distances in units of the inner orbit. Close encounters are rounded off a little.</span>';
    }
    live(draw);
  });

  quiz([
    ['What happens to a planet with Euler’s method?', 'It spirals outwards', 'It stays forever', 'It stands still', 'It falls straight into the Sun', 'It gains energy at each step.'],
    ['What does the method with four looks do over very long times?', 'Its energy drifts slowly', 'It remains exact forever', 'It fails at once', 'It runs backwards', 'Tiny errors, but always the same way.'],
    ['What is special about the leapfrog?', 'Its energy trembles but does not drift', 'It makes no errors', 'It needs no steps', 'It works only for frogs', 'So the orbit stays for a very long time.'],
    ['What must a swarm of pendulums without friction keep?', 'Its area', 'Its shape', 'Its colour', 'Its height', 'Liouville’s theorem.'],
    ['What are methods called that keep this area?', 'Symplectic', 'Synthetic', 'Symmetric', 'Sympathetic', 'They solve a slightly changed problem almost perfectly.'],
    ['Why can the leapfrog run backwards?', 'Its recipe is the same from the front and from behind', 'It is slow', 'It has no speed', 'It uses dice', 'Half a push, a move, half a push.'],
    ['When does even the leapfrog not find its way back?', 'When chaos magnifies rounding errors', 'On Sundays', 'Always', 'When the planet is round', 'The last digits get lost.'],
    ['What happens to two planets that are too close?', 'Sooner or later their orbits go wrong', 'They become quicker clocks', 'Nothing ever', 'They melt', 'Often one is thrown out.'],
    ['Why did Laskar let the Solar System run 2,501 times?', 'Because it is chaotic and one run says little', 'To test the electricity', 'By mistake', 'Because there are 2,501 planets', 'So one gets probabilities.'],
    ['What should one ask before choosing a method?', 'What does nature conserve here?', 'Which is newest?', 'Which has the nicest name?', 'Which has the most steps?', 'And then choose one that conserves it too.']
  ]);
