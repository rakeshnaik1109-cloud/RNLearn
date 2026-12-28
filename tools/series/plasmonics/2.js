  var ERAS = [{ name: 'Free electrons', color: '#b91c1c' }, { name: 'Experiment', color: '#d97706' }, { name: 'Quantum theory', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1857', icon: '🍃', era: 1, sec: 6, title: 'Green gold leaf', text: 'Michael Faraday holds gold leaf against the light and describes its green colour.' },
    { year: '1900', icon: '🎱', era: 0, sec: 1, title: 'A gas of electrons', text: 'Paul Drude pictures a metal as a box full of free electrons.' },
    { year: '1933', icon: '🔦', era: 1, sec: 1, title: 'Transparent metals', text: 'Robert W. Wood finds that thin films of sodium and potassium let ultraviolet light through. Clarence Zener explains why.' },
    { year: '1952', icon: '🌊', era: 2, sec: 3, title: 'The swinging sea', text: 'David Pines and David Bohm describe how all electrons move together, in fixed portions.' },
    { year: '1956', icon: '🏷️', era: 2, sec: 3, title: 'The plasmon', text: 'David Pines sums up what is known of energy losses in solids and uses the word plasmon.' },
    { year: '1972', icon: '📏', era: 1, sec: 4, title: 'Exact tables', text: 'Peter Johnson and Robert Christy measure copper, silver and gold.' },
    { year: '1988', icon: '🏅', era: 2, sec: 5, title: 'Relativity and gold', text: 'Pekka Pyykkö reviews how relativity shapes the chemistry of heavy atoms.' }
  ];
/* figures */
  /* Figure: Drude metal */
  mk('fig-pl2-drude', function (q) {
    var PR = [['Aluminium', 15, 0.6], ['Sodium', 5.9, 0.1], ['Indium tin oxide', 0.9, 0.1], ['Own choice', 3.2, 0.1]], k = 1, Ep = 5.9, g = 0.1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, PR.map(function (a) { return a[0]; }), function (i) { k = i; Ep = PR[i][1]; g = PR[i][2]; setR(ctr, 'pl2-p', Ep); setR(ctr, 'pl2-g', g); draw(); }); sld(ctr, 'pl2-p', 'Plasma energy', 0.5, 16, 0.1, Ep, 'eV', function (x) { Ep = x; k = 3; draw(); }); sld(ctr, 'pl2-g', 'Loss through collisions', 0, 1, 0.02, g, 'eV', function (x) { g = x; k = 3; draw(); }); var out = readout(q);
    function draw() {
      set(k); setVal(ctr, 'pl2-p', num(Ep, 1) + ' eV'); setVal(ctr, 'pl2-g', num(g, 2) + ' eV'); var c = C(), S = newSVG(w, q, 320, 'Share of light thrown back by a metal, by photon energy'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 44, B: 276, x0: 0, x1: 16, y0: 0, y1: 100, xl: 'energy of the photon (eV)', yl: 'thrown back (%)' }, S.W, 760, 54), xi = Ep < 3 ? 6 : 16; o.x1 = xi; var ax = plotAxes(svg, c, fs, o), l;
      function R(E) { if (E <= 0) return 100; var e = csub([k === 2 ? 3.9 : 1, 0], cdiv([Ep * Ep * (k === 2 ? 3.9 : 1), 0], [E * E, g * E])), n = csqrt(e), r = cdiv(csub(n, [1, 0]), cadd(n, [1, 0])); return 100 * cabs2(r); }
      for (l = 400; l < 700; l += 5) box(svg, ax.X(1239.84 / (l + 5)), o.T, ax.X(1239.84 / l) - ax.X(1239.84 / (l + 5)) + 0.4, o.B - o.T, wave(l), 0.55); txt(svg, ax.X(2.3), o.T - 8, 'visible', { size: fs(9), fill: c.muted }); if (Ep <= xi) { vline(svg, ax, o, Ep, c.ink2); txt(svg, ax.X(Ep) + (ax.X(Ep) > o.R - 90 ? -6 : 6), o.T + 14, 'plasma energy', { size: fs(9.5), fill: c.ink2, anchor: ax.X(Ep) > o.R - 90 ? 'end' : 'start' }); } fplot(svg, ax, o, R, { stroke: RED, 'stroke-width': 3 }, 500);
      var a = R(1.8), b = R(2.3), d = R(2.9), sw = lit(function (l) { return R(1239.84 / l) / 100; }); box(svg, o.R - 54, 8, 54, 24, sw, 1, c.muted); txt(svg, o.R - 60, 25, 'its mirror', { size: fs(9.5), fill: c.ink2, anchor: 'end' }); var lam = 1239.84 / Ep;
      out.innerHTML = 'It lets light through above ' + num(Ep, 1) + ' eV, that is for waves shorter than <strong>' + Math.round(lam) + ' nm</strong> (' + (lam > 780 ? 'infrared' : lam > 390 ? 'visible' : 'ultraviolet') + '). In red, green and blue it throws back ' + Math.round(a) + ', ' + Math.round(b) + ' and ' + Math.round(d) + '%. ' + (Math.min(a, b, d) > 75 ? 'To the eye it is <strong>a mirror</strong>.' : Math.max(a, b, d) < 40 ? 'To the eye it is <strong>transparent</strong>, but in the infrared it is a mirror.' : 'Its limit lies in the visible, so it is <strong>coloured</strong>.') + (g > 0.5 ? ' Many collisions blur the edge.' : '') + NOTE + 'Drude’s model of free electrons only. Real aluminium shows an additional dip near 1.5 eV.</span>';
    }
    live(draw);
  });

  /* Figure: permittivity of gold and silver */
  mk('fig-pl2-number', function (q) {
    var k = 0, l = 520, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl2-l', 'Wavelength', 310, 900, 5, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q);
    function cross(m, v) { var x; for (x = 310; x < 900; x++) if (eps(m, x)[0] > v && eps(m, x + 1)[0] <= v) return x; return 0; }
    function draw() {
      set(k); var m = ['Au', 'Ag'][k], c = C(), S = newSVG(w, q, 320, 'Permittivity of gold and silver by wavelength'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 16, B: 276, x0: 310, x1: 900, y0: -40, y1: 10, xl: 'wavelength (nm)', yl: 'permittivity' }, S.W, 760, 54), ax = plotAxes(svg, c, fs, o), e = eps(m, l), s1 = cross(m, -1.777), s2 = cross(m, -3.554), col = k ? SILVER : GOLD; rainbow(svg, ax, o);
      [['Au', 0], ['Ag', 1]].forEach(function (a) { fplot(svg, ax, o, function (x) { return eps(a[0], x)[0]; }, { stroke: a[1] ? SILVER : GOLD, 'stroke-width': a[1] === k ? 3 : 1 }); fplot(svg, ax, o, function (x) { return eps(a[0], x)[1]; }, { stroke: a[1] ? SILVER : GOLD, 'stroke-width': a[1] === k ? 1.8 : 0.8, 'stroke-dasharray': '5 4' }); });
      [[s1, -1.777, 'flat surface'], [s2, -3.554, 'small sphere']].forEach(function (a, i) { if (!a[0]) return; dot(svg, ax.X(a[0]), ax.Y(a[1]), 5, c.surface, c.ink); var y = ax.Y(-22 - 6 * i); line(svg, ax.X(a[0]), ax.Y(a[1]) + 6, ax.X(a[0]), y - 12, c.faint, 1); txt(svg, ax.X(a[0]) + (k ? -2 : -4), y, a[2], { size: fs(9.5), fill: c.ink2, anchor: k ? 'start' : i ? 'middle' : 'middle' }); }); if (e[0] > -40) dot(svg, ax.X(l), ax.Y(e[0]), 6, col, c.surface); vleg(svg, [[col, 'response'], [col, 'loss', '5 4']], o.R - 90, o.T + 60, fs, c.ink2);
      out.innerHTML = '<strong>' + ['Gold', 'Silver'][k] + ' at ' + l + ' nm:</strong> response <strong>' + num(e[0], 1) + '</strong>, loss ' + num(e[1], 1) + '. ' + (e[0] > 0 ? 'Positive: here the metal behaves like a dark glass, and there are no plasmons.' : 'Negative: here plasmons are possible. Their quality is <strong>' + num(-e[0] / e[1], 1) + '</strong> (response divided by loss)' + (-e[0] / e[1] < 3 ? ', which is poor.' : -e[0] / e[1] > 15 ? ', which is excellent.' : '.')) + ' In water a small sphere resonates at ' + s2 + ' nm.' + NOTE + 'Measured by Johnson and Christy. The marks are for water: a flat surface needs −1.8, a small sphere −3.6.</span>';
    }
    live(draw);
  });

  /* Figure: mirror and leaf */
  mk('fig-pl2-leaf', function (q) {
    var k = 0, t = 90, b = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl2-t', 'Thickness', 5, 200, 5, t, 'nm', function (x) { t = x; draw(); }); sld(ctr, 'pl2-b', 'Reflections', 1, 10, 1, b, '', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var m = ['Au', 'Ag'][k], c = C(), pn = panes(q, 2, 290, [1, 1.5]), S = newSVG(w, q, pn.H, 'Reflected and transmitted light of a metal film'), svg = S.svg, fs = S.fs, P = [], l, i; for (l = 380; l <= 900; l += 5) { var g = stack([[1, 0], eps(m, l), [1, 0]], [t], l, 0); P.push([l, g.R, g.T]); } function at(l, j) { var u = (l - 380) / 5, i = Math.min(P.length - 2, Math.floor(u)); return P[i][j] + (P[i + 1][j] - P[i][j]) * (u - i); }
      var rc = lit(function (l) { return Math.pow(at(l, 1), b); }), tr = lit(function (l) { return at(l, 2); }), tb = lit(function (l) { return at(l, 2); }, 'max'), B = pn.P[0], x = B.x + B.w / 2, dark = peak(function (l) { return at(l, 2); }, 400, 700, 5)[1];
      var a = Math.min(84, B.w / 3.4); [[x - a - 8, rc, 'mirror'], [x + 8, tb, 'against light']].forEach(function (z, i) { box(svg, z[0], 60, a, a * 1.3, z[1], 1, c.muted); txt(svg, z[0] + a / 2, 60 + a * 1.3 + 18, z[2], { size: fs(9.5), fill: c.ink2 }); }); box(svg, x + 8, 60 + a * 1.3 + 28, a, 14, tr, 1, c.muted); txt(svg, x + 8 + a / 2, 60 + a * 1.3 + 58, 'true brightness', { size: fs(8.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 380, x1: 900, y0: 0, y1: 100, xl: 'wavelength (nm)', yl: 'share of the light (%)' }), ax = plotAxes(svg, c, fs, ext(o, { ny: 5 })); rainbow(svg, ax, o); poly(svg, P.map(function (p) { return [p[0], 100 * Math.pow(p[1], b)]; }), ax.X, ax.Y, { stroke: k ? SILVER : GOLD, 'stroke-width': 3 }); poly(svg, P.map(function (p) { return [p[0], 100 * p[2]]; }), ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 2.2 }); legend(svg, [[k ? SILVER : GOLD, 'thrown back'], [GREEN, 'let through']], o.R - 158, o.T + 120, fs, c);
      var pt = peak(function (l) { return at(l, 2); }, 400, 750, 5); out.innerHTML = 'A film of <strong>' + t + ' nm</strong>, about ' + Math.round(t / 0.236) + ' layers of atoms. At best it lets through <strong>' + p2(100 * pt[1]) + '%</strong>, at ' + pt[0] + ' nm. ' + (k === 0 && t >= 40 ? 'Against the light the gold looks <strong>green to blue-green</strong>.' : k === 0 ? 'So thin a film is a half-transparent mirror.' : 'Silver lets violet through best, because it is a poorer mirror there.') + (b > 1 ? ' After ' + b + ' reflections ' + (k ? 'silver has turned slightly yellowish.' : 'the gold glows a deep orange.') : '') + NOTE + 'Calculated for a smooth film in air. The middle patch is brightened so that its colour can be seen. Below it, the true brightness.</span>';
    }
    live(draw);
  });

  /* Figure: skin depth */
  mk('fig-pl2-skin', function (q) {
    var k = 0, l = 633, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl2-s', 'Wavelength', 380, 1600, 10, l, 'nm', function (x) { l = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); setVal(ctr, 'pl2-s', l + ' nm'); var c = C(), S = newSVG(w, q, 300, 'Field of light entering a metal'), svg = S.svg, fs = S.fs, o = wide({ L: 40, R: S.W - 14, T: 16, B: 256, x0: -500, x1: 250, y0: -2.2, y1: 2.2, xl: 'depth (nm)', yl: 'field' }, S.W, 800, 40), ax, n = csqrt(eps(['Au', 'Ag'][k], l)), k0 = 2 * Math.PI / l, r = cdiv(csub([1, 0], n), cadd([1, 0], n)), t = cdiv([2, 0], cadd([1, 0], n)), d = 1 / (k0 * n[1]);
      box(svg, o.L + (o.R - o.L) * 500 / 750, o.T, (o.R - o.L) * 250 / 750, o.B - o.T, k ? '#94a3b8' : '#eab308', 0.3); ax = plotAxes(svg, c, fs, ext(o, { yt: [] })); var ph; for (ph = 0; ph < 8; ph++) { var z = cexp([0, -ph * Math.PI / 4]); fplot(svg, ax, o, function (x) { var v = x < 0 ? cadd(cexp([0, k0 * x]), cmul(r, cexp([0, -k0 * x]))) : cmul(t, cexp(cmul([0, k0 * x], n))); return cmul(v, z)[0]; }, { stroke: ph ? c.faint : (l < 750 ? wave(l) : RED), 'stroke-width': ph ? 0.8 : 2.8 }, 300); } line(svg, ax.X(d), o.T, ax.X(d), o.B, c.ink, 1.5, '4 3'); txt(svg, ax.X(d) + 6, o.T + 14, p2(d) + ' nm', { size: fs(10), weight: 700, anchor: 'start' }); txt(svg, ax.X(-250), o.T + 12, 'air', { size: fs(10), fill: c.ink2 }); txt(svg, ax.X(190), o.B - 10, 'metal', { size: fs(10), fill: c.ink2 });
      var E = eps(['Au', 'Ag'][k], l)[0]; out.innerHTML = 'After <strong>' + p2(d) + ' nm</strong> the field has fallen to about a third, after ' + p2(3 * d) + ' nm to a twentieth. Outside, the wave is ' + l + ' nm long. ' + (E > -2 ? 'Here the metal is a poor one: it swallows the light instead of throwing it back.' : 'In front of the metal the light that comes and the light that returns form a <strong>standing wave</strong>, with a node close to the surface.') + NOTE + 'Thin lines: the same wave at eight moments. Light falling straight on, calculated with measured constants.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why do metals shine?', 'Their free electrons keep up with the light and throw it back', 'They are always polished', 'They glow by themselves', 'They are cold', 'As long as the light swings slowly enough.'],
    ['What does the plasma frequency depend on?', 'How densely the electrons are packed', 'The colour of the metal', 'The size of the piece', 'The weather', 'The denser, the higher.'],
    ['What happens to light above the plasma frequency?', 'It passes through the metal', 'It is thrown back', 'It turns red', 'It stops', 'The electrons are too sluggish.'],
    ['What did Wood observe?', 'Films of sodium let ultraviolet light through', 'Gold becomes liquid', 'Silver glows in the dark', 'Copper is magnetic', 'To the eye they were mirrors.'],
    ['What is special about the permittivity of a metal in visible light?', 'It is negative', 'It is exactly one', 'It is infinite', 'It does not exist', 'The electrons move against the push.'],
    ['Why is gold yellow?', 'Bound electrons swallow blue light', 'It contains sulphur', 'Its free electrons are yellow', 'It is always warm', 'And that is a consequence of relativity.'],
    ['What colour is gold leaf against the light?', 'Greenish', 'Red', 'Violet', 'Black', 'Red is thrown back, blue swallowed.'],
    ['How deep does visible light get into silver?', 'A few tens of nanometres', 'A few millimetres', 'A micrometre', 'Not at all', 'This is the skin depth.'],
    ['Which metal loses least in visible light?', 'Silver', 'Iron', 'Lead', 'Gold', 'But it tarnishes.'],
    ['Why do short radio waves travel around the globe?', 'The thin sea of electrons in the upper atmosphere throws them back', 'The sea guides them', 'They follow the magnetic field', 'They are heavy', 'FM radio swings too fast for that.']
  ]);
