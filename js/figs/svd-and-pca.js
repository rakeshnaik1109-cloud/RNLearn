/* ==========================================================================
   RNLearn — Linear Algebra You Can See | SVD and PCA, Part 7
   ========================================================================== */
(function () {
  'use strict';

  var FIG = window.FIG || (window.FIG = {});
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = el('text', {
      x: x, y: y, 'text-anchor': o.anchor || 'middle',
      'font-size': o.size || 12, 'font-family': o.font || FIG.getCSSVar('--font-sans'),
      'font-weight': o.weight || 400, fill: o.fill || FIG.getCSSVar('--ink')
    }, parent);
    t.textContent = s;
    return t;
  }
  function div(cls, parent, html) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    if (parent) parent.appendChild(d);
    return d;
  }
  function btn(label, parent, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls || 'fig-map-btn';
    b.textContent = label;
    parent.appendChild(b);
    return b;
  }
  function onTheme(fn) {
    if (!window.MutationObserver) return;
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keyClick(node, fn) {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function onResize(fn) {
    var last = 0;
    window.addEventListener('resize', function () { var w = window.innerWidth; if (Math.abs(w - last) > 20) { last = w; fn(); } });
  }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }
  function C() {
    return {
      ink: FIG.getCSSVar('--ink', '#17181c'),
      ink2: FIG.getCSSVar('--ink-secondary', '#4a4d57'),
      muted: FIG.getCSSVar('--ink-muted', '#6b6f7b'),
      faint: FIG.getCSSVar('--ink-faint', '#a2a6b4'),
      accent: FIG.getCSSVar('--accent', '#1b4965'),
      border: FIG.getCSSVar('--border', '#e2e0da'),
      surface: FIG.getCSSVar('--surface', '#ffffff'),
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';

  /* Physics helpers */
  var KB = 1.380649e-23, EV = 1.602176634e-19, YEAR = 365.25 * 86400;
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qf(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sci(v, d) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(e) < 3) return sig2(v);
    return m.toFixed(d === undefined ? 1 : d - 1) + ' × 10' + sup(e);
  }
  function oneIn(p) {
    if (p >= 0.5) return 'about 1 in 2 or worse';
    if (p < 1e-15) return 'less than 1 in 10' + sup(15);
    var n = 1 / p;
    if (n < 1e4) return '1 in ' + Math.round(n).toLocaleString('en-GB');
    return '1 in ' + sci(n, 2);
  }
  function sig2(v) { return Number(Number(v).toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }
  function duration(s) {
    if (!isFinite(s) || s > 1e30) return 'longer than the age of the universe';
    var a = Math.abs(s);
    if (a < 1e-6) return sci(s * 1e9, 2) + ' ns';
    if (a < 1e-3) return sig2(s * 1e6) + ' µs';
    if (a < 1) return sig2(s * 1e3) + ' ms';
    if (a < 120) return sig2(s) + ' s';
    if (a < 7200) return sig2(s / 60) + ' minutes';
    if (a < 2 * 86400) return sig2(s / 3600) + ' hours';
    if (a < YEAR) return sig2(s / 86400) + ' days';
    if (a < 1e3 * YEAR) return sig2(s / YEAR) + ' years';
    if (a > 4.35e17) return sci(s / YEAR, 2) + ' years (longer than the age of the universe)';
    return sci(s / YEAR, 2) + ' years';
  }

  /* shared plotting helpers (Parts 3 onwards) */
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl
    function X(v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    (o.xt || []).forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 38);
      var t = el('text', { x: yx, y: (o.T + o.B) / 2, 'text-anchor': 'middle', 'font-size': fs(10), fill: c.ink2, 'font-family': FIG.getCSSVar('--font-sans'), transform: 'rotate(-90 ' + yx + ' ' + ((o.T + o.B) / 2) + ')' }, svg);
      t.textContent = o.yl;
    }
    return { X: X, Y: Y };
  }
  function poly(svg, pts, X, Y, attrs) {
    var a = { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }

  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function setR(container, id, v) { var i = container.querySelector('#' + id); if (i) i.value = v; }
  function clipG(svg, x, y, w, h) {
    var cid = 'mc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(2))); }
  function p3(x) { return Math.abs(x) >= 1000 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(3))); }
  function num(x, d) { var s = Number(x).toFixed(d === undefined ? 2 : d); return s.replace('-', '−'); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; return o; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  // a standard x–y plot of functions; o: {L,R,T,B,x0,x1,y0,y1,xl,yl} → axes with nice ticks and a zero line
  function plotAxes(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, o.nx || 6); o.yt = o.yt || niceTicks(o.y0, o.y1, o.ny || 5);
    var ax = axes(svg, c, fs, o);
    if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
    if (o.x0 < 0 && o.x1 > 0) el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted, 'stroke-width': 1 }, svg);
    return ax;
  }
  function fplot(svg, ax, o, f, attrs, n) {
    var P = [], N = n || 400, seg = [];
    for (var k = 0; k <= N; k++) {
      var x = o.x0 + (o.x1 - o.x0) * k / N, y = f(x);
      if (!isFinite(y) || y > o.y1 + 10 * (o.y1 - o.y0) || y < o.y0 - 10 * (o.y1 - o.y0)) { if (P.length > 1) seg.push(P); P = []; continue; }
      P.push([x, Math.max(o.y0 - (o.y1 - o.y0), Math.min(o.y1 + (o.y1 - o.y0), y))]);
    }
    if (P.length > 1) seg.push(P);
    var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    seg.forEach(function (S) { poly(g, S, ax.X, ax.Y, attrs); });
    return g;
  }
  function legend(svg, items, x, y, fs, c) {
    var lx = x, tw = 0;
    items.forEach(function (q) { tw += 30 + q[1].length * fs(9) * 0.52; });
    el('rect', { x: x - 4, y: y - fs(9) - 3, width: tw - 6, height: fs(9) + 8, rx: 3, fill: c.surface, 'fill-opacity': 0.85 }, svg);
    items.forEach(function (q) { el('line', { x1: lx, y1: y - 4, x2: lx + 16, y2: y - 4, stroke: q[0], 'stroke-width': 2.5, 'stroke-dasharray': q[2] || '' }, svg); txt(svg, lx + 20, y, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 30 + q[1].length * fs(9) * 0.52; });
  }

  /* Linear algebra shared helpers */
  function sqbox(o) {
    var h = o.B - o.T; if (o.R - o.L > 1.4 * h) { var mid = (o.L + o.R) / 2; o.L = mid - 0.7 * h; o.R = mid + 0.7 * h; }
    var w = o.R - o.L, span = Math.max((o.x1 - o.x0) / w, (o.y1 - o.y0) / h), cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2;
    o.x0 = cx - span * w / 2; o.x1 = cx + span * w / 2; o.y0 = cy - span * h / 2; o.y1 = cy + span * h / 2; return o;
  }
  function plane(svg, c, fs, o, nogrid) {
    sqbox(o); o.xt = o.xt || niceTicks(o.x0, o.x1, 6); o.yt = o.yt || niceTicks(o.y0, o.y1, 6);
    var ax = axes(svg, c, fs, o);
    el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted }, svg);
    el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted }, svg);
    ax.g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    return ax;
  }
  function vec(svg, ax, p, q, col, w, label, fs, off) {
    arrow(svg, ax.X(p[0]), ax.Y(p[1]), ax.X(q[0]), ax.Y(q[1]), col, w || 2.4, 8);
    if (label) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, k = off || 14; txt(svg, ax.X(q[0]) + dx / L * k, ax.Y(q[1]) - dy / L * k + 4, label, { size: fs(12), fill: col, weight: 700 }); }
  }
  function mv(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]; }
  function mm(A, B) { return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]]; }
  function det2(M) { return M[0][0] * M[1][1] - M[0][1] * M[1][0]; }
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function vstr(v, d) { return '(' + sg(v[0], d) + ', ' + sg(v[1], d) + ')'; }
  function gridLines(g, ax, o, M, col, step, op) {
    var s = step || 1, R = Math.ceil(Math.max(Math.abs(o.x0), Math.abs(o.x1), Math.abs(o.y0), Math.abs(o.y1)) * 3 / s) * s;
    for (var k = -R; k <= R + 1e-9; k += s) {
      var a = mv(M, [k, -R]), b = mv(M, [k, R]), cc = mv(M, [-R, k]), d = mv(M, [R, k]);
      el('line', { x1: ax.X(a[0]), y1: ax.Y(a[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: col, 'stroke-opacity': op || 0.35, 'stroke-width': Math.abs(k) < 1e-9 ? 1.6 : 1 }, g);
      el('line', { x1: ax.X(cc[0]), y1: ax.Y(cc[1]), x2: ax.X(d[0]), y2: ax.Y(d[1]), stroke: col, 'stroke-opacity': op || 0.35, 'stroke-width': Math.abs(k) < 1e-9 ? 1.6 : 1 }, g);
    }
  }
  var FSHAPE = [[0, 0], [0.3, 0], [0.3, 0.6], [0.8, 0.6], [0.8, 0.9], [0.3, 0.9], [0.3, 1.2], [1, 1.2], [1, 1.5], [0, 1.5]];
  function shape(g, ax, M, P, col, op) {
    el('polygon', { points: P.map(function (p) { var q = mv(M, p); return ax.X(q[0]) + ',' + ax.Y(q[1]); }).join(' '), fill: col, 'fill-opacity': op === undefined ? 0.35 : op, stroke: col, 'stroke-width': 1.5 }, g);
  }
  function mstr(M, d) { return '[' + M.map(function (r) { return r.map(function (x) { return sg(x, d === undefined ? 2 : d); }).join(', '); }).join('; ') + ']'; }

  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['vectors', 'matrices-as-transformations', 'solving-linear-systems', 'determinants', 'eigenvectors-and-eigenvalues', 'least-squares', 'svd-and-pca', 'linear-algebra-at-work'];
  var SER_PARTS = [
    ['Vectors', 'Arrows and lists of numbers: adding, scaling, combinations, span, length and the dot product.'],
    ['Matrices as Transformations', 'A matrix moves every point of space: rotations, shears, projections, and multiplication as doing one after another.'],
    ['Solving Linear Systems', 'Intersecting lines and planes, Gaussian elimination, the inverse, and when a system is ill-conditioned.'],
    ['Determinants', 'How much a transformation stretches area and volume, orientation, and why zero means collapse.'],
    ['Eigenvectors and Eigenvalues', 'Directions a matrix only stretches, repeated multiplication, Markov chains and diagonalisation.'],
    ['Least Squares', 'Fitting lines to data by projection: the normal equations, regression and orthogonal bases.'],
    ['The SVD and PCA', 'Every matrix is a rotation, a stretch and a rotation; compressing images and finding the main directions in data.'],
    ['Linear Algebra at Work', 'PageRank, computer graphics, neural networks, recommendations and quantum states.']
  ];
  var SER_SHORT = ['Vectors', 'Matrices', 'Systems', 'Determinants', 'Eigen', 'Least sq.', 'SVD', 'At work'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: vectors and matrices (Parts 1–2).'], [2, '#0e7490', 'Teal: systems and determinants (3–4).'], [4, '#7c3aed', 'Purple: eigenvectors and projections (5–6).'], [6, '#16a34a', 'Green: decompositions and applications (7–8).']];
  FIG['fig-la-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? Math.min(N, 6) : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(coming soon)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Discovery', color: '#d97706' },
    { name: 'Statistics and approximation', color: '#dc2626' },
    { name: 'Computing and data', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1873', icon: '🇮🇹', era: 0, sec: 3, title: 'Beltrami', text: 'Eugenio Beltrami shows that a real square matrix can be brought to diagonal form by two different orthogonal transformations: the first version of the singular value decomposition.' },
    { year: '1874', icon: '🇫🇷', era: 0, sec: 3, title: 'Jordan', text: 'Camille Jordan, independently, gives a more complete derivation of the same decomposition.' },
    { year: '1901', icon: '📈', era: 1, sec: 6, title: 'Lines of closest fit', text: 'Karl Pearson finds the line and plane that best fit a cloud of points by minimising perpendicular distances, the idea behind principal component analysis.' },
    { year: '1907', icon: '🎯', era: 1, sec: 5, title: 'Schmidt’s approximation', text: 'Erhard Schmidt, working on integral equations, proves that truncating the expansion gives the best approximation of lower rank.' },
    { year: '1933', icon: '🧮', era: 1, sec: 6, title: 'Principal components', text: 'Harold Hotelling develops principal component analysis for psychological test scores and gives it its name.' },
    { year: '1936', icon: '📐', era: 1, sec: 5, title: 'Eckart and Young', text: 'Carl Eckart and Gale Young rediscover the best low-rank approximation for matrices, in the first volume of Psychometrika.' },
    { year: '1965', icon: '💻', era: 2, sec: 4, title: 'Computing the SVD', text: 'Gene Golub and William Kahan show how to compute the singular value decomposition stably, making it a practical everyday tool.' },
    { year: '1991', icon: '🙂', era: 2, sec: 8, title: 'Eigenfaces', text: 'Matthew Turk and Alex Pentland recognise faces by projecting images onto a few principal components, the “eigenfaces”.' },
    { year: '2009', icon: '🎬', era: 2, sec: 8, title: 'The Netflix Prize', text: 'A competition to predict film ratings is won by teams whose methods rest on low-rank matrix factorisation of the ratings table.' }
  ];
  FIG['fig-la7-timeline'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var legend = div('', container);
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    ERAS.forEach(function (e) {
      legend.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + e.color + ';margin-right:5px;vertical-align:-1px;"></span>' + e.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('timeline-panel', container);
    panel.style.cssText = 'margin-top:0.75rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;min-height:4.5rem;';
    var selected = 0;
    function show(i) {
      selected = i;
      var ev = EVENTS[i];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">' + ev.icon + ' ' + ev.year + ': ' + ev.title + '</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.2rem;">' + ev.text + '</div>' +
        '<a href="#section-' + ev.sec + '" style="display:inline-block;margin-top:0.35rem;font-size:0.82rem;">Read more in section ' + ev.sec + ' →</a>';
      draw();
    }
    function draw() {
      var c = C();
      svgWrap.innerHTML = '';
      var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 720));
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 40;
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of key events');
      for (var r = 0; r < rows; r++) {
        var ly = r * rowH + 62, list = EVENTS.slice(r * per, (r + 1) * per);
        if (!list.length) continue;
        var step = list.length > 1 ? (W - 2 * pad) / (list.length - 1) : 0;
        el('line', { x1: pad - 18, y1: ly, x2: W - pad + 18, y2: ly, stroke: c.border, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        if (rows > 1 && r < rows - 1) txt(svg, W - 4, ly + 4, '→', { anchor: 'end', size: 13, fill: c.faint });
        list.forEach(function (ev, k) {
          var i = r * per + k, x = pad + k * step, era = ERAS[ev.era], above = k % 2 === 0;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': ev.year + ': ' + ev.title, style: 'cursor:pointer;outline:none;' }, svg);
          el('line', { x1: x, y1: ly, x2: x, y2: above ? ly - 24 : ly + 24, stroke: era.color, 'stroke-width': 1.2, opacity: 0.6 }, g);
          el('circle', { cx: x, cy: ly, r: i === selected ? 15 : 12.5, fill: i === selected ? era.color : c.surface, stroke: era.color, 'stroke-width': 2 }, g);
          txt(g, x, ly + 5, ev.icon, { size: 13, font: 'sans-serif' });
          txt(g, x, above ? ly - 29 : ly + 39, ev.year, { size: 10.5, weight: i === selected ? 700 : 500, fill: i === selected ? c.ink : c.ink2 });
          keyClick(g, function () { show(i); });
        });
      }
    }
    show(selected);
    onResize(draw);
    onTheme(draw);
  };

  /* One-sided Jacobi SVD. A given as array of rows (m x n, m >= n). Returns {U (cols), S, V (cols)} sorted. */
  function svdJ(A) {
    var m = A.length, n = A[0].length, U = [], V = [], i, j, k;
    for (j = 0; j < n; j++) { U.push(A.map(function (r) { return r[j]; })); var e = []; for (k = 0; k < n; k++) e.push(k === j ? 1 : 0); V.push(e); }
    for (var sweep = 0; sweep < 40; sweep++) {
      var off = 0;
      for (var p = 0; p < n - 1; p++) for (var q = p + 1; q < n; q++) {
        var a = 0, b = 0, g = 0, up = U[p], uq = U[q];
        for (i = 0; i < m; i++) { a += up[i] * up[i]; b += uq[i] * uq[i]; g += up[i] * uq[i]; }
        if (Math.abs(g) <= 1e-13 * Math.sqrt(a * b) || g === 0) continue;
        off = Math.max(off, Math.abs(g) / Math.sqrt(a * b));
        var z = (b - a) / (2 * g), t = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (i = 0; i < m; i++) { var x = up[i], y = uq[i]; up[i] = c * x - s * y; uq[i] = s * x + c * y; }
        var vp = V[p], vq = V[q];
        for (i = 0; i < n; i++) { x = vp[i]; y = vq[i]; vp[i] = c * x - s * y; vq[i] = s * x + c * y; }
      }
      if (off < 1e-12) break;
    }
    var S = U.map(function (u) { return Math.sqrt(u.reduce(function (s, x) { return s + x * x; }, 0)); });
    var idx = S.map(function (_, i) { return i; }).sort(function (x, y) { return S[y] - S[x]; });
    return { U: idx.map(function (i) { return U[i].map(function (x) { return S[i] > 1e-14 ? x / S[i] : 0; }); }), S: idx.map(function (i) { return S[i]; }), V: idx.map(function (i) { return V[i]; }) };
  }

  /* -----------------------------------------------------------------------
     Figure: rotate, stretch, rotate
     ----------------------------------------------------------------------- */
  FIG['fig-la7-svd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [[1.4, 0.9], [-0.3, 1.1]], stage = 3;
    var ids = ['la7-sv-a', 'la7-sv-b', 'la7-sv-c', 'la7-sv-d'], labs = ['a (top left)', 'b (top right)', 'c (bottom left)', 'd (bottom right)'];
    var svgWrap = div('', container);
    var act = buttons(container, ['Start', '1. Rotate by Vᵀ', '2. Stretch by Σ', '3. Rotate by U'], function (k) { stage = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    ids.forEach(function (id, i) { FIG.slider(ctr, { id: id, label: 'Entry ' + labs[i], min: -2, max: 2, step: 0.05, value: M[i >> 1][i & 1], unit: '', onChange: function (v) { M[i >> 1][i & 1] = v; draw(); } }); });
    var out = readout(container);
    function draw() {
      ids.forEach(function (id, i) { setVal(container, id, sg(M[i >> 1][i & 1])); });
      var R = svdJ(M), v1 = R.V[0], v2 = R.V[1], u1 = R.U[0], u2 = R.U[1], s1 = R.S[0], s2 = R.S[1];
      if (s2 < 1e-9) u2 = [-u1[1], u1[0]];
      var Vt = [[v1[0], v1[1]], [v2[0], v2[1]]], Sg = [[s1, 0], [0, s2]], U = [[u1[0], u2[0]], [u1[1], u2[1]]];
      var T = stage === 0 ? [[1, 0], [0, 1]] : stage === 1 ? Vt : stage === 2 ? mm(Sg, Vt) : mm(U, mm(Sg, Vt));
      var c = C(), A = newSVG(svgWrap, container, 330, 'The unit circle and a letter F taken through the three steps of the singular value decomposition'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -2.8, x1: 2.8, y0: -2.8, y1: 2.8 };
      var ax = plane(svg, c, fs, o);
      var circ = []; for (var k = 0; k <= 96; k++) { var t = 2 * Math.PI * k / 96; circ.push([Math.cos(t), Math.sin(t)]); }
      poly(ax.g, circ, ax.X, ax.Y, { fill: 'none', stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' });
      shape(ax.g, ax, T, circ, AMBER, 0.12);
      shape(ax.g, ax, T, FSHAPE.map(function (p) { return [p[0] * 0.55 - 0.25, p[1] * 0.55 - 0.3]; }), TEAL, 0.55);
      var a1 = mv(T, v1), a2 = mv(T, v2);
      vec(svg, ax, [0, 0], a1, RED, 2.6, stage === 3 ? 'σ₁u₁' : stage === 0 ? 'v₁' : '', fs); vec(svg, ax, [0, 0], a2, BLUE, 2.6, stage === 3 ? 'σ₂u₂' : stage === 0 ? 'v₂' : '', fs);
      var msg = ['The right singular vectors v₁ (red) and v₂ (blue) are perpendicular unit vectors.', 'Vᵀ rotates (or reflects) v₁ and v₂ onto the axes. Lengths and angles are unchanged.', 'Σ stretches along the axes by σ₁ = ' + sg(s1) + ' and σ₂ = ' + sg(s2) + ': the circle becomes an axis-aligned ellipse.', 'U rotates the ellipse into place. The result equals A applied directly: Av₁ = σ₁u₁ and Av₂ = σ₂u₂.'][stage];
      out.innerHTML = 'A = ' + mstr(M, 2) + ' = UΣVᵀ with singular values <strong>σ₁ = ' + sg(s1) + '</strong> and <strong>σ₂ = ' + sg(s2) + '</strong>. ' + msg + ' ' +
        (s2 < 0.02 ? '<strong>σ₂ = 0:</strong> A has rank 1 and squashes the plane onto a line.' : '|det A| = σ₁σ₂ = ' + sg(s1 * s2) + '.') +
        NOTE + 'Every matrix maps the unit circle to an ellipse. The singular values are its semi-axes; the singular vectors are the perpendicular directions that stay perpendicular.</span>';
    }
    act(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: low-rank image approximation
     ----------------------------------------------------------------------- */
  var LA7IMG = (function () {
    var N = 40, A = [];
    for (var i = 0; i < N; i++) { var r = []; for (var j = 0; j < N; j++) {
      var x = j / (N - 1), y = i / (N - 1), v = 0.82 - 0.25 * y;
      if (y > 0.78) v = 0.35 + 0.08 * Math.sin(17 * x);
      var cx = x - 0.8, cy = y - 0.18; if (cx * cx + cy * cy < 0.012) v = 0.98;
      if (x > 0.18 && x < 0.62 && y > 0.48 && y <= 0.78) v = 0.55;
      if (y > 0.22 && y <= 0.48 && Math.abs(x - 0.4) < (y - 0.22) * 0.95) v = 0.25;
      if (x > 0.34 && x < 0.44 && y > 0.6 && y <= 0.78) v = 0.12;
      if (x > 0.22 && x < 0.3 && y > 0.54 && y < 0.62) v = 0.9;
      if (x > 0.5 && x < 0.58 && y > 0.54 && y < 0.62) v = 0.9;
      r.push(v);
    } A.push(r); }
    return A;
  })();
  var LA7SVD = null;
  FIG['fig-la7-image'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = 3, N = LA7IMG.length;
    if (!LA7SVD) LA7SVD = svdJ(LA7IMG);
    var R = LA7SVD, tot = R.S.reduce(function (s, x) { return s + x * x; }, 0);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la7-im-k', label: 'Rank k (number of pieces kept)', min: 1, max: 40, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la7-im-k', K);
      var W0 = svgWrap.clientWidth || container.clientWidth || 700, H0 = W0 < 560 ? Math.round(Math.min((W0 - 20) / 2 - 4, 220) + 36) : 270;
      var c = C(), A = newSVG(svgWrap, container, H0, 'A synthetic picture and its rank-k approximation from the singular value decomposition, with the singular values'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, gap = narrow ? 10 : 24, side = Math.min(narrow ? (W - 2 * gap) / 2 - 4 : (W - 4 * gap) / 3, 220), px = side / N, y0 = 24;
      var xs = narrow ? [gap / 2, gap * 1.5 + side] : [(W - 3 * side - 2 * gap) / 2, (W - 3 * side - 2 * gap) / 2 + side + gap];
      var Ak = [], i, j, q;
      for (i = 0; i < N; i++) { Ak.push(new Array(N).fill(0)); }
      for (q = 0; q < K; q++) { var s = R.S[q], u = R.U[q], v = R.V[q]; for (i = 0; i < N; i++) { var su = s * u[i]; for (j = 0; j < N; j++) Ak[i][j] += su * v[j]; } }
      [LA7IMG, Ak].forEach(function (M, t) {
        for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var g = Math.round(255 * Math.max(0, Math.min(1, M[i][j]))); el('rect', { x: xs[t] + j * px, y: y0 + i * px, width: px + 0.4, height: px + 0.4, fill: 'rgb(' + g + ',' + g + ',' + g + ')' }, svg); }
        txt(svg, xs[t] + side / 2, y0 - 8, t ? 'rank ' + K : 'original (rank ' + R.S.filter(function (x) { return x > 1e-8 * R.S[0]; }).length + ')', { size: fs(11), fill: c.ink2, weight: 600 });
      });
      if (!narrow) {
        var o = { L: xs[1] + side + gap + 34, R: W - 10, T: y0, B: y0 + side, x0: 0, x1: 40, y0: -3, y1: 2, xl: 'index', yl: 'σ', yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], xt: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40']] };
        var ax = plotAxes(svg, c, fs, o);
        R.S.forEach(function (sv, k) { var yy = Math.max(-3, Math.log10(Math.max(sv, 1e-6))); el('circle', { cx: ax.X(k + 1), cy: ax.Y(yy), r: 2.6, fill: k < K ? RED : c.muted }, svg); });
      }
      var kept = 0; for (q = 0; q < K; q++) kept += R.S[q] * R.S[q];
      var err = Math.sqrt(Math.max(0, 1 - kept / tot));
      out.innerHTML = 'Keeping the ' + K + ' largest singular values: relative error <strong>' + sg(100 * err, 1) + '%</strong>. Storage: ' + K + ' × (40 + 40 + 1) = <strong>' + K * 81 + '</strong> numbers instead of 1600 (' + sg(100 * K * 81 / 1600, 0) + '%). ' +
        (K <= 2 ? 'The broad bands appear first.' : K < 10 ? 'Shapes are recognisable; edges are still blurred.' : K < 25 ? 'Nearly indistinguishable from the original.' : 'Beyond about 20 terms, storing the pieces costs more than storing the pixels.') +
        NOTE + 'A = σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ + …: each term is a rank-one picture, an outer product of a column pattern and a row pattern. By the Eckart–Young theorem, the first k terms are the best possible rank-k approximation. ' + (narrow ? '' : 'Right: singular values on a log scale (red: kept).') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: principal component analysis of a point cloud
     ----------------------------------------------------------------------- */
  FIG['fig-la7-pca'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rho = 0.8, ang = 35, proj = false;
    var r = rng(707), Z = []; for (var i = 0; i < 120; i++) Z.push([gauss(r), gauss(r)]);
    var svgWrap = div('', container);
    var act = buttons(container, ['Show data', 'Project onto PC1'], function (k) { proj = k === 1; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la7-pc-r', label: 'Elongation of the cloud', min: 0, max: 0.98, step: 0.01, value: rho, unit: '', onChange: function (v) { rho = v; draw(); } });
    FIG.slider(ctr, { id: 'la7-pc-a', label: 'Tilt', min: -90, max: 90, step: 1, value: ang, unit: '', onChange: function (v) { ang = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la7-pc-r', sg(rho)); setVal(container, 'la7-pc-a', ang + '°');
      var s1 = 1.2 * Math.sqrt(1 + rho), s2 = 1.2 * Math.sqrt(1 - rho), ca = Math.cos(rad(ang)), sa = Math.sin(rad(ang));
      var P = Z.map(function (z) { var x = s1 * z[0], y = s2 * z[1]; return [ca * x - sa * y + 0.3, sa * x + ca * y - 0.2]; });
      var mx = 0, my = 0; P.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= P.length; my /= P.length;
      var Xc = P.map(function (p) { return [p[0] - mx, p[1] - my]; });
      var R = svdJ(Xc), n = P.length, sd = R.S.map(function (s) { return s / Math.sqrt(n - 1); }), v1 = R.V[0], v2 = R.V[1];
      var c = C(), A = newSVG(svgWrap, container, 330, 'A cloud of points with its principal axes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -4.5, x1: 4.5, y0: -4.5, y1: 4.5 };
      var ax = plane(svg, c, fs, o);
      if (proj) eigLine7(ax.g, ax, [mx, my], v1, PURPLE);
      Xc.forEach(function (p) {
        var x = p[0] + mx, y = p[1] + my;
        if (proj) { var t = p[0] * v1[0] + p[1] * v1[1], q = [mx + t * v1[0], my + t * v1[1]]; el('line', { x1: ax.X(x), y1: ax.Y(y), x2: ax.X(q[0]), y2: ax.Y(q[1]), stroke: c.faint, 'stroke-width': 0.8 }, ax.g); el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[1]), r: 2.6, fill: PURPLE }, ax.g); }
        el('circle', { cx: ax.X(x), cy: ax.Y(y), r: 2.8, fill: BLUE, 'fill-opacity': proj ? 0.35 : 0.7 }, ax.g);
      });
      vec(svg, ax, [mx, my], [mx + 2 * sd[0] * v1[0], my + 2 * sd[0] * v1[1]], RED, 2.8, 'PC1', fs);
      vec(svg, ax, [mx, my], [mx + 2 * sd[1] * v2[0], my + 2 * sd[1] * v2[1]], GREEN, 2.8, 'PC2', fs);
      var v1v = sd[0] * sd[0], v2v = sd[1] * sd[1], frac = v1v / (v1v + v2v);
      out.innerHTML = 'First principal component: direction (' + sg(v1[0]) + ', ' + sg(v1[1]) + '), spread (standard deviation) ' + sg(sd[0]) + '. Second: ' + sg(sd[1]) + '. <strong>PC1 explains ' + sg(100 * frac, 1) + '% of the variance.</strong> ' +
        (proj ? 'Projecting onto PC1 replaces each point (two numbers) by one number, its position along the purple line, losing only the perpendicular scatter.' : frac > 0.9 ? 'The cloud is nearly one-dimensional.' : frac < 0.6 ? 'Round cloud: no direction stands out, so reducing to one number would lose a lot.' : '') +
        NOTE + 'Centre the data, then take the SVD of the data matrix (rows are points). The right singular vectors are the principal directions; σ²/(n − 1) are the variances along them. Arrows have length two standard deviations. Data are synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };
  function eigLine7(g, ax, c0, v, col) { var R = 20; el('line', { x1: ax.X(c0[0] - R * v[0]), y1: ax.Y(c0[1] - R * v[1]), x2: ax.X(c0[0] + R * v[0]), y2: ax.Y(c0[1] + R * v[1]), stroke: col, 'stroke-width': 1.4, 'stroke-dasharray': '6 5', opacity: 0.8 }, g); }

  /* -----------------------------------------------------------------------
     Figure: signal and noise in the singular values
     ----------------------------------------------------------------------- */
  FIG['fig-la7-noise'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nl = 0.3, m = 30, n = 20;
    var r = rng(4242), L = [], E = [], i, j;
    var Ua = [], Va = []; for (var q = 0; q < 3; q++) { Ua.push([]); Va.push([]); for (i = 0; i < m; i++) Ua[q].push(gauss(r)); for (j = 0; j < n; j++) Va[q].push(gauss(r)); }
    var amp = [1.2, 0.8, 0.3];
    for (i = 0; i < m; i++) { L.push([]); E.push([]); for (j = 0; j < n; j++) { var s = 0; for (q = 0; q < 3; q++) s += amp[q] * Ua[q][i] * Va[q][j]; L[i].push(s / Math.sqrt(n)); E[i].push(gauss(r) / Math.sqrt(n)); } }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la7-no-s', label: 'Noise level', min: 0, max: 1.5, step: 0.01, value: nl, unit: '', onChange: function (v) { nl = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la7-no-s', sg(nl));
      var M = L.map(function (row, i) { return row.map(function (x, j) { return x + nl * E[i][j]; }); });
      var R = svdJ(M), S = R.S;
      var c = C(), A = newSVG(svgWrap, container, 270, 'Singular values of a rank-three matrix plus noise'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: 0.3, x1: 20.7, y0: 0, y1: Math.max(3, S[0] * 1.1), xl: 'index of singular value', yl: 'σ', xt: [[1, '1'], [3, '3'], [5, '5'], [10, '10'], [15, '15'], [20, '20']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), bw = (ax.X(1) - ax.X(0)) * 0.6;
      var edge = nl * (Math.sqrt(m / n) + 1);
      S.forEach(function (sv, k) { el('rect', { x: ax.X(k + 1) - bw / 2, y: ax.Y(sv), width: bw, height: ax.Y(0) - ax.Y(sv), fill: k < 3 ? RED : c.muted, 'fill-opacity': 0.8 }, svg); });
      if (nl > 0) { el('line', { x1: o.L, y1: ax.Y(edge), x2: o.R, y2: ax.Y(edge), stroke: AMBER, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg); txt(svg, o.R - 4, ax.Y(edge) - 6, 'typical noise level', { anchor: 'end', size: fs(10), fill: AMBER }); }
      var sep = S[2] > 1.35 * S[3];
      out.innerHTML = 'A 30 × 20 matrix of rank 3 (red: the three signal directions) plus random noise. Largest noise singular value ≈ ' + sg(S[3]) + '; third signal value ' + sg(S[2]) + '. ' +
        (nl === 0 ? 'Without noise, only three singular values are non-zero: the rank is 3.' : sep ? '<strong>Clear gap:</strong> keeping the first three terms removes most of the noise.' : '<strong>No clear gap:</strong> the weakest signal is lost in the noise, and truncation cannot recover it.') +
        NOTE + 'Noise spreads small singular values over every direction; structure shows up as a few large ones. Choosing where to cut is how PCA, denoising and recommender systems decide what is signal. Data are synthetic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The SVD writes any matrix as A = UΣVᵀ, where…', options: ['U and V are rotations (orthogonal) and Σ is diagonal and non-negative', 'All three are triangular', 'U = V always', 'Σ holds the eigenvectors'], answer: 0, explanation: 'Rotate, stretch, rotate.' },
      { question: 'Which matrices have an SVD?', options: ['Only symmetric ones', 'Only square invertible ones', 'Every matrix, of any shape', 'Only diagonal ones'], answer: 2, explanation: 'Unlike eigenvectors, the SVD always exists.' },
      { question: 'The singular values of A are…', options: ['The eigenvalues of A', 'The square roots of the eigenvalues of AᵀA', 'The diagonal entries of A', 'Always 1'], answer: 1, explanation: 'AᵀA = VΣ²Vᵀ.' },
      { question: 'The unit circle is mapped by a 2 × 2 matrix to an ellipse whose semi-axes are…', options: ['The columns', 'The singular values', 'The eigenvalues', 'The rows'], answer: 1, explanation: 'Along σ₁u₁ and σ₂u₂.' },
      { question: 'The rank of A equals…', options: ['The number of non-zero singular values', 'The largest singular value', 'The trace', 'The number of rows'], answer: 0, explanation: 'Each non-zero σ adds one independent direction.' },
      { question: 'The best rank-k approximation of A (Eckart–Young) is…', options: ['The first k rows', 'The sum of the first k terms σᵢuᵢvᵢᵀ', 'A rounded to k digits', 'The k largest entries'], answer: 1, explanation: 'Truncating the SVD is optimal.' },
      { question: 'In PCA, the first principal component is…', options: ['The direction of greatest variance', 'The mean of the data', 'The first data point', 'The direction of least variance'], answer: 0, explanation: 'It is the top right singular vector of the centred data.' },
      { question: 'Who wrote about “lines and planes of closest fit” in 1901?', options: ['Hotelling', 'Pearson', 'Beltrami', 'Eckart'], answer: 1, explanation: 'Hotelling developed and named PCA in 1933.' },
      { question: 'In a noisy low-rank matrix, the signal appears as…', options: ['A few large singular values above a sea of small ones', 'All singular values equal', 'Negative singular values', 'Zero singular values'], answer: 0, explanation: 'A gap separates signal from noise.' },
      { question: 'The condition number of A in terms of singular values is…', options: ['σ₁ + σₙ', 'σ₁ / σₙ, largest over smallest', 'σ₁σₙ', 'σ₁ − σₙ'], answer: 1, explanation: 'This connects to Part 3.' }
    ]);
  };
})();
