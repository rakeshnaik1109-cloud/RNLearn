  var ERAS = [{ name: 'Theory', color: '#7c3aed' }, { name: 'Making', color: '#d97706' }, { name: 'Measuring and using', color: '#0d9488' }];
  var EVENTS = [
    { year: '1912', icon: '🥚', era: 0, sec: 1, title: 'Stretched particles', text: 'Richard Gans extends Mie’s calculation to elongated particles.' },
    { year: '1998', icon: '🥎', era: 1, sec: 4, title: 'Nanoshells', text: 'Steven Oldenburg, Naomi Halas and colleagues cover glass balls with gold and tune their colour.' },
    { year: '1999', icon: '⏱️', era: 2, sec: 5, title: 'Size and damping', text: 'Stephan Link and Mostafa El-Sayed sum up how colour, width and decay depend on size and shape.' },
    { year: '2001', icon: '🥢', era: 1, sec: 3, title: 'Rods from seeds', text: 'Nikhil Jana, Latha Gearheart and Catherine Murphy grow long gold rods in a soap solution.' },
    { year: '2002', icon: '🔔', era: 2, sec: 6, title: 'Rods ring longer', text: 'Carsten Sönnichsen and colleagues measure single rods and find much less damping than in spheres.' },
    { year: '2003', icon: '🧬', era: 0, sec: 4, title: 'Molecules of plasmons', text: 'Emil Prodan and colleagues explain complicated particles by the mixing of simple plasmons.' },
    { year: '2006', icon: '🎯', era: 2, sec: 7, title: 'Rods against cancer cells', text: 'Xiaohua Huang and colleagues destroy cancer cells in a dish with gold rods and a red laser.' }
  ];
/* figures */
  // polarisability per volume (times 1/4π·3) of a stretched ellipsoid with ratio r, along (1) or across (0) its axis
  function shapeL(r) { if (r < 1.001) return 1 / 3; var e = Math.sqrt(1 - 1 / r / r); return (1 - e * e) / e / e * (Math.log((1 + e) / (1 - e)) / 2 / e - 1); }
  function ell(e, em, L) { return cdiv(csub(e, [em, 0]), cadd([em, 0], cscl(csub(e, [em, 0]), L))); }

  /* Figure: rod */
  mk('fig-pl3-rod', function (q) {
    var r = 3, a = 45, k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl3-r', 'Length to width', 1, 6, 0.1, r, '', function (x) { r = x; draw(); }); sld(ctr, 'pl3-a', 'Direction of the light’s field', 0, 90, 5, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); setVal(ctr, 'pl3-r', num(r, 1)); var m = ['Au', 'Ag'][k], c = C(), pn = panes(q, 2, 290, [1, 1.7]), S = newSVG(w, q, pn.H, 'A metal rod and its spectrum'), svg = S.svg, fs = S.fs, L1 = shapeL(r), L2 = (1 - L1) / 2, co = Math.pow(Math.cos(rad(a)), 2);
      function lon(l) { return ell(eps(m, l), 1.777, L1)[1] * 500 / l; } function tra(l) { return ell(eps(m, l), 1.777, L2)[1] * 500 / l; } function f(l) { return co * lon(l) + (1 - co) * tra(l); }
      var o = ext(pn.P[1], { x0: 330, x1: 1100, y0: 0, xl: 'wavelength (nm)', yl: 'absorption' }), pk = peak(lon, 350, 1100, 2), pt = peak(tra, 345, 700, 2), top = peak(f, 335, 1100, 5)[1]; o.y1 = Math.max(k ? 20 : 8, top * 1.1); var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(330, 1100, 6), yt: [] })); rainbow(svg, ax, o); fplot(svg, ax, o, function (l) { return co * lon(l); }, { stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, 300); fplot(svg, ax, o, function (l) { return (1 - co) * tra(l); }, { stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, 300); fplot(svg, ax, o, f, { stroke: k ? SILVER : GOLD, 'stroke-width': 3 }, 390); vleg(svg, [[RED, 'along', '5 4'], [BLUE, 'across', '5 4']], o.R - 76, o.T + 8, fs, c.ink2);
      var B = pn.P[0], cx = B.x + B.w / 2, cy = 120, wd = 26, ln = Math.min(wd * r, B.w - 40), col = lit(function (l) { return Math.pow(10, -1.1 * f(l) / top); }); el('ellipse', { cx: cx, cy: cy, rx: ln / 2, ry: ln / 2 / r, fill: k ? '#94a3b8' : '#eab308', stroke: c.ink2 }, svg); var ux = 46 * Math.cos(rad(a)), uy = 46 * Math.sin(rad(a)); arrow(svg, cx, cy, cx + ux, cy - uy, RED, 2.4); arrow(svg, cx, cy, cx - ux, cy + uy, RED, 2.4); txt(svg, cx, 50, 'field of the light', { size: fs(9.5), fill: RED }); box(svg, cx - 34, 190, 68, 34, col, 1, c.muted); txt(svg, cx, 242, 'colour of a solution', { size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'A rod <strong>' + num(r, 1) + ' times</strong> as long as wide. Along it the electrons resonate at <strong>' + Math.round(pk[0]) + ' nm</strong>' + (pk[0] > 760 ? ' (infrared)' : '') + ', across it at ' + Math.round(pt[0]) + ' nm. ' + (r < 1.05 ? 'It is still a sphere, and both are equal.' : a <= 20 ? 'The light excites almost only the long swing.' : a >= 70 ? 'The light excites almost only the short swing.' : 'The light excites both.') + ' At its long resonance the rod takes <strong>' + num(pk[1] / peak(function (l) { return ell(eps(m, l), 1.777, 1 / 3)[1] * 500 / l; }, 350, 700, 2)[1], 1) + ' times</strong> as much light as the same amount of metal in spheres.' + NOTE + 'A small ellipsoid in water after Gans, with measured constants. All rods point the same way.</span>';
    }
    live(draw);
  });

  /* Figure: shell */
  mk('fig-pl3-shell', function (q) {
    var s = 10, R = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'pl3-s', 'Thickness of the skin', 2, 40, 1, s, 'nm', function (x) { s = x; draw(); }); sld(ctr, 'pl3-c', 'Radius of the glass core', 10, 60, 1, R, 'nm', function (x) { R = x; draw(); }); var out = readout(q);
    function alp(e, x, em) { var ec = 2.1, f = x * x * x, a = csub(e, [em, 0]), b = cadd([ec, 0], cscl(e, 2)), p = cscl(csub([ec, 0], e), f), u = cadd(cmul(a, b), cmul(p, cadd([em, 0], cscl(e, 2)))), d = cadd(cmul(b, cadd(e, [2 * em, 0])), cmul(cscl(csub(e, [em, 0]), 2 * f), csub([ec, 0], e))); return cdiv(u, d); }
    function draw() {
      var x = R / (R + s), em = 1.777, c = C(), pn = panes(q, 2, 290, [1, 1.7]), S = newSVG(w, q, pn.H, 'A gold shell on a glass core and its spectrum'), svg = S.svg, fs = S.fs, o = ext(pn.P[1], { x0: 400, x1: 1400, y0: 0, xl: 'wavelength (nm)', yl: 'absorption' }); function f(l) { return alp(eps('Au', l), x, em)[1] * 500 / l; } var pk = peak(f, 480, 1400, 4), s0 = peak(function (l) { return ell(eps('Au', l), em, 1 / 3)[1] * 500 / l / 3; }, 450, 700, 2); o.y1 = Math.max(4, pk[1] * 1.1); var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(400, 1400, 6), yt: [] })); box(svg, ax.X(650), o.T, ax.X(900) - ax.X(650), o.B - o.T, RED, 0.09); txt(svg, ax.X(775), o.T + 12, 'tissue window', { size: fs(9), fill: RED }); rainbow(svg, ax, o); fplot(svg, ax, o, function (l) { return ell(eps('Au', l), em, 1 / 3)[1] * 500 / l / 3; }, { stroke: c.faint, 'stroke-width': 1.5 }, 250); fplot(svg, ax, o, f, { stroke: GOLD, 'stroke-width': 3 }, 400); dot(svg, ax.X(pk[0]), ax.Y(pk[1]), 5, GOLD, c.surface);
      var B = pn.P[0], cx = B.x + B.w * 0.3, sc = 0.72, cy = 90; dot(svg, cx, cy, (R + s) * sc, '#eab308', c.ink2); dot(svg, cx, cy, R * sc, '#dbeafe', c.ink2); txt(svg, cx, cy + 4, 'glass', { size: fs(9), fill: '#1e3a5f' });
      // energies in the free-electron picture: ω± from ω² = ωs²·½[1 ± ⅓√(1 + 8x³)]
      var h = Math.sqrt(1 + 8 * x * x * x) / 3, eu = Math.sqrt((1 + h) / 2), ed = Math.sqrt((1 - h) / 2), y0 = 262, H = 92, X = B.x + B.w * 0.22, D = B.w * 0.19; function lv(xx, e, col, t) { var y = y0 - H * e; line(svg, xx - 17, y, xx + 17, y, col, 3); return y; } var a = lv(X, Math.sqrt(2 / 3), c.ink2), b = lv(X + 3 * D, Math.sqrt(1 / 3), c.ink2), u = lv(X + 1.5 * D, eu, BLUE), d = lv(X + 1.5 * D, ed, RED); [[a, u], [a, d]].forEach(function (z) { line(svg, X + 17, z[0], X + 1.5 * D - 17, z[1], c.faint, 1, '3 3'); }); [[b, u], [b, d]].forEach(function (z) { line(svg, X + 3 * D - 17, z[0], X + 1.5 * D + 17, z[1], c.faint, 1, '3 3'); }); txt(svg, X, y0 + 14, 'sphere', { size: fs(8.5), fill: c.muted }); txt(svg, X + 1.5 * D, y0 + 14, 'shell', { size: fs(8.5), fill: c.ink }); txt(svg, X + 3 * D, y0 + 14, 'cavity', { size: fs(8.5), fill: c.muted });
      out.innerHTML = 'Skin <strong>' + s + ' nm</strong> on a core of ' + 2 * R + ' nm across. The slow plasmon lies at <strong>' + pk[0] + ' nm</strong>. ' + (pk[0] > 650 && pk[0] < 900 ? 'That is right inside the window in which light gets through tissue.' : pk[0] <= 650 ? 'The skin is still so thick that the two surfaces hardly notice each other.' : 'That is beyond the window. Water already absorbs there.') + ' Gold makes up ' + Math.round(100 * (1 - x * x * x)) + '% of the volume.' + NOTE + 'For shells much smaller than the wavelength. Large ones come out redder and broader. Grey: a solid sphere. The ladder shows the plasmons in the picture of free electrons: sphere and cavity mix into a slow (red) and a fast one (blue).</span>';
    }
    live(draw);
  });

  /* Figure: growing sphere */
  mk('fig-pl3-grow', function (q) {
    var k = 0, d = 80, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold', 'Silver'], function (i) { k = i; draw(); }); sld(ctr, 'pl3-d', 'Diameter', 5, 200, 5, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q), T = {};
    // the resonance of the whole cloud: the first maximum when one comes from long waves
    function last(m, x) { function f(l) { return mie(eps(m, l), x, l, 1.333).ext; } var l = 1000, a = f(1005), b = f(1000), n; while (l > 345) { n = f(l - 5); if (b > a && b >= n && b > 0.3 * x / 100) return [l, b]; a = b; b = n; l -= 5; } return [l, b]; }
    function tab(m) { if (T[m]) return T[m]; var P = [], x; for (x = 5; x <= 200; x += 5) { var p = last(m, x), g = mie(eps(m, p[0]), x, p[0], 1.333); P.push([x, p[0], g.sca / g.ext, g]); } return T[m] = P; }
    function draw() {
      set(k); var m = ['Au', 'Ag'][k], c = C(), pn = panes(q, 2, 290), S = newSVG(w, q, pn.H, 'Spectrum and balance of a growing sphere'), svg = S.svg, fs = S.fs, P = tab(m), o = ext(pn.P[0], { x0: 330, x1: 900, y0: 0, xl: 'wavelength (nm)', yl: 'light taken (times its shadow)' }), Q = [], l, top = 0; for (l = 330; l <= 900; l += 6) { var g = mie(eps(m, l), d, l, 1.333); Q.push([l, g.sca, g.abs]); top = Math.max(top, g.ext); } o.y1 = Math.max(1, top * 1.1); var ax = plotAxes(svg, c, fs, ext(o, { nx: 5 })); rainbow(svg, ax, o);
      poly(svg, Q.map(function (z) { return [z[0], z[2]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); poly(svg, Q.map(function (z) { return [z[0], z[1]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); vleg(svg, [[RED, 'absorbed'], [BLUE, 'scattered']], o.R - 86, o.T + 8, fs, c.ink2);
      var u = ext(pn.P[1], { x0: 0, x1: 200, y0: 0, y1: 100, xl: 'diameter (nm)', yl: 'scattered share (%)' }), a2 = plotAxes(svg, c, fs, u), i = Math.round(d / 5) - 1, cr = P.filter(function (z) { return z[2] >= 0.5; })[0]; poly(svg, P.map(function (z) { return [z[0], 100 * z[2]]; }), a2.X, a2.Y, { stroke: k ? SILVER : GOLD, 'stroke-width': 3 }); hline(svg, a2, u, 50, c.faint); dot(svg, a2.X(d), a2.Y(100 * P[i][2]), 7, k ? SILVER : GOLD, c.surface);
      out.innerHTML = 'At <strong>' + d + ' nm</strong> the peak lies at ' + P[i][1] + ' nm, and <strong>' + Math.round(100 * P[i][2]) + '%</strong> of the light taken is scattered, ' + Math.round(100 - 100 * P[i][2]) + '% becomes heat. ' + (P[i][2] < 0.1 ? 'A good <strong>heater</strong>.' : P[i][2] < 0.5 ? 'It does some of both.' : 'A good <strong>lamp</strong>, easy to see in the microscope.') + (d > 130 ? ' The second hump at shorter waves is a new pattern in which the halves of the cloud swing against each other.' : '') + ' The balance tips at about ' + cr[0] + ' nm.' + NOTE + 'Mie’s solution in water. The two shares refer to the resonance of the whole cloud.</span>';
    }
    live(draw);
  });

  /* Figure: dark field */
  mk('fig-pl3-field', function (q) {
    var k = 2, v = 25, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Gold balls', 'Gold rods', 'Silver mixture'], function (i) { k = i; draw(); }); sld(ctr, 'pl3-v', 'Variation of the shape', 0, 60, 5, v, '%', function (x) { v = x; draw(); }); var out = readout(q), CT = {};
    function colour(m, r) { var key = m + r.toFixed(1); if (CT[key]) return CT[key]; var L1 = shapeL(r), L2 = (1 - L1) / 2, D = 60; function sc(l) { function p(L) { var a = cscl(ell(eps(m, l), 1.777, L), 1 / 3), x = Math.PI * D * 1.333 / l; return cabs2(cdiv(a, csub([1, 0], cmul([x * x / (r > 1.5 ? 2.5 : 1), 2 / 3 * x * x * x], a)))); } return (p(L1) + 2 * p(L2)) * Math.pow(500 / l, 4); } return CT[key] = [lit(sc, 'max'), peak(sc, 380, 900, 5)[0]]; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Coloured points of light on a black ground'), svg = S.svg, W = S.W, H = 300, rn = warm(11), i, cnt = [0, 0, 0, 0], N = Math.round(W / 9); box(svg, 0, 0, W, H, '#050608'); for (i = 0; i < N; i++) { var x = 12 + rn() * (W - 24), y = 12 + rn() * (H - 24), g = gauss(rn), z = rn(), m = k === 2 ? 'Ag' : 'Au', r = k === 0 ? 1 + Math.abs(g) * v / 100 * 0.8 : k === 1 ? Math.max(1, 2.6 * (1 + g * v / 100 * 0.6)) : 1 + Math.abs(g) * v / 100 * 3.2; r = Math.min(6, Math.round(r * 10) / 10); var q0 = colour(m, r), s = 2.1 + 1.6 * z; if (q0[1] > 760) { cnt[3]++; continue; } dot(svg, x, y, s * 2.6, q0[0]).setAttribute('fill-opacity', 0.18); dot(svg, x, y, s * 1.5, q0[0]).setAttribute('fill-opacity', 0.4); dot(svg, x, y, s * 0.8, q0[0]); cnt[q0[1] < 490 ? 0 : q0[1] < 580 ? 1 : 2]++; }
      out.innerHTML = '<strong>' + N + ' particles.</strong> ' + ['blue', 'green to yellow', 'orange to red'].map(function (t, j) { return cnt[j] ? cnt[j] + ' glow ' + t : ''; }).filter(Boolean).join(', ') + (cnt[3] ? ', and ' + cnt[3] + ' shine only in the infrared, so the eye does not see them' : '') + '. ' + (v === 0 ? 'If all have the same shape, all have the same colour.' : k === 2 ? 'Small differences in shape make a whole palette.' : k === 0 ? 'Balls that are nearly round stay green. Only the elongated ones break ranks.' : 'With rods a small change in the ratio is enough for another colour.') + NOTE + 'Invented sample. The colour of each particle is calculated from its shape (volume like a ball of 60 nm, in water).</span>';
    }
    live(draw);
  });

  quiz([
    ['What sets the colour of a small gold rod?', 'The ratio of its length to its width', 'Its weight', 'Its temperature', 'Its age', 'The longer compared with the width, the redder.'],
    ['How many resonances does a rod have?', 'Two, along and across', 'None', 'Exactly one', 'A hundred', 'The one across stays in the green.'],
    ['Why is the long swing of a rod slow?', 'The charges at the tips are far apart, and the spring is soft', 'The electrons are heavier there', 'Gold is liquid at the tips', 'The light is weaker', 'A soft spring means a slow beat.'],
    ['What is a nanoshell?', 'A core of glass with a metal skin', 'A snail’s house', 'A hollow glass ball', 'A crystal of salt', 'The thinner the skin, the redder.'],
    ['What happens when two plasmons come close?', 'They split into a slow and a fast one', 'They vanish', 'They become equal', 'They turn into light', 'As with orbitals in a molecule.'],
    ['How does scattering grow with the volume of a small particle?', 'With its square', 'Not at all', 'With its root', 'In proportion', 'That is why large ones scatter most of the light.'],
    ['Which particle is best for heating?', 'A small one that absorbs almost everything', 'A large one that scatters a lot', 'A piece of glass', 'A white one', 'What is scattered does not heat.'],
    ['How long does a plasmon in gold last?', 'A few femtoseconds', 'A second', 'A microsecond', 'For ever', 'Only a few swings.'],
    ['Why does one need rods or shells in the body?', 'They absorb in the window between 650 and 900 nm', 'They are heavier', 'They glow by themselves', 'Spheres are poisonous', 'There light gets through tissue.'],
    ['What does a dark-field microscope show?', 'Only what scatters light', 'Only what is black', 'The inside of atoms', 'Heat', 'On a black ground.']
  ]);
