  var ERAS = [{ name: 'Forerunners', color: '#2563eb' }, { name: 'Nash', color: '#d97706' }, { name: 'Consequences', color: '#dc2626' }];
  var EVENTS = [
    { year: '1838', icon: '⚗️', era: 0, sec: 1, title: 'Two springs', text: 'Antoine Augustin Cournot calculates the balance between two sellers of mineral water.' },
    { year: '1929', icon: '🍦', era: 0, sec: 3, title: 'Sellers on a line', text: 'Harold Hotelling explains why rivals move together.' },
    { year: '1950', icon: '📄', era: 1, sec: 1, title: 'One page', text: 'John Nash proves that every finite game has a balance point.' },
    { year: '1960', icon: '🕛', era: 1, sec: 6, title: 'At noon at the station', text: 'Thomas Schelling asks how people agree without talking.' },
    { year: '1967', icon: '🚗', era: 2, sec: 6, title: 'Sweden changes sides', text: 'In one night all traffic moves from left to right.' },
    { year: '1968', icon: '🛣️', era: 2, sec: 4, title: 'The bad new road', text: 'Dietrich Braess finds his paradox.' },
    { year: '1995', icon: '🎯', era: 2, sec: 5, title: 'Two thirds', text: 'Rosemarie Nagel measures how far people think.' }
  ];
/* figures */
  /* Figure: beach */
  mk('fig-gs3-beach', function (q) {
    var n = 2, P = [0.25, 0.75], H = [P.slice()], w = div('', q), ctr = div('fig-controls', q), st = [[0.25, 0.75], [0.2, 0.5, 0.8], [0.15, 0.4, 0.6, 0.85]], set = buttons(ctr, ['2 sellers', '3', '4'], function (i) { n = i + 2; set(i); P = st[i].slice(); H = [P.slice()]; draw(); }); set(0); acts(ctr, ['One moves', 'Many moves', 'Back to start'], function (i) { if (i === 2) { P = st[n - 2].slice(); H = [P.slice()]; } else for (var k = 0; k < (i ? 40 : 1); k++) step(); draw(); }); var out = readout(q), turn = 0;
    function share(P, i) { var L = 0, R = 1, tie = 0; P.forEach(function (p, j) { if (j === i) return; if (Math.abs(p - P[i]) < 1e-9) tie++; else if (p < P[i]) L = Math.max(L, (p + P[i]) / 2); else R = Math.min(R, (p + P[i]) / 2); }); return (R - L) / (tie + 1); }
    function step() { var i = turn % n; turn++; var b = share(P, i) + 1e-6, x = P[i]; for (var k = 0; k <= 100; k++) { var Q = P.slice(); Q[i] = k / 100; var s = share(Q, i); if (s > b + 1e-6 || (s > b - 2e-6 && Math.abs(k / 100 - P[i]) < Math.abs(x - P[i]) && s >= b)) { if (s > b + 1e-6) { b = s; x = k / 100; } } } P[i] = x; H.push(P.slice()); if (H.length > 60) H.shift(); }
    function draw() {
      var c = C(), S = newSVG(w, q, H.length > 1 ? 280 : 112, 'Sellers on a beach'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 28, 760), x0 = (S.W - W0) / 2, X = function (v) { return x0 + W0 * v; }, COL = [BLUE, RED, GREEN, PURPLE], i, Z = P.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] - b[0]; }); box(svg, x0, 14, W0, 30, '#7cc4e8', 0.55); box(svg, x0, 44, W0, 46, '#f1dca7', 0.8); for (i = 0; i < 100; i++) { var v = (i + 0.5) / 100, d = P.map(function (p) { return Math.abs(p - v); }), m = Math.min.apply(null, d), k = d.indexOf(m); dot(svg, X(v), 78 + (i % 3) * 4 - 4, 2.4, COL[k]); } P.forEach(function (p, i) { var off = Z.filter(function (z) { return Math.abs(z[0] - p) < 0.015 && z[1] < i; }).length; box(svg, X(p) - 8, 48 - off * 15, 16, 13, COL[i], 1, c.surface); txt(svg, X(p), 44 - off * 15 + 14, String(i + 1), { size: fs(9.5), fill: '#fff', weight: 700 }); });
      if (H.length > 1) txt(svg, x0, 118, 'the last moves', { size: fs(10), fill: c.muted, anchor: 'start' }); var y0 = 128, dy = Math.min(6, 140 / Math.max(1, H.length)); P.forEach(function (_, i) { polyline(svg, H.map(function (h, t) { return [X(h[i]), y0 + dy * t]; }), { stroke: COL[i], 'stroke-width': 2 }); }); var walk = 0; for (i = 0; i < 1000; i++) walk += Math.min.apply(null, P.map(function (p) { return Math.abs(p - (i + 0.5) / 1000); })) / 1000;
      var rest = P.every(function (p, i) { var b = share(P, i); for (var k = 0; k <= 100; k++) { var Q = P.slice(); Q[i] = k / 100; if (share(Q, i) > b + 0.011) return false; } return true; }); out.innerHTML = 'Shares: ' + P.map(function (p, i) { return (i + 1) + ': <strong>' + Math.round(100 * share(P, i)) + '%</strong>'; }).join(', ') + '. Average walk: ' + Math.round(1000 * walk) + ' m.<br>' + (rest ? '<strong>Balance:</strong> hardly anyone can gain by moving.' : 'Someone can still gain by moving.') + (n === 3 && H.length > 8 ? ' With three it never comes to rest.' : '') + NOTE + 'Beach of 1 km. People go to the nearest cart. In each move one seller goes to the place that is best at the moment.</span>';
    }
    live(draw);
  });

  /* Figure: roads */
  mk('fig-gs3-roads', function (q) {
    var n = 40, op = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Shortcut closed', 'Shortcut open'], function (i) { op = i; set(i); draw(); }); set(0); sld(ctr, 'gs3-n', 'Cars', 10, 100, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    // flows in hundreds: z cars use the shortcut, the rest split evenly over the two outer routes
    function flow(n, op) { if (!op || n / 2 >= 45) return [n / 2, 0, n / 2 + 45]; var a = Math.min(n, 45), z = 2 * a - n; return [(n - z) / 2, z, z >= n ? 2 * n : a + 45]; }
    function draw() {
      setVal(ctr, 'gs3-n', whole(n * 100)); var F = flow(n, op), out0 = F[0], z = F[1], a = out0 + z, c = C(), S = newSVG(w, q, 260, 'A network of four roads'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 40, 640), x0 = (S.W - W0) / 2, A = [x0 + 14, 130], B = [x0 + W0 - 14, 130], U = [x0 + W0 / 2, 40], D = [x0 + W0 / 2, 220], th = function (v) { return 2 + v * 0.16; }, seg = function (p, r, v, col, l, dx, dy) { line(svg, p[0], p[1], r[0], r[1], col, th(v)); txt(svg, (p[0] + r[0]) / 2 + dx, (p[1] + r[1]) / 2 + dy, l, { size: fs(11), fill: c.ink, weight: 600 }); }; seg(A, U, a, RED, Math.round(a) + ' min', -26, -14); seg(U, B, out0, BLUE, '45 min', 26, -14); seg(A, D, out0, BLUE, '45 min', -26, 24); seg(D, B, a, RED, Math.round(a) + ' min', 26, 24); if (op) { line(svg, U[0], U[1], D[0], D[1], GREEN, th(z)); arrow(svg, U[0], 110, U[0], 150, c.surface, 1.5); txt(svg, U[0] + 14, 134, '0 min', { size: fs(11), fill: GREEN, anchor: 'start', weight: 700 }); } [[A, 'Start'], [B, 'Finish'], [U, ''], [D, '']].forEach(function (p) { dot(svg, p[0][0], p[0][1], p[1] ? 11 : 7, c.ink2, c.surface); if (p[1]) txt(svg, p[0][0] + (p[1] === 'Start' ? -8 : 8), p[0][1] - 20, p[1], { size: fs(11), fill: c.ink2, anchor: p[1] === 'Start' ? 'start' : 'end' }); });
      var t0 = flow(n, 0)[2], t1 = flow(n, 1)[2]; out.innerHTML = 'Everyone needs <strong>' + Math.round(F[2]) + ' minutes</strong>. ' + (op ? Math.round(100 * z / n) + '% use the shortcut.' : 'Half take each route.') + '<br>' + (op ? t1 > t0 + 0.5 ? '<strong>The new road costs everyone ' + Math.round(t1 - t0) + ' minutes.</strong> And nobody can improve alone.' : t1 < t0 - 0.5 ? 'With this little or this much traffic the shortcut helps: ' + Math.round(t0 - t1) + ' minutes saved.' : 'The shortcut changes nothing.' : 'Now open the shortcut.') + NOTE + 'Red: narrow roads that take one minute per 100 cars. Blue: wide roads, always 45 minutes. The thickness shows the traffic.</span>';
    }
    live(draw);
  });

  /* Figure: guess */
  mk('fig-gs3-guess', function (q) {
    var g = 33, k = 1, sd = 1, w = div('', q), ctr = div('fig-controls', q), W = [['First-timers', [0.35, 0.4, 0.2, 0.05]], ['Students', [0.15, 0.4, 0.33, 0.12]], ['Experts', [0.03, 0.15, 0.32, 0.5]]], set = buttons(ctr, W.map(function (z) { return z[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'gs3-g', 'Your number', 0, 100, 1, g, '', function (v) { g = v; draw(); }); acts(ctr, ['Other people'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(sd * 10 + k), A = [], i; for (i = 0; i < 200; i++) { var u = r(), l = 0, p = W[k][1]; while (l < 3 && u > p[l]) u -= p[l++]; var v = l === 0 ? 100 * r() : l === 1 ? 33.3 + 3 * gauss(r) : l === 2 ? 22.2 + 3 * gauss(r) : Math.abs(6 * gauss(r)) + (r() < 0.4 ? 10 : 0); A.push(Math.max(0, Math.min(100, Math.round(v)))); } var m = sum(A) / 200, tg = m * 2 / 3, bt = A.filter(function (v) { return Math.abs(v - tg) < Math.abs(g - tg); }).length, c = C(), S = newSVG(w, q, 240, 'Numbers chosen by 200 people'), svg = S.svg, fs = S.fs, h = hist(A.map(function (v) { return v + 0.5; }), 0, 102, 51), mx = maxOf(h), o = wide({ L: 44, R: S.W - 14, T: 22, B: 190, x0: 0, x1: 102, y0: 0, y1: mx * 1.1, xl: 'chosen number', yl: 'people' }, S.W, 760, 44), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, mx, 4) })); bars(svg, ax, h, 0, 102, 1, BLUE, 0.6); vline(svg, ax, o, m, c.ink2); vline(svg, ax, o, tg, GREEN); txt(svg, ax.X(tg), 14, 'two thirds', { size: fs(10), fill: GREEN, weight: 700, anchor: 'end' }); txt(svg, ax.X(m), 14, 'average', { size: fs(10), fill: c.ink2, anchor: 'start' }); shape(svg, [[ax.X(g), o.B - 2], [ax.X(g) - 7, o.B - 15], [ax.X(g) + 7, o.B - 15]], { fill: RED, stroke: c.surface });
      out.innerHTML = 'Average ' + m.toFixed(1) + ', two thirds: <strong>' + tg.toFixed(1) + '</strong>. ' + (bt === 0 ? '<strong>You win!</strong>' : bt === 1 ? 'One person is closer than you.' : bt + ' people are closer than you.') + '<br>' + (g < tg - 6 ? 'You thought too far.' : g > tg + 6 ? 'You did not think far enough.' : 'You judged the others well.') + NOTE + 'Invented crowds with some who choose at random, some who think one step (33), two steps (22) or further. The mixture for students resembles Nagel’s results.</span>';
    }
    live(draw);
  });

  /* Figure: tip */
  mk('fig-gs3-tip', function (q) {
    var s = 30, a = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs3-s', 'Start with the new habit', 0, 100, 1, s, '%', function (v) { s = v; draw(); }); sld(ctr, 'gs3-a', 'Value of the new', 10, 60, 1, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function path(p) { var P = [p], k, A = a / 10, B = 2; for (k = 0; k < 40; k++) { var f = A * p, g = B * (1 - p), d = 1 / (1 + Math.exp(-6 * (f - g))); p = p + 0.18 * (d - p); P.push(p); } return P; }
    function draw() {
      setVal(ctr, 'gs3-a', (a / 10).toFixed(1) + ' (old: 2)'); var c = C(), S = newSVG(w, q, 250, 'Share of people with the new habit over time'), svg = S.svg, fs = S.fs, tp = 2 / (2 + a / 10), o = wide({ L: 50, R: S.W - 14, T: 14, B: 200, x0: 0, x1: 40, y0: 0, y1: 1, xl: 'time', yl: 'share with the new habit' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }) })), k; for (k = 0; k <= 10; k++) poly(svg, path(k / 10).map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1, 'stroke-opacity': 0.6 }); hline(svg, ax, o, tp, AMBER); txt(svg, o.R - 4, ax.Y(tp) - 6, 'tipping point', { size: fs(10), fill: AMBER, anchor: 'end', weight: 700 }); var P = path(s / 100), e = P[40]; poly(svg, P.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: e > 0.5 ? GREEN : RED, 'stroke-width': 3 }); dot(svg, ax.X(0), ax.Y(s / 100), 6, BLUE, c.surface);
      out.innerHTML = 'The tipping point is at <strong>' + Math.round(100 * tp) + '%</strong>. ' + (e > 0.5 ? '<strong>The new habit wins.</strong>' : '<strong>The old habit wins</strong>' + (a > 20 ? ', though the new one is better for all.' : '.')) + '<br>' + (e < 0.5 && a > 20 ? 'Persuading a few is not enough. It takes ' + Math.max(1, Math.round(100 * tp) - s + 1) + '% more at once.' : a > 45 ? 'The better the new, the fewer have to begin.' : 'Both ends are stable, the middle is not.') + NOTE + 'Each person gains only from meeting people with the same habit, and now and then changes to what pays more. Grey: other starting points.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a Nash equilibrium?', 'A state in which nobody can gain by changing alone', 'The best result for all', 'A draw', 'The end of a game', 'It holds, but it need not be good.'],
    ['What did Nash prove?', 'Every finite game has one, if dice are allowed', 'Every game has exactly one', 'Equilibria are always fair', 'People are rational', 'The paper was barely a page long.'],
    ['Where do two ice-cream sellers end up?', 'Side by side in the middle', 'At the two ends', 'At a quarter and three quarters', 'They keep changing', 'Although people then have to walk further.'],
    ['What happens with three sellers?', 'They never come to rest', 'All stand in the middle', 'One gives up', 'They share evenly', 'The one in the middle is always squeezed.'],
    ['What is Braess’s paradox?', 'A new road can make everyone slower', 'Roads are never empty', 'More cars drive faster', 'Shortcuts are always longer', 'The equilibrium moves to a worse place.'],
    ['What is the equilibrium of “two thirds of the average”?', '0', '33', '50', '22', 'But whoever says 0 usually loses.'],
    ['How far do most people think?', 'One or two steps', 'To the end', 'Ten steps', 'Not at all', 'Nagel found peaks at 33 and 22.'],
    ['Why do many go to Grand Central at noon?', 'Because everybody knows that everybody thinks of it', 'It is the cheapest place', 'It is a rule', 'Schelling told them', 'Nothing in the payoffs favours it.'],
    ['What decides between two stable habits?', 'Where one starts from', 'Always the better one', 'The law of large numbers', 'Pure logic', 'Beyond the tipping point it runs by itself.'],
    ['What is a limit of Nash’s idea?', 'It does not say how to get there', 'It only applies to two players', 'It only applies to board games', 'It was refuted', 'In large games even computers can hardly find it.']
  ]);
