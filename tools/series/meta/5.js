  var ERAS = [{ name: 'Waves', color: '#64748b' }, { name: 'First surfaces', color: '#2563eb' }, { name: 'Flat optics', color: '#d97706' }];
  var EVENTS = [
    { year: '1678', icon: '🌊', era: 0, sec: 3, title: 'Huygens', text: 'Every point of a wave front is the source of a new wavelet.' },
    { year: '1822', icon: '🗼', era: 0, sec: 1, title: 'Fresnel', text: 'A lens in rings for lighthouses.' },
    { year: '1956', icon: '🔄', era: 0, sec: 5, title: 'Pancharatnam', text: 'Changing polarisation gives light an additional phase.' },
    { year: '1998', icon: '🏛️', era: 1, sec: 4, title: 'Pillars of titania', text: 'Lalanne and colleagues deflect light with pillars of different width.' },
    { year: '2002', icon: '🌀', era: 1, sec: 5, title: 'Turned gratings', text: 'The group of Erez Hasman in Haifa uses the phase of turning.' },
    { year: '2011', icon: '📐', era: 2, sec: 3, title: 'The new term', text: 'Yu, Capasso and colleagues extend Snell’s law.' },
    { year: '2016', icon: '🔍', era: 2, sec: 7, title: 'A lens for visible light', text: 'Pillars of titanium dioxide focus as well as an objective (Part 6).' }
  ];
/* figures */
  /* Figure: fan */
  mk('fig-mm5-fan', function (q) {
    fig(q, 'mm5-fan', { p: 60, t: 0 }, [['s', 'p', 'Phase step to the neighbour', -180, 180, 5, '°'], ['s', 't', 'Time', 0, 100, 4, '']], function (s, out) {
      var nx = 74, ny = 38, c = fit(s, nx, 7), h = canvas(s, ny * c + 28, 'Waves from a row of sources'), x0 = (h.W - nx * c) / 2, y0 = 6, lam = 9, pit = 3.6, N = 13, k = 2 * Math.PI / lam, ph = rad(s.p), w = 2 * Math.PI * s.t / 50, S = [], i; for (i = 0; i < N; i++) S.push([nx / 2 + (i - (N - 1) / 2) * pit, ny + 1.5, -ph * i]); var sn = ph / (k * pit), ok = Math.abs(sn) < 1; pic(h.svg, x0, y0, nx, ny, c, function (i, j) { var v = 0, n; for (n = 0; n < N; n++) { var dx = i + 0.5 - S[n][0], dy = j + 0.5 - S[n][1], r = Math.hypot(dx, dy); v += Math.cos(k * r + S[n][2] - w) / Math.sqrt(r) * (-dy / r); } return redblue(Math.max(-1, Math.min(1, v * 0.42))); }); S.forEach(function (p, n) { var a = -p[2] + w; dot(h.svg, x0 + p[0] * c, y0 + ny * c + 10, Math.min(6, c * 1.3), hsv(-p[2] / (2 * Math.PI)), h.c.ink2); }); if (ok) { var b = Math.asin(sn), L = ny * c * 0.8, X = x0 + nx * c / 2, Y = y0 + ny * c; arrow(h.svg, X, Y, X + L * Math.sin(b), Y - L * Math.cos(b), h.c.ink, 3, 13); }
      say(out, ok ? 'The wave front leaves at <strong>' + num(deg(Math.asin(sn)), 0) + '°</strong>.<br>' + (Math.abs(s.p) < 3 ? 'All in step: straight ahead.' : 'Each source swings ' + Math.abs(s.p) + '° later than its neighbour on the ' + (s.p > 0 ? 'left' : 'right') + '.') : '<strong>No beam.</strong> The step is so large that no direction fits. The light stays at the surface.', 'Thirteen sources 0.4 wavelengths apart. Colour of the dots: phase.');
    });
  });

  /* Figure: width */
  mk('fig-mm5-width', function (q) {
    fig(q, 'mm5-width', { H: 600, n: 24, d: 150 }, [['s', 'H', 'Height', 200, 1000, 20, 'nm'], ['s', 'n', 'Index of the material', 15, 35, 1, function (v) { return (v / 10).toFixed(1); }], ['s', 'd', 'Width of the pillar', 60, 280, 5, 'nm']], function (s, out) {
      var n = s.n / 10, L = 560, pit = 320, ne = function (d) { var v = Math.PI * d / L * Math.sqrt(n * n - 1), g = v * v * v / (v * v * v + 6); return Math.sqrt(1 + (n * n - 1) * g); }, ph = function (d) { return 360 * s.H * (ne(d) - ne(60)) / L; }, tot = ph(280), h = two(s, 290, 'Pillars of different widths and their phase', null, { x0: 60, x1: 280, y0: 0, y1: Math.max(400, tot * 1.05), xl: 'width, nm', yl: 'additional delay, degrees' }), o = h.A.o, i, W = o.R - o.L + 20, x0 = o.L - 24, yb = o.B + 10, sc = 0.17; box(h.svg, x0, yb, W, 14, BLUE, 0.25); for (i = 0; i < 6; i++) { var d = 60 + 220 * i / 5, X = x0 + W * (i + 0.5) / 6, near = Math.abs(d - s.d) < 23; box(h.svg, X - d * sc / 2, yb - s.H * sc, d * sc, s.H * sc, near ? AMBER : BLUE, 0.65); var hh = ph(d) % 360; txt(h.svg, X, yb - s.H * sc - 7, Math.round(hh) + '°', { size: h.fs(10), fill: near ? AMBER : h.c.ink2, weight: 600 }); }
      box(h.svg, h.B.ax.X(60), h.B.ax.Y(360), h.B.ax.X(280) - h.B.ax.X(60), h.B.ax.Y(0) - h.B.ax.Y(360), GREEN, 0.1); hline(h.svg, h.B.ax, h.B.o, 360, GREEN); crv(h.B, ph, RED, 3); mark(h.B, s.d, ph(s.d), AMBER, 7); txt(h.svg, h.B.ax.X(64), h.B.ax.Y(360) - 6, 'a full cycle', { size: h.fs(10), fill: GREEN, anchor: 'start', weight: 600 });
      say(out, 'A pillar ' + s.d + ' nm wide acts like a material of index ' + ne(s.d).toFixed(2) + ' and delays by <strong>' + Math.round(ph(s.d)) + '°</strong>.<br>' + (tot >= 360 ? '<strong>The catalogue is complete:</strong> every phase occurs.' : 'The widest pillar reaches only ' + Math.round(tot) + '°. Make them taller or take a material with a higher index.'), 'Green light of 560 nm. The curve follows the course of real catalogues, but is a simple approximation.');
    });
  });

  /* Figure: turn */
  mk('fig-mm5-turn', function (q) {
    fig(q, 'mm5-turn', { a: 30, r: 0 }, [['s', 'a', 'Turn the middle pillar', 0, 180, 1, '°'], ['p', 'r', ['Right-handed light', 'Left-handed light']]], function (s, out) {
      var h = two(s, 280, 'Oval pillars and the waves behind them', null, null), o = h.A.o, W = o.R - o.L + 30, x0 = o.L - 30, i, sg = s.r ? -1 : 1, cy = (o.T + o.B) / 2; for (i = 0; i < 3; i++) { var a = i === 1 ? s.a : 0, X = x0 + W * (i + 0.5) / 3; box(h.svg, X - W / 6 + 3, cy - W / 6 + 3, W / 3 - 6, W / 3 - 6, BLUE, 0.07, h.c.border); el('rect', { x: X - 11, y: cy - 30, width: 22, height: 60, rx: 9, fill: i === 1 ? AMBER : BLUE, 'fill-opacity': 0.75, transform: 'rotate(' + -a + ' ' + X + ' ' + cy + ')' }, h.svg); } txt(h.svg, x0 + W / 2, cy + W / 6 + 24, 'seen from above', { size: h.fs(10), fill: h.c.muted });
      var b = h.B.o, L = b.L - 20, w = b.R - L, y1 = b.T + 46, y2 = b.T + 150, P = [], Q = [], ph = sg * 2 * s.a; for (i = 0; i <= 200; i++) { var u = 2.5 * 2 * Math.PI * i / 200; P.push([L + w * i / 200, y1 - 30 * Math.sin(u)]); Q.push([L + w * i / 200, y2 - 30 * Math.sin(u - rad(ph))]); } line(h.svg, L, y1, b.R, y1, h.c.border); line(h.svg, L, y2, b.R, y2, h.c.border); polyline(h.svg, P, { stroke: BLUE, 'stroke-width': 2.4 }); polyline(h.svg, P.map(function (p) { return [p[0], p[1] + y2 - y1]; }), { stroke: h.c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }); polyline(h.svg, Q, { stroke: AMBER, 'stroke-width': 2.8 }); txt(h.svg, L, y1 - 38, 'behind a neighbour', { size: h.fs(10.5), fill: BLUE, anchor: 'start' }); txt(h.svg, L, y2 - 38, 'behind the turned pillar', { size: h.fs(10.5), fill: AMBER, anchor: 'start' });
      say(out, 'Turned by ' + s.a + '°, phase <strong>' + (ph < 0 ? '−' : '') + Math.abs(ph) + '°</strong>' + (s.a === 180 ? ': a full cycle, and the pillar looks as before.' : '.') + '<br>' + (s.r ? 'With the opposite handedness the same surface does the reverse.' : 'The pillar is unchanged. Only its direction counts.'), 'Each pillar reverses the handedness of circular light. For linear light half of each effect would be seen.');
    });
  });

  /* Figure: steps */
  mk('fig-mm5-steps', function (q) {
    fig(q, 'mm5-steps', { m: 4, e: 0 }, [['s', 'm', 'Pillars per full cycle', 2, 16, 1, ''], ['s', 'e', 'Errors of manufacture', 0, 60, 2, '°']], function (s, out) {
      var m = s.m, damp = Math.exp(-Math.pow(rad(s.e), 2)), eff = function (o) { var k = (o - 1) / m; if (Math.abs(k - Math.round(k)) > 1e-9) return 0; var x = Math.PI * o / m; return (o === 0 ? 0 : Math.pow(Math.sin(x) / x, 2)) * damp; }, h = two(s, 280, 'Phase staircase and the share of light in each direction', { x0: 0, x1: 3, y0: 0, y1: 360, yt: [0, 90, 180, 270, 360].map(function (v) { return [v, v + '°']; }), xt: [0, 1, 2, 3].map(function (v) { return [v, v]; }), xl: 'place along the surface, in cycles', yl: 'phase' }, { x0: -5, x1: 5, y0: 0, y1: 1.05, xt: [-4, -2, 0, 1, 2, 4].map(function (v) { return [v, v]; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'direction (1 = wanted)', yl: 'share of the light' }), A = h.A, i, r = warm(4); for (i = 0; i < 3; i++) pts(A, [[i, 0], [i + 1, 360]], h.c.muted, 1.5, '5 4'); for (i = 0; i < 3 * m; i++) { var v = ((i % m) + 0.5) / m * 360 + s.e * gauss(r), x = A.ax.X(i / m), w = A.ax.X(1 / m) - A.ax.X(0); v = Math.max(0, Math.min(360, v)); box(A.g, x + 0.5, A.ax.Y(v), w - 1, A.ax.Y(0) - A.ax.Y(v), BLUE, 0.35); line(A.g, x, A.ax.Y(v), x + w, A.ax.Y(v), BLUE, 2.5); } for (i = -5; i <= 5; i++) { var e = eff(i); if (e > 0) { var X = h.B.ax.X(i), Y = h.B.ax.Y(e); box(h.B.g, X - 8, Y, 16, h.B.ax.Y(0) - Y, i === 1 ? GREEN : RED, 0.8); } }
      say(out, '<strong>' + Math.round(100 * eff(1)) + '%</strong> of the light goes in the wanted direction.<br>' + (m === 2 ? 'With two steps the surface cannot tell left from right: just as much goes into −1.' : m < 6 ? 'The rest goes off at other angles' + (s.e ? ' or is scattered in all directions.' : '.') : s.e > 20 ? 'Here errors do more harm than the steps.' : 'Almost a smooth ramp.'), 'Pillars that let all light through are assumed. Errors scatter a part e^(−σ²) ... in all directions.'.replace(' a part e^(−σ²) ...', ' the missing part'));
    });
  });

  quiz([
    ['What counts for a wave at the focus?', 'Only the remainder of the delay, the phase', 'The total thickness of the glass', 'The weight', 'The colour of the glass', 'Whole cycles are forgotten.'],
    ['What is a metasurface?', 'A thin layer that sets the phase from place to place', 'A thick lens', 'A mirror', 'A film', 'A few hundred nanometres are enough.'],
    ['What does a steadily rising phase do?', 'It deflects the light', 'It absorbs it', 'It colours it', 'Nothing', 'That is the extra term in the law of refraction.'],
    ['How does the width of a pillar act?', 'The wider, the slower the light', 'The wider, the faster', 'Not at all', 'It changes the colour', 'Light is caught in the material.'],
    ['Why must all pillars have the same height?', 'Then a single etching step is enough', 'It looks nicer', 'Otherwise they fall over', 'They need not', 'As in chip manufacture.'],
    ['What happens if an oval pillar is turned by 45°?', 'The phase changes by 90°', 'By 45°', 'By 360°', 'Not at all', 'Twice the angle.'],
    ['What is the drawback of the turning method?', 'It works the other way round for the opposite handedness', 'It is too heavy', 'It needs gold', 'It works only in the dark', 'A lens becomes a diverging lens.'],
    ['How much light goes the right way with two steps?', 'About 40%', '100%', '5%', '81%', 'With eight steps 95%.'],
    ['How far apart may the pillars be?', 'Less than a wavelength', 'One millimetre', 'As far as you like', 'Ten wavelengths', 'Otherwise ghost beams arise.'],
    ['What did Harvard researchers use in 2011?', 'V-shaped gold antennas', 'Glass balls', 'Water drops', 'Paper', 'For infrared light.']
  ]);
