/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Vectors, Part 1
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
  var SER_PART = 1;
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
    { name: 'Geometry and forces', color: '#d97706' },
    { name: 'New algebras', color: '#dc2626' },
    { name: 'Modern vectors', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1637', icon: '📐', era: 0, sec: 3, title: 'Coordinates', text: 'René Descartes’s <em>La Géométrie</em> describes points by numbers, so that geometry can be done with algebra: a point in the plane becomes a pair of numbers.' },
    { year: '1687', icon: '🍎', era: 0, sec: 3, title: 'The parallelogram of forces', text: 'Newton’s <em>Principia</em> states that two forces acting together have the effect of the diagonal of the parallelogram they form: vector addition.' },
    { year: '1799', icon: '🧭', era: 0, sec: 3, title: 'Directed lines', text: 'Caspar Wessel represents complex numbers as directed line segments that add tip to tail, a first algebra of arrows in the plane.' },
    { year: '1843', icon: '🌉', era: 1, sec: 8, title: 'Quaternions', text: 'William Rowan Hamilton, walking by a canal in Dublin, discovers quaternions, numbers with three imaginary parts, and carves the rule into Brougham Bridge.' },
    { year: '1844', icon: '📜', era: 1, sec: 8, title: 'Grassmann’s <em>Ausdehnungslehre</em>', text: 'Hermann Grassmann, a schoolteacher, publishes a theory of quantities in any number of dimensions, with linear combinations, independence and dimension. Almost nobody reads it.' },
    { year: '1881', icon: '✂️', era: 2, sec: 8, title: 'Gibbs’s vector analysis', text: 'J. Willard Gibbs privately prints notes that strip quaternions down to the dot and cross products used today. Oliver Heaviside reaches the same system independently.' },
    { year: '1888', icon: '🧩', era: 2, sec: 7, title: 'Peano’s axioms', text: 'Giuseppe Peano gives the first abstract definition of a vector space: anything that can be added and scaled by the usual rules.' },
    { year: '1901', icon: '📗', era: 2, sec: 8, title: 'The textbook', text: 'Edwin Bidwell Wilson publishes <em>Vector Analysis</em>, based on Gibbs’s lectures, and the notation spreads through physics and engineering.' },
    { year: '1975', icon: '🔎', era: 2, sec: 7, title: 'Documents as vectors', text: 'Gerard Salton and colleagues describe the vector space model of information retrieval: each document is a list of word counts, and similar documents point in similar directions.' }
  ];
  FIG['fig-la1-timeline'] = function (figEl) {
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

  /* -----------------------------------------------------------------------
     Figure: linear combinations and span
     ----------------------------------------------------------------------- */
  FIG['fig-la1-comb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [{ name: 'Independent pair', u: [2, 0.5], v: [0.5, 1.5] }, { name: 'Perpendicular pair', u: [1.5, 0], v: [0, 1.5] }, { name: 'Parallel pair', u: [1.5, 0.75], v: [-0.8, -0.4] }];
    var pi = 0, a = 1, b = 1;
    var svgWrap = div('', container);
    var act = buttons(container, PRE.map(function (q) { return q.name; }), function (k) { pi = k; if (k === 2) { a = 1; b = -1.5; setR(container, 'la1-co-a', a); setR(container, 'la1-co-b', b); } act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la1-co-a', label: 'Amount of u: a', min: -3, max: 3, step: 0.05, value: a, unit: '', onChange: function (v) { a = v; draw(); } });
    FIG.slider(ctr, { id: 'la1-co-b', label: 'Amount of v: b', min: -3, max: 3, step: 0.05, value: b, unit: '', onChange: function (v) { b = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la1-co-a', sg(a)); setVal(container, 'la1-co-b', sg(b));
      var P = PRE[pi], u = P.u, v = P.v, au = [a * u[0], a * u[1]], s = [au[0] + b * v[0], au[1] + b * v[1]];
      var c = C(), A = newSVG(svgWrap, container, 330, 'Two vectors u and v, their multiples, and the combination a u plus b v'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -3.6, x1: 3.6, y0: -3.6, y1: 3.6 };
      var ax = plane(svg, c, fs, o), indep = Math.abs(u[0] * v[1] - u[1] * v[0]) > 1e-9;
      if (indep) gridLines(ax.g, ax, o, [[u[0], v[0]], [u[1], v[1]]], PURPLE, 1, 0.22);
      else { var L = 20 / Math.hypot(u[0], u[1]); el('line', { x1: ax.X(-u[0] * L), y1: ax.Y(-u[1] * L), x2: ax.X(u[0] * L), y2: ax.Y(u[1] * L), stroke: PURPLE, 'stroke-width': 8, 'stroke-opacity': 0.18 }, ax.g); }
      vec(svg, ax, [0, 0], u, BLUE, 2.2, 'u', fs); vec(svg, ax, [0, 0], v, GREEN, 2.2, 'v', fs);
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(au[0]), y2: ax.Y(au[1]), stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, ax.g);
      el('line', { x1: ax.X(au[0]), y1: ax.Y(au[1]), x2: ax.X(s[0]), y2: ax.Y(s[1]), stroke: GREEN, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, ax.g);
      vec(ax.g, ax, [0, 0], s, RED, 2.8, 'au + bv', fs, 26);
      out.innerHTML = 'u = ' + vstr(u) + ', v = ' + vstr(v) + '. ' + sg(a) + 'u ' + (b < 0 ? '− ' + sg(-b) : '+ ' + sg(b)) + 'v = <strong>' + vstr(s) + '</strong>. ' +
        (indep ? 'u and v are <strong>independent</strong>: the slanted grid of their combinations (purple) covers the whole plane, so <strong>every</strong> point is some au + bv. They form a basis.'
               : 'u and v are <strong>parallel</strong> (v is a multiple of u): every combination stays on one line (purple band). Their span is a line, not the plane.') +
        NOTE + 'A linear combination means scaling vectors and adding the results. The set of all combinations is the span.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: coordinates in a basis
     ----------------------------------------------------------------------- */
  FIG['fig-la1-basis'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [{ name: 'Standard basis', b1: [1, 0], b2: [0, 1] }, { name: 'Skewed basis', b1: [1, 0.4], b2: [0.6, 1.2] }, { name: 'Rotated basis', b1: [0.866, 0.5], b2: [-0.5, 0.866] }];
    var pi = 1, x = 2.5, y = 1.5;
    var svgWrap = div('', container);
    var act = buttons(container, PRE.map(function (q) { return q.name; }), function (k) { pi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la1-ba-x', label: 'Point: x', min: -4, max: 4, step: 0.05, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    FIG.slider(ctr, { id: 'la1-ba-y', label: 'Point: y', min: -4, max: 4, step: 0.05, value: y, unit: '', onChange: function (v) { y = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la1-ba-x', sg(x)); setVal(container, 'la1-ba-y', sg(y));
      var P = PRE[pi], b1 = P.b1, b2 = P.b2, D = b1[0] * b2[1] - b1[1] * b2[0];
      var c1 = (x * b2[1] - y * b2[0]) / D, c2 = (b1[0] * y - b1[1] * x) / D;
      var c = C(), A = newSVG(svgWrap, container, 330, 'A point and its coordinates measured along two basis vectors'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -4, x1: 4, y0: -4, y1: 4 };
      var ax = plane(svg, c, fs, o);
      gridLines(ax.g, ax, o, [[b1[0], b2[0]], [b1[1], b2[1]]], TEAL, 1, 0.3);
      var m = [c1 * b1[0], c1 * b1[1]];
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(m[0]), y2: ax.Y(m[1]), stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, ax.g);
      el('line', { x1: ax.X(m[0]), y1: ax.Y(m[1]), x2: ax.X(x), y2: ax.Y(y), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, ax.g);
      vec(svg, ax, [0, 0], b1, BLUE, 2.6, 'b₁', fs); vec(svg, ax, [0, 0], b2, GREEN, 2.6, 'b₂', fs);
      el('circle', { cx: ax.X(x), cy: ax.Y(y), r: 5.5, fill: RED }, svg);
      txt(svg, ax.X(x) + 8, ax.Y(y) - 8, 'p', { anchor: 'start', size: fs(12), fill: RED, weight: 700 });
      out.innerHTML = 'The point p = ' + vstr([x, y]) + ' in ordinary coordinates is <strong>' + sg(c1) + ' b₁ + ' + sg(c2) + ' b₂</strong>, so its coordinates in this basis are <strong>' + vstr([c1, c2]) + '</strong>. ' +
        (pi === 0 ? 'In the standard basis the coordinates are just x and y.' : 'Same point, different description: coordinates depend on the chosen basis.') +
        NOTE + 'To reach p, walk c₁ steps along b₁ (blue dashes) and c₂ steps along b₂ (green dashes). Any two independent vectors in the plane make a basis.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the dot product and projection
     ----------------------------------------------------------------------- */
  FIG['fig-la1-dot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 50, lu = 3, lv = 2.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la1-do-a', label: 'Angle between u and v', min: 0, max: 180, step: 1, value: ang, unit: '', onChange: function (v) { ang = v; draw(); } });
    FIG.slider(ctr, { id: 'la1-do-u', label: 'Length of u', min: 0.5, max: 4, step: 0.05, value: lu, unit: '', onChange: function (v) { lu = v; draw(); } });
    FIG.slider(ctr, { id: 'la1-do-v', label: 'Length of v', min: 0.5, max: 4, step: 0.05, value: lv, unit: '', onChange: function (v) { lv = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la1-do-a', ang + '°'); setVal(container, 'la1-do-u', sg(lu)); setVal(container, 'la1-do-v', sg(lv));
      var t0 = rad(15), v = [lv * Math.cos(t0), lv * Math.sin(t0)], u = [lu * Math.cos(t0 + rad(ang)), lu * Math.sin(t0 + rad(ang))];
      var d = u[0] * v[0] + u[1] * v[1], pr = d / (lv * lv), p = [pr * v[0], pr * v[1]];
      var c = C(), A = newSVG(svgWrap, container, 310, 'Two vectors, the projection of u onto v, and their dot product'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 280, x0: -4.5, x1: 4.5, y0: -2.2, y1: 4.5 };
      var ax = plane(svg, c, fs, o), col = Math.abs(d) < 0.05 ? c.muted : d > 0 ? GREEN : RED;
      var L = 12; el('line', { x1: ax.X(-v[0] * L), y1: ax.Y(-v[1] * L), x2: ax.X(v[0] * L), y2: ax.Y(v[1] * L), stroke: c.faint, 'stroke-dasharray': '3 3' }, ax.g);
      el('line', { x1: ax.X(u[0]), y1: ax.Y(u[1]), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: c.muted, 'stroke-dasharray': '4 3' }, ax.g);
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: col, 'stroke-width': 7, 'stroke-opacity': 0.45 }, ax.g);
      vec(svg, ax, [0, 0], v, BLUE, 2.6, 'v', fs); vec(svg, ax, [0, 0], u, AMBER, 2.6, 'u', fs);
      out.innerHTML = 'u · v = |u| |v| cos θ = ' + sg(lu) + ' × ' + sg(lv) + ' × cos ' + ang + '° = <strong>' + sg(d) + '</strong>. ' +
        (Math.abs(d) < 0.05 ? '<strong>Perpendicular:</strong> the dot product is zero.' : d > 0 ? 'Positive: u points partly along v.' : 'Negative: u points partly against v.') +
        ' The shadow of u on v (thick band) has signed length (u · v)/|v| = <strong>' + sg(d / lv) + '</strong>.' +
        NOTE + 'In components, u · v = u₁v₁ + u₂v₂: multiply matching entries and add. The same number measures length (u · u = |u|²), angle and projection.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: documents as vectors (cosine similarity)
     ----------------------------------------------------------------------- */
  FIG['fig-la1-docs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var WORDS = ['ball', 'goal', 'market', 'price', 'rain'];
    var DOCS = [
      { name: 'Football report', v: [6, 5, 0, 1, 1] },
      { name: 'Stock news', v: [0, 1, 7, 6, 0] },
      { name: 'Weather and sport', v: [2, 1, 0, 0, 5] },
      { name: 'Ticket prices', v: [2, 1, 2, 5, 0] }
    ];
    var q = [3, 2, 0, 0, 1];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    WORDS.forEach(function (w, i) { FIG.slider(ctr, { id: 'la1-dc-' + i, label: 'Query count: “' + w + '”', min: 0, max: 8, step: 1, value: q[i], unit: '', onChange: function (v) { q[i] = v; draw(); } }); });
    var out = readout(container);
    function cosv(a, b) { var d = 0, na = 0, nb = 0; for (var i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return na && nb ? d / Math.sqrt(na * nb) : 0; }
    function draw() {
      WORDS.forEach(function (w, i) { setVal(container, 'la1-dc-' + i, String(q[i])); });
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, rh = narrow ? 50 : 40;
      var c = C(), A = newSVG(svgWrap, container, 4 * rh + (narrow ? 44 : 40), 'Cosine similarity between a query vector of word counts and four documents'), W = A.W, svg = A.svg, fs = A.fs;
      var sims = DOCS.map(function (d) { return cosv(q, d.v); }), best = sims.indexOf(Math.max.apply(null, sims));
      var L = narrow ? 10 : Math.min(190, W * 0.3), R = W - 50;
      DOCS.forEach(function (d, i) {
        var y = (narrow ? 36 : 24) + i * rh, s = sims[i];
        if (narrow) txt(svg, L, y - 14, d.name + '  (' + d.v.join(', ') + ')', { anchor: 'start', size: fs(11), fill: c.ink, weight: i === best ? 700 : 400 });
        else { txt(svg, L - 10, y + 3, d.name, { anchor: 'end', size: fs(11), fill: c.ink, weight: i === best ? 700 : 400 }); txt(svg, L - 10, y + 17, '(' + d.v.join(', ') + ')', { anchor: 'end', size: fs(9), fill: c.muted }); }
        el('rect', { x: L, y: y - 8, width: R - L, height: 18, fill: c.faint, 'fill-opacity': 0.3 }, svg);
        el('rect', { x: L, y: y - 8, width: (R - L) * Math.max(0, s), height: 18, fill: i === best ? RED : BLUE }, svg);
        txt(svg, R + 6, y + 6, s.toFixed(2), { anchor: 'start', size: fs(11), fill: c.ink });
      });
      txt(svg, L, (narrow ? 36 : 24) + 4 * rh - 4, 'cosine similarity: 0 unrelated, 1 same direction', { anchor: 'start', size: fs(10), fill: c.muted });
      out.innerHTML = 'Query vector (' + q.join(', ') + ') over the words (' + WORDS.join(', ') + '). Best match: <strong>' + DOCS[best].name + '</strong>, cosine ' + sims[best].toFixed(2) + '.' +
        NOTE + 'Each document is a 5-dimensional vector of word counts (synthetic examples). Similarity is the cosine of the angle between vectors, (q · d)/(|q| |d|), so a long document is not favoured just for being long.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: '(2, 1) + (−1, 3) equals…', options: ['(1, 4)', '(3, −2)', '(−2, 3)', '(1, 3)'], answer: 0, explanation: 'Add matching components: 2 − 1 and 1 + 3.' },
      { question: 'Multiplying a vector by −2…', options: ['Rotates it by 90°', 'Doubles its length and reverses its direction', 'Leaves it unchanged', 'Halves it'], answer: 1, explanation: 'Scaling stretches by |−2| and the minus sign flips it.' },
      { question: 'The span of two parallel vectors in the plane is…', options: ['The whole plane', 'A line', 'A single point', 'Empty'], answer: 1, explanation: 'Every combination is a multiple of one direction.' },
      { question: 'How many vectors are in a basis of the plane?', options: ['1', '2', '3', 'Infinitely many'], answer: 1, explanation: 'The plane is two-dimensional: two independent vectors are needed and enough.' },
      { question: '(3, 4) has length…', options: ['7', '5', '12', '25'], answer: 1, explanation: '√(9 + 16) = 5, by Pythagoras.' },
      { question: '(1, 2) · (4, −2) equals…', options: ['0', '8', '6', '−4'], answer: 0, explanation: '4 − 4 = 0, so they are perpendicular.' },
      { question: 'A negative dot product means the angle between the vectors is…', options: ['Less than 90°', 'Exactly 90°', 'More than 90°', 'Zero'], answer: 2, explanation: 'cos θ is negative for obtuse angles.' },
      { question: 'Who first defined a vector space abstractly, in 1888?', options: ['Hamilton', 'Peano', 'Gibbs', 'Newton'], answer: 1, explanation: 'Building on Grassmann’s work.' },
      { question: 'Why compare documents by the cosine of the angle rather than the dot product?', options: ['It is faster', 'It ignores overall length, so long documents are not favoured', 'It is always 1', 'There is no reason'], answer: 1, explanation: 'Dividing by the lengths measures direction only.' },
      { question: 'Which pair did Gibbs and Heaviside keep from quaternions?', options: ['Sum and difference', 'Dot and cross products', 'Sine and cosine', 'Derivative and integral'], answer: 1, explanation: 'Their vector analysis became standard in physics.' }
    ]);
  };
})();
