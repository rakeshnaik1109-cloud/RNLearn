  var ERAS = [{ name: 'By hand', color: '#7c3aed' }, { name: 'Better recipes', color: '#0d9488' }, { name: 'Machines', color: '#2563eb' }];
  var EVENTS = [
    { year: '1758', icon: '☄️', era: 0, sec: 1, title: 'The comet is expected', text: 'Clairaut, Lalande and Lepaute work out the return of Halley’s comet in small steps.' },
    { year: '1768', icon: '👣', era: 0, sec: 3, title: 'Euler’s recipe', text: 'Leonhard Euler describes the simplest way to follow a differential equation.' },
    { year: '1895', icon: '👀', era: 1, sec: 4, title: 'A look ahead', text: 'Carl Runge uses the arrow from the middle of the step.' },
    { year: '1901', icon: '4️⃣', era: 1, sec: 4, title: 'Four looks', text: 'Wilhelm Kutta publishes the recipe that is still the best known.' },
    { year: '1945', icon: '🖥️', era: 2, sec: 6, title: 'ENIAC', text: 'The computer in Philadelphia, meant for firing tables, starts work.' },
    { year: '1969', icon: '🌙', era: 2, sec: 5, title: 'An error for free', text: 'Erwin Fehlberg at NASA publishes pairs of methods that check each other.' },
    { year: '1980', icon: '📦', era: 1, sec: 5, title: 'The standard', text: 'John Dormand and Peter Prince find the pair that most programs use today.' }
  ];
/* figures */
  /* Figure: arrows */
  mk('fig-nu2-arrows', function (q) {
    var n = 10, y0 = 1, m = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Euler', 'Look at the middle first'], function (i) { m = i; draw(); }); sld(ctr, 'nu2-n', 'Number of steps', 3, 80, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'nu2-y', 'Start', 0.3, 1.6, 0.05, y0, '', function (v) { y0 = v; draw(); }); var out = readout(q), f = function (t, y) { return y * Math.cos(t); }, T = 9;
    function draw() {
      set(m); var h = T / n, P = [[0, y0]], t = 0, y = y0, i, j; for (i = 0; i < n; i++) { var k = f(t, y); if (m) k = f(t + h / 2, y + h / 2 * k); y += h * k; t += h; P.push([t, y]); } var ex = function (t) { return y0 * Math.exp(Math.sin(t)); }, c = C(), S = newSVG(w, q, 320, 'Direction field with the true path and the calculated one'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 16, B: 272, x0: 0, x1: T, y0: 0, y1: Math.max(4.2, 1.1 * Math.max.apply(null, P.map(function (p) { return Math.min(8, p[1]); }))), xl: 'time', yl: 'y' }, S.W, 800, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 5), yt: niceTicks(0, o.y1, 4) })), g = clipO(svg, o), nx = S.W < 520 ? 14 : 24, ny = 11, sx = (o.R - o.L) / T, sy = (o.B - o.T) / o.y1;
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var tx = (i + 0.5) / nx * T, yy = (j + 0.5) / ny * o.y1, a = Math.atan2(-f(tx, yy) * sy, sx), X = ax.X(tx), Y = ax.Y(yy); arrow(g, X - 7 * Math.cos(a), Y - 7 * Math.sin(a), X + 7 * Math.cos(a), Y + 7 * Math.sin(a), c.faint, 1.2, 4); }
      fplot(g, ax, o, ex, { stroke: GREEN, 'stroke-width': 3 }, 300); poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); P.forEach(function (p) { dot(g, ax.X(p[0]), ax.Y(p[1]), n > 40 ? 2 : 3.5, RED); }); vleg(svg, [[GREEN, 'true path'], [RED, 'calculated']], o.R - 100, o.T + 8, fs, c.ink2); var e = y - ex(T);
      out.innerHTML = n + ' steps of ' + p2(h) + '. At the end the walk is at ' + num(y, 3) + ', the true path at ' + num(ex(T), 3) + '. <strong>Error: ' + p2(100 * Math.abs(e) / ex(T)) + '%.</strong> ' + (m ? 'Each step takes two looks, but it is worth it.' : n < 8 ? 'With such large steps the walk hardly has anything to do with the path.' : 'Double the number of steps and compare.') + NOTE + 'The arrows show the rule y′ = y · cos t. Its true solution is known here, so that one can compare.</span>';
    }
    live(draw);
  });

  /* Figure: race */
  mk('fig-nu2-race', function (q) {
    var k = 2, on = [1, 1, 1], sh = 0, NM = ['Euler (1 look)', 'Middle (2 looks)', 'Four looks'], CL = [RED, BLUE, GREEN], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, NM, on, function () { draw(); }); var set = buttons(ctr, ['Long numbers', 'Short numbers'], function (i) { sh = i; D = null; draw(); }); sld(ctr, 'nu2-k', 'Looks in all', 1, 5.2, 0.05, k, '', function (v) { k = v; draw(); }); var out = readout(q), D = null, T = 9, ex = Math.exp(Math.sin(T));
    function err(m, looks) { var st = [1, 2, 4][m], n = Math.max(1, Math.round(looks / st)), h = T / n, y = 1, i, R = sh ? Math.fround : function (v) { return v; }; for (i = 0; i < n; i++) { var t = i * h, a = y * Math.cos(t); if (m === 0) y = R(y + R(h * a)); else if (m === 1) { y = R(y + R(h * (y + h / 2 * a) * Math.cos(t + h / 2))); } else { var cm = Math.cos(t + h / 2), b = (y + h / 2 * a) * cm, c = (y + h / 2 * b) * cm, d = (y + h * c) * Math.cos(t + h); y = R(y + R(h / 6 * (a + 2 * b + 2 * c + d))); } } return Math.max(1e-15, Math.abs(y - ex) / ex); }
    function draw() {
      set(sh); if (!D) D = [0, 1, 2].map(function (m) { var P = [], x; for (x = 1; x <= 5.21; x += 0.1) P.push([x, lg(err(m, Math.pow(10, x)))]); return P; }); var N = Math.pow(10, k), E = [0, 1, 2].map(function (m) { return err(m, N); }), c = C(), S = newSVG(w, q, 300, 'Error of three methods against the work'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 18, B: 252, x0: 1, x1: 5.2, y0: -15, y1: 1, xl: 'looks in all (work)', yl: 'error at the end' }, S.W, 760, 60), ax = axes(svg, c, fs, ext(o, { xt: logT(1, 5, 1), yt: logT(-15, 0, 3) })), g = clipO(svg, o); setVal(ctr, 'nu2-k', big(Math.round(N))); vline(svg, ax, o, k, c.muted); CL.forEach(function (cl, m) { if (!on[m]) return; poly(g, D[m], ax.X, ax.Y, { stroke: cl, 'stroke-width': 2.4 }); dot(g, ax.X(k), ax.Y(lg(E[m])), 5.5, cl, c.surface); }); vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), o.L + 12, o.B - 46, fs, c.ink2); var dg = function (e) { return e > 0.3 ? 'none' : String(Math.max(1, Math.round(-lg(e)))); };
      out.innerHTML = 'With ' + big(Math.round(N)) + ' looks, correct digits: Euler <strong>' + dg(E[0]) + '</strong>, middle <strong>' + dg(E[1]) + '</strong>, four looks <strong>' + dg(E[2]) + '</strong>. ' + (k < 1.4 ? 'With so few looks no method is good.' : E[2] < (sh ? 1e-6 : 1e-13) ? 'The best curve has hit the <strong>floor</strong>: now rounding decides, as in Part 1.' : 'The steeper the line, the higher the order.') + NOTE + 'Really calculated for the rule y′ = y · cos t up to time 9. Both scales go in powers of ten.</span>';
    }
    live(draw);
  });

  /* Figure: comet */
  mk('fig-nu2-comet', function (q) {
    var e = 0.93, N = 120, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'nu2-e', 'How stretched the orbit is', 0, 0.97, 0.01, e, '', function (v) { e = v; draw(); }); sld(ctr, 'nu2-s', 'Number of steps', 30, 600, 10, N, '', function (v) { N = v; draw(); }); var out = readout(q), f = function (t, y) { var r = Math.pow(y[0] * y[0] + y[1] * y[1], -1.5); return [y[2], y[3], -y[0] * r, -y[1] * r]; }, TT = 2 * Math.PI;
    function start() { return [-(1 + e), 0, 0, -Math.sqrt((1 - e) / (1 + e))]; }
    function fixed() { var y = start(), P = [y], h = TT / N, i; for (i = 0; i < N; i++) { y = rk4(f, 0, y, h); if (!(Math.abs(y[0]) < 50)) break; P.push(y); } return P; }
    // step doubling: one step against two half steps
    function adapt(tol) { var y = start(), P = [y], t = 0, h = 0.1, c = 0; while (t < TT - 1e-9 && c < 4000) { h = Math.min(h, TT - t); var a = rk4(f, 0, y, h), b = rk4(f, 0, rk4(f, 0, y, h / 2), h / 2), er = Math.hypot(a[0] - b[0], a[1] - b[1]) / 15 + 1e-16; c += 1; if (er <= tol) { t += h; y = b; P.push(y); } h *= Math.max(0.2, Math.min(3, 0.9 * Math.pow(tol / er, 0.2))); } P.tries = c; return P; }
    function match() { var lo = -12, hi = -0.5, i, P, best = null; for (i = 0; i < 16; i++) { var m = (lo + hi) / 2; P = adapt(Math.pow(10, m)); if (P.tries * 2.75 > N) lo = m; else { hi = m; best = P; } } return best || P; }
    function draw() {
      var A = fixed(), B = match(), c = C(), S = newSVG(w, q, S0() < 560 ? 420 : 270, 'Orbits of a comet with equal and with adapted steps'), svg = S.svg, fs = S.fs, st = S.W < 560, b = Math.sqrt(1 - e * e), pw = st ? S.W - 24 : S.W / 2 - 24, ph = 180, sc = Math.min(pw / 2.5, ph / (2 * b + 0.3)), dist = function (P) { var z = P[P.length - 1], s = start(); return Math.hypot(z[0] - s[0], z[1] - s[1]); };
      [[A, RED, 'equal steps'], [B, BLUE, 'steps that fit']].forEach(function (z, i) { var ox = st ? 12 : 12 + i * S.W / 2, oy = st ? i * 210 : 0, cx = ox + pw / 2 + e * sc, cy = oy + 34 + ph / 2 + 6, X = function (x) { return cx + x * sc; }, Y = function (y) { return cy - y * sc; }, g = clipG(svg, ox, oy + 24, pw, ph + 16), p = [], j; txt(svg, ox + 4, oy + 16, z[2], { size: fs(12), fill: z[1], anchor: 'start', weight: 700 }); for (j = 0; j <= 200; j++) { var u = j / 200 * TT; p.push([X(Math.cos(u) - e), Y(b * Math.sin(u))]); } shape(g, p, { fill: 'none', stroke: c.faint, 'stroke-width': 5 }); poly(g, z[0], X, Y, { stroke: z[1], 'stroke-width': 1.3 }); z[0].forEach(function (v) { dot(g, X(v[0]), Y(v[1]), 2.2, z[1]); }); dot(g, X(0), Y(0), 6, '#f59e0b', c.surface); var s = start(), l = z[0][z[0].length - 1]; dot(g, X(s[0]), Y(s[1]), 5, GREEN, c.surface); dot(g, X(l[0]), Y(l[1]), 5, z[1], c.ink); });
      var da = dist(A), db = dist(B), wd = function (d) { return d < 0.0005 ? 'less than 0.05%' : d > 1 ? 'more than 100%' : p2(100 * d) + '%'; }; out.innerHTML = 'After one orbit both should be back at the green point. With equal steps the comet misses it by <strong>' + wd(da) + '</strong> of its mean distance from the Sun, with fitted steps by <strong>' + wd(db) + '</strong>. ' + (e < 0.3 ? 'On a nearly round orbit it makes little difference.' : da > 0.3 ? 'The equal steps <strong>fail at the Sun</strong>, where the comet is fastest.' : 'Look at how the blue points crowd together near the Sun.') + NOTE + 'Both use the method with four looks and about the same number of looks in all. The blue one draws fewer points, because it spends part of its looks on checking itself. Halley’s comet has a value of 0.97.</span>';
    }
    function S0() { return w.clientWidth || q.clientWidth || 700; }
    live(draw);
  });

  /* Figure: cannon */
  mk('fig-nu2-cannon', function (q) {
    var a = 30, air = 1, X0 = 7.5, H = [], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['No air', 'With air'], function (i) { air = i; H = []; draw(); }); sld(ctr, 'nu2-a', 'Angle', 5, 80, 0.1, a, '°', function (v) { a = v; draw(); }); sld(ctr, 'nu2-d', 'Distance of the target', 3, 9, 0.1, X0, 'km', function (v) { X0 = v; H = []; draw(); }); var row = div('', ctr); row.style.cssText = ROW_CSS; var b1 = btn('Fire', row), b2 = btn('Let the computer aim', row), out = readout(q), msg = '';
    // shell with muzzle speed 450 m/s; drag k v² with k per metre
    function path(a) { var y = [0, 0, 450 * Math.cos(rad(a)), 450 * Math.sin(rad(a))], k = air ? 5.5e-5 : 0, f = function (t, y) { var v = Math.hypot(y[2], y[3]); return [y[2], y[3], -k * v * y[2], -9.81 - k * v * y[3]]; }, P = [y], h = 0.25, i; for (i = 0; i < 800; i++) { var z = rk4(f, 0, y, h); P.push(z); if (z[1] < 0) { var s = y[1] / (y[1] - z[1]); P[P.length - 1] = [y[0] + s * (z[0] - y[0]), 0, 0, 0]; P.time = (i + s) * h; break; } y = z; } return P; }
    function rng_(a) { var P = path(a); return P[P.length - 1][0] / 1000; }
    b1.addEventListener('click', function () { H.push(a); if (H.length > 12) H.shift(); draw(); });
    b2.addEventListener('click', function () { H = []; var lo = 5, hi = air ? 41 : 45, i; if (rng_(hi) < X0) { msg = 'The target is <strong>out of reach</strong>. '; H = [hi]; a = hi; } else for (i = 0; i < 12; i++) { var m = (lo + hi) / 2, r = rng_(m); H.push(m); a = m; if (Math.abs(r - X0) < 0.01) break; if (r < X0) lo = m; else hi = m; } setR(ctr, 'nu2-a', a); draw(); });
    function draw() {
      set(air); setVal(ctr, 'nu2-a', fmt(a, 1) + '°'); var P = path(a), r = P[P.length - 1][0] / 1000, top = Math.max.apply(null, P.map(function (p) { return p[1]; })) / 1000, xm = air ? 13 : 22, c = C(), S = newSVG(w, q, 280, 'Paths of shells and a target'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 14, B: 232, x0: 0, x1: xm, y0: 0, y1: Math.max(xm * 0.3, 1.1 * top), xl: 'distance (km)', yl: 'height (km)' }, S.W, 820, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, xm, 5), yt: niceTicks(0, o.y1, 4) })), g = clipO(svg, o); H.forEach(function (h) { poly(g, path(h).map(function (p) { return [p[0] / 1000, p[1] / 1000]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.6 }); }); poly(g, P.map(function (p) { return [p[0] / 1000, p[1] / 1000]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); box(svg, ax.X(X0) - 7, o.B - 10, 14, 10, RED); var d = (r - X0) * 1000, hit = Math.abs(d) < 25; dot(svg, ax.X(Math.min(xm, r)), o.B, 5, hit ? GREEN : BLUE, c.surface);
      out.innerHTML = msg + 'At ' + fmt(a, 1) + '° the shell flies <strong>' + num(r, 2) + ' km</strong> far and ' + num(top, 1) + ' km high, for ' + Math.round(P.time) + ' seconds. ' + (hit ? '<strong>Hit!</strong>' : 'It lands ' + p2(Math.abs(d)) + ' m ' + (d < 0 ? 'short of the target.' : 'behind the target.')) + (H.length ? ' Tries so far: ' + H.length + '.' : '') + (air ? '' : ' Without air there would be a simple formula, and the shell would fly much farther.') + NOTE + 'Invented shell with a starting speed of 450 m/s and drag that grows with the square of the speed. A hit counts within 25 m.</span>'; msg = '';
    }
    live(draw);
  });

  quiz([
    ['What does a differential equation tell?', 'How something changes at each moment', 'Where it will be in a year', 'How heavy it is', 'Nothing about physics', 'The path has to be found step by step.'],
    ['How does Euler’s method work?', 'Go straight along the arrow under your feet, then look again', 'Guess the end', 'Go backwards', 'Take the mean of all arrows', 'The simplest recipe there is.'],
    ['What happens to Euler’s error if the step is halved?', 'It is about halved', 'It stays the same', 'It becomes a sixteenth', 'It doubles', 'It is a method of order one.'],
    ['What did Runge do differently?', 'Try the step first and use the arrow from the middle', 'Take larger steps', 'Leave out every second step', 'Throw dice', 'So the error falls with the square.'],
    ['A method has order four. What does half the step give?', 'A sixteenth of the error', 'Half the error', 'A quarter of the error', 'The same error', '2⁴ = 16.'],
    ['How does a program know its error?', 'It calculates each step in two ways and compares', 'It asks the user', 'It looks it up', 'It never knows', 'The difference shows how far to trust it.'],
    ['Where does a comet need the shortest steps?', 'Close to the Sun', 'Far from the Sun', 'Everywhere the same', 'Before it starts', 'There it is fastest and the path bends most.'],
    ['What was ENIAC built for?', 'Firing tables', 'Weather', 'Games', 'Banking', 'The army paid for it.'],
    ['What is the shooting method?', 'Trying starts until the end is right', 'A way to destroy errors', 'A step of zero length', 'A kind of cannon', 'Also used for cables and electrons.'],
    ['Who worked with Clairaut on Halley’s comet?', 'Nicole-Reine Lepaute and Jérôme Lalande', 'Runge and Kutta', 'Euler and Newton', 'Nobody', 'For months, step by step.']
  ]);
