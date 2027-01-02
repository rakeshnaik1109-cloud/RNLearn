  /* Series helpers */
  function box(svg, x, y, w, h, col, op, st) { return el('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), fill: col, 'fill-opacity': op === undefined ? 1 : op, stroke: st || 'none' }, svg); }
  function line(svg, x1, y1, x2, y2, col, w, da) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.5, 'stroke-dasharray': da || 'none' }, svg); }
  function shape(svg, P, attrs) { var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }; for (var k in attrs) a[k] = attrs[k]; return el('polygon', a, svg); }
  function clipO(svg, o) { return clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); }
  function maxOf(a) { var m = -Infinity, i; for (i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function whole(n) { return Math.round(n).toLocaleString('en-US'); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function toggles(ctr, names, on, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.classList.toggle('active', !!on[i]); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; b.classList.toggle('active', !!on[i]); cb(i); }); return b; }); }
  function acts(ctr, names, cb) { var row = div('', ctr); row.style.cssText = ROW_CSS; return names.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { cb(i); }); return b; }); }
  // eigenvalues and eigenvectors of a real symmetric matrix (Jacobi), sorted by value: { e: [...], v: [vector, …] }
  function eigs(M) {
    var n = M.length, A = M.map(function (r) { return r.slice(); }), V = A.map(function (_, i) { return A.map(function (_, j) { return i === j ? 1 : 0; }); }), s, p, q, k;
    for (s = 0; s < 30; s++) {
      var off = 0; for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) off += A[p][q] * A[p][q]; if (off < 1e-16) break;
      for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { var a = A[p][q]; if (Math.abs(a) < 1e-12) continue; var th = (A[q][q] - A[p][p]) / (2 * a), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c, x, y; for (k = 0; k < n; k++) { x = A[k][p]; y = A[k][q]; A[k][p] = c * x - z * y; A[k][q] = z * x + c * y; } var P = A[p], Q = A[q]; for (k = 0; k < n; k++) { x = P[k]; y = Q[k]; P[k] = c * x - z * y; Q[k] = z * x + c * y; } for (k = 0; k < n; k++) { x = V[k][p]; y = V[k][q]; V[k][p] = c * x - z * y; V[k][q] = z * x + c * y; } }
    }
    var o = A.map(function (_, i) { return i; }).sort(function (i, j) { return A[i][i] - A[j][j]; }); return { e: o.map(function (i) { return A[i][i]; }), v: o.map(function (i) { return V.map(function (r) { return r[i]; }); }) };
  }
  function zeros(n) { var a = [], i, j; for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(0); } return a; }
  // two-pane layout that stacks on phones: returns { S, a, b }
  function duo(w, q, H, label) { var W = w.clientWidth || q.clientWidth || 700, big = W >= 560, S = newSVG(w, q, big ? H : 2 * H - 16, label); return { S: S, big: big, a: big ? { L: 50, R: S.W * 0.5 - 12, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: 18, B: H - 52 }, b: big ? { L: S.W * 0.5 + 54, R: S.W - 14, T: 18, B: H - 46 } : { L: 46, R: S.W - 12, T: H + 6, B: 2 * H - 62 } }; }
  function hsv(h) { h = ((h % 1) + 1) % 1; var f = function (n) { var k = (n + h * 6) % 6; return Math.round(235 - 190 * Math.max(0, Math.min(k, 4 - k, 1))); }; return 'rgb(' + f(5) + ',' + f(3) + ',' + f(1) + ')'; }
  function lim(o, x) { for (var k in x) o[k] = x[k]; return o; }
  // figure frame: state s, controls ['s', key, label, min, max, step, unit or formatter], ['p', key, names], ['t', key, names], ['a', names, fn]
  function fig(q, id, s, ctl, draw) {
    s._w = div('', q); s._q = q; var ctr = div('fig-controls', q), out;
    function run() { ctl.forEach(function (k) { if (k[0] === 's' && typeof k[6] === 'function') setVal(ctr, id + '-' + k[1], k[6](s[k[1]])); }); draw(s, out); }
    ctl.forEach(function (k) {
      if (k[0] === 's') sld(ctr, id + '-' + k[1], k[2], k[3], k[4], k[5], s[k[1]], typeof k[6] === 'string' ? k[6] : '', function (v) { s[k[1]] = v; run(); });
      else if (k[0] === 'p') { var set = buttons(ctr, k[2], function (i) { s[k[1]] = i; set(i); run(); }); set(s[k[1]]); }
      else if (k[0] === 't') toggles(ctr, k[2], s[k[1]], run);
      else acts(ctr, k[1], function (i) { k[2](s, i); run(); });
    });
    s._run = run; out = readout(q); live(run);
  }
  function tx(x) { if (!x.xt) x.xt = niceTicks(x.x0, x.x1, 5); if (!x.yt) x.yt = niceTicks(x.y0, x.y1, 4); return x; }
  function chart(s, H, label, x, pw) { var S = newSVG(s._w, s._q, H, label), c = C(), o = wide(lim({ L: 54, R: S.W - 14, T: 16, B: H - 46 }, tx(x)), S.W, pw || 720, 54); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, o: o, ax: axes(S.svg, c, S.fs, o), g: clipO(S.svg, o) }; }
  function two(s, H, label, xa, xb) { var D = duo(s._w, s._q, H, label), S = D.S, c = C(), p = function (o, x) { var h = { S: S, svg: S.svg, fs: S.fs, c: c, o: o }; if (x) { lim(o, tx(x)); h.ax = axes(S.svg, c, S.fs, o); } h.g = clipO(S.svg, o); return h; }; return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: c, big: D.big, A: p(D.a, xa), B: p(D.b, xb) }; }
  function canvas(s, H, label) { var S = newSVG(s._w, s._q, H, label); return { S: S, svg: S.svg, fs: S.fs, W: S.W, c: C() }; }
  function crv(h, f, col, w, da, n) { return fplot(h.g, h.ax, h.o, f, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }, n || 240); }
  function pts(h, P, col, w, da) { return poly(h.g, P, h.ax.X, h.ax.Y, { stroke: col, 'stroke-width': w || 2.6, 'stroke-dasharray': da || 'none' }); }
  function mark(h, x, y, col, r) { return dot(h.svg, h.ax.X(x), h.ax.Y(y), r || 6, col || RED, h.c.surface); }
  function key(h, items, dx, dy) { vleg(h.svg, items, h.o.L + (dx || 12), h.o.T + (dy || 8), h.fs, h.c.ink2); }
  function say(out, a, b) { out.innerHTML = a + (b ? NOTE + b + '</span>' : ''); }
  // colour picture of f(i, j) → colour, nx × ny cells of size s
  function pic(svg, x0, y0, nx, ny, s, f) { for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) cell(svg, x0 + i * s, y0 + j * s, s, s, f(i, j)); }
  function size(W, n, mx) { return Math.max(2, Math.floor(Math.min(mx, (W - 16) / n) * 2) / 2); }
  function fit(s, n, mx) { return size(s._w.clientWidth || s._q.clientWidth || 700, n, mx); }
  function glow(v) { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? rgbmix([13, 11, 30], [200, 50, 40], v * 2) : rgbmix([200, 50, 40], [255, 236, 130], v * 2 - 1); }
  // colour of a wavelength in nanometres
  function wcol(l) { var r = 0, g = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1; var f = function (v) { return Math.round(230 * Math.pow(Math.max(0, Math.min(1, v)), 0.8)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  // layered stack at normal incidence: L = [[index, thickness], …] between air and index ns; returns reflected share
  function stackR(L, lam, ns) { var a = 1, b = 0, c = 0, d = 1, i; for (i = 0; i < L.length; i++) { var n = L[i][0], p = 2 * Math.PI * n * L[i][1] / lam, C1 = Math.cos(p), S1 = Math.sin(p), A = a * C1 - b * n * S1, B = a * S1 / n + b * C1, Cc = c * C1 + d * n * S1, Dd = -c * S1 / n + d * C1; a = A; b = B; c = Cc; d = Dd; } /* M = [[a, i b], [i c, d]] */ var x = a - d * ns, y = b * ns - c, u = a + d * ns, v = b * ns + c; return (x * x + y * y) / (u * u + v * v); }
  function rgb(r, g, b) { var f = function (v) { return Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function powS(lo, hi) { return function (v) { return Math.pow(10, lo + (hi - lo) * v / 100); }; }
  function grey(v) { v = Math.round(255 * Math.max(0, Math.min(1, v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  // thin-film merits: average reflected share over a band
  function band(L, a, b, n, ns) { var s = 0, i; for (i = 0; i < n; i++) s += stackR(L, a + (b - a) * i / (n - 1), ns); return s / n; }
  // reflected light as a colour (rough) and strength
  function tint(L, ns, g) { var r = 0, gg = 0, b = 0, i; for (i = 0; i < 5; i++) { r += stackR(L, 600 + 15 * i, ns) / 5; gg += stackR(L, 520 + 12 * i, ns) / 5; b += stackR(L, 440 + 10 * i, ns) / 5; } return rgb(r * g, gg * g, b * g); }
  /* Waves in two dimensions: 58 x 46 cells, 12 cells per wavelength in air, absorbing frame of 7 cells.
     The matrix is complex, symmetric and banded; it is factorised once and then solved for any source. */
  var WX = 58, WY = 46, WP = 7, DX = 16, DN = 10, DY = 8, DM = 30, GLASS = 4;
  function waves(eps, cells) {
    var n = WX * WY, b = WY, w = b + 1, R = new Float64Array(n * w), I = new Float64Array(n * w), k = 2 * Math.PI / (cells || 12), i, j, m, p, q;
    function st(x, N) { var d = Math.max(0, WP - 0.5 - x, x - (N - 1 - WP + 0.5)) / WP; return 3.2 * d * d / k * 0.5; }
    function rat(a, c) { var d = 1 + c * c; return [(1 + a * c) / d, (a - c) / d]; } // (1 + i a) / (1 + i c)
    var c, sx, sy, e, r;
    for (i = 0; i < WX; i++) for (j = 0; j < WY; j++) {
      p = i * WY + j; sx = st(i, WX); sy = st(j, WY); e = k * k * eps[p]; R[p * w] += e * (1 - sx * sy); I[p * w] += e * (sx + sy);
      c = rat(sy, st(i - 0.5, WX)); R[p * w] -= c[0]; I[p * w] -= c[1];
      c = rat(sy, st(i + 0.5, WX)); R[p * w] -= c[0]; I[p * w] -= c[1]; if (i < WX - 1) { R[p * w + b] = c[0]; I[p * w + b] = c[1]; }
      c = rat(sx, st(j - 0.5, WY)); R[p * w] -= c[0]; I[p * w] -= c[1];
      c = rat(sx, st(j + 0.5, WY)); R[p * w] -= c[0]; I[p * w] -= c[1]; if (j < WY - 1) { R[p * w + 1] = c[0]; I[p * w + 1] = c[1]; }
    }
    var lr = new Float64Array(w), li = new Float64Array(w);
    for (p = 0; p < n; p++) {
      var o = p * w, dr = R[o], di = I[o], dd = dr * dr + di * di, mx = Math.min(b, n - 1 - p);
      for (i = 1; i <= mx; i++) { lr[i] = (R[o + i] * dr + I[o + i] * di) / dd; li[i] = (I[o + i] * dr - R[o + i] * di) / dd; }
      for (i = 1; i <= mx; i++) { var ar = lr[i], ai = li[i]; if (ar === 0 && ai === 0) continue; q = (p + i) * w - i; for (m = i; m <= mx; m++) { var xr = R[o + m], xi = I[o + m]; R[q + m] -= ar * xr - ai * xi; I[q + m] -= ar * xi + ai * xr; } }
      for (i = 1; i <= mx; i++) { R[o + i] = lr[i]; I[o + i] = li[i]; }
    }
    return function (br, bi) {
      var x = Float64Array.from(br), y = bi ? Float64Array.from(bi) : new Float64Array(n), p, i, o, mx, a, c;
      for (p = 0; p < n; p++) { o = p * w; mx = Math.min(b, n - 1 - p); a = x[p]; c = y[p]; if (a || c) for (i = 1; i <= mx; i++) { x[p + i] -= R[o + i] * a - I[o + i] * c; y[p + i] -= R[o + i] * c + I[o + i] * a; } }
      for (p = n - 1; p >= 0; p--) { o = p * w; mx = Math.min(b, n - 1 - p); var d = R[o] * R[o] + I[o] * I[o], s = (x[p] * R[o] + y[p] * I[o]) / d, t = (y[p] * R[o] - x[p] * I[o]) / d; for (i = 1; i <= mx; i++) { s -= R[o + i] * x[p + i] - I[o + i] * y[p + i]; t -= R[o + i] * y[p + i] + I[o + i] * x[p + i]; } x[p] = s; y[p] = t; }
      return { r: x, i: y };
    };
  }
  function at(i, j) { return i * WY + j; }
  function beam() { var b = new Float64Array(WX * WY), j; for (j = WP; j < WY - WP; j++) b[at(9, j)] = Math.exp(-Math.pow((j - 22.5) / 14, 4)); return b; }
  function spike(i, j) { var b = new Float64Array(WX * WY); b[at(i, j)] = 1; return b; }
  // pattern d (DN x DM shares of glass, index a * DM + b) as permittivity
  function room(d) { var e = new Float64Array(WX * WY).fill(1); if (d) for (var a = 0; a < DN; a++) for (var b = 0; b < DM; b++) e[at(DX + a, DY + b)] = 1 + (GLASS - 1) * d[a * DM + b]; return e; }
  var EMPTY = {};
  function empty(c) { c = c || 12; if (!EMPTY[c]) { var f = waves(room(), c)(beam()); EMPTY[c] = f.r[at(46, 22)] * f.r[at(46, 22)] + f.i[at(46, 22)] * f.i[at(46, 22)]; } return EMPTY[c]; }
  // brightness at the target and (if wanted) what more glass at each design cell would change
  function bright(d, tx, ty, grad, c) {
    c = c || 12; var S = waves(room(d), c), f = S(beam()), t = at(tx, ty), er = f.r[t], ei = f.i[t], o = { v: (er * er + ei * ei) / empty(c), f: f }; if (!grad) return o;
    var a = S(spike(tx, ty)), k2 = Math.pow(2 * Math.PI / c, 2), g = new Float64Array(DN * DM); o.a = a;
    for (var i = 0; i < DN; i++) for (var j = 0; j < DM; j++) { var p = at(DX + i, DY + j), pr = a.r[p] * f.r[p] - a.i[p] * f.i[p], pi = a.r[p] * f.i[p] + a.i[p] * f.r[p]; g[i * DM + j] = -2 * k2 * (GLASS - 1) * (er * pr + ei * pi) / empty(c); }
    o.g = g; return o;
  }
  // blur with a cone of radius r (cells), and sharpen around the level h with strength b
  function blur(d, r) { if (r < 1) return Float64Array.from(d); var o = new Float64Array(DN * DM), m = Math.ceil(r); for (var i = 0; i < DN; i++) for (var j = 0; j < DM; j++) { var s = 0, w = 0; for (var a = -m; a <= m; a++) for (var b = -m; b <= m; b++) { var q = r - Math.hypot(a, b); if (q <= 0) continue; w += q; var x = i + a, y = j + b; if (x >= 0 && x < DN && y >= 0 && y < DM) s += q * d[x * DM + y]; } o[i * DM + j] = s / w; } return o; }
  function sharp(d, b, h) { if (h === undefined) h = 0.5; var t = Math.tanh(b * h), n = t + Math.tanh(b * (1 - h)); return d.map(function (x) { return (t + Math.tanh(b * (x - h))) / n; }); }
  function slope(d, b, h) { if (h === undefined) h = 0.5; var n = Math.tanh(b * h) + Math.tanh(b * (1 - h)); return d.map(function (x) { var q = Math.tanh(b * (x - h)); return b * (1 - q * q) / n; }); }
  // one step uphill for a list of wishes [target x, target y, cells per wavelength]; levels: list of edges to be tried (robust design)
  function uphill(d, goals, r, b, step, levels) {
    var g = new Float64Array(DN * DM), F = blur(d, r), L = levels || [0.5], all = [], i;
    L.forEach(function (h) { var P = b ? sharp(F, b, h) : F, D = b ? slope(F, b, h) : null; goals.forEach(function (w) { var o = bright(P, w[0], w[1], true, w[2]); all.push({ v: o.v, g: D ? o.g.map(function (x, i) { return x * D[i]; }) : o.g, f: o.f }); }); });
    var mn = Math.min.apply(null, all.map(function (a) { return a.v; })); all.forEach(function (a) { var w = all.length > 1 ? Math.exp(-4 * (a.v / mn - 1)) : 1; for (i = 0; i < g.length; i++) g[i] += w * a.g[i]; });
    g = blur(g, r); var q = Math.sqrt(sum(Array.from(g, function (x) { return x * x; })) / g.length) || 1; for (i = 0; i < g.length; i++) d[i] = Math.max(0, Math.min(1, d[i] + Math.max(-2 * step, Math.min(2 * step, step * g[i] / q)))); return { v: mn, all: all };
  }
  // patterns as text: 300 cells in 75 hexadecimal digits
  function packed(h) { var d = new Float64Array(DN * DM); for (var i = 0; i < h.length; i++) { var v = parseInt(h[i], 16); for (var k = 0; k < 4; k++) d[i * 4 + k] = (v >> (3 - k)) & 1; } return d; }
  // picture of the wave room with the pattern drawn over it; what: brightness or wave
  function scene(h, x0, y0, c, f, d, o) { o = o || {}; var mx = o.mx || 1, i, j; pic(h.svg, x0, y0, WX - 2 * WP, WY - 2 * WP, c, function (i, j) { var p = at(i + WP, j + WP); if (o.wave) { return redblue(Math.max(-1, Math.min(1, f.r[p] / mx))); } return glow(Math.pow((f.r[p] * f.r[p] + f.i[p] * f.i[p]) / mx, 0.6)); }); if (d) for (i = 0; i < DN; i++) for (j = 0; j < DM; j++) if (d[i * DM + j] > 0.04) box(h.svg, x0 + (DX - WP + i) * c, y0 + (DY - WP + j) * c, c + 0.2, c + 0.2, o.ink || '#ffffff', 0.5 * d[i * DM + j]); }
  // average reflection of a stack on glass over the visible (420-680 nm), m colours
  function vis(L, m) { return band(L, 420, 680, m || 27, 1.52); }
  function worst(L) { var w = 0, l; for (l = 420; l <= 680; l += 5) w = Math.max(w, stackR(L, l, 1.52)); return w; }
  function pc(v, d) { return num(100 * v, d === undefined ? 1 : d) + '%'; }
