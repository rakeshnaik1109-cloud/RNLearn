  var ERAS = [{ name: 'Making it clear', color: '#d97706' }, { name: 'Longer waves', color: '#dc2626' }, { name: 'Using the chaos', color: '#2563eb' }];
  var EVENTS = [
    { year: '1906', icon: '🫙', era: 0, sec: 5, title: 'Organs like glass', text: 'Werner Spalteholz in Leipzig begins to make human organs see-through with aromatic oils.' },
    { year: '1981', icon: '✨', era: 2, sec: 3, title: 'Grains and flow', text: 'Adolf Fercher and David Briers suggest making blood flow visible with the help of speckles.' },
    { year: '1990', icon: '🔴', era: 1, sec: 6, title: 'Two photons', text: 'Winfried Denk, James Strickler and Watt Webb build a microscope that glows only at the focus.' },
    { year: '2007', icon: '🎯', era: 2, sec: 4, title: 'Through the paint', text: 'Ivo Vellekoop and Allard Mosk focus light through an opaque layer.' },
    { year: '2013', icon: '🐭', era: 1, sec: 6, title: 'Three photons', text: 'Cells in the hippocampus of a mouse are seen through the intact brain above it.' },
    { year: '2024', icon: '🟨', era: 0, sec: 5, title: 'A food dye', text: 'Zihao Ou and colleagues make the skin of living mice clear with tartrazine.' }
  ];
/* figures */
  /* Figure: speckle */
  mk('fig-bt4-speckle', function (q) {
    fig(q, 'bt4-speckle', { T: 5, v: 3, k: 0 }, [['p', 'k', ['Camera picture', 'Roughness map']], ['s', 'T', 'Exposure', 1, 40, 1, 'ms'], ['s', 'v', 'Speed of blood', 0, 10, 1, '']], function (s, out) {
      var nx = 84, ny = 44, c = fit(s, nx, 9), h = canvas(s, ny * c + 8, 'Laser speckles on tissue with vessels'), x0 = (h.W - nx * c) / 2, r = warm(5), I = [], V = [], i, j, k, n = 28, ves = function (i, j) { var a = 22 + 7 * Math.sin(i / 13), b = 22 + 7 * Math.sin(40 / 13) - (i - 40) * 0.55, d = Math.abs(j - a); return d < 3.2 || (i > 40 && Math.abs(j - b) < 1.9); };
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var w = ves(i, j), tau = w ? 20 / (0.2 + 6 * s.v) : 100, e = Math.exp(-s.T / n / tau), f = Math.sqrt(1 - e * e), a = gauss(r), b = gauss(r), S = 0; for (k = 0; k < n; k++) { S += a * a + b * b; a = e * a + f * gauss(r); b = e * b + f * gauss(r); } I.push(S / (2 * n)); V.push(w); }
      var K = function (t) { var x = s.T / t; return Math.sqrt((Math.exp(-2 * x) - 1 + 2 * x) / (2 * x * x)); }, kv = K(20 / (0.2 + 6 * s.v)), kt = K(100), M = null;
      if (s.k) { M = []; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var m = 0, m2 = 0, c0 = 0; for (var y = Math.max(0, j - 3); y <= Math.min(ny - 1, j + 3); y++) for (var x = Math.max(0, i - 3); x <= Math.min(nx - 1, i + 3); x++) { var u = Math.min(2.6, I[y * nx + x]); m += u; m2 += u * u; c0++; } m /= c0; M.push(Math.sqrt(Math.max(0, m2 / c0 - m * m)) / m); } }
      pic(h.svg, x0, 4, nx, ny, c, function (i, j) { return s.k ? glow((1.1 - M[j * nx + i]) / 0.95) : grey(Math.pow(I[j * nx + i] / 3, 0.8)); });
      say(out, 'Roughness in the vessels <strong>' + num(kv, 2) + '</strong>, in the tissue around them <strong>' + num(kt, 2) + '</strong>.<br>' + (s.v === 0 ? 'The blood stands still. The vessels have disappeared.' : kt - kv < 0.3 ? (kt < 0.75 ? 'Exposed for too long: now the quiet tissue smears as well.' : 'Too short a look. The grains have hardly moved yet.') : s.k ? 'The vessels stand out brightly: here the picture is smooth, so something flows.' : 'Look closely: in the vessels the grains are paler. The map makes this visible.'), '1 means full grain, 0 means even grey. Speed in steps, as the method gives no absolute values. Simulated.');
    });
  });

  /* Figure: shape */
  mk('fig-bt4-shape', function (q) {
    var N = 200, nx = 27, ny = 17, T0 = null, tgt = 8 * nx + 13;
    function fresh(seed) { var r = warm(seed), T = [], i; for (i = 0; i < N * nx * ny * 2; i++) T.push(gauss(r)); return T; }
    fig(q, 'bt4-shape', { k: 0, mv: 0, ph: [] }, [['a', ['Adjust 10 more', 'Adjust all', 'Start again'], function (s, i) { var n = i === 0 ? Math.min(N, s.k + 10) : i === 1 ? N : 0, j; if (i === 2) { s.ph = []; T0 = null; s.mv = 0; } if (!T0) T0 = fresh(3); for (j = i === 1 ? 0 : s.k; j < n; j++) s.ph[j] = -Math.atan2(T0[2 * (tgt * N + j) + 1], T0[2 * (tgt * N + j)]); if (i === 1) s.mv = 0; s.k = n; }], ['a', ['Let the tissue move'], function (s) { if (!T0) T0 = fresh(3); var r = warm(50 + s.mv), a = 0.8, b = 0.6; for (var i = 0; i < T0.length; i++) T0[i] = a * T0[i] + b * gauss(r); s.mv++; }]], function (s, out) {
      if (!T0) T0 = fresh(3); var I = [], m = 0, j, n; for (j = 0; j < nx * ny; j++) { var re = 0, im = 0; for (n = 0; n < N; n++) { var a = T0[2 * (j * N + n)], b = T0[2 * (j * N + n) + 1], p = s.ph[n] || 0, c = Math.cos(p), d = Math.sin(p); re += a * c - b * d; im += a * d + b * c; } var v = (re * re + im * im) / (2 * N); I.push(v); if (j !== tgt) m += v; } m /= nx * ny - 1;
      var W = s._w.clientWidth || 700, big = W > 560, cs = Math.floor(Math.min(big ? 15 : 10, (big ? W * 0.62 : W - 16) / nx) * 2) / 2, H = big ? ny * cs + 34 : ny * cs + 150, h = canvas(s, H, 'Adjustable squares and the light behind the paint'), px = big ? h.W - nx * cs - 10 : (h.W - nx * cs) / 2, py = big ? 26 : 140, g = big ? 11 : 6.5, qx = big ? Math.max(10, (px - 90 - 20 * g) / 2) : 12, qy = big ? 40 : 26;
      for (n = 0; n < N; n++) cell(h.svg, qx + (n % 20) * g, qy + Math.floor(n / 20) * g, g - 1, g - 1, s.ph[n] === undefined ? '#9ca3af' : hsv(s.ph[n] / (2 * Math.PI))); txt(h.svg, qx + 10 * g, qy - 8, '200 squares', { size: h.fs(10.5), fill: h.c.ink2 }); var bx = big ? px - 52 : qx + 20 * g + 42, by = big ? 26 : 26, bh = big ? ny * cs : 65; box(h.svg, bx, by, 26, bh, '#e5e7eb', 1, h.c.muted); txt(h.svg, bx + 13, by - 8, 'paint', { size: h.fs(10.5), fill: h.c.ink2 }); for (n = 0; n < 3; n++) { arrow(h.svg, qx + 20 * g + 6, by + bh * (0.25 + 0.25 * n), bx - 4, by + bh * (0.25 + 0.25 * n), RED, 1.8, 7); }
      pic(h.svg, px, py, nx, ny, cs, function (i, j) { return glow(Math.min(1, I[j * nx + i] / m / (s.k > 60 ? 12 : 5))); }); txt(h.svg, px + nx * cs / 2, py - 8, 'behind the paint', { size: h.fs(10.5), fill: h.c.ink2 }); el('circle', { cx: px + 13.5 * cs, cy: py + 8.5 * cs, r: cs * 1.5, fill: 'none', stroke: '#22d3ee', 'stroke-width': 2 }, h.svg);
      var e = I[tgt] / m; say(out, 'The chosen spot is <strong>' + num(e, 1) + ' times</strong> as bright as its surroundings. Adjusted: ' + s.k + ' of ' + N + ' squares.<br>' + (s.mv ? (s.k ? 'The tissue has moved ' + plural(s.mv, 'time') + ', and the waves no longer fit. You have to start again.' : 'The grains have changed, but there is no focus yet.') : s.k === 0 ? 'Only random grains. Begin to adjust.' : s.k < N ? 'Square by square the waves get into step.' : 'All squares fit. The opaque layer acts as a lens.'), 'Simulated with random paths. The colour of a square shows its delay. In theory ' + Math.round(0.785 * N) + ' times can be expected with all ' + N + '.');
    });
  });

  /* Figure: match */
  mk('fig-bt4-match', function (q) {
    fig(q, 'bt4-match', { n: 1.33 }, [['s', 'n', 'Liquid bends light with', 1.33, 1.5, 0.005, function (v) { return num(v, 3); }]], function (s, out) {
      var ns = 1.44, sc = function (n) { return Math.pow((ns / n - 1) / (ns / 1.33 - 1), 2); }, vis = function (n) { return Math.exp(-20 * sc(n)); }, v = vis(s.n), h = two(s, 270, 'Vessels under skin and the share of straight light', null, { x0: 1.33, x1: 1.5, y0: 0, y1: 1.05, yt: [0, 0.5, 1].map(function (x) { return [x, 100 * x + '%']; }), xt: [1.35, 1.4, 1.45, 1.5].map(function (x) { return [x, num(x, 2)]; }), xl: 'refractive index of the liquid', yl: 'gets straight through' }), o = h.A.o, x = o.L - 30, y = o.T, w = o.R - x, hh = o.B + 30 - y, g = clipG(h.svg, x, y, w, hh);
      box(g, x, y, w, hh, '#fbe3c8'); el('path', { d: 'M' + (x + w * 0.2) + ' ' + (y + hh * 0.3) + 'q' + w * 0.15 + ' ' + -hh * 0.25 + ' ' + w * 0.3 + ' 0t' + w * 0.3 + ' ' + hh * 0.1 + 'q' + -w * 0.05 + ' ' + hh * 0.25 + ' ' + -w * 0.3 + ' ' + hh * 0.18 + 't' + -w * 0.25 + ' ' + hh * 0.2, fill: 'none', stroke: '#c98a6b', 'stroke-width': hh * 0.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); [[0, 0.75, 0.45, 0.15], [0.05, 0.1, 0.5, 0.75], [0.55, 0.9, 0.95, 0.25]].forEach(function (l) { el('path', { d: 'M' + (x + w * l[0]) + ' ' + (y + hh * l[1]) + 'Q' + (x + w * (l[0] + l[2]) / 2 + 14) + ' ' + (y + hh * (l[1] + l[3]) / 2 - 20) + ' ' + (x + w * l[2]) + ' ' + (y + hh * l[3]), fill: 'none', stroke: '#b91c1c', 'stroke-width': 3.5 }, g); });
      var dye = s.n > 1.335 ? Math.min(0.16, (s.n - 1.33) * 1.6) : 0; box(g, x, y, w, hh, '#f0cdb5', 1 - v); box(g, x, y, w, hh, '#f59e0b', dye); txt(h.svg, x + 8, y + 16, 'gut and vessels under the skin', { size: h.fs(10.5), fill: '#1f2937', anchor: 'start' });
      vline(h.svg, h.B.ax, h.B.o, ns, h.c.muted); txt(h.svg, h.B.ax.X(ns) + 5, h.B.ax.Y(0.12), 'fibres', { size: h.fs(10), fill: h.c.muted, anchor: 'start' }); crv(h.B, vis, TEAL, 3); mark(h.B, s.n, v, RED);
      say(out, 'Scattering has fallen to <strong>' + p2(100 * sc(s.n)) + '%</strong>. Straight through gets <strong>' + (v < 0.001 ? 'nothing' : Math.round(100 * v) + '%') + '</strong> of the red light.<br>' + (s.n < 1.36 ? 'Water between the fibres: the skin is opaque.' : v < 0.2 ? 'Milky. One can guess something.' : v < 0.85 ? 'The organs appear.' : 'The liquid and the fibres now bend light equally. The skin is like glass.') + (s.n > 1.465 ? ' Beyond that the liquid bends too strongly, and it gets cloudy again.' : ''), 'Model: 1 mm of skin, all fibres with an index of 1.44. Real tissue has many different ones and never gets perfectly clear.');
    });
  });

  /* Figure: deep */
  mk('fig-bt4-deep', function (q) {
    var K = [['one photon, 490 nm', 0.05, BLUE], ['two photons, 920 nm', 0.15, GREEN], ['two photons, 1,280 nm', 0.285, AMBER], ['three photons, 1,700 nm', 0.4, RED]];
    fig(q, 'bt4-deep', { k: 1, z: 0.5 }, [['p', 'k', ['490 nm', '920 nm', '1,280 nm', '1,700 nm']], ['s', 'z', 'Depth', 0, 2, 0.05, 'mm']], function (s, out) {
      var h = chart(s, 290, 'Power needed against depth', { x0: 0, x1: 2, y0: 0, y1: 4, xt: [0, 0.5, 1, 1.5, 2].map(function (v) { return [v, v]; }), yt: [[0, '1 mW'], [1, '10 mW'], [2, '100 mW'], [3, '1 W'], [4, '10 W']], xl: 'depth in the brain, mm' }); box(h.g, h.o.L, h.o.T, h.o.R - h.o.L, h.ax.Y(2) - h.o.T, RED, 0.1); txt(h.svg, h.o.R - 6, h.o.T + 14, 'too warm', { size: h.fs(11), fill: RED, anchor: 'end', weight: 700 }); K.forEach(function (k, i) { crv(h, function (x) { return x / k[1] / Math.LN10; }, k[2], i === s.k ? 4 : 1.8, i === s.k ? 'none' : '5 4'); });
      var k = K[s.k], P = s.z / k[1] / Math.LN10; if (P <= 4) mark(h, s.z, P, k[2]); var mx = k[1] * Math.log(100), pw = Math.pow(10, P);
      say(out, 'With ' + k[0] + ' one needs <strong>' + (pw < 1000 ? p2(pw) + ' mW' : pw < 1e6 ? p2(pw / 1000) + ' W' : 'more than a thousand watts') + '</strong> at the surface for 1 mW at a depth of ' + num(s.z, 2) + ' mm.<br>The limit of 100 mW is reached at <strong>' + num(mx, 1) + ' mm</strong>. ' + (s.z > mx ? 'Here it is already too warm.' : 'So this depth is possible.'), 'Light fades to a third every ' + [0.05, 0.15, 0.29, 0.4][s.k] + ' mm. Values for 1,280 and 1,700 nm measured in the mouse brain, the others typical. 100 mW is a rule of thumb.');
    });
  });

  quiz([
    ['How do speckles arise?', 'Waves that took different ways add up or cancel', 'From dust on the lens', 'From sand in the skin', 'From a broken laser', 'If nothing moves, the pattern stays the same.'],
    ['What do flickering grains show?', 'Something moves, for example blood', 'The laser is too weak', 'It is too cold', 'The camera is old', 'Where blood flows, the picture smears.'],
    ['What did Vellekoop and Mosk do in 2007?', 'They focused light through an opaque layer of paint', 'They invented the laser', 'They painted a wall', 'They measured blood', 'By delaying the parts of the beam one after another.'],
    ['What does one need to know about the paint for that?', 'Nothing, one only watches the brightness', 'Its exact composition', 'Its price', 'Each grain', 'One adjusts until the spot gets brighter.'],
    ['Why is it difficult with living tissue?', 'It moves and shuffles the paths anew', 'It is too soft', 'It is too warm', 'It is too colourful', 'Within thousandths of a second.'],
    ['Why does oiled paper become see-through?', 'Oil bends light about as strongly as the fibres', 'Oil dissolves paper', 'Oil glows', 'Oil is thinner', 'At boundaries without a difference nothing is scattered.'],
    ['Why can a yellow dye make skin clearer?', 'It swallows blue and so bends red light more strongly', 'Yellow is a light colour', 'It bleaches the skin', 'It makes the skin thinner', 'The two properties are tied together by a law.'],
    ['Where do two photons act together?', 'Only at the focus', 'Everywhere alike', 'Only at the surface', 'Only in water', 'There the light is densest.'],
    ['Why do longer waves get deeper?', 'They are scattered less', 'They are faster', 'They are brighter', 'They are heavier', 'As long as water does not swallow them.'],
    ['What limits the depth of such microscopes?', 'The heat that the light leaves in the tissue', 'The length of the cable', 'The size of the room', 'Nothing', 'Each step of depth costs a fixed factor in power.']
  ]);
