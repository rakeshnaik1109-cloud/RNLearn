  var ERAS = [{ name: 'Falling', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1889', icon: '⚖️', era: 0, sec: 3, title: 'The torsion balance', text: 'Loránd Eötvös begins to compare how different materials are pulled by the Earth.' },
    { year: '1907', icon: '🪑', era: 1, sec: 1, title: 'The happiest thought', text: 'Albert Einstein realises that someone in free fall does not feel their weight.' },
    { year: '1919', icon: '🌑', era: 2, sec: 7, title: 'The eclipse', text: 'Two expeditions photograph stars beside the darkened Sun.' },
    { year: '1960', icon: '🗼', era: 2, sec: 5, title: 'A tower at Harvard', text: 'Robert Pound and Glen Rebka show that clocks run faster at the top.' },
    { year: '1971', icon: '🔨', era: 0, sec: 3, title: 'Hammer and feather', text: 'David Scott drops both on the Moon. They land together.' },
    { year: '1977', icon: '🛰️', era: 2, sec: 6, title: 'Clocks in orbit', text: 'A test satellite for GPS shows that its clock gains just as calculated.' },
    { year: '2022', icon: '🔬', era: 2, sec: 5, title: 'One millimetre', text: 'A cloud of strontium atoms shows different times at its top and bottom.' }
  ];
/* figures */
  /* Figure: three cabins */
  mk('fig-rl7-cabin', function (q) {
    var k = 0, t = 70, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Rocket in space', 'Room on Earth', 'Falling lift'], function (i) { k = i; draw(); }); sld(ctr, 'rl7-t', 'Time', 0, 100, 1, t, ' %', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 310, 'A cabin seen from outside and from inside, with a ball and a flash'), svg = S.svg, fs = S.fs, W = S.W, n = W < 560, bw = n ? W * 0.36 : 230, bh = 150, s = t / 100, drop = 78, dl = 16, x1 = n ? 6 : W / 2 - bw - 60, x2 = n ? W - bw - 6 : W / 2 + 60, y0 = 70, lift = k === 0 ? -drop * s * s : k === 2 ? drop * s * s : 0, yb = k === 0 ? 125 : 60, i;
      function cabin(x, y, inside) { box(svg, x, y, bw, bh, inside ? BLUE : c.muted, 0.12, c.ink2); line(svg, x, y + bh, x + bw, y + bh, c.ink, 4); } function paths(x, y, off, mode) { var P = [], L = [], j; for (j = 0; j <= 30; j++) { var u = s * j / 30, o = off(u); P.push([x + 12 + (bw - 24) * u, y + 34 + o[0]]); L.push([x + 12 + (bw - 24) * u, y + 34 + o[1]]); } polyline(svg, P, { stroke: RED, 'stroke-width': 2.2 }); polyline(svg, L, { stroke: AMBER, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }); dot(svg, P[30][0], P[30][1], 7, RED, c.surface); dot(svg, L[30][0], L[30][1], 5, AMBER, c.surface); }
      txt(svg, x1 + bw / 2, 20, 'from outside', { size: fs(11), fill: c.ink2, weight: 700 }); txt(svg, x2 + bw / 2, 20, 'inside', { size: fs(11), fill: BLUE, weight: 700 }); cabin(x1, yb + lift, false); cabin(x2, y0, true); var g = k === 1 ? 1 : k === 0 ? 0 : 1; paths(x1, yb, function (u) { return [g * drop * u * u, g * dl * u * u]; }); if (k === 2) paths(x2, y0, function (u) { return [0, 0]; }); else paths(x2, y0, function (u) { return [drop * u * u, dl * u * u]; }); if (k === 0) { shape(svg, [[x1 + bw * 0.4, yb + lift + bh + 3], [x1 + bw * 0.6, yb + lift + bh + 3], [x1 + bw * 0.5, yb + lift + bh + 30]], { fill: AMBER, 'fill-opacity': 0.8 }); } if (k === 1) box(svg, x1 - 6, yb + bh + 3, bw + 12, 12, GREEN, 0.7); if (k === 2) arrow(svg, x1 + bw + 12, yb + lift + 40, x1 + bw + 12, yb + lift + 75, c.ink2, 2.2);
      out.innerHTML = (k === 0 ? '<strong>Rocket:</strong> seen from outside ball and flash fly straight on, but the cabin speeds up. Inside, both paths are bent downwards.' : k === 1 ? '<strong>On Earth:</strong> ball and flash fall. Inside it looks <strong>exactly the same</strong> as in the rocket.' : '<strong>Free fall:</strong> cabin, ball and flash fall together. Inside, both move in a <strong>straight line</strong>, as though there were no gravity.') + NOTE + 'Red: ball. Amber: flash of light, its bend exaggerated enormously. In a cabin 3 m wide light really falls by less than the size of a proton.</span>';
    }
    live(draw);
  });

  /* Figure: two clocks in a rocket */
  mk('fig-rl7-rocketclocks', function (q) {
    var a = 0.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl7-a', 'Acceleration × height / c²', 0.05, 1.5, 0.05, a, '', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var X1 = 1 / a, X2 = X1 + 1, c = C(), S = newSVG(w, q, 380, 'Spacetime map of an accelerating rocket with flashes from floor to ceiling'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(95, (W - 80) / 3.6), H = 350 / z, xr = (W - 60) / z, cx = Math.max(34, W / 2 - 1.9 * z), X = function (x) { return cx + (x - X1) * z; }, Y = function (t) { return 362 - t * z; }, G = clipG(svg, 0, 0, W, 366), A = [], B = [], i, t; for (i = 0; i <= 80; i++) { t = H * 1.1 * i / 80; A.push([X(Math.sqrt(X1 * X1 + t * t)), Y(t)]); B.push([X(Math.sqrt(X2 * X2 + t * t)), Y(t)]); } polyline(G, A, { stroke: BLUE, 'stroke-width': 3 }); polyline(G, B, { stroke: RED, 'stroke-width': 3 }); var step = 0.4, n = 0; for (i = 0; i < 12; i++) { var ta = i * step, x = X1 * Math.cosh(ta / X1), y = X1 * Math.sinh(ta / X1), tb = X2 * (ta / X1 + Math.log(X2 / X1)), xx = X2 * Math.cosh(tb / X2), yy = X2 * Math.sinh(tb / X2); if (yy > H) break; n++; line(G, X(x), Y(y), X(xx), Y(yy), AMBER, 1.6); dot(G, X(x), Y(y), 4, BLUE, c.surface); dot(G, X(xx), Y(yy), 4, RED, c.surface); } txt(svg, X(X1) - 8, 356, 'floor', { anchor: 'end', size: fs(11), fill: BLUE, weight: 700 }); txt(svg, X(X2) + 9, 356, 'ceiling', { anchor: 'start', size: fs(11), fill: RED, weight: 700 }); arrow(svg, 16, 60, 16, 22, c.muted, 2); txt(svg, 24, 32, 'time', { anchor: 'start', size: fs(10), fill: c.muted });
      out.innerHTML = 'The clock on the floor sends a flash every second. At the ceiling one arrives only every <strong>' + num(X2 / X1, 2) + ' seconds</strong>. So seen from above, the lower clock runs slow by this factor. The other way round, flashes from the ceiling would arrive below every ' + num(X1 / X2, 2) + ' seconds.' + NOTE + 'Seen by someone who floats beside the rocket and does not accelerate. Upwards in the rocket is to the right here. With the gravity of the Earth and a height of one metre the factor would be 1.00000000000000011.</span>';
    }
    live(draw);
  });

  /* Figure: orbit clocks */
  mk('fig-rl7-orbit', function (q) {
    var Q = [['Space station', 410], ['Balance', 3186], ['Navigation satellite', 20200], ['Geostationary', 35786]], k = 2, l = Math.log10(20200), w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; l = Math.log10(Q[i][1]); setR(ctr, 'rl7-h', l); draw(); }); sld(ctr, 'rl7-h', 'Height: 10 to the … km', 2.3, 5, 0.01, l, '', function (x) { l = x; k = -1; draw(); }); var out = readout(q), R = 6371, m = 4.4350e-6;
    function gr(h) { return m * (1 / R - 1 / (R + h)) * 86400e6; } function sp(h) { return -m / 2 / (R + h) * 86400e6; }
    function draw() {
      set(k); setVal(ctr, 'rl7-h', num(l, 2)); var h = Math.pow(10, l), g = gr(h), v = sp(h), c = C(), S = newSVG(w, q, 290, 'Daily gain of a satellite clock against height'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 60, R: W - 16, T: 14, B: 246, x0: 2.3, x1: 5, y0: -40, y1: 65, xl: 'height above the ground (km)', yl: 'µs per day' }, W, 660, 56), ax = axes(svg, c, fs, ext(o, { xt: [[3, '1,000'], [4, '10,000'], [5, '100,000']], yt: niceTicks(-40, 60, 5) })); hline(svg, ax, o, 0, c.muted); [[gr, BLUE, 2], [sp, AMBER, 2], [function (x) { return gr(x) + sp(x); }, RED, 3.2]].forEach(function (f) { fplot(svg, ax, o, function (x) { return f[0](Math.pow(10, x)); }, { stroke: f[1], 'stroke-width': f[2] }); }); vline(svg, ax, o, l, c.muted); dot(svg, ax.X(l), ax.Y(g + v), 7, RED, c.surface); legend(svg, [[BLUE, 'height'], [AMBER, 'speed'], [RED, 'together']], o.L + 12, o.T + 16, fs, c); var s = g + v;
      out.innerHTML = (k >= 0 && k !== 1 ? '<strong>' + Q[k][0] + '</strong>, ' : '') + sig2(h) + ' km up: the height makes the clock gain ' + num(g, 1) + ' µs a day, the speed makes it lose ' + num(-v, 1) + '. Together: <strong>' + (Math.abs(s) < 0.05 ? 'nothing at all' : (s > 0 ? '+' : '') + num(s, 1) + ' µs a day') + '</strong>.' + (Math.abs(s) < 0.05 ? ' Here both cancel, at half the radius of the Earth.' : ' Light travels <strong>' + num(Math.abs(s) * 0.29979, 1) + ' km</strong> in this time.') + NOTE + 'Circular orbits, compared with a clock on the ground. The rotation of the Earth is left out (about a tenth of a microsecond a day).</span>';
    }
    live(draw);
  });

  /* Figure: starlight at the Sun */
  mk('fig-rl7-sun', function (q) {
    var k = 2, r = 2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['No effect', 'Einstein 1911', 'Einstein 1915'], function (i) { k = i; draw(); }); sld(ctr, 'rl7-r', 'Distance of the star (radii of the Sun)', 1, 8, 0.1, r, '', function (x) { r = x; draw(); }); var out = readout(q), A = [0, 0.875, 1.75], R0 = warm(9), ST = []; for (var i = 0; i < 26; i++) ST.push([1.3 + 4.2 * R0(), 2 * Math.PI * (i + R0()) / 26]);
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 290, [1, 1.1]), S = newSVG(w, q, pn.H, 'Stars around the eclipsed Sun and the deflection against distance'), svg = S.svg, fs = S.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 136, sz = Math.min(p.w / 2 - 6, 128), u = sz / 5.9, G; box(svg, cx - sz, cy - sz, 2 * sz, 2 * sz, '#0b1020'); G = clipG(svg, cx - sz, cy - sz, 2 * sz, 2 * sz); [1.9, 1.6, 1.3].forEach(function (f, i) { dot(G, cx, cy, u * f, '#fde68a').setAttribute('fill-opacity', 0.12 + 0.08 * i); }); dot(G, cx, cy, u, '#020617', '#fde68a'); ST.concat([[r, -0.7]]).forEach(function (s, i) { var me = i === 26, d = A[k] / s[0] * 0.45, x = cx + u * s[0] * Math.cos(s[1]), y = cy + u * s[0] * Math.sin(s[1]), xx = cx + u * (s[0] + d) * Math.cos(s[1]), yy = cy + u * (s[0] + d) * Math.sin(s[1]); dot(G, x, y, 1.6, '#94a3b8'); if (k) line(G, x, y, xx, yy, me ? RED : '#64748b', me ? 2 : 1); dot(G, xx, yy, me ? 5 : 2.6, me ? RED : '#fff'); });
      var o = ext(pn.P[1], { x0: 1, x1: 8, y0: 0, y1: 2.4, xl: 'distance from the centre (radii of the Sun)', yl: 'deflection (arc seconds)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1, 8, 7), yt: niceTicks(0, 2.4, 5) })); [1, 2].forEach(function (j) { fplot(svg, ax, o, function (x) { return A[j] / x; }, { stroke: j === 2 ? RED : BLUE, 'stroke-width': j === k ? 3.2 : 1.6 }); }); dot(svg, ax.X(r), ax.Y(A[k] / r), 6, k === 1 ? BLUE : RED, c.surface); [[1.98, 0.12, 'Sobral', 10], [1.61, 0.30, 'Príncipe', 24]].forEach(function (d) { var x = ax.X(1) + d[3]; line(svg, x, ax.Y(d[0] + d[1]), x, ax.Y(d[0] - d[1]), GREEN, 2); dot(svg, x, ax.Y(d[0]), 4, GREEN, c.surface); }); legend(svg, [[GREEN, 'measured 1919 (for the edge)']], ax.X(3.1), ax.Y(2.1), fs, c);
      out.innerHTML = 'A star at ' + num(r, 1) + ' radii should appear shifted outwards by <strong>' + num(A[k] / r, 2) + ' arc seconds</strong>. ' + (k === 0 ? 'Without an effect the stars stay where they are.' : k === 1 ? 'This is only the half that comes from clocks. The measurements are too high for it.' : 'At the edge it is 1.75. This is the prediction that passed.') + NOTE + 'Grey points: true places. White: where one sees the stars, exaggerated some four hundred times. Green: the results of Sobral (left, 1.98) and Príncipe (1.61) with their probable errors, both converted to the edge of the Sun.</span>';
    }
    live(draw);
  });

  quiz([
    ['What was Einstein’s happiest thought?', 'Someone who falls does not feel their weight', 'E = mc²', 'Light is a wave', 'The Earth is round', 'In the patent office, in 1907.'],
    ['Why do things float in the space station?', 'It is falling, and everything in it falls with it', 'There is no gravity up there', 'There is no air', 'The Sun pulls them up', 'Gravity there is almost 90 % as strong as on the ground.'],
    ['What does the equivalence principle say?', 'In a small room gravity and acceleration cannot be told apart', 'All people are equal', 'Mass equals energy', 'All clocks run alike', 'That is why light must fall.'],
    ['What did David Scott do on the Moon?', 'He dropped a hammer and a feather', 'He measured starlight', 'He set up a clock', 'He jumped over a crater', 'They landed together.'],
    ['Where do clocks run faster?', 'On a mountain', 'In the valley', 'In a cellar', 'Everywhere the same', 'The higher, the faster.'],
    ['Over what height did Pound and Rebka measure?', '22.5 metres', '1 millimetre', '300 metres', '20 kilometres', 'In a tower at Harvard.'],
    ['What do the clocks of navigation satellites do per day, compared with ours?', 'They gain about 38 µs', 'They lose about 38 µs', 'They gain an hour', 'Nothing', 'Height wins over speed.'],
    ['How much does the Sun bend starlight at its edge?', '1.75 arc seconds', '1.75 degrees', '0.87 degrees', 'Not at all', 'Twice the value of 1911.'],
    ['Why was an eclipse needed?', 'Otherwise one does not see stars beside the Sun', 'The Sun is heavier then', 'The Moon bends the light', 'It is cooler', 'On 29 May 1919.'],
    ['What cannot be made to disappear in a falling lift?', 'Two coins slowly approaching each other', 'The weight of the passengers', 'The colour of light', 'The time', 'Both fall towards the centre of the Earth.']
  ]);
