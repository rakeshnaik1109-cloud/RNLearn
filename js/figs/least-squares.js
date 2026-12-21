/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Least Squares, Part 6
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
  var SER_PART = 6;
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
    { name: 'Combining observations', color: '#d97706' },
    { name: 'Least squares', color: '#dc2626' },
    { name: 'Statistics and computing', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1757', icon: '🌍', era: 0, sec: 7, title: 'Boscovich and the shape of the Earth', text: 'Roger Boscovich fits a line to arc measurements of the Earth by making the sum of absolute errors as small as possible, a forerunner of least absolute deviations.' },
    { year: '1801', icon: '🔭', era: 1, sec: 6, title: 'Ceres is found again', text: 'The asteroid Ceres is lost in the Sun’s glare after a few weeks of observation. The 24-year-old Gauss predicts where it will reappear, and astronomers find it there.' },
    { year: '1805', icon: '📜', era: 1, sec: 6, title: 'Legendre publishes', text: 'Adrien-Marie Legendre publishes the method of least squares in an appendix on comet orbits, recommending it as simple and general.' },
    { year: '1809', icon: '📘', era: 1, sec: 6, title: 'Gauss’s Theoria motus', text: 'Gauss publishes his own account, claims to have used the method since 1795, and links it to the normal distribution of errors, starting a famous priority dispute.' },
    { year: '1886', icon: '📏', era: 2, sec: 8, title: 'Regression', text: 'Francis Galton compares the heights of parents and children and finds that children of unusual parents are, on average, less unusual: “regression towards mediocrity”.' },
    { year: '1965', icon: '💻', era: 2, sec: 5, title: 'Stable least squares', text: 'Gene Golub shows how to solve least-squares problems with orthogonal transformations (QR), avoiding the loss of accuracy of the normal equations.' },
    { year: '1970', icon: '🧷', era: 2, sec: 8, title: 'Ridge regression', text: 'Arthur Hoerl and Robert Kennard propose adding a small penalty on the size of the coefficients to tame unstable fits: ridge regression.' }
  ];
  FIG['fig-la6-timeline'] = function (figEl) {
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

  function solveN(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.slice().concat([b[i]]); });
    for (var k = 0; k < n; k++) {
      var p = k; for (var i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      var t = M[k]; M[k] = M[p]; M[p] = t;
      for (i = k + 1; i < n; i++) { var f = M[i][k] / M[k][k]; for (var j = k; j <= n; j++) M[i][j] -= f * M[k][j]; }
    }
    var x = new Array(n);
    for (k = n - 1; k >= 0; k--) { var s = M[k][n]; for (j = k + 1; j < n; j++) s -= M[k][j] * x[j]; x[k] = s / M[k][k]; }
    return x;
  }
  function lsLine(X, Y, w) {
    var S = [[0, 0], [0, 0]], r = [0, 0];
    X.forEach(function (x, i) { var wi = w ? w[i] : 1; S[0][0] += wi; S[0][1] += wi * x; S[1][1] += wi * x * x; r[0] += wi * Y[i]; r[1] += wi * x * Y[i]; });
    S[1][0] = S[0][1];
    return solveN(S, r);
  }
  var LA6X = [0.5, 1.2, 1.8, 2.5, 3.1, 3.8, 4.4, 5.2, 5.9, 6.5];
  var LA6Y = (function () { var r = rng(61); return LA6X.map(function (x) { return 1.2 + 0.55 * x + 0.45 * gauss(r); }); })();

  /* -----------------------------------------------------------------------
     Figure: fitting a line by hand
     ----------------------------------------------------------------------- */
  FIG['fig-la6-fit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var c0 = 2.5, m = 0.2, best = lsLine(LA6X, LA6Y);
    var svgWrap = div('', container);
    var act = buttons(container, ['Show squares', 'Best fit'], function (k) { if (k === 1) { c0 = Math.round(best[0] * 100) / 100; m = Math.round(best[1] * 1000) / 1000; setR(container, 'la6-fi-c', c0); setR(container, 'la6-fi-m', m); } else sq = !sq; act(sq ? 0 : -1); draw(); });
    var sq = true;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la6-fi-c', label: 'Intercept C', min: -1, max: 4, step: 0.01, value: c0, unit: '', onChange: function (v) { c0 = v; draw(); } });
    FIG.slider(ctr, { id: 'la6-fi-m', label: 'Slope D', min: -0.5, max: 1.5, step: 0.001, value: m, unit: '', onChange: function (v) { m = v; draw(); } });
    var out = readout(container);
    function sse(C0, D) { var s = 0; LA6X.forEach(function (x, i) { var e = LA6Y[i] - C0 - D * x; s += e * e; }); return s; }
    function draw() {
      setVal(container, 'la6-fi-c', sg(c0)); setVal(container, 'la6-fi-m', sg(m, 3));
      var c = C(), A = newSVG(svgWrap, container, 310, 'Data points, a candidate line and the squared vertical errors'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 280, x0: 0, x1: 7, y0: 0, y1: 6, xl: 'x', yl: 'y' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 40; o.R = o.L + pw - 54; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var sx = (ax.X(1) - ax.X(0)), sy = (ax.Y(0) - ax.Y(1));
      LA6X.forEach(function (x, i) {
        var yh = c0 + m * x, e = LA6Y[i] - yh;
        if (sq) { var side = Math.abs(e) * sy; el('rect', { x: ax.X(x), y: Math.min(ax.Y(LA6Y[i]), ax.Y(yh)), width: side, height: side, fill: AMBER, 'fill-opacity': 0.25, stroke: AMBER, 'stroke-width': 0.8 }, g); }
        el('line', { x1: ax.X(x), y1: ax.Y(LA6Y[i]), x2: ax.X(x), y2: ax.Y(yh), stroke: RED, 'stroke-width': 1.4 }, g);
      });
      fplot(svg, ax, o, function (x) { return best[0] + best[1] * x; }, { stroke: GREEN, 'stroke-width': 1.4, 'stroke-dasharray': '6 5', opacity: 0.7 });
      fplot(svg, ax, o, function (x) { return c0 + m * x; }, { stroke: BLUE, 'stroke-width': 2.4 });
      LA6X.forEach(function (x, i) { el('circle', { cx: ax.X(x), cy: ax.Y(LA6Y[i]), r: 4.5, fill: c.ink }, svg); });
      var S = sse(c0, m), Sb = sse(best[0], best[1]);
      out.innerHTML = 'Line y = ' + sg(c0) + ' + ' + sg(m, 3) + 'x. Sum of squared errors (total area of the amber squares): <strong>' + sg(S, 3) + '</strong>. The least-squares line (green dashed) y = ' + sg(best[0]) + ' + ' + sg(best[1], 3) + 'x has the smallest possible sum, ' + sg(Sb, 3) + '. ' +
        (S - Sb < 0.002 ? '<strong>You have found it.</strong>' : 'Yours is ' + sg(S - Sb, 3) + ' larger.') +
        NOTE + 'Ten equations C + D xᵢ = yᵢ in two unknowns cannot all hold. Least squares chooses C and D to make the total squared miss as small as possible. Data are synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: projection onto a line
     ----------------------------------------------------------------------- */
  FIG['fig-la6-proj'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = [2, 0.8], b = [1.2, 2.4], x = 0.5;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la6-pr-x', label: 'Candidate x (the point x a on the line)', min: -0.5, max: 1.8, step: 0.01, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la6-pr-x', sg(x));
      var c = C(), A = newSVG(svgWrap, container, 320, 'Projection of a vector b onto the line through a; the error is perpendicular at the best point'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 290, x0: -1.2, x1: 3.6, y0: -0.8, y1: 3.2 };
      var ax = plane(svg, c, fs, o);
      var na = Math.hypot(a[0], a[1]), u = [a[0] / na, a[1] / na];
      el('line', { x1: ax.X(-5 * u[0]), y1: ax.Y(-5 * u[1]), x2: ax.X(5 * u[0]), y2: ax.Y(5 * u[1]), stroke: PURPLE, 'stroke-width': 1.6, opacity: 0.6 }, ax.g);
      var xh = (a[0] * b[0] + a[1] * b[1]) / (a[0] * a[0] + a[1] * a[1]), p = [xh * a[0], xh * a[1]], q = [x * a[0], x * a[1]];
      var s = 0.18, n = [-u[1], u[0]];
      el('polyline', { points: [[p[0] + s * u[0], p[1] + s * u[1]], [p[0] + s * u[0] + s * n[0], p[1] + s * u[1] + s * n[1]], [p[0] + s * n[0], p[1] + s * n[1]]].map(function (z) { return ax.X(z[0]) + ',' + ax.Y(z[1]); }).join(' '), fill: 'none', stroke: c.muted, 'stroke-width': 1.2 }, ax.g);
      el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: GREEN, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, ax.g);
      vec(svg, ax, [0, 0], a, PURPLE, 2.4, 'a', fs); vec(svg, ax, [0, 0], b, BLUE, 2.4, 'b', fs);
      el('line', { x1: ax.X(q[0]), y1: ax.Y(q[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: RED, 'stroke-width': 2.4 }, svg);
      el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 4, fill: GREEN }, svg); txt(svg, ax.X(p[0]) + 6, ax.Y(p[1]) + fs(16), 'p', { anchor: 'start', size: fs(12), fill: GREEN, weight: 700 });
      el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[1]), r: 5, fill: RED }, svg);
      var e = [b[0] - q[0], b[1] - q[1]], len = Math.hypot(e[0], e[1]), dot = a[0] * e[0] + a[1] * e[1];
      out.innerHTML = 'Error e = b − x a has length <strong>' + sg(len, 3) + '</strong> and aᵀe = ' + sg(dot, 3) + '. The shortest error, ' + sg(Math.hypot(b[0] - p[0], b[1] - p[1]), 3) + ', comes at x̂ = aᵀb / aᵀa = ' + sg(xh, 3) + ', where the error is perpendicular to a (green). ' +
        (Math.abs(x - xh) < 0.015 ? '<strong>You are at the projection p.</strong>' : '') +
        NOTE + 'The closest point on a line to b is found by dropping a perpendicular. In higher dimensions the line becomes the column space of A, and the same right angle gives the normal equations.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: an outlier, squares versus absolute values
     ----------------------------------------------------------------------- */
  FIG['fig-la6-outlier'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var yo = Math.round(LA6Y[LA6Y.length - 1] * 20) / 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la6-ou-y', label: 'Height of the last point', min: -1, max: 6, step: 0.05, value: yo, unit: '', onChange: function (v) { yo = v; draw(); } });
    var out = readout(container);
    function l1(X, Y) { var w = X.map(function () { return 1; }), p; for (var it = 0; it < 80; it++) { p = lsLine(X, Y, w); w = X.map(function (x, i) { return 1 / Math.max(1e-4, Math.abs(Y[i] - p[0] - p[1] * x)); }); } return p; }
    function draw() {
      setVal(container, 'la6-ou-y', sg(yo));
      var X = LA6X.slice(), Y = LA6Y.slice(); Y[Y.length - 1] = yo;
      var p2 = lsLine(X, Y), p1 = l1(X, Y), p0 = lsLine(LA6X, LA6Y);
      var c = C(), A = newSVG(svgWrap, container, 300, 'A least-squares line and a least-absolute-deviation line pulled by one outlier'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 270, x0: 0, x1: 7, y0: -1, y1: 6, xl: 'x', yl: 'y' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 40; o.R = o.L + pw - 54; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return p2[0] + p2[1] * x; }, { stroke: BLUE, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (x) { return p1[0] + p1[1] * x; }, { stroke: AMBER, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
      X.forEach(function (x, i) { el('circle', { cx: ax.X(x), cy: ax.Y(Y[i]), r: i === X.length - 1 ? 6 : 4.5, fill: i === X.length - 1 ? RED : c.ink }, svg); });
      legend(svg, [[BLUE, 'least squares'], [AMBER, 'least absolute', '7 4']], o.L + 10, o.T + fs(14), fs, c);
      out.innerHTML = 'Least squares: slope <strong>' + sg(p2[1], 3) + '</strong>. Least absolute deviations: slope <strong>' + sg(p1[1], 3) + '</strong>. Without the outlier, the slope is about ' + sg(p0[1], 3) + '. ' +
        (Math.abs(yo - (p0[0] + p0[1] * 6.5)) > 1.5 ? 'Squaring makes the large miss dominate, so the blue line tilts towards the red point; the amber line barely notices it.' : 'With the last point in line, both methods agree closely.') +
        NOTE + 'Squared errors are smooth and lead to linear equations, but they give outliers great influence. Absolute errors, Boscovich’s choice, resist outliers but need iteration (here, reweighted least squares).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: polynomial fitting and overfitting
     ----------------------------------------------------------------------- */
  FIG['fig-la6-poly'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var deg = 3, lam = 0;
    function truth(x) { return Math.sin(2.2 * x) + 0.3 * x; }
    var r = rng(77), PX = [], PY = [];
    for (var i = 0; i < 12; i++) { var x = -1 + 2 * (i + 0.5 * r()) / 12; PX.push(x); PY.push(truth(x) + 0.18 * gauss(r)); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la6-po-d', label: 'Degree of the polynomial', min: 0, max: 11, step: 1, value: deg, unit: '', onChange: function (v) { deg = v; draw(); } });
    FIG.slider(ctr, { id: 'la6-po-l', label: 'Ridge penalty (log₁₀ λ)', min: -8, max: 0, step: 0.1, value: -8, unit: '', onChange: function (v) { lam = v <= -7.95 ? 0 : Math.pow(10, v); draw(); } });
    var out = readout(container);
    function fit(d) {
      var n = d + 1, M = [], rhs = [];
      for (var a = 0; a < n; a++) { M.push([]); for (var b = 0; b < n; b++) { var s = 0; PX.forEach(function (x) { s += Math.pow(x, a + b); }); M[a].push(s + (a === b && a > 0 ? lam : 0) + (a === b ? 1e-12 : 0)); } var t = 0; PX.forEach(function (x, k) { t += Math.pow(x, a) * PY[k]; }); rhs.push(t); }
      return solveN(M, rhs);
    }
    function ev(cf, x) { var s = 0; for (var k = cf.length - 1; k >= 0; k--) s = s * x + cf[k]; return s; }
    function draw() {
      setVal(container, 'la6-po-d', deg); setVal(container, 'la6-po-l', lam === 0 ? 'off' : sg(Math.log10(lam), 1));
      var cf = fit(deg), c = C(), A = newSVG(svgWrap, container, 300, 'A polynomial fitted to noisy data, with training and test errors for each degree'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560;
      var o1 = narrow ? { L: 30, R: W * 0.55 - 4, T: 14, B: 260 } : { L: 40, R: W * 0.58 - 20, T: 14, B: 270 };
      var o2 = narrow ? { L: W * 0.55 + 30, R: W - 8, T: 14, B: 250 } : { L: W * 0.58 + 40, R: W - 14, T: 14, B: 250 };
      Object.assign(o1, { x0: -1.05, x1: 1.05, y0: -2, y1: 2, xl: 'x', xt: [[-1, '−1'], [0, '0'], [1, '1']] });
      var ax = plotAxes(svg, c, fs, o1);
      fplot(svg, ax, o1, truth, { stroke: GREEN, 'stroke-width': 1.4, 'stroke-dasharray': '6 5' });
      fplot(svg, ax, o1, function (x) { return ev(cf, x); }, { stroke: BLUE, 'stroke-width': 2.4 }, 500);
      PX.forEach(function (x, k) { el('circle', { cx: ax.X(x), cy: ax.Y(PY[k]), r: 4, fill: c.ink }, svg); });
      var tr = [], te = [];
      for (var d = 0; d <= 11; d++) {
        var q = fit(d), s1 = 0, s2 = 0; PX.forEach(function (x, k) { var e = PY[k] - ev(q, x); s1 += e * e; });
        for (var j = 0; j <= 200; j++) { var xx = -1 + 2 * j / 200, e2 = truth(xx) - ev(q, xx); s2 += e2 * e2; }
        tr.push([d, Math.log10(Math.max(1e-6, Math.sqrt(s1 / PX.length)))]); te.push([d, Math.log10(Math.max(1e-6, Math.sqrt(s2 / 201 + 0.0324)))]);
      }
      Object.assign(o2, { x0: 0, x1: 11, y0: -3, y1: 1, xl: 'degree', yl: narrow ? '' : 'RMS error', xt: [[0, '0'], [3, '3'], [6, '6'], [9, '9'], [11, '11']], yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']] });
      var ax2 = plotAxes(svg, c, fs, o2), g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      poly(g2, tr, ax2.X, ax2.Y, { fill: 'none', stroke: BLUE, 'stroke-width': 2 }); poly(g2, te, ax2.X, ax2.Y, { fill: 'none', stroke: RED, 'stroke-width': 2 });
      el('line', { x1: ax2.X(deg), y1: o2.T, x2: ax2.X(deg), y2: o2.B, stroke: c.muted, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg);
      legend(svg, [[BLUE, 'fitted points'], [RED, 'new points']], o2.L + 6, o2.T + fs(12), fs, c);
      var trE = Math.pow(10, tr[deg][1]), teE = Math.pow(10, te[deg][1]);
      out.innerHTML = 'Degree ' + deg + ' (' + (deg + 1) + ' coefficients, 12 points). Error on the fitted points: <strong>' + sg(trE, 3) + '</strong>; expected error on new points: <strong>' + sg(teE, 3) + '</strong>. ' +
        (deg >= 9 && lam === 0 ? '<strong>Overfitting:</strong> the curve threads the points but swings wildly between them. Raise the ridge penalty to tame it.' : deg <= 1 ? '<strong>Underfitting:</strong> a line is too simple for this curve.' : deg >= 9 ? 'The ridge penalty keeps the coefficients small, smoothing the curve.' : 'A good balance between bias and noise.') +
        NOTE + 'Dashed green: the true curve; black: 12 noisy samples (synthetic). Right: training error always falls with degree, but error on new data rises once the model starts fitting the noise.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Least squares is needed when Ax = b…', options: ['Has exactly one solution', 'Has more equations than unknowns and no exact solution', 'Is square and invertible', 'Has b = 0'], answer: 1, explanation: 'It finds the x that comes closest.' },
      { question: 'Least squares minimises…', options: ['The largest error', 'The sum of the squared errors |b − Ax|²', 'The number of errors', 'The sum of the unknowns'], answer: 1, explanation: 'Hence the name.' },
      { question: 'At the least-squares solution, the error b − Ax̂ is…', options: ['Zero', 'Perpendicular to every column of A', 'Parallel to b', 'As large as possible'], answer: 1, explanation: 'Ax̂ is the projection of b onto the column space.' },
      { question: 'The normal equations are…', options: ['Ax = b', 'AᵀA x̂ = Aᵀb', 'AAᵀx = b', 'x = Ab'], answer: 1, explanation: 'They say Aᵀ(b − Ax̂) = 0.' },
      { question: 'The projection of b onto the line through a is…', options: ['(aᵀb / aᵀa) a', 'a + b', 'b − a', '(aᵀa / aᵀb) b'], answer: 0, explanation: 'The coefficient x̂ = aᵀb / aᵀa.' },
      { question: 'Who first published the method of least squares (1805)?', options: ['Gauss', 'Legendre', 'Laplace', 'Galton'], answer: 1, explanation: 'Gauss published in 1809 and claimed earlier use.' },
      { question: 'Gauss justified least squares by assuming the errors…', options: ['Are all equal', 'Follow the normal (Gaussian) distribution', 'Are absent', 'Are always positive'], answer: 1, explanation: 'Then least squares gives the most probable values.' },
      { question: 'Compared with least absolute deviations, least squares is…', options: ['Less sensitive to outliers', 'More sensitive to outliers', 'Identical', 'Unable to fit lines'], answer: 1, explanation: 'Squaring magnifies large errors.' },
      { question: 'Fitting a degree-11 polynomial to 12 noisy points typically…', options: ['Gives the best predictions', 'Overfits: zero training error but wild behaviour between points', 'Is impossible', 'Gives a straight line'], answer: 1, explanation: 'It fits the noise.' },
      { question: 'Ridge regression…', options: ['Removes data points', 'Adds a penalty on large coefficients to stabilise the fit', 'Uses absolute errors', 'Ignores the intercept'], answer: 1, explanation: 'It solves (AᵀA + λI)x = Aᵀb.' }
    ]);
  };
})();
