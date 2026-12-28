  /* Plasmonics series helpers */
  // many small points as one path; P in pixels
  function specks(svg, P, s, col, op) { var d = P.map(function (p) { return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'h' + s + 'v' + s + 'h-' + s + 'z'; }).join(''); return el('path', { d: d, fill: col, 'fill-opacity': op || 1 }, svg); }
  // a picture of nx × ny cells coloured by fn(i, j) → [r, g, b]; row 0 at the top
  function raster(svg, x, y, w, h, nx, ny, fn) {
    var cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; var g = cv.getContext('2d'), im = g.createImageData(nx, ny), i, j, k = 0;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var c = fn(i, j); im.data[k++] = c[0]; im.data[k++] = c[1]; im.data[k++] = c[2]; im.data[k++] = 255; }
    g.putImageData(im, 0, 0); return el('image', { x: x, y: y, width: w, height: h, href: cv.toDataURL(), preserveAspectRatio: 'none' }, svg);
  }
  // a CSS colour as [r, g, b]
  function rgbOf(s) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; var g = cv.getContext('2d'); g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3); }
  // a filled rectangle; op is its opacity
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  // a length in metres in everyday units
  function len(m) { var a = Math.abs(m); return a < 1e-6 ? p2(m * 1e9) + ' nm' : a < 1e-3 ? p2(m * 1e6) + ' µm' : a < 1e-2 ? p2(m * 1e3) + ' mm' : a < 1 ? p2(m * 100) + ' cm' : a < 1000 ? p2(m) + ' m' : p2(m / 1000) + ' km'; }
  // a value with an SI prefix: eng(0.0047, 'F') → 4.7 mF
  function eng(v, u) { if (!v) return '0 ' + u; var a = Math.abs(v), P = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']], i; for (i = 0; i < P.length - 1; i++) if (a >= P[i][0] * 0.9995) break; var x = v / P[i][0]; return (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(3)))).replace('-', '−') + ' ' + P[i][1] + u; }
  // the eye's response to a wavelength in nm (fit by Wyman, Sloan and Shirley) and the screen colour of a spectrum
  function eye(l) { function g(m, a, b) { var t = (l - m) / (l < m ? a : b); return Math.exp(-t * t / 2); } return [1.056 * g(599.8, 37.9, 31) + 0.362 * g(442, 16, 26.7) - 0.065 * g(501.1, 20.4, 26.2), 0.821 * g(568.8, 46.9, 40.5) + 0.286 * g(530.9, 16.3, 31.1), 1.217 * g(437, 11.8, 36) + 0.681 * g(459, 26, 13.8)]; }
  function xyzOf(f) { var s = [0, 0, 0], l; for (l = 380; l <= 760; l += 2) { var e = eye(l), v = f(l); s[0] += e[0] * v; s[1] += e[1] * v; s[2] += e[2] * v; } return s; }
  // white: a brightness to divide by, or nothing to make the colour as bright as possible
  function hue(s, white) { var r = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], m = white || Math.max(r[0], r[1], r[2], 1e-9); return 'rgb(' + r.map(function (v) { v = Math.max(0, Math.min(1, v / m)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  function wave(l) { var e = eye(l); return hue([e[0], e[1], e[2]], 1); }
  var GOLD = '#ca8a04', SILVER = '#64748b';
  // complex numbers as [re, im]
  function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cscl(a, s) { return [a[0] * s, a[1] * s]; }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function csqrt(a) { var m = Math.hypot(a[0], a[1]), r = Math.sqrt(Math.max(0, (m + a[0]) / 2)), i = Math.sqrt(Math.max(0, (m - a[0]) / 2)); return a[1] < 0 ? [r, -i] : [r, i]; }
  function cexp(a) { var e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; }
  function cabs(a) { return Math.hypot(a[0], a[1]); }
  // gold and silver: photon energy in eV, n and k measured by Johnson and Christy (1972)
  var JC = {
    Au: [[0.64, 0.92, 13.78], [0.77, 0.56, 11.21], [0.89, 0.43, 9.519], [1.02, 0.35, 8.145], [1.14, 0.27, 7.15], [1.26, 0.22, 6.35], [1.39, 0.17, 5.663], [1.51, 0.16, 5.083], [1.64, 0.14, 4.542], [1.76, 0.13, 4.103], [1.88, 0.14, 3.697], [2.01, 0.21, 3.272], [2.14, 0.29, 2.863], [2.26, 0.43, 2.455], [2.38, 0.62, 2.081], [2.5, 1.04, 1.833], [2.63, 1.31, 1.849], [2.75, 1.38, 1.914], [2.88, 1.45, 1.948], [3, 1.46, 1.958], [3.12, 1.47, 1.952], [3.25, 1.46, 1.933], [3.37, 1.48, 1.895], [3.5, 1.5, 1.866], [3.62, 1.48, 1.871], [3.74, 1.48, 1.883], [3.87, 1.54, 1.898], [3.99, 1.53, 1.893], [4.12, 1.53, 1.889]],
    Ag: [[0.64, 0.24, 14.08], [0.77, 0.15, 11.85], [0.89, 0.13, 10.1], [1.02, 0.09, 8.828], [1.14, 0.04, 7.795], [1.26, 0.04, 6.992], [1.39, 0.04, 6.312], [1.51, 0.04, 5.727], [1.64, 0.03, 5.242], [1.76, 0.04, 4.838], [1.88, 0.05, 4.483], [2.01, 0.06, 4.152], [2.14, 0.05, 3.858], [2.26, 0.06, 3.586], [2.38, 0.05, 3.324], [2.5, 0.05, 3.093], [2.63, 0.05, 2.869], [2.75, 0.04, 2.657], [2.88, 0.04, 2.462], [3, 0.05, 2.275], [3.12, 0.05, 2.07], [3.25, 0.05, 1.864], [3.37, 0.07, 1.657], [3.5, 0.1, 1.419], [3.62, 0.14, 1.142], [3.74, 0.17, 0.829], [3.87, 0.81, 0.392], [3.99, 1.13, 0.616], [4.12, 1.34, 0.964]]
  };
  // permittivity at a wavelength in nm; the field turns as exp(−iωt), so loss is a positive imaginary part
  function eps(m, l) { var T = JC[m], E = Math.max(T[0][0], Math.min(T[T.length - 1][0], 1239.84 / l)), i = 1; while (i < T.length - 1 && T[i][0] < E) i++; var a = T[i - 1], b = T[i], t = (E - a[0]) / (b[0] - a[0]), n = a[1] + t * (b[1] - a[1]), k = a[2] + t * (b[2] - a[2]); return [n * n - k * k, 2 * n * k]; }
  // Mie's solution for a sphere of diameter d nm in a medium of index nm: {ext, sca, abs} in units of its cross-section
  function mie(e, d, l, nm) {
    var x = Math.PI * d * nm / l, m = cscl(csqrt(e), 1 / nm), mx = cscl(m, x), N = Math.ceil(x + 4 * Math.pow(x, 1 / 3) + 2), M = Math.ceil(Math.max(N, cabs(mx)) + 15), D = new Array(M + 1), n, qe = 0, qs = 0;
    D[M] = [0, 0]; for (n = M; n > 0; n--) { var r = cdiv([n, 0], mx); D[n - 1] = csub(r, cdiv([1, 0], cadd(D[n], r))); }
    var p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x);
    for (n = 1; n <= N; n++) {
      var p = (2 * n - 1) / x * p1 - p0, c = (2 * n - 1) / x * c1 - c0, xi = [p, -c], xo = [p1, -c1];
      var fa = cadd(cdiv(D[n], m), [n / x, 0]), fb = cadd(cmul(D[n], m), [n / x, 0]);
      var a = cdiv(csub(cscl(fa, p), [p1, 0]), csub(cmul(fa, xi), xo)), b = cdiv(csub(cscl(fb, p), [p1, 0]), csub(cmul(fb, xi), xo));
      qe += (2 * n + 1) * (a[0] + b[0]); qs += (2 * n + 1) * (cabs2(a) + cabs2(b)); p0 = p1; p1 = p; c0 = c1; c1 = c;
    }
    qe *= 2 / x / x; qs *= 2 / x / x; return { ext: qe, sca: qs, abs: Math.max(0, qe - qs) };
  }
  // a stack for light polarised in the plane of incidence: E = permittivities from first to last, d = thicknesses in nm of the inner layers,
  // s = index times sine of the angle; returns {r, t, R, T} (t for the magnetic field)
  function stack(E, d, l, s) {
    var k0 = 2 * Math.PI / l, q = E.map(function (e) { var z = csqrt(csub(e, [s * s, 0])); return z[1] < 0 ? cscl(z, -1) : z; }), y = q.map(function (z, i) { return cdiv(z, E[i]); }), i, A = [1, 0], B = [0, 0];
    for (i = E.length - 1; i > 0; i--) {
      if (i < E.length - 1) { var ph = cexp(cmul([0, 1], cscl(q[i], k0 * d[i - 1]))); A = cdiv(A, ph); B = cmul(B, ph); }
      var g = cdiv(y[i], y[i - 1]), sp = cscl(cadd([1, 0], g), 0.5), sm = cscl(csub([1, 0], g), 0.5), a = cadd(cmul(sp, A), cmul(sm, B)); B = cadd(cmul(sm, A), cmul(sp, B)); A = a;
    }
    var r = cdiv(B, A), t = cdiv([1, 0], A), n = E.length - 1; return { r: r, t: t, R: cabs2(r), T: cabs2(t) * y[n][0] / y[0][0] };
  }
  // white light after a filter f(wavelength), as a colour as bright as it would look
  var WHITE = null;
  function lit(f, gain) { WHITE = WHITE || xyzOf(function () { return 1; }); var s = xyzOf(f), w = 3.2406 * WHITE[0] - 1.5372 * WHITE[1] - 0.4986 * WHITE[2], v = 0.0557 * WHITE[0] - 0.204 * WHITE[1] + 1.057 * WHITE[2], g = -0.9689 * WHITE[0] + 1.8758 * WHITE[1] + 0.0415 * WHITE[2], a = [3.2406 * s[0] - 1.5372 * s[1] - 0.4986 * s[2], -0.9689 * s[0] + 1.8758 * s[1] + 0.0415 * s[2], 0.0557 * s[0] - 0.204 * s[1] + 1.057 * s[2]], c = [a[0] / w, a[1] / g, a[2] / v], m = gain === 'max' ? 1 / Math.max(c[0], c[1], c[2], 1e-9) : gain || 1; return 'rgb(' + c.map(function (u) { u = Math.max(0, Math.min(1, u * m)); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
  // a strip of the visible spectrum under a plot whose horizontal axis is the wavelength
  function rainbow(svg, ax, o, h) { var l, a = Math.max(390, o.x0), b = Math.min(740, o.x1); for (l = a; l < b; l += 5) box(svg, ax.X(l), o.B - (h || 6), ax.X(Math.min(b, l + 5)) - ax.X(l) + 0.5, h || 6, wave(l)); }
  // the highest point of f between a and b: [x, f]
  function peak(f, a, b, st) { var x, m = -1e99, at = a; for (x = a; x <= b; x += st || 1) { var y = f(x); if (y > m) { m = y; at = x; } } return [at, m]; }
  // a colour scale from dark to light for strengths v between 0 and 1
  function fire(v) { v = Math.max(0, Math.min(1, v)); var S = [[12, 10, 40], [84, 20, 110], [187, 55, 84], [249, 142, 9], [252, 255, 164]], i = Math.min(3, Math.floor(v * 4)), t = v * 4 - i; return [0, 1, 2].map(function (k) { return Math.round(S[i][k] + (S[i + 1][k] - S[i][k]) * t); }); }
  // Two equal spheres (diameter d, gap g, permittivity e, in a medium em) in a field along their axis, much smaller than the wavelength.
  // Solved with N multipoles each; A[l] is the strength of multipole l (index 0 unused), D the distance of the centres.
  function pair(e, em, d, g, N) {
    N = N || Math.min(48, Math.max(8, Math.round(9 * Math.sqrt(d / g)))); var a = d / 2, D = d + g, q = a / D, n, l, j, M = [], b = [];
    for (n = 1; n <= N; n++) { var be = cdiv(cscl(csub(e, [em, 0]), n), cadd(cscl(e, n), [(n + 1) * em, 0])), row = new Float64Array(2 * N + 2), c = Math.pow(q, n + 1); for (l = 1; l <= N; l++) { c *= q * (n + l) / l; row[2 * l - 2] = -be[0] * c + (l === n ? 1 : 0); row[2 * l - 1] = -be[1] * c; } if (n === 1) { row[2 * N] = be[0]; row[2 * N + 1] = be[1]; } M.push(row); }
    for (n = 0; n < N; n++) { var pv = M[n], pr = pv[2 * n], pi = pv[2 * n + 1], den = pr * pr + pi * pi; for (j = n + 1; j < N; j++) { var R = M[j], xr = (R[2 * n] * pr + R[2 * n + 1] * pi) / den, xi = (R[2 * n + 1] * pr - R[2 * n] * pi) / den; for (l = n; l <= N; l++) { R[2 * l] -= xr * pv[2 * l] - xi * pv[2 * l + 1]; R[2 * l + 1] -= xr * pv[2 * l + 1] + xi * pv[2 * l]; } } }
    var A = new Array(N + 1); for (n = N - 1; n >= 0; n--) { var s = [M[n][2 * N], M[n][2 * N + 1]]; for (l = n + 1; l < N; l++) s = csub(s, cmul([M[n][2 * l], M[n][2 * l + 1]], A[l + 1])); A[n + 1] = cdiv(s, [M[n][2 * n], M[n][2 * n + 1]]); } A[0] = [0, 0];
    return { A: A, N: N, a: a, D: D };
  }
  // the field in the middle of the gap, compared with the light that comes in
  function gapField(S) { var E = [1, 0], q = S.a / (S.D / 2), l, c = q * q; for (l = 1; l <= S.N; l++) { c *= q; E = cadd(E, cscl(S.A[l], 2 * (l + 1) * c)); } return cabs(E); }
  // the field at a point outside, z along the axis from the middle of the gap and x across: its strength
  function pairField(S, z, x) {
    var ez = [1, 0], ex = [0, 0]; [-1, 1].forEach(function (sd) { var zz = z - sd * S.D / 2, r = Math.hypot(zz, x), u = zz / r, s = x / r, p0 = 1, p1 = u, l, c = S.a / r, cc = c; for (l = 1; l <= S.N; l++) { cc *= c; var dp = l * (p0 - u * p1), A = sd < 0 ? S.A[l] : cscl(S.A[l], l % 2 ? 1 : -1), er = (l + 1) * cc * c * p1, et = s > 1e-9 ? cc * c * dp / s : 0; ez = cadd(ez, cscl(A, er * u - et * s)); ex = cadd(ex, cscl(A, er * s + et * u)); var p = ((2 * l + 1) * u * p1 - l * p0) / (l + 1); p0 = p1; p1 = p; } }); return Math.sqrt(cabs2(ez) + cabs2(ex));
  }
