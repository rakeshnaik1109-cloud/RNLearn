  var ERAS = [{ name: 'Prism and wire', color: '#7c3aed' }, { name: 'Ruled gratings', color: '#b45309' }, { name: 'Modern instruments', color: '#0d9488' }];
  var EVENTS = [
    { year: '1673', icon: '🪶', era: 0, sec: 3, title: 'Colours in a feather', text: 'James Gregory lets sunlight through a bird’s feather and sees coloured spots.' },
    { year: '1821', icon: '🧵', era: 0, sec: 3, title: 'Gratings of wire', text: 'Joseph Fraunhofer builds gratings and measures wavelengths with them.' },
    { year: '1882', icon: '💎', era: 1, sec: 1, title: 'Rowland’s machine', text: 'Henry Rowland rules gratings on hollow mirrors with a diamond.' },
    { year: '1930', icon: '🪞', era: 2, sec: 5, title: 'Two mirrors', text: 'Marianus Czerny and Francis Turner describe the design found in most laboratories.' },
    { year: '1931', icon: '⚖️', era: 1, sec: 4, title: 'Heavy hydrogen', text: 'Harold Urey, Ferdinand Brickwedde and George Murphy find a faint line beside the red one of hydrogen.' },
    { year: '1949', icon: '🪜', era: 2, sec: 6, title: 'The ladder', text: 'George Harrison designs gratings with coarse, steep steps.' },
    { year: '1970s', icon: '📷', era: 2, sec: 7, title: 'Chips see light', text: 'Electronic detectors begin to replace photographic plates.' }
  ];
/* figures */
  /* Figure: prism and grating */
  mk('fig-sc2-spread', function (q) {
    var G = [['Crown glass', [1.03961212, 0.231792344, 1.01046945], [0.00600069867, 0.0200179144, 103.560653]], ['Flint glass', [1.62153902, 0.256287842, 1.64447552], [0.0122241457, 0.0595736775, 147.468793]]], k = 0, g = 600, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Crown glass', 'Flint glass'], function (i) { k = i; draw(); }); sld(ctr, 'sc2-g', 'Grooves per millimetre', 100, 1200, 50, g, '', function (x) { g = x; draw(); }); var out = readout(q);
    function n(l) { var x = l * l / 1e6, s = 1, i; for (i = 0; i < 3; i++) s += G[k][1][i] * x / (x - G[k][2][i]); return Math.sqrt(s); }
    // 60° prism, light entering at the angle of least deviation for 550 nm
    function pr(l) { var A = rad(60), i = Math.asin(n(550) * Math.sin(A / 2)), r1 = Math.asin(Math.sin(i) / n(l)); return deg(i + Math.asin(n(l) * Math.sin(A - r1)) - A); } function gr(l) { return deg(Math.asin(l * g / 1e6)); }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 310, 'Spread of colours by a prism and a grating'), svg = S.svg, fs = S.fs, W = S.W, nar = W < 520, sx = nar ? W - 100 : W - 200, rows = [[72, pr, G[k][0] + ', 60°'], [212, gr, g + ' grooves per mm']]; rows.forEach(function (R, m) { var y = R[0], f = R[1], cx = nar ? 50 : 110, a0 = f(550), l; line(svg, 6, y + (m ? 0 : 14), cx, y, c.ink2, 2.5); for (l = 400; l <= 700; l += 10) { var a = rad(f(l) - a0) * 1, dy = Math.max(-62, Math.min(62, (sx - cx) * Math.tan(a) * (m ? 1 : -1) * -1)); line(svg, cx, y, sx, y + dy, wcol(l), 1.6); } if (m) { box(svg, cx - 3, y - 26, 6, 52, '#94a3b8'); for (l = -24; l < 26; l += 4) line(svg, cx - 3, y + l, cx + 3, y + l, '#fff', 1); } else shape(svg, [[cx - 26, y + 22], [cx + 26, y + 22], [cx, y - 24]], { fill: '#bfdbfe', 'fill-opacity': 0.8, stroke: c.muted }); line(svg, sx, y - 64, sx, y + 64, c.muted, 2); txt(svg, sx + 8, y - 8, R[2], { size: fs(9.5), fill: c.ink, anchor: 'start' }); txt(svg, sx + 8, y + 8, 'spread ' + num(Math.abs(f(700) - f(400)), 1) + '°', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      var p1 = Math.abs(pr(500) - pr(400)) / Math.abs(pr(700) - pr(600)), g1 = Math.abs(gr(500) - gr(400)) / Math.abs(gr(700) - gr(600)), P = Math.abs(pr(700) - pr(400)), Q = Math.abs(gr(700) - gr(400)); out.innerHTML = 'From violet to red the prism spreads the light over <strong>' + num(P, 1) + '°</strong>, the grating over <strong>' + num(Q, 1) + '°</strong>. The prism gives the range from 400 to 500 nm ' + num(p1, 1) + ' times as much room as the range from 600 to 700, the grating ' + num(g1, 1) + ' times. ' + (Q > P * 4 ? 'The grating wins clearly and is almost even.' : '') + NOTE + 'Angles to scale, unless the rays would leave the picture. Glass from the makers’ formulas (types BK7 and SF10), grating in first order with straight light. In the drawing both are centred on green.</span>';
    }
    live(draw);
  });

  /* Figure: resolving two lines */
  mk('fig-sc2-resolve', function (q) {
    var P = [['Sodium', 588.995, 589.592, 1], ['Hydrogen and deuterium', 656.101, 656.279, 0.5]], k = 0, lN = 2.6, m = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, P.map(function (p) { return p[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'sc2-n', 'Grooves lit', 1.5, 4.5, 0.02, lN, '', function (x) { lN = x; draw(); }); sld(ctr, 'sc2-m', 'Order', 1, 4, 1, m, '', function (x) { m = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var N = Math.round(Math.pow(10, lN)); setVal(ctr, 'sc2-n', p2(N)); var p = P[k], d = p[2] - p[1], mid = (p[1] + p[2]) / 2, need = mid / d, R = N * m, c = C(), S = newSVG(w, q, 300, 'Two close lines seen with a grating'), svg = S.svg, fs = S.fs, o = wide({ L: 40, R: S.W - 14, T: 62, B: 252, x0: mid - 3 * d, x1: mid + 3 * d, y0: 0, y1: 1.1, xl: 'wavelength (nm)', yl: 'brightness' }, S.W, 760, 40), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(o.x0, o.x1, S.W < 520 ? 3 : 5), yt: [] })); function s(l, l0) { var x = Math.PI * R * (l - l0) / l0; return Math.abs(x) < 1e-6 ? 1 : Math.pow(Math.sin(x) / x, 2); } function I(l) { return p[3] * s(l, p[1]) + s(l, p[2]); } var mx = 0, l; for (l = o.x0; l <= o.x1; l += d / 60) mx = Math.max(mx, I(l));
      [[p[1], p[3], BLUE], [p[2], 1, GREEN]].forEach(function (z) { fplot(svg, ax, o, function (l) { return z[1] * s(l, z[0]) / mx; }, { stroke: z[2], 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, 600); }); fplot(svg, ax, o, function (l) { return I(l) / mx; }, { stroke: RED, 'stroke-width': 3 }, 800); band(svg, o.L, 14, o.R - o.L, 36, o.x0, o.x1, function (l) { return I(l) / mx; }, 500);
      out.innerHTML = N + ' grooves in order ' + m + ' give a resolving power of <strong>' + p2(R) + '</strong>. Needed: about ' + p2(need) + '. ' + (R < need * 0.75 ? 'One sees <strong>a single line</strong>.' : R < need * 1.15 ? 'They are <strong>just separating</strong>.' : '<strong>Two lines</strong>, clearly apart.') + (k && R > need ? ' The left one belongs to heavy hydrogen.' : '') + NOTE + 'Perfect grating and very fine slit. The heavy hydrogen is shown far too strong: in nature there is one such atom among about 6,400.</span>';
    }
    live(draw);
  });

  /* Figure: slit */
  mk('fig-sc2-slit', function (q) {
    var lw = 1.7, lt = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc2-w', 'Width of the slit', 0.6, 2.8, 0.05, lw, '', function (x) { lw = x; draw(); }); sld(ctr, 'sc2-t', 'Exposure', -1, 2, 0.1, lt, '', function (x) { lt = x; draw(); }); var out = readout(q), L = [[577, 0.6], [579.1, 0.6], [585.2, 0.4], [588.2, 0.25], [589, 1], [589.6, 0.9], [594.5, 0.35], [597.6, 0.12]];
    function draw() {
      var W = Math.pow(10, lw), t = Math.pow(10, lt), sw = W / 1000 * 4 / 2.355 * 0.9, df = 0.03 + 0.35 / W, s = Math.hypot(sw * 0.75, df), r = warm(6), c = C(), S = newSVG(w, q, 300, 'Spectrum of a lamp through a slit'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 62, B: 252, x0: 574, x1: 600, y0: 0, y1: 1.15, xl: 'wavelength (nm)', yl: 'counts' }, S.W, 800, 44), P = [], mx = 0, l; setVal(ctr, 'sc2-w', p2(W) + ' µm'); setVal(ctr, 'sc2-t', t < 1 ? p2(t) + ' s' : p2(t) + ' s'); for (l = 574; l <= 600.01; l += 0.08) { var v = 0; L.forEach(function (z) { v += z[1] * gl(l, z[0], s) / s; }); var e = 6 * W * t * 0.08 * v + 3, n = Math.max(0, e > 40 ? e + Math.sqrt(e) * gauss(r) : poisson(e, r)) + 1.5 * gauss(r); P.push([l, n]); mx = Math.max(mx, n); }
      var ax = axes(svg, c, fs, ext(o, { y1: mx * 1.12, xt: niceTicks(574, 600, S.W < 520 ? 4 : 7), yt: niceTicks(0, mx * 1.05, 4) })); poly(svg, P.map(function (p) { return [p[0], Math.max(0, p[1])]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); band(svg, o.L, 14, o.R - o.L, 36, 574, 600, function (l) { return P[Math.min(P.length - 1, Math.max(0, Math.round((l - 574) / 0.08)))][1] / mx; }, 325);
      var f = 2.355 * s, sn = Math.sqrt(6 * W * t * 0.08 / s * 0.6), bl = f > 1.6 ? 'The lines run into each other.' : f > 0.55 ? 'Close pairs are not separated.' : 'All lines are separate.'; out.innerHTML = 'A slit of <strong>' + p2(W) + ' µm</strong> gives lines ' + num(f, 2) + ' nm wide. ' + bl + ' ' + (sn < 5 ? '<strong>But there is hardly any light</strong>, and faint lines drown in the noise.' : sn < 14 ? 'There is just enough light.' : 'There is plenty of light.') + (W < 6 ? ' Closing it further no longer helps, because the slit itself spreads the light.' : '') + NOTE + 'Invented lamp with some lines of mercury, neon and sodium, and a spectrometer that spreads light by 4 nm per millimetre. The noise is calculated as in a real detector.</span>';
    }
    live(draw);
  });

  /* Figure: echelle */
  mk('fig-sc2-fold', function (q) {
    var g = 60, x = 52, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sc2-e', 'Grooves per millimetre', 30, 150, 5, g, '', function (v) { g = v; draw(); }); sld(ctr, 'sc2-x', 'Look at the order', 0, 100, 1, x, '%', function (v) { x = v; draw(); }); var out = readout(q), D = [[656.3, 0.8, 0.5], [589, 0.8, 0.1], [589.6, 0.7, 0.1], [486.1, 0.7, 0.4], [434, 0.5, 0.3], [527, 0.5, 0.15], [517.3, 0.6, 0.12], [518.4, 0.6, 0.12], [430.8, 0.6, 0.3], [686.7, 0.6, 0.5], [627.7, 0.3, 0.2]], r = warm(9), i; for (i = 0; i < 420; i++) D.push([405 + 295 * Math.pow(r(), 1.3), 0.1 + 0.5 * r() * r(), 0.05 + 0.05 * r()]); D.sort(function (a, b) { return a[0] - b[0]; });
    function sp(l) { var v = 1, j; for (j = 0; j < D.length; j++) { var d = D[j]; if (d[0] < l - 2) continue; if (d[0] > l + 2) break; v *= 1 - d[1] * gl(l, d[0], d[2]); } return v; }
    function draw() {
      var ml = 2 * 1e6 / g * Math.sin(rad(64)), m1 = Math.ceil(ml / 700), m2 = Math.floor(ml / 405), n = m2 - m1 + 1, c = C(), S = newSVG(w, q, 330, 'A spectrum folded into rows'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 28, 640), x0 = (S.W - W) / 2, H = 220, nx = 420, k = Math.round(m1 + x / 100 * (n - 1)), ny = Math.max(110, n * 3), rh = ny / n, wd = 1 / m1 * 1.05;
      raster(svg, x0, 8, W, H, nx, ny, function (i, j) { var o = Math.floor(j / rh), m = m1 + o, u = (j / rh - o); if (u < 0.2 || u > 0.8 || m > m2) return [10, 12, 18]; var l = ml / m * (1 + ((i + 0.5) / nx - 0.5) * wd * 1.0); if (l < 395 || l > 715) return [10, 12, 18]; var fs0 = (l / (ml / m) - 1) * m, bz = Math.abs(fs0) < 0.01 ? 1 : Math.pow(Math.sin(Math.PI * fs0 * 0.8) / (Math.PI * fs0 * 0.8), 2), cc = wrgb(l), v = Math.pow(sp(l) * (0.25 + 0.75 * bz), 0.7); return [cc[0] * v, cc[1] * v, cc[2] * v]; });
      var yk = 8 + (k - m1) * H / n; box(svg, x0 - 2, yk, W + 4, H / n, 'none', 0, '#fff'); box(svg, x0 - 4, yk, 3, H / n, RED); var a = ml / k * (1 - wd / 2), b = ml / k * (1 + wd / 2); band(svg, x0, 246, W, 34, a, b, sp, 900); axes(svg, c, fs, { L: x0, R: x0 + W, T: 246, B: 286, x0: a, x1: b, y0: 0, y1: 1, xt: niceTicks(a, b, S.W < 520 ? 4 : 7), yt: [], xl: 'order ' + k + ': wavelength (nm)', yl: '' });
      out.innerHTML = 'The rainbow from 405 to 700 nm lies in <strong>' + n + ' rows</strong>, orders ' + m1 + ' to ' + m2 + '. Laid end to end they would be ' + num(n, 0) + ' times as long as the chip is wide. Row ' + k + ' shows only ' + num(b - a, 1) + ' nm. ' + (n > 60 ? 'So coarse a grating makes many short rows that hardly fit one below the other.' : n < 28 ? 'A finer grating makes fewer, longer pieces.' : 'Neighbouring rows overlap a little at the ends, so that nothing is lost.') + NOTE + 'Grating tilted by 64°. The spectrum resembles sunlight: strong lines are real, the fine ones invented. Rows brighter in the middle, because the steps send most of the light there.</span>';
    }
    live(draw);
  });

  quiz([
    ['How does a prism separate colours?', 'Glass slows blue light more than red', 'It adds colours', 'It heats the light', 'It has grooves', 'Blue is bent more.'],
    ['How does a grating separate colours?', 'By the interference of waves from many grooves', 'By filters', 'By refraction in glass', 'By absorption', 'Each colour adds up in its own direction.'],
    ['What does the resolving power of a grating equal?', 'Grooves lit times order', 'Angle times colour', 'Weight times length', 'Number of colours', 'For sodium about 1,000 is enough.'],
    ['Why does enlarging a spectrum not help?', 'The lines become broader too', 'The colours fade', 'The glass breaks', 'It does help', 'Only narrower lines separate better.'],
    ['What does a narrow slit cost?', 'Light', 'Colours', 'Time of day', 'Nothing', 'Sharp or bright, that is the choice.'],
    ['What did Urey find beside the red hydrogen line?', 'The line of heavy hydrogen', 'Helium', 'Nothing', 'A fault', 'It lay 0.18 nanometres away.'],
    ['What is an echelle?', 'A coarse grating for very high orders', 'A ladder in the cellar', 'A kind of glass', 'A star', 'A second element spreads the orders into rows.'],
    ['Why did Rowland work in a vault?', 'Changes of temperature would have spoiled the grooves', 'It was dark there', 'He liked it', 'Rent was cheap', 'Even body heat mattered.'],
    ['How is a spectrometer calibrated?', 'With a lamp whose lines are known', 'With a ruler', 'With a clock', 'Not at all', 'Often neon, argon or mercury.'],
    ['How many pixels does a line need at least?', 'Two', 'None', 'A thousand', 'One million', 'Otherwise it cannot be told from its neighbour.']
  ]);
