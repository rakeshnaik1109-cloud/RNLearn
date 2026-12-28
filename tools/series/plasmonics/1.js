  var ERAS = [{ name: 'Craft', color: '#d97706' }, { name: 'Discovery', color: '#b91c1c' }, { name: 'Theory and measurement', color: '#7c3aed' }];
  var EVENTS = [
    { year: '4th c.', icon: '🏆', era: 0, sec: 1, title: 'The Lycurgus Cup', text: 'A Roman workshop makes a cup that is green outside and red in the light of a lamp.' },
    { year: '1600s', icon: '⛪', era: 0, sec: 1, title: 'Ruby glass', text: 'Glassmakers learn to colour glass a deep red with gold.' },
    { year: '1857', icon: '🧪', era: 1, sec: 3, title: 'Faraday’s gold', text: 'Michael Faraday shows that a red liquid contains gold in very fine particles.' },
    { year: '1903', icon: '🔬', era: 1, sec: 3, title: 'The ultramicroscope', text: 'Henry Siedentopf and Richard Zsigmondy see single particles as points of light.' },
    { year: '1908', icon: '🧮', era: 2, sec: 5, title: 'Mie’s sphere', text: 'Gustav Mie calculates the colours of small spheres from Maxwell’s equations.' },
    { year: '1951', icon: '🍋', era: 1, sec: 7, title: 'How the particles grow', text: 'John Turkevich, Peter Stevenson and James Hillier follow the birth of gold particles with an electron microscope.' },
    { year: '1972', icon: '📏', era: 2, sec: 5, title: 'Gold and silver measured', text: 'Peter Johnson and Robert Christy measure the optical constants that are still used today.' }
  ];
/* figures */
  /* Figure: a glass with particles */
  mk('fig-pl1-glass', function (q) {
    var k = 0, d = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl1-d', 'Diameter of the particles', 10, 160, 5, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var m = ['Au', 'Ag'][k], c = C(), pn = panes(q, 2, 300, [1, 1.5]), S = newSVG(w, q, pn.H, 'A glass with metal particles and what they absorb and scatter'), svg = S.svg, fs = S.fs, P = [], l, top = 0; for (l = 320; l <= 860; l += 5) { var g = mie(eps(m, l), d, l, 1.333); P.push([l, g.ext, g.sca, g.abs]); top = Math.max(top, g.ext); }
      function at(l, j) { var u = (l - 320) / 5, i = Math.min(P.length - 2, Math.floor(u)); return P[i][j] + (P[i + 1][j] - P[i][j]) * (u - i); }
      var pass = lit(function (l) { return Math.pow(10, -1.1 * at(l, 1) / top); }), side = lit(function (l) { return at(l, 2) / top * Math.pow(10, -0.4 * at(l, 1) / top); }, 'max'), sc = peak(function (l) { return at(l, 2); }, 400, 740, 5)[1] / top, B = pn.P[0], mid = B.x + B.w / 2, gw = Math.min(78, B.w / 4 - 4);
      [[mid - gw - 10, pass, 'against the light', 1], [mid + 10, side, 'from the side', Math.min(1, 0.12 + 1.3 * sc)]].forEach(function (a, i) { var x = a[0], y = 70, h = 130; if (i) shape(svg, [[x + 5, y + 14], [x + gw - 5, y + 14], [x + gw - 11, y + h - 3], [x + 11, y + h - 3]], { fill: '#0b0d12' }); shape(svg, [[x + 5, y + 14], [x + gw - 5, y + 14], [x + gw - 11, y + h - 3], [x + 11, y + h - 3]], { fill: a[1], 'fill-opacity': a[3] }); polyline(svg, [[x, y], [x + 9, y + h], [x + gw - 9, y + h], [x + gw, y]], { stroke: c.ink2, 'stroke-width': 2 }); txt(svg, x + gw / 2, y + h + 20, a[2], { size: fs(9.5), fill: c.ink2 }); });
      var o = ext(pn.P[1], { x0: 320, x1: 860, y0: 0, y1: top * 1.08, xl: 'wavelength (nm)', yl: 'light taken (times its shadow)' }), ax = plotAxes(svg, c, fs, ext(o, { ny: 4 })); rainbow(svg, ax, o); [[1, c.ink, 2.6], [3, RED, 1.8], [2, BLUE, 1.8]].forEach(function (a) { poly(svg, P.map(function (p) { return [p[0], p[a[0]]]; }), ax.X, ax.Y, { stroke: a[1], 'stroke-width': a[2] }); }); vleg(svg, [[c.ink, 'together'], [RED, 'absorbed'], [BLUE, 'scattered']], o.R - 88, o.T + 8, fs, c.ink2);
      var pk = peak(function (l) { return at(l, 1); }, 330, 850, 5), f = at(pk[0], 2) / pk[1]; out.innerHTML = '<strong>' + ['Gold', 'Silver'][k] + ', ' + d + ' nm.</strong> The strongest colour taken is <strong>' + pk[0] + ' nm</strong>. There the particle removes ' + num(pk[1], 1) + ' times as much light as falls on its cross-section, and ' + Math.round(100 * f) + '% of it is scattered. ' + (f < 0.05 ? 'Almost everything becomes heat. From the side the glass is dark.' : f < 0.5 ? 'Seen from the side, the glass now glows in a colour of its own.' : 'The particle now scatters more than it swallows. The two colours differ clearly, as in the Roman cup.') + NOTE + 'Mie’s solution for spheres in water with the constants of Johnson and Christy. The amount of metal is chosen so that every glass takes the same share at its strongest colour.</span>';
    }
    live(draw);
  });

  /* Figure: the swinging cloud */
  mk('fig-pl1-swing', function (q) {
    var k = 0, l = 530, ph = 50, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; l = i ? 390 : 530; setR(ctr, 'pl1-l', l); draw(); }); sld(ctr, 'pl1-l', 'Colour of the light', 340, 800, 5, l, 'nm', function (x) { l = x; draw(); }); sld(ctr, 'pl1-ph', 'Moment of the swing', 0, 360, 10, ph, '°', function (x) { ph = x; draw(); }); var out = readout(q);
    function pol(l) { var e = eps(['Au', 'Ag'][k], l), em = 1.777; return cdiv(csub(e, [em, 0]), cadd(e, [2 * em, 0])); }
    function draw() {
      set(k); setVal(ctr, 'pl1-l', l + ' nm'); var c = C(), pn = panes(q, 2, 300, [1, 1.1]), S = newSVG(w, q, pn.H, 'A metal particle with its electron cloud and the field around it'), svg = S.svg, fs = S.fs, B = pn.P[0], s = Math.min(270, B.w - 16), x0 = B.x + (B.w - s) / 2, y0 = B.y + 14, a = pol(l), n = 90, mx = k ? 22 : 5;
      raster(svg, x0, y0, s, s, n, n, function (i, j) { var x = (i + 0.5) / n * 6 - 3, y = (j + 0.5) / n * 6 - 3, r2 = x * x + y * y, r = Math.sqrt(r2), v; if (r < 1) v = cabs(cdiv([3 * 1.777, 0], cadd(eps(['Au', 'Ag'][k], l), [2 * 1.777, 0]))); else { var u = 1 / (r2 * r), ex = [1 + u * (3 * x * x / r2 - 1) * a[0], u * (3 * x * x / r2 - 1) * a[1]], ey = cscl(a, u * 3 * x * y / r2); v = Math.sqrt(cabs2(ex) + cabs2(ey)); } return fire(Math.sqrt(v / mx)); });
      var cx = x0 + s / 2, cy = y0 + s / 2, R = s / 6, p = rad(ph), dx = (a[0] * Math.cos(p) + a[1] * Math.sin(p)) * (k ? 1.3 : 5), sh = Math.max(-16, Math.min(16, dx)); dot(svg, cx, cy, R, 'rgba(239,68,68,.55)', '#fecaca'); dot(svg, cx - sh, cy, R, 'rgba(59,130,246,.6)', '#bfdbfe'); if (Math.abs(sh) > 2.5) { txt(svg, cx + (sh > 0 ? 1 : -1) * (R + 9), cy + 6, '+', { size: 18, weight: 700, fill: '#fff' }); txt(svg, cx - (sh > 0 ? 1 : -1) * (R + 13), cy + 6, '−', { size: 18, weight: 700, fill: '#fff' }); }
      var F = Math.cos(p); if (Math.abs(F) > 0.05) arrow(svg, cx - 30 * F, y0 + s - 16, cx + 30 * F, y0 + s - 16, '#fff', 2.2); txt(svg, cx + 42, y0 + s - 12, 'light', { size: fs(9), fill: '#fff', anchor: 'start' });
      function side(l) { var a = pol(l); return cabs([1 + 2 * a[0], 2 * a[1]]); } var o = ext(pn.P[1], { x0: 340, x1: 800, y0: 0, y1: k ? 30 : 7, xl: 'wavelength (nm)', yl: 'field at the poles' }), ax = plotAxes(svg, c, fs, o); rainbow(svg, ax, o); fplot(svg, ax, o, side, { stroke: k ? SILVER : GOLD, 'stroke-width': 2.8 }, 200); dot(svg, ax.X(l), ax.Y(side(l)), 6, k ? SILVER : GOLD, c.surface); var pk = peak(side, 340, 800), pa = peak(function (x) { return pol(x)[1] / x; }, 345, 800), arg = deg(Math.atan2(a[1], a[0])); if (arg < 0) arg += 360;
      out.innerHTML = 'At the poles of the particle the field is <strong>' + num(side(l), 1) + ' times</strong> as strong as in the light that comes in. ' + (l >= pa[0] - 6 && l <= pk[0] + 6 ? 'This is the resonance: the cloud keeps the beat of the light and swings widest.' : l < pa[0] ? 'The light swings too fast for the cloud.' : 'The light swings too slowly. The cloud follows it easily, but without building up.') + ' Most light is absorbed at ' + pa[0] + ' nm, and the field is strongest at ' + pk[0] + ' nm.' + NOTE + 'A sphere much smaller than the wavelength, in water. Blue: the electrons, red: the atoms. The shift is drawn hugely enlarged. In truth it is far smaller than an atom. The cloud lags ' + Math.round(arg) + '° behind the light.</span>';
    }
    live(draw);
  });

  /* Figure: the surroundings */
  mk('fig-pl1-env', function (q) {
    var k = 0, n = 1.33, d = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl1-n', 'Refractive index around it', 1, 2, 0.01, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); setVal(ctr, 'pl1-n', num(n, 2)); var m = ['Au', 'Ag'][k], c = C(), S = newSVG(w, q, 300, 'Spectrum of a particle in different surroundings'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 18, B: 256, x0: 330, x1: 760, y0: 0, y1: k ? 26 : 6, xl: 'wavelength (nm)', yl: 'light taken (times its shadow)' }, S.W, 700, 54), ax = plotAxes(svg, c, fs, o); rainbow(svg, ax, o); function f(nn) { return function (l) { return mie(eps(m, l), d, l, nn).ext; }; }
      [[1, 'air'], [1.333, 'water'], [1.5, 'glass']].forEach(function (a) { fplot(svg, ax, o, f(a[0]), { stroke: c.faint, 'stroke-width': 1.3 }, 150); }); fplot(svg, ax, o, f(n), { stroke: k ? SILVER : GOLD, 'stroke-width': 3 }, 210); var pk = peak(f(n), 335, 755), p0 = peak(f(1.333), 335, 755); vline(svg, ax, o, pk[0], c.muted); dot(svg, ax.X(pk[0]), ax.Y(Math.min(o.y1, pk[1])), 6, k ? SILVER : GOLD, c.surface);
      var sw = o.R - 40; box(svg, sw, o.T + 6, 34, 34, lit(function (l) { return Math.pow(10, -1.1 * f(n)(l) / pk[1]); }), 1, c.muted); txt(svg, sw + 17, o.T + 53, 'colour', { size: fs(9), fill: c.ink2 });
      var near = n < 1.02 ? 'air' : Math.abs(n - 1.33) < 0.015 ? 'water' : Math.abs(n - 1.36) < 0.011 ? 'alcohol' : Math.abs(n - 1.5) < 0.03 ? 'glass' : n > 1.72 && n < 1.8 ? 'heavy glass or sapphire' : ''; out.innerHTML = 'With a refractive index of <strong>' + num(n, 2) + '</strong>' + (near ? ' (like ' + near + ')' : '') + ' the peak lies at <strong>' + pk[0] + ' nm</strong>, ' + (pk[0] === p0[0] ? 'where it is in water.' : Math.abs(pk[0] - p0[0]) + ' nm ' + (pk[0] > p0[0] ? 'above' : 'below') + ' the one in water.') + ' ' + (k ? 'Silver reacts more strongly than gold, and its peak is sharper.' : 'Gold shifts only a little at first, because in the blue its own absorption blurs everything.') + NOTE + 'A sphere of 30 nm. Thin grey lines: air, water and glass.</span>';
    }
    live(draw);
  });

  /* Figure: how much gold */
  mk('fig-pl1-amount', function (q) {
    var L = 1.7, D = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'pl1-c', 'Gold per litre', 0, 3, 0.05, L, '', function (x) { L = x; draw(); }); sld(ctr, 'pl1-h', 'Depth of the glass', 1, 20, 1, D, 'cm', function (x) { D = x; draw(); }); var out = readout(q), T = null;
    function draw() {
      var mg = Math.pow(10, L), t = mg * 1e-6 * D / 19.32 * 1e7, c = C(), d = 20, l; setVal(ctr, 'pl1-c', p2(mg) + ' mg'); if (!T) { T = []; for (l = 380; l <= 760; l += 2) T[l] = mie(eps('Au', l), d, l, 1.333).ext; }
      // optical depth = particles per area × area × efficiency = 1.5 (film thickness / diameter) × efficiency
      function tau(l) { return 1.5 * t / d * T[l]; } var S = newSVG(w, q, 290, 'Water with a little gold, and the same gold as a leaf'), svg = S.svg, fs = S.fs, W = S.W, cw = Math.min(150, W / 2 - 50), x1 = W / 2 - cw - 24, x2 = W / 2 + 24, col = lit(function (l) { return Math.exp(-tau(l)); }), leaf = lit(function (l) { return stack([[1, 0], eps('Au', l), [1, 0]], [t], l, 0).T; }), y = 40, h = 180;
      box(svg, x1, y, cw, h, '#ffffff', 1, c.muted); box(svg, x1, y, cw, h, col, 1, c.ink2); txt(svg, x1 + cw / 2, y - 12, 'as particles of 20 nm', { size: fs(10), fill: c.ink2 }); box(svg, x2, y, cw, h, leaf, 1, c.ink2); txt(svg, x2 + cw / 2, y - 12, 'as a leaf', { size: fs(10), fill: c.ink2 }); txt(svg, x1 + cw / 2, y + h + 20, D + ' cm of water', { size: fs(10), fill: c.muted }); txt(svg, x2 + cw / 2, y + h + 20, t < 0.3 ? 'less than one layer of atoms' : p2(t) + ' nm thick', { size: fs(10), fill: c.muted });
      var N = mg * 1e-3 / 19.32 / 1000 / (Math.PI / 6 * Math.pow(20e-7, 3)), v = Math.exp(-tau(520)); out.innerHTML = '<strong>' + p2(mg) + ' mg</strong> of gold in a litre. That is about ' + sci(N * 1, 2) + ' particles in every millilitre. Of the green light <strong>' + (v < 0.001 ? 'practically nothing' : p2(100 * v) + '%') + '</strong> gets through ' + D + ' cm. ' + (mg < 5 ? 'Already a few milligrams tint the water visibly pink.' : mg > 300 ? 'So dark that one can hardly see through.' : 'A clear ruby red.') + ' The same gold as a leaf would be ' + (t < 0.3 ? 'thinner than an atom.' : p2(t) + ' nm thick' + (t > 15 ? ', and light shining through it is greenish to blue.' : '.')) + NOTE + 'Both squares show the colour in transmitted white light. ' + (t < 10 ? 'So thin a film would not hang together in reality. ' : '') + 'The same metal, the same quantity: only the form is different.</span>';
    }
    live(draw);
  });

  quiz([
    ['What colour is finely divided gold in water?', 'Red', 'Yellow', 'Green', 'Black', 'Because the green light is taken out.'],
    ['What is a plasmon?', 'A common swinging of the free electrons', 'A new kind of atom', 'A dye', 'A particle of light', 'Light sets it going.'],
    ['What makes the electron cloud swing back?', 'The attraction of the atoms left bare', 'Gravity', 'Friction', 'A magnet', 'It acts like a spring.'],
    ['How did Faraday notice that there were particles in the red liquid?', 'A beam of light was visible from the side', 'He saw them under the microscope', 'They settled at once', 'They conducted electricity', 'Like a sunbeam in dusty air.'],
    ['What does Mie’s theory describe?', 'How a sphere scatters and absorbs light', 'How gold is melted', 'How glass is blown', 'How electrons are split', 'Exactly, for any size.'],
    ['What do very small gold particles mainly do with light?', 'They absorb it', 'They scatter it', 'They amplify it', 'Nothing', 'Only large ones scatter strongly.'],
    ['What happens when a particle goes from water into glass?', 'Its colour shifts towards red', 'It becomes colourless', 'It turns blue', 'It dissolves', 'The spring becomes softer.'],
    ['What colour does silver give to glass?', 'Yellow', 'Blue', 'Red', 'Green', 'Its resonance is in the violet.'],
    ['When does a small sphere resonate?', 'When the metal’s permittivity is minus two times that of the surroundings', 'When it is exactly one wavelength across', 'When it is heated', 'When it is magnetic', 'The size does not matter as long as it is small.'],
    ['How can a particle take more light than falls on it?', 'Its field bends the light towards it', 'It makes light itself', 'It rotates', 'It is transparent', 'At resonance its reach exceeds its body.']
  ]);
