  var ERAS = [{ name: 'Rings', color: '#64748b' }, { name: 'Pillars', color: '#2563eb' }, { name: 'Products', color: '#d97706' }];
  var EVENTS = [
    { year: '1871', icon: '⭕', era: 0, sec: 1, title: 'Zone plate', text: 'Lord Rayleigh makes a pattern of rings that focuses light.' },
    { year: '1898', icon: '💍', era: 0, sec: 1, title: 'Wood', text: 'Instead of blocking every second ring, he lets it pass half a cycle later.' },
    { year: '1998', icon: '🏛️', era: 1, sec: 1, title: 'Lalanne', text: 'Pillars of titanium dioxide act as prism and lens.' },
    { year: '2012', icon: '🔍', era: 1, sec: 6, title: 'The first metalens', text: 'Gold antennas at Harvard focus infrared light, with low efficiency.' },
    { year: '2016', icon: '✨', era: 1, sec: 6, title: 'Visible light', text: 'NA 0.8 with pillars of titanium dioxide.' },
    { year: '2022', icon: '📱', era: 2, sec: 7, title: 'In the pocket', text: 'Metasurfaces reach mobile telephones, for measuring distance.' },
    { year: '2024', icon: '🔭', era: 2, sec: 5, title: 'Ten centimetres', text: 'A flat lens photographs the Moon.' }
  ];
/* figures */
  /* Figure: build */
  mk('fig-mm6-build', function (q) {
    var N = 11, P = []; for (var i0 = 0; i0 < N; i0++) P.push(0); var need = function (i) { var x = (i - 5) * 1.6, d = Math.sqrt(x * x + 400) - 20; return 360 * d / 0.6; }; // place in µm, f = 20 µm, λ = 0.6 µm
    function best(i) { return ((Math.round(need(i) / 45) % 8) + 8) % 8; }
    fig(q, 'mm6-build', { k: 1, z: 0 }, [['s', 'k', 'Place', 1, 11, 1, ''], ['a', ['Thinner pillar', 'Thicker pillar'], function (s, i) { P[s.k - 1] = (P[s.k - 1] + (i ? 1 : 7)) % 8; }], ['a', ['All alike', 'Show solution'], function (s, i) { for (var j = 0; j < N; j++) P[j] = i ? (16 - best(j)) % 8 : 0; }]], function (s, out) {
      // phase at the focus: pillar delay must cancel the detour: φ_pillar + detour = constant
      var h = two(s, 300, 'Eleven pillars and the sum of their arrows', null, null), o = h.A.o, W = o.R - o.L + 34, x0 = o.L - 36, dx = W / N, yb = 190, i, X = function (i) { return x0 + dx * (i + 0.5); }, fx = X(5), fy = 20, x = 0, y = 0, A = [[0, 0]]; for (i = 0; i < N; i++) { var a = rad(need(i) + P[i] * 45), sel = i === s.k - 1, hh = 62, ww = dx * (0.22 + 0.075 * P[i]); line(h.svg, X(i), yb - hh, fx, fy, sel ? AMBER : h.c.border, sel ? 2 : 1); box(h.svg, X(i) - ww / 2, yb - hh, ww, hh, sel ? AMBER : BLUE, 0.7); txt(h.svg, X(i), yb + 26, P[i] * 45 + '°', { size: h.fs(W < 320 ? 8 : 9.5), fill: sel ? AMBER : h.c.ink2, weight: sel ? 700 : 400 }); x += Math.cos(a); y += Math.sin(a); A.push([x, y]); } box(h.svg, x0, yb, W, 10, BLUE, 0.3); var I = (x * x + y * y) / N / N; el('circle', { cx: fx, cy: fy, r: 4 + 12 * I, fill: RED, 'fill-opacity': 0.25 + 0.75 * I }, h.svg); txt(h.svg, x0 + W / 2, yb + 48, 'light from below, focus at the top', { size: h.fs(10), fill: h.c.muted });
      var b = h.B.o, sc = Math.min(b.R - b.L + 20, b.B - b.T + 16) / 11.5, mx = 0, Mx = 0, my = 0, My = 0; A.forEach(function (p) { mx = Math.min(mx, p[0]); Mx = Math.max(Mx, p[0]); my = Math.min(my, p[1]); My = Math.max(My, p[1]); }); var cx = (b.L + b.R) / 2 - sc * (mx + Mx) / 2, cy = (b.T + b.B) / 2 + 8 + sc * (my + My) / 2; for (i = 0; i < N; i++) arrow(h.svg, cx + sc * A[i][0], cy - sc * A[i][1], cx + sc * A[i + 1][0], cy - sc * A[i + 1][1], i === s.k - 1 ? AMBER : BLUE, 3, 9); if (I > 0.005) line(h.svg, cx, cy, cx + sc * x, cy - sc * y, RED, 2, '5 4');
      say(out, 'Brightness at the focus: <strong>' + Math.round(100 * I) + '%</strong> of what is possible.<br>' + (I > 0.93 ? '<strong>Your lens is finished.</strong> The rest is lost to the steps of 45°.' : 'Place ' + s.k + ' is chosen (amber). Its arrow should point in the same direction as the others.'), 'Left: pillars with their delay. Right: the arrows of all pillars laid end to end, dashed the sum. Focal length 20 µm, light of 600 nm, a place every 1.6 µm.');
    });
  });

  /* Figure: beam */
  mk('fig-mm6-beam', function (q) {
    fig(q, 'mm6-beam', { D: 24, f: 20, l: 60 }, [['s', 'D', 'Width of the lens', 6, 36, 1, 'µm'], ['s', 'f', 'Focal length', 8, 40, 1, 'µm'], ['s', 'l', 'Wavelength', 40, 150, 5, function (v) { return v * 10 + ' nm'; }]], function (s, out) {
      var nx = 84, ny = 44, c = fit(s, nx, 8), h = canvas(s, ny * c + 30, 'Brightness behind a flat lens'), x0 = (h.W - nx * c) / 2 + 3, y0 = 6, lam = s.l / 100, k = 2 * Math.PI / lam, Z = 48, H = 40, n = Math.round(s.D / (lam * 0.45)), i, E = [], m = 0; n = Math.min(n, 60); var p = s.D / n; for (i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * p; E.push([x, -k * (Math.sqrt(x * x + s.f * s.f) - s.f)]); } var V = [], hh = ny / 2; for (var j = 0; j < hh; j++) for (i = 0; i < nx; i++) { var z = (i + 0.7) / nx * Z, I = 0; for (var u0 = 0; u0 < 2; u0++) { var y = (j + 0.1 + 0.5 * u0) / ny * H, re = 0, im = 0; for (var t = 0; t < n; t++) { var dy = y - E[t][0], r = Math.sqrt(z * z + dy * dy), a = k * r + E[t][1], g = z / r / Math.sqrt(r); re += g * Math.cos(a); im += g * Math.sin(a); } I = Math.max(I, re * re + im * im); } V.push(I); if (i > 4 && I > m) m = I; } pic(h.svg, x0, y0, nx, ny, c, function (i, j) { var jj = j < hh ? hh - 1 - j : j - hh; return glow(Math.pow(V[jj * nx + i] / m, 0.5)); }); var u = ny * c / H, v = nx * c / Z, yc = y0 + ny * c / 2; box(h.svg, x0 - 6, yc - s.D / 2 * u, 6, s.D * u, BLUE, 1); line(h.svg, x0 + s.f * v, y0 + ny * c, x0 + s.f * v, y0 + ny * c + 8, h.c.ink, 2); txt(h.svg, x0 + s.f * v, y0 + ny * c + 20, 'f = ' + s.f + ' µm', { size: h.fs(10), fill: h.c.ink2 }); var NA = Math.sin(Math.atan(s.D / 2 / s.f));
      say(out, 'NA = <strong>' + NA.toFixed(2) + '</strong>, spot about <strong>' + (lam / 2 / NA).toFixed(2) + ' µm</strong> wide, sharp over a depth of about ' + (lam / NA / NA).toFixed(1) + ' µm.<br>' + (NA > 0.6 ? 'Steep light, small spot, little depth.' : NA < 0.3 ? 'Flat light, a long and thick waist.' : 'Make the lens wider or the focal length shorter for a smaller spot.'), 'Sum of the waves from ' + n + ' pillars (blue line on the left), in two dimensions. Brightness is shown compressed.');
    });
  });

  /* Figure: rings */
  mk('fig-mm6-rings', function (q) {
    fig(q, 'mm6-rings', { D: 20, f: 20 }, [['s', 'D', 'Diameter', 5, 60, 1, 'µm'], ['s', 'f', 'Focal length', 5, 60, 1, 'µm']], function (s, out) {
      var n = 56, h = two(s, 290, 'Phase of a lens from above and along a line', null, { x0: 0, x1: s.D / 2, y0: 0, y1: 360, yt: [0, 90, 180, 270, 360].map(function (v) { return [v, v + '°']; }), xl: 'distance from the middle, µm', yl: 'delay' }), o = h.A.o, L = Math.min(o.R - o.L + 20, o.B - o.T + 30), c = Math.floor(L / n * 2) / 2, x0 = (o.L + o.R) / 2 - n * c / 2 - 8, y0 = o.T - 6, lam = 0.55, ph = function (r) { var v = -360 * (Math.sqrt(r * r + s.f * s.f) - s.f) / lam; return ((v % 360) + 360) % 360; }; pic(h.svg, x0, y0, n, n, c, function (i, j) { var x = (i + 0.5 - n / 2) / n * s.D, y = (j + 0.5 - n / 2) / n * s.D, r = Math.hypot(x, y); return r > s.D / 2 ? h.c.surface : hsv(ph(r) / 360); }); var R = s.D / 2, tot = (Math.sqrt(R * R + s.f * s.f) - s.f) / lam, NA = Math.sin(Math.atan(R / s.f)), P = [], i, last = null; for (i = 0; i <= 2400; i++) { var r = R * i / 2400, v = ph(r); if (last !== null && v > last + 180) { pts(h.B, P, PURPLE, 1.8); P = []; } P.push([r, v]); last = v; } pts(h.B, P, PURPLE, 1.8);
      var out1 = lam / NA, pit = 0.25, num1 = Math.PI * R * R / pit / pit; say(out, '<strong>' + tot.toFixed(1) + ' rings</strong>. The outermost is ' + out1.toFixed(2) + ' µm wide and has room for ' + (out1 / pit).toFixed(1) + ' pillars.<br>This tiny lens needs ' + whole(num1) + ' pillars. One of 1 cm of the same spacing would need ' + (Math.PI * 25e6 / 0.0625 / 1e9).toFixed(1) + ' billion.', 'Light of 550 nm, one pillar every 0.25 µm. Colour: phase. If the rings get narrower than the picture can show, patterns appear that are not really there.');
    });
  });

  /* Figure: stars */
  mk('fig-mm6-stars', function (q) {
    fig(q, 'mm6-stars', { N: 50, l: 550, d: 60 }, [['s', 'N', 'Numerical aperture', 10, 95, 1, function (v) { return (v / 100).toFixed(2); }], ['s', 'l', 'Wavelength', 400, 700, 10, 'nm'], ['s', 'd', 'Distance of the points', 10, 200, 2, function (v) { return v * 10 + ' nm'; }]], function (s, out) {
      function J1(x) { var t = 0, i, n = 40; for (i = 0; i < n; i++) { var a = Math.PI * (i + 0.5) / n; t += Math.cos(a - x * Math.sin(a)); } return t / n; } var NA = s.N / 100, k = 2 * Math.PI / s.l * NA, T = [], i; for (i = 0; i <= 400; i++) { var x = i * 0.1; T.push(x < 0.01 ? 1 : Math.pow(2 * J1(x) / x, 2)); } var A = function (r) { var x = k * r * 10; return x >= 400 ? 0 : T[Math.floor(x)] + (T[Math.min(400, Math.floor(x) + 1)] - T[Math.floor(x)]) * (x % 1); }, d = s.d * 10, h = two(s, 260, 'Picture of two points and brightness along the line', null, { x0: -2000, x1: 2000, y0: 0, y1: 1.3, yt: [], xt: [[-1500, '−1500'], [0, '0'], [1500, '1500']], xl: 'nm', yl: 'brightness' }), o = h.A.o, nx = 60, ny = 40, c = Math.floor(Math.min((o.R - o.L + 20) / nx, 5) * 2) / 2, x0 = (o.L + o.R) / 2 - nx * c / 2 - 10, y0 = (o.T + o.B) / 2 - ny * c / 2 + 8, u = 4000 / nx; var g = function (x, y) { return A(Math.hypot(x - d / 2, y)) + A(Math.hypot(x + d / 2, y)); }, m = Math.max(g(0, 0), g(d / 2, 0)); pic(h.svg, x0, y0, nx, ny, c, function (i, j) { return glow(Math.pow(g((i + 0.5 - nx / 2) * u, (j + 0.5 - ny / 2) * u) / m, 0.7)); }); crv(h.B, function (x) { return A(Math.abs(x - d / 2)) / m; }, h.c.muted, 1.4, '4 4'); crv(h.B, function (x) { return A(Math.abs(x + d / 2)) / m; }, h.c.muted, 1.4, '4 4'); crv(h.B, function (x) { return g(x, 0) / m; }, RED, 2.8, null, 400); var R = 0.61 * s.l / NA;
      say(out, 'Smallest distance that can be separated: <strong>' + Math.round(R) + ' nm</strong>. The points are ' + d + ' nm apart.<br>' + (d >= R * 1.02 ? '<strong>Two points.</strong>' : d > R * 0.85 ? '<strong>Just at the limit.</strong>' : '<strong>One blob.</strong> Increase NA or take shorter waves.'), 'Ideal lens of any kind, glass or pillars. Dashed: each point alone.');
    });
  });

  quiz([
    ['What does every lens do?', 'It makes all ways to the focus take equally long', 'It makes light', 'It filters colours', 'It warms light', 'The light in the middle is held back.'],
    ['From where is the way to the focus longest?', 'From the edge', 'From the middle', 'The same from everywhere', 'From behind', 'By Pythagoras.'],
    ['What do the arrows in the building set show?', 'The phase of the light at the focus', 'The wind', 'The colour', 'The height', 'If they line up, it is bright.'],
    ['How does the brightness depend on the length of the chain of arrows?', 'With its square', 'Linearly', 'Not at all', 'With its root', 'Twice the length, four times the brightness.'],
    ['How wide is the spot of a good lens?', 'About λ/(2 NA)', 'Zero', 'As wide as the lens', 'One millimetre', 'That holds for glass and for pillars.'],
    ['What does a large NA mean?', 'Light comes in at steep angles', 'The lens is heavy', 'The lens is far away', 'It is dark', 'Small spot, little depth.'],
    ['Where are the rings of the pattern narrowest?', 'At the edge', 'In the middle', 'They are all the same', 'At the top', 'There the phase changes fastest.'],
    ['About how many pillars does a lens of 1 cm need?', 'More than a billion', 'A hundred', 'A million', 'Eleven', 'One every 250 nanometres in both directions.'],
    ['How are large flat lenses made?', 'By exposure through a mask, as with chips', 'By grinding', 'By hand', 'By casting only', 'All pillars at once.'],
    ['For what are metasurfaces used in telephones?', 'For measuring distance with infrared light', 'For the main camera', 'As a battery', 'As a loudspeaker', 'One colour only: there their weakness does not matter.']
  ]);
