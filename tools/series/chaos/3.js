  var ERAS = [{ name: 'Mechanics', color: '#2563eb' }, { name: 'Mathematics', color: '#7c3aed' }, { name: 'Nature', color: '#16a34a' }];
  var EVENTS = [
    { year: '1744', icon: '📏', era: 0, sec: 4, title: 'The bent column', text: 'Leonhard Euler calculates the load at which a slender column gives way to the side.' },
    { year: '1885', icon: '🔱', era: 1, sec: 1, title: 'A forking', text: 'Henri Poincaré uses the word bifurcation for rotating masses of liquid.' },
    { year: '1942', icon: '⭕', era: 1, sec: 8, title: 'Birth of a rhythm', text: 'Eberhard Hopf shows how a state of rest can turn into an oscillation.' },
    { year: '1961', icon: '🌊', era: 2, sec: 5, title: 'Two oceans in one', text: 'Henry Stommel finds that a simple ocean can circulate in two different ways.' },
    { year: '1972', icon: '🏔️', era: 1, sec: 7, title: 'Catastrophe theory', text: 'René Thom classifies the ways in which valleys can vanish.' },
    { year: '1978', icon: '🐛', era: 2, sec: 5, title: 'The budworm', text: 'One equation explains sudden outbreaks of caterpillars in Canadian forests.' },
    { year: '2011', icon: '🎣', era: 2, sec: 6, title: 'A lake is tipped', text: 'Ecologists bring a whole lake to its tipping point and see the warning signs in advance.' }
  ];
/* figures */
  /* Figure: fold */
  mk('fig-cx3-fold', function (q) {
    var r = -0.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx3-r', 'The knob', -1, 0.5, 0.01, r, '', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 250), S = newSVG(w, q, pn.H, 'Landscape with a vanishing hollow, and the resting points against the knob'), svg = S.svg, fs = S.fs, V = function (x) { return -(r * x + x * x * x / 3); }, o = ext(pn.P[0], { x0: -2, x1: 2, y0: -1.6, y1: 1.6, xl: 'state', yl: 'height' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-2, 2, 4), yt: [] })), xs = r < 0 ? -Math.sqrt(-r) : r < 0.005 ? 0 : null; fplot(svg, ax, o, V, { stroke: c.ink2, 'stroke-width': 3 }, 120);
      if (xs !== null) { el('circle', { cx: ax.X(xs), cy: ax.Y(V(xs)) - 10, r: 9, fill: RED }, svg); if (r < 0) { txt(svg, ax.X(xs), ax.Y(V(xs)) + 22, 'hollow', { size: fs(9.5), fill: BLUE }); txt(svg, ax.X(-xs), ax.Y(V(-xs)) - 10, 'hilltop', { size: fs(9.5), fill: AMBER }); } } else { [-0.9, 0, 0.7, 1.35].forEach(function (x, i) { el('circle', { cx: ax.X(x), cy: ax.Y(V(x)) - 10, r: 9, fill: RED, 'fill-opacity': 0.25 + 0.25 * i }, svg); }); }
      var o2 = ext(pn.P[1], { x0: -1, x1: 0.5, y0: -1.2, y1: 1.2, xl: 'the knob', yl: 'resting points' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5']], yt: [[-1, '−1'], [0, '0'], [1, '1']] })), A = [], B = [], i; for (i = 0; i <= 80; i++) { var u = i / 80; A.push([-u * u, -u]); B.push([-u * u, u]); } poly(svg, A, a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(svg, B, a2.X, a2.Y, { stroke: AMBER, 'stroke-width': 3, 'stroke-dasharray': '6 5' }); vline(svg, a2, o2, r, c.ink2); if (r <= 0) { dot(svg, a2.X(r), a2.Y(-Math.sqrt(-r)), 6, BLUE, c.surface); dot(svg, a2.X(r), a2.Y(Math.sqrt(-r)), 6, AMBER, c.surface); }
      out.innerHTML = r < -0.005 ? 'There is a hollow at <strong>' + num(-Math.sqrt(-r), 2) + '</strong> and a hilltop at ' + num(Math.sqrt(-r), 2) + '. The ball rests. ' + (r > -0.1 ? 'But hollow and hilltop have come very close.' : 'Turn the knob to the right.') : r < 0.005 ? 'Hollow and hilltop <strong>merge</strong>. This is the fold.' : 'There is <strong>no resting point</strong> any more. The ball rolls away. For the flat stretch in the middle it needs a time of about <strong>' + p2(Math.PI / Math.sqrt(r)) + '</strong>' + (r < 0.06 ? ': there the ghost of the hollow holds it.' : '.'); out.innerHTML += NOTE + 'Solid: stable. Dashed: unstable.</span>';
    }
    live(draw);
  });

  /* Figure: ruler under load */
  mk('fig-cx3-ruler', function (q) {
    var r = 0.3, h = 0, x = 0.01, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx3-L', 'Load (critical = 1)', 0, 2, 0.01, 1.3, '', function (v) { r = v - 1; draw(); }); sld(ctr, 'cx3-h', 'Flaw', 0, 0.2, 0.01, h, '', function (v) { h = v; draw(); }); var row = buttons(ctr, ['Push left', 'Push right'], function (i) { x = i ? 1.6 : -1.6; draw(); }), out = readout(q); void row;
    function draw() {
      if (Math.abs(x) < 1e-3) x = 0.001; for (var i = 0; i < 6000; i++) x += 0.02 * (r * x - x * x * x + h); var c = C(), pn = panes(q, 2, 256, [1, 1.7]), S = newSVG(w, q, pn.H, 'A ruler under load and its possible positions'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = (p.x + p.x + p.w) / 2, y0 = p.y + 34, y1 = p.y + 212, am = x * 46, P = []; for (i = 0; i <= 40; i++) P.push([cx + am * Math.sin(Math.PI * i / 40), y0 + Math.abs(x) * 7 + (y1 - y0 - Math.abs(x) * 7) * i / 40]); polyline(svg, P, { stroke: BLUE, 'stroke-width': 8, 'stroke-linecap': 'round' }); el('rect', { x: cx - 50, y: y1 + 3, width: 100, height: 8, fill: c.muted }, svg); arrow(svg, cx, y0 + Math.abs(x) * 7 - 34, cx, y0 + Math.abs(x) * 7 - 6, RED, 2 + 2 * (r + 1), 10);
      var o = ext(pn.P[1], { x0: 0, x1: 2, y0: -1.2, y1: 1.2, xl: 'load', yl: 'bend' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 2, 4), yt: [[-1, 'left'], [0, '0'], [1, 'right']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), seg = [], cur = [], st = null; for (i = -240; i <= 240; i++) { var z = i / 200; if (h === 0) continue; if (Math.abs(z) < 0.004) { if (cur.length) seg.push([cur, st]); cur = []; st = null; continue; } var rr = z * z - h / z, ns = rr - 3 * z * z < 0; if (st !== null && ns !== st) { seg.push([cur, st]); cur = [cur[cur.length - 1]]; } st = ns; cur.push([rr + 1, z]); } if (cur.length) seg.push([cur, st]); if (h === 0) { var U = [], D = []; for (i = 0; i <= 60; i++) { U.push([1 + i * i / 3600 * 1.44, i / 60 * 1.2]); D.push([1 + i * i / 3600 * 1.44, -i / 60 * 1.2]); } seg = [[[[0, 0], [1, 0]], true], [[[1, 0], [2, 0]], false], [U, true], [D, true]]; } seg.forEach(function (s) { poly(g, s[0], ax.X, ax.Y, { stroke: s[1] ? BLUE : AMBER, 'stroke-width': 3, 'stroke-dasharray': s[1] ? 'none' : '6 5' }); }); dot(svg, ax.X(r + 1), ax.Y(x), 7, RED, c.surface);
      out.innerHTML = Math.abs(x) < 0.05 ? 'The ruler stands <strong>straight</strong>. ' + (r > 0 ? '' : 'The load is below the critical value.') : 'The ruler is bent to the <strong>' + (x < 0 ? 'left' : 'right') + '</strong>. ' + (r < 0 ? 'Because of its flaw it bends even below the critical load.' : h > 0 && x < 0 ? 'It is on the free branch, to which it could come only by a push. Reduce the load, and it snaps over.' : h > 0 ? 'The flaw has decided the side.' : 'Without a flaw both sides are equally good. Push it to the other side.'); out.innerHTML += NOTE + 'Solid: stable. Dashed: unstable. The ruler keeps its state while you move the sliders.</span>';
    }
    live(draw);
  });

  /* Figure: budworm */
  mk('fig-cx3-forest', function (q) {
    var r = 0.3, x = 0.4, K = 10, tr = [], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx3-f', 'Food in the forest', 0.2, 0.7, 0.005, r, '', function (v) { var a = r, n = Math.max(1, Math.round(Math.abs(v - a) / 0.005)); for (var i = 1; i <= n; i++) { r = a + (v - a) * i / n; settle(); } draw(); }); var out = readout(q);
    function settle() { for (var i = 0; i < 3000; i++) x += 0.05 * (r * x * (1 - x / K) - x * x / (1 + x * x)); tr.push([r, x]); if (tr.length > 400) tr.shift(); }
    settle();
    function draw() {
      var c = C(), S = newSVG(w, q, 262, 'Number of caterpillars against food'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 14, B: 218, x0: 0.2, x1: 0.7, y0: 0, y1: 10, xl: 'food in the forest', yl: 'caterpillars' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.2, 0.7, 5), yt: niceTicks(0, 10, 5) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P = [[], [], []], z, f = function (z) { return z / ((1 + z * z) * (1 - z / K)); }; for (z = 0.02; z < 9.9; z += 0.02) { P[z < 1.14 ? 0 : z < 4.67 ? 1 : 2].push([f(z), z]); } poly(g, P[0], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(g, P[1], ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }); poly(g, P[2], ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(g, tr, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6, 'stroke-opacity': 0.7 }); dot(svg, ax.X(r), ax.Y(x), 7.5, RED, c.surface); txt(svg, ax.X(0.23), ax.Y(0.9), 'few', { anchor: 'start', size: fs(10), fill: BLUE }); txt(svg, ax.X(0.69), ax.Y(9.1), 'outbreak', { anchor: 'end', size: fs(10), fill: BLUE });
      var bi = r > 0.3845 && r < 0.5595; out.innerHTML = 'Food <strong>' + num(r, 2) + '</strong>: ' + (x > 3 ? '<strong>outbreak</strong>. ' : '<strong>few</strong> caterpillars. The birds have them under control. ') + (bi ? 'At this value <strong>both</strong> states are possible. Which one it is depends on the past. ' + (x > 3 ? 'To end the outbreak, the food must fall below 0.38.' : 'Go on to the right.') : x > 3 ? 'Now go back to the left, slowly.' : r > 0.5 ? '' : 'Move the slider to the right.') + NOTE + 'Red: the path so far. Equation of Ludwig, Jones and Holling with sample values.</span>';
    }
    live(draw);
  });

  /* Figure: critical slowing down */
  mk('fig-cx3-slow', function (q) {
    var d = 0.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'cx3-s', 'Distance from the tipping point', 0.02, 1, 0.01, d, '', function (v) { d = v; draw(); }); var out = readout(q), r = warm(8), N = []; for (var i = 0; i < 3200; i++) N.push(gauss(r));
    function draw() {
      var l = 2 * Math.sqrt(d), c = C(), pn = panes(q, 2, 236, [1, 1.5]), S = newSVG(w, q, pn.H, 'Recovery after a push, and random fluctuations'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 8, y0: 0, y1: 1.05, xl: 'time', yl: 'after a push' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 8, 4), yt: [[0, '0'], [1, '1']] })), h = 0.05, x = 0, P = [], i, s2 = 0, n = 0; fplot(svg, ax, o, function (t) { return Math.exp(-l * t); }, { stroke: BLUE, 'stroke-width': 3 }, 160); vline(svg, ax, o, 1 / l, AMBER); for (i = 0; i < 3200; i++) { x += -l * x * h + 0.1 * Math.sqrt(h) * N[i]; if (i >= 1200) { s2 += x * x; n++; if (i % 4 === 0) P.push([(i - 1200) * h, x]); } }
      var o2 = ext(pn.P[1], { x0: 0, x1: 100, y0: -0.42, y1: 0.42, xl: 'time', yl: 'fluctuations' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 100, 5), yt: [[-0.3, '−0.3'], [0, '0'], [0.3, '0.3']] })); hline(svg, a2, o2, 0, c.muted); poly(clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), P, a2.X, a2.Y, { stroke: RED, 'stroke-width': 1.5 });
      out.innerHTML = 'Distance <strong>' + num(d, 2) + '</strong>. After a push the system needs a time of <strong>' + p2(1 / l) + '</strong> to recover (amber). The fluctuations have a width of <strong>' + num(Math.sqrt(s2 / n), 2) + '</strong>. ' + (d < 0.1 ? 'They are large and slow. The tipping point is near.' : d > 0.6 ? 'They are small and quick. All is well.' : 'Both are growing.') + NOTE + 'The same random pushes for every setting. Only the slope of the valley changes.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a bifurcation?', 'A change of the map of resting points when a knob is turned', 'A broken fork', 'A kind of pendulum', 'A measuring error', 'The number or kind of the states changes.'],
    ['What happens in a fold?', 'A valley and a hilltop merge and vanish', 'A valley splits in three', 'Nothing', 'A circle is born', 'The system then leaps elsewhere.'],
    ['What is the ghost of a resting point?', 'A place where the system lingers after the fold', 'An error in the drawing', 'A second ball', 'A haunted forest', 'The slope is still nearly flat there.'],
    ['What does a ruler do above the critical load?', 'It bends to one of two sides', 'It becomes shorter only', 'It melts', 'It stays straight for ever', 'The straight state has become unstable.'],
    ['What does a small flaw in the ruler do?', 'It decides the side in advance', 'It makes it stronger', 'Nothing at all', 'It prevents any bending', 'The fork falls into two pieces.'],
    ['Why do budworm numbers explode?', 'The birds are full and lose control', 'It gets colder', 'The trees flee', 'The moths change colour', 'Beyond a threshold more caterpillars hatch than are eaten.'],
    ['What does hysteresis mean?', 'The way back differs from the way there', 'Great excitement', 'Slow growth', 'No memory', 'The state depends on the past.'],
    ['What happens to recovery before a fold?', 'It becomes slower and slower', 'It becomes faster', 'It stays the same', 'It reverses', 'This is critical slowing down.'],
    ['Is there always a warning?', 'No, a sudden blow comes without one', 'Yes, always', 'Only on Sundays', 'Only in lakes', 'And fluctuations can also grow for harmless reasons.'],
    ['What is born in a Hopf bifurcation?', 'A rhythm', 'A resting point', 'A saddle', 'A straight line', 'The system begins to swing by itself.']
  ]);
