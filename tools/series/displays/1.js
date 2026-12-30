  var ERAS = [{ name: 'Light and the eye', color: '#2563eb' }, { name: 'Measuring colour', color: '#d97706' }, { name: 'Pictures', color: '#0d9488' }];
  var EVENTS = [
    { year: '1666', icon: '🌈', era: 0, sec: 3, title: 'A prism', text: 'Isaac Newton splits sunlight into a spectrum and joins it again into white.' },
    { year: '1802', icon: '👁️', era: 0, sec: 3, title: 'Three sensors', text: 'Thomas Young suggests that the eye has only three kinds of colour sensor.' },
    { year: '1853', icon: '➕', era: 1, sec: 4, title: 'Rules for mixing', text: 'Hermann Grassmann writes down how colours of light add.' },
    { year: '1861', icon: '🎀', era: 2, sec: 1, title: 'A tartan ribbon', text: 'Maxwell and Sutton show the first colour photograph, made from three black-and-white pictures.' },
    { year: '1931', icon: '🐴', era: 1, sec: 4, title: 'The horseshoe', text: 'The CIE turns the colour matches of Wright and Guild into a standard and a map of all colours.' },
    { year: '1964', icon: '🔬', era: 0, sec: 3, title: 'Cones measured', text: 'Two teams shine light through single cones and find three pigments.' },
    { year: '1965', icon: '🟥', era: 2, sec: 5, title: 'The word pixel', text: 'Engineers at the Jet Propulsion Laboratory bring the word “pixel” into print.' },
    { year: '1976', icon: '📷', era: 2, sec: 6, title: 'A mosaic of filters', text: 'Bryce Bayer at Kodak patents the colour filter pattern of digital cameras.' },
    { year: '1996', icon: '🖥️', era: 1, sec: 4, title: 'sRGB', text: 'Hewlett-Packard and Microsoft propose sRGB, the colours of the web, based on the HDTV primaries.' }
  ];
/* figures */
  /* Figure: cones */
  mk('fig-ds1-cones', function (q) {
    var lam = 580, pw = 0, mix = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds1-l', 'Wavelength', 420, 680, 1, lam, 'nm', function (v) { lam = v; draw(); }); sld(ctr, 'ds1-w', 'White mixed in', 0, 100, 1, pw, '%', function (v) { pw = v; draw(); }); var set = buttons(ctr, ['The light', 'Screen’s copy'], function (i) { mix = i; set(i); draw(); }); set(0); var out = readout(q);
    var WH = lin2xyz([1, 1, 1]);
    function target(p) { var m = cmf(lam), s = m[0] + m[1] + m[2], sw = WH[0] + WH[1] + WH[2]; return [0, 1, 2].map(function (k) { return (1 - p) * m[k] / s + p * WH[k] / sw; }); }
    function need() { var lo = 0, hi = 1, k; for (k = 0; k < 30; k++) { var md = (lo + hi) / 2, r = xyz2lin(target(md)); if (Math.min(r[0], r[1], r[2]) < 0) lo = md; else hi = md; } return hi; }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Sensitivity of the three kinds of cone and the signals they send'), svg = S.svg, fs = S.fs, st = S.W < 560, o = { L: 46, R: st ? S.W - 14 : S.W * 0.64, T: 16, B: 230, x0: 380, x1: 720, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'sensitivity', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o), col = [RED, GREEN, BLUE], nm3 = ['L', 'M', 'S'];
      rainbow(svg, ax.X, 380, 720, o.B + 2, 6);
      [0, 1, 2].forEach(function (j) { fplot(svg, ax, o, function (l) { return lms(l)[j]; }, { stroke: col[j], 'stroke-width': 2.2 }); });
      var T = target(pw / 100), lin = xyz2lin(T), ok = Math.min(lin[0], lin[1], lin[2]) >= -1e-9, shown = ok ? lin : fit(lin, false), Xs = mix ? lin2xyz(shown) : T, cr = lmsRaw(Xs).map(function (v, j) { return Math.max(0, v); }), m = maxOf(cr) || 1, p0 = need();
      if (!mix) { line(svg, ax.X(lam), o.T, ax.X(lam), o.B, c.ink, 2); if (pw) txt(svg, ax.X(lam) + 4, o.T + 12, '+ white', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); }
      else { var Ls = [612, 549, 465], M3 = maxOf(shown) || 1; Ls.forEach(function (l, j) { var v = Math.max(0, shown[j]) / M3; line(svg, ax.X(l), o.B, ax.X(l), o.B - v * (o.B - o.T) * 0.9, col[j], 6); }); }
      if (!st) {
        var bx = S.W * 0.68, bw = S.W * 0.29;
        [0, 1, 2].forEach(function (j) { var h = 150 * cr[j] / m; box(svg, bx + j * bw / 3.4, 190 - h, bw / 5, h, col[j], 0.85); txt(svg, bx + j * bw / 3.4 + bw / 10, 206, nm3[j], { size: fs(11), weight: 700, fill: col[j] }); });
        box(svg, bx, 218, bw * 0.8, 34, css(fit(xyz2lin(Xs), true)), 1, c.border); txt(svg, bx + bw * 0.4, 270, 'about what you see', { size: fs(9.5), fill: c.muted });
      }
      out.innerHTML = 'The cones report L : M : S = <strong>' + cr.map(function (v) { return (v / m).toFixed(2); }).join(' : ') + '</strong>' + (mix ? ' for the screen’s copy.' : ' for ' + lam + ' nm light' + (pw ? ' with ' + pw + '% white.' : '.')) + '<br>' +
        (ok ? 'A screen with sRGB primaries copies this <strong>exactly</strong>: red : green : blue = ' + lin.map(function (v) { return Math.max(0, v / maxOf(lin)).toFixed(2); }).join(' : ') + '. The two lights are metamers.' : 'A screen with sRGB primaries <strong>cannot</strong> copy this: it would need a negative amount of ' + ['red', 'green', 'blue'][lin.indexOf(Math.min(lin[0], lin[1], lin[2]))] + '. From about <strong>' + Math.ceil(100 * p0) + '% white</strong> on, it can.') +
        NOTE + 'Cone curves worked out from the CIE 1931 colour matching functions. In “Screen’s copy” the bars on the left show how much of each primary the screen uses. The colour patch is only as true as your own screen.</span>';
    }
    live(draw);
  });

  /* Figure: gamut */
  mk('fig-ds1-gamut', function (q) {
    var K = ['srgb', 'ntsc', 'p3', 'r2020'], on = [1, 0, 1, 1], cols = [c0(0), c0(1), c0(2), c0(3)], w = div('', q), ctr = div('fig-controls', q); function c0(i) { return ['#111827', '#b45309', '#2563eb', '#be123c'][i]; } toggles(ctr, K.map(function (k) { return GAMUTS[k].name; }), on, draw); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 360, 'Chromaticity diagram with the triangles of four standards'), svg = S.svg, fs = S.fs, sz = Math.min(S.W - 70, 330), L = (S.W - sz) / 2 + 20, o = { L: L, R: L + sz * 0.95 * 0.8 / 0.9, T: 12, B: 12 + sz * 0.95 }, ax = cieDiagram(svg, c, fs, o), A = 0, Lc = locus(), i;
      for (i = 0; i < Lc.length; i++) { var p = Lc[i], q2 = Lc[(i + 1) % Lc.length]; A += p[0] * q2[1] - q2[0] * p[1]; } A = Math.abs(A) / 2;
      var lines = [];
      K.forEach(function (k, i) { if (!on[i]) return; triangle(svg, ax, GAMUTS[k].p, cols[i], 2.2, k === 'ntsc' ? '5 3' : ''); lines.push('<span style="color:' + cols[i] + ';font-weight:700;">' + GAMUTS[k].name + '</span>: ' + Math.round(100 * triArea(GAMUTS[k].p) / A) + '% of all colours'); });
      dot(svg, ax.X(D65[0]), ax.Y(D65[1]), 3.5, '#fff', c.ink); txt(svg, ax.X(D65[0]) + 8, ax.Y(D65[1]) + 4, 'white', { size: fs(9), anchor: 'start', fill: c.ink });
      out.innerHTML = (lines.length ? lines.join(' · ') : 'Switch on a triangle.') + '<br>No triangle with corners inside the horseshoe can cover it all.' + NOTE + 'Percentages are shares of the area of the horseshoe on this x–y map. The map is not even: it stretches greens and squeezes reds, so the shares are only a rough guide. Colours inside the horseshoe are shown as near as your screen can manage.</span>';
    }
    live(draw);
  });

  /* Figure: pixels */
  mk('fig-ds1-pixels', function (q) {
    var V = [255, 200, 40], w = div('', q), ctr = div('fig-controls', q); ['Red', 'Green', 'Blue'].forEach(function (n, j) { sld(ctr, 'ds1-' + n[0], n, 0, 255, 1, V[j], '', function (v) { V[j] = v; draw(); }); }); var set = buttons(ctr, ['Yellow', 'Orange', 'White', 'Skin', 'Teal'], function (i) { V = [[255, 255, 0], [255, 140, 0], [255, 255, 255], [224, 172, 140], [0, 128, 128]][i].slice(); ['R', 'G', 'B'].forEach(function (k, j) { setR(ctr, 'ds1-' + k, V[j]); setVal(ctr, 'ds1-' + k, String(V[j])); }); set(i); draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Subpixels of a pixel and the colour seen from afar'), svg = S.svg, fs = S.fs, n = 4, sz = Math.min(190, (S.W - 60) / 2), x0 = S.W / 2 - sz - 15, y0 = 14, p = sz / n, i, j, k, col = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      box(svg, x0, y0, sz, sz, '#000');
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) for (k = 0; k < 3; k++) { var v = dec(V[k] / 255); box(svg, x0 + i * p + k * p / 3 + p * 0.03, y0 + j * p + p * 0.05, p / 3 - p * 0.06, p * 0.9, css(col[k].map(function (u) { return u * v; }))); }
      box(svg, S.W / 2 + 15, y0, sz, sz, css(V.map(function (u) { return dec(u / 255); })), 1, c.border);
      txt(svg, x0 + sz / 2, y0 + sz + 18, 'close up: 16 pixels', { size: fs(10), fill: c.ink2 }); txt(svg, S.W / 2 + 15 + sz / 2, y0 + sz + 18, 'from far away', { size: fs(10), fill: c.ink2 });
      var hex = '#' + V.map(function (u) { return ('0' + u.toString(16)).slice(-2); }).join('').toUpperCase(), lit = V.filter(function (u) { return u > 0; }).length;
      out.innerHTML = 'Pixel value <strong>' + hex + '</strong>: red ' + V[0] + ', green ' + V[1] + ', blue ' + V[2] + ' out of 255.<br>' + (lit === 0 ? 'All subpixels are dark: black is simply no light.' : 'There is no ' + (V[0] > 150 && V[1] > 150 && V[2] < 100 ? 'yellow' : 'mixed') + ' light on the left, only ' + lit + ' kind' + (lit > 1 ? 's' : '') + ' of light side by side.') + NOTE + 'The numbers are not proportional to light: 128 gives only about a fifth of the light of 255. Part 3 explains why.</span>';
    }
    live(draw);
  });

  /* Figure: maxwell */
  mk('fig-ds1-maxwell', function (q) {
    var on = [1, 1, 1], w = div('', q), ctr = div('fig-controls', q); toggles(ctr, ['Red picture', 'Green picture', 'Blue picture'], on, draw); var gray = 0, set = buttons(ctr, ['Colour', 'Each alone in grey'], function (i) { gray = i; set(i); draw(); }); set(0); var out = readout(q);
    var stripe = [[0.75, 0.05, 0.06], [0.05, 0.25, 0.10], [0.02, 0.06, 0.30], [0.90, 0.80, 0.10], [0.75, 0.05, 0.06], [0.75, 0.05, 0.06], [0.05, 0.25, 0.10], [0.95, 0.95, 0.95], [0.05, 0.25, 0.10], [0.02, 0.06, 0.30], [0.02, 0.06, 0.30], [0.75, 0.05, 0.06]];
    function cellCol(i, j) { var a = stripe[i % stripe.length], b = stripe[j % stripe.length], t = (i + j) % 2 ? 0.5 : 0.5; return [0, 1, 2].map(function (k) { return a[k] * t + b[k] * (1 - t); }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Three pictures of a tartan through red, green and blue filters'), svg = S.svg, fs = S.fs, nx = 24, ny = 12, k;
      if (gray) {
        var pw = Math.min(200, (S.W - 40) / 3), ph = pw / 2, nc = 12, cs = pw / nc;
        for (k = 0; k < 3; k++) { var x0 = 10 + k * (pw + 10); for (var i = 0; i < nc; i++) for (var j = 0; j < 6; j++) { var v = cellCol(i, j)[k]; tile(svg, x0 + i * cs, 14 + j * cs, cs, cs, on[k] ? css([v, v, v]) : '#000'); } txt(svg, x0 + pw / 2, 14 + ph + 18, ['through red', 'through green', 'through blue'][k], { size: fs(10), fill: [RED, GREEN, BLUE][k], weight: 700 }); }
      } else {
        var cw = Math.min(16, (S.W - 20) / nx), xs = (S.W - cw * nx) / 2;
        for (var a = 0; a < nx; a++) for (var b = 0; b < ny; b++) { var v3 = cellCol(a, b); tile(svg, xs + a * cw, 14 + b * cw, cw, cw, css(v3.map(function (u, m) { return on[m] ? u : 0; }))); }
        txt(svg, S.W / 2, 14 + ny * cw + 18, 'the three pictures laid on top of each other', { size: fs(10), fill: c.ink2 });
      }
      var n = on[0] + on[1] + on[2];
      out.innerHTML = (gray ? 'Each picture alone is just shades of grey: it records how much of one colour each spot reflects.' : n === 3 ? 'All three together: the tartan in colour, as Maxwell’s audience saw it in 1861.' : n === 0 ? 'No picture, no light.' : 'With only ' + n + ' of the three pictures, the colours are wrong. Yellow needs red and green, white needs all three.') + NOTE + 'An invented tartan, not the real ribbon. Maxwell’s “red” plate in fact recorded ultraviolet light reflected by the red dye.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why can three colours of light imitate almost any colour?', 'The eye has three kinds of cone', 'Light has only three wavelengths', 'Screens are very bright', 'The brain mixes colours over time', 'Three numbers describe what the three cone types report.'],
    ['What is a metamer?', 'A light that looks the same as another but has a different spectrum', 'A colour filter', 'A very small pixel', 'A pure colour of one wavelength', 'Yellow light and a red-green mix are metamers.'],
    ['What did Maxwell show in 1861?', 'A colour picture made from three black-and-white pictures', 'The first television', 'The spectrum of the Sun', 'The first LED', 'Three plates through three filters, projected through the same filters.'],
    ['Where do the pure spectral colours lie on the chromaticity diagram?', 'On the curved edge of the horseshoe', 'In the middle', 'On the straight line at the bottom', 'Outside the horseshoe', 'White is in the middle, the straight line holds the purples.'],
    ['What limits the colours a screen can show?', 'The triangle between its three primaries', 'The number of pixels', 'The size of the screen', 'The refresh rate', 'That triangle is the gamut.'],
    ['Why can no three-primary screen show all colours?', 'The horseshoe is curved, so a triangle inside it cannot fill it', 'There are too many colours to store', 'The eye has four cones', 'Red light is too weak', 'Some colours always lie outside.'],
    ['About how many combinations does an 8-bit-per-colour pixel have?', '16.7 million', '256', '65,536', '1 billion', '256 × 256 × 256.'],
    ['What does a yellow area on a screen really emit?', 'Red and green light', 'Yellow light', 'Blue and red light', 'White light', 'The eye cannot tell it from yellow light.'],
    ['How close can the sharpest eye separate two points?', 'About one arcminute', 'About one degree', 'About one second of arc', 'About ten degrees', 'One sixtieth of a degree.'],
    ['Why does the Bayer filter have two green cells in every four?', 'The eye takes most of its sharpness from green', 'Green filters are cheaper', 'Green light is weaker', 'Red and blue are not needed', 'Green carries most of the brightness detail.']
  ]);
