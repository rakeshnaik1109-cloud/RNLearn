  /* Display series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function tile(svg, x, y, w, h, col, op) { var a = Math.round(x), b = Math.round(y); return box(svg, a, b, Math.round(x + w) - a, Math.round(y + h) - b, col, op); }
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(); }); return b; }); }
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  // an animation that runs for a few seconds after a click; one at a time on each page
  var RAF = 0;
  function motion(sec, fn) { cancelAnimationFrame(RAF); var t0 = performance.now(); (function s() { var t = (performance.now() - t0) / 1000; fn(Math.min(t, sec)); if (t < sec) RAF = requestAnimationFrame(s); })(); }
  function nm(v) { return Math.round(v) + ' nm'; }

  /* Colour science. The CIE 1931 2° colour matching functions, 380–780 nm in 5 nm steps */
  var CMF = [0.001368,3.9e-5,0.00645,0.002236,6.4e-5,0.01055,0.004243,0.00012,0.02005,0.00765,0.000217,0.03621,0.01431,0.000396,0.06785,0.02319,0.00064,0.1102,0.04351,0.00121,0.2074,0.07763,0.00218,0.3713,0.1344,0.004,0.6456,0.2148,0.0073,1.039,0.2839,0.0116,1.386,0.3285,0.01684,1.623,0.3483,0.023,1.747,0.3481,0.0298,1.783,0.3362,0.038,1.772,0.3187,0.048,1.744,0.2908,0.06,1.669,0.2511,0.0739,1.528,0.1954,0.09098,1.288,0.1421,0.1126,1.042,0.09564,0.139,0.813,0.05795,0.1693,0.6162,0.03201,0.208,0.4652,0.0147,0.2586,0.3533,0.0049,0.323,0.272,0.0024,0.4073,0.2123,0.0093,0.503,0.1582,0.0291,0.6082,0.1117,0.06327,0.71,0.07825,0.1096,0.7932,0.05725,0.1655,0.862,0.04216,0.2257,0.9149,0.02984,0.2904,0.954,0.0203,0.3597,0.9803,0.0134,0.4334,0.995,0.00875,0.5121,1,0.00575,0.5945,0.995,0.0039,0.6784,0.9786,0.00275,0.7621,0.952,0.0021,0.8425,0.9154,0.0018,0.9163,0.87,0.00165,0.9786,0.8163,0.0014,1.026,0.757,0.0011,1.057,0.6949,0.001,1.062,0.631,0.0008,1.046,0.5668,0.0006,1.003,0.503,0.00034,0.9384,0.4412,0.00024,0.8544,0.381,0.00019,0.7514,0.321,0.0001,0.6424,0.265,5e-5,0.5419,0.217,3e-5,0.4479,0.175,2e-5,0.3608,0.1382,1e-5,0.2835,0.107,2.118e-22,0.2187,0.0816,0,0.1649,0.061,0,0.1212,0.04458,0,0.0874,0.032,0,0.0636,0.0232,0,0.04677,0.017,0,0.0329,0.01192,0,0.0227,0.00821,0,0.01584,0.005723,0,0.01136,0.004102,0,0.008111,0.002929,0,0.00579,0.002091,0,0.004109,0.001484,0,0.002899,0.001047,0,0.002049,0.00074,0,0.00144,0.00052,0,0.0009999,0.0003611,0,0.0006901,0.0002492,0,0.000476,0.0001719,0,0.0003323,0.00012,0,0.0002348,8.48e-5,0,0.0001662,6e-5,0,0.0001174,4.24e-5,0,8.308e-5,3e-5,0,5.871e-5,2.12e-5,0,4.151e-5,1.499e-5,0];
  function cmf(l) { if (l < 380 || l > 780) return [0, 0, 0]; var u = (l - 380) / 5, i = Math.min(79, Math.floor(u)), t = u - i; return [0, 1, 2].map(function (k) { return CMF[3 * i + k] * (1 - t) + CMF[3 * i + 3 + k] * t; }); }
  // XYZ of a spectrum f(λ), 380–780 nm in 2 nm steps (Y of an equal-energy spectrum of height 1 is about 106.9)
  function spec2xyz(f) { var X = 0, Y = 0, Z = 0, l; for (l = 380; l <= 780; l += 2) { var p = f(l), m = cmf(l); X += p * m[0] * 2; Y += p * m[1] * 2; Z += p * m[2] * 2; } return [X, Y, Z]; }
  function xy(XYZ) { var s = XYZ[0] + XYZ[1] + XYZ[2]; return s > 0 ? [XYZ[0] / s, XYZ[1] / s] : [0.3127, 0.329]; }
  // XYZ → linear sRGB (Rec. 709 primaries, D65 white)
  function xyz2lin(X) { return [3.2406 * X[0] - 1.5372 * X[1] - 0.4986 * X[2], -0.9689 * X[0] + 1.8758 * X[1] + 0.0415 * X[2], 0.0557 * X[0] - 0.2040 * X[1] + 1.0570 * X[2]]; }
  function lin2xyz(r) { return [0.4124 * r[0] + 0.3576 * r[1] + 0.1805 * r[2], 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2], 0.0193 * r[0] + 0.1192 * r[1] + 0.9505 * r[2]]; }
  function enc(v) { v = clamp(v, 0, 1); return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; }
  function dec(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function css(r) { return 'rgb(' + r.map(function (v) { return Math.round(255 * enc(v)); }).join(',') + ')'; }
  // the colour of linear RGB that may lie outside the screen: desaturate towards grey until it fits, then scale to the brightest channel
  function fit(r, bright) { var m = Math.min(r[0], r[1], r[2]), y = 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2], q = r.slice(); if (m < 0) { var t = y / (y - m + 1e-12); q = r.map(function (v) { return y + t * (v - y); }); } var M = maxOf(q); return bright || M > 1 ? q.map(function (v) { return Math.max(0, v / (M || 1)); }) : q.map(function (v) { return Math.max(0, v); }); }
  function xyCol(x, y) { return css(fit(xyz2lin([x / y, 1, (1 - x - y) / y]), true)); }
  function lamCol(l) { var m = cmf(l), f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 680 ? Math.max(0.15, 1 - (l - 680) / 100) : 1; return css(fit(xyz2lin(m), true).map(function (v) { return v * f; })); }
  // cone responses from the colour matching functions (Hunt–Pointer–Estévez matrix), each scaled to a peak of 1
  var LMSK = null;
  function lmsRaw(X) { return [0.4002 * X[0] + 0.7076 * X[1] - 0.0808 * X[2], -0.2263 * X[0] + 1.1653 * X[1] + 0.0457 * X[2], 0.9182 * X[2]]; }
  function lms(l) { if (!LMSK) { LMSK = [0, 0, 0]; for (var k = 380; k <= 780; k++) { var v = lmsRaw(cmf(k)); for (var j = 0; j < 3; j++) LMSK[j] = Math.max(LMSK[j], v[j]); } } var r = lmsRaw(cmf(l)); return r.map(function (v, j) { return Math.max(0, v / LMSK[j]); }); }
  var D65 = [0.3127, 0.3290];
  var GAMUTS = {
    srgb: { name: 'sRGB / Rec. 709', p: [[0.64, 0.33], [0.30, 0.60], [0.15, 0.06]] },
    ntsc: { name: 'NTSC 1953', p: [[0.67, 0.33], [0.21, 0.71], [0.14, 0.08]] },
    p3: { name: 'DCI-P3', p: [[0.680, 0.320], [0.265, 0.690], [0.150, 0.060]] },
    r2020: { name: 'Rec. 2020', p: [[0.708, 0.292], [0.170, 0.797], [0.131, 0.046]] }
  };
  function triArea(P) { return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / 2; }
  var LOCUS = null;
  function locus() { if (!LOCUS) { LOCUS = []; for (var l = 380; l <= 700; l += 1) LOCUS.push(xy(cmf(l)).concat([l])); } return LOCUS; }
  function inside(P, x, y) { var c = false, n = P.length, i, j; for (i = 0, j = n - 1; i < n; j = i++) { if (((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c; } return c; }
  // the horseshoe of all colours as a picture: x 0–0.8, y 0–0.9
  var HORSE = null;
  function horseshoe() {
    if (HORSE) return HORSE;
    var w = 160, h = 180, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var g = cv.getContext && cv.getContext('2d'); if (!g) return '';
    var im = g.createImageData(w, h), L = locus(), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      var x = (i + 0.5) / w * 0.8, y = (h - j - 0.5) / h * 0.9, k = 4 * (j * w + i);
      if (y > 0.002 && inside(L, x, y)) { var r = fit(xyz2lin([x / y, 1, (1 - x - y) / y]), true); im.data[k] = 255 * enc(r[0]); im.data[k + 1] = 255 * enc(r[1]); im.data[k + 2] = 255 * enc(r[2]); im.data[k + 3] = 255; }
    }
    g.putImageData(im, 0, 0); HORSE = cv.toDataURL(); return HORSE;
  }
  // draws the chromaticity diagram in box o = {L,R,T,B}; returns the axes
  function cieDiagram(svg, c, fs, o, labels) {
    var ax = axes(svg, c, fs, ext(o, { x0: 0, x1: 0.8, y0: 0, y1: 0.9, xt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8']], yt: [[0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8']], xl: o.xl || 'x', yl: o.yl || 'y' }));
    var src = horseshoe();
    if (src) el('image', { href: src, x: ax.X(0), y: ax.Y(0.9), width: ax.X(0.8) - ax.X(0), height: ax.Y(0) - ax.Y(0.9), preserveAspectRatio: 'none', opacity: 0.9 }, svg);
    var L = locus();
    el('polygon', { points: L.map(function (p) { return ax.X(p[0]).toFixed(1) + ',' + ax.Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.2 }, svg);
    if (labels !== false) [460, 480, 500, 520, 540, 560, 580, 600, 620].forEach(function (l) { var p = xy(cmf(l)), ox = p[0] - 0.33, oy = p[1] - 0.33, n = Math.hypot(ox, oy) || 1; ox /= n; oy /= n; dot(svg, ax.X(p[0]), ax.Y(p[1]), 2, c.ink2); txt(svg, ax.X(p[0]) + ox * 16, ax.Y(p[1]) - oy * 16 + 4, String(l), { size: fs(8.5), fill: c.muted }); });
    return ax;
  }
  function triangle(svg, ax, P, col, w, da) { return el('polygon', { points: P.map(function (p) { return ax.X(p[0]).toFixed(1) + ',' + ax.Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-dasharray': da || 'none' }, svg); }
  // a bar of the visible spectrum between pixel positions x0 and x1 for 380–780 nm or a given range
  function rainbow(svg, X, a, b, y, h) { for (var l = a; l < b; l += 2) box(svg, X(l), y, X(l + 2) - X(l) + 0.6, h, lamCol(l + 1)); }
