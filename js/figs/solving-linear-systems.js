/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Solving Linear Systems, Part 3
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
  var SER_PART = 3;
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
    { name: 'Ancient and early modern', color: '#d97706' },
    { name: 'Gauss and iteration', color: '#dc2626' },
    { name: 'The computer age', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '~100', icon: '🧮', era: 0, sec: 5, title: 'The Nine Chapters', text: 'Chapter 8 of the Chinese classic <em>Nine Chapters on the Mathematical Art</em>, compiled around the first century, solves systems of equations by arranging coefficients in a table of counting rods and eliminating column by column.' },
    { year: '1707', icon: '📕', era: 0, sec: 5, title: 'Newton’s algebra', text: 'Isaac Newton’s lecture notes on algebra, published as <em>Arithmetica universalis</em>, describe eliminating unknowns one at a time; the method enters European textbooks.' },
    { year: '1810', icon: '🪐', era: 1, sec: 5, title: 'Gauss and Pallas', text: 'Computing the orbit of the asteroid Pallas, Gauss sets out a systematic notation for elimination on the equations of least squares. The method later carries his name.' },
    { year: '1845', icon: '🔁', era: 1, sec: 8, title: 'Jacobi’s iteration', text: 'Carl Jacobi solves large systems by repeatedly improving a guess, one variable at a time, instead of eliminating.' },
    { year: '1947', icon: '💻', era: 2, sec: 7, title: 'Von Neumann and Goldstine', text: 'John von Neumann and Herman Goldstine analyse how rounding errors grow when a computer inverts a large matrix, founding numerical linear algebra.' },
    { year: '1948', icon: '📏', era: 2, sec: 7, title: 'Turing’s condition number', text: 'Alan Turing studies rounding errors in elimination, describes it as a factorisation into triangular matrices, and introduces the term condition number.' },
    { year: '1979', icon: '📚', era: 2, sec: 6, title: 'LINPACK', text: 'The LINPACK library of programs for solving linear systems is published; its benchmark later becomes the yardstick for ranking supercomputers.' },
    { year: '1993', icon: '🏆', era: 2, sec: 6, title: 'The TOP500 list', text: 'The world’s fastest computers begin to be ranked twice a year by how quickly they solve a huge dense linear system by elimination.' }
  ];
  FIG['fig-la3-timeline'] = function (figEl) {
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
     Figure: the row picture and the column picture
     ----------------------------------------------------------------------- */
  FIG['fig-la3-pics'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [[1, 2], [3, -1]], b = [4, 5], col = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Row picture', 'Column picture'], function (k) { col = k === 1; act(k); draw(); });
    var ctr = div('fig-controls', container);
    [['la3-pi-a', 'Equation 1: coefficient of x', 0, 0], ['la3-pi-b', 'Equation 1: coefficient of y', 0, 1], ['la3-pi-c', 'Equation 2: coefficient of x', 1, 0], ['la3-pi-d', 'Equation 2: coefficient of y', 1, 1]].forEach(function (q) {
      FIG.slider(ctr, { id: q[0], label: q[1], min: -3, max: 3, step: 0.1, value: M[q[2]][q[3]], unit: '', onChange: function (v) { M[q[2]][q[3]] = v; draw(); } });
    });
    var out = readout(container);
    function draw() {
      setVal(container, 'la3-pi-a', sg(M[0][0], 1)); setVal(container, 'la3-pi-b', sg(M[0][1], 1)); setVal(container, 'la3-pi-c', sg(M[1][0], 1)); setVal(container, 'la3-pi-d', sg(M[1][1], 1));
      var c = C(), A = newSVG(svgWrap, container, 320, col ? 'The right-hand side as a combination of the two columns' : 'Two equations drawn as lines meeting at the solution'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 290, x0: -6, x1: 6, y0: -6, y1: 6 };
      var ax = plane(svg, c, fs, o), D = det2(M), sol = Math.abs(D) > 1e-9 ? [(b[0] * M[1][1] - b[1] * M[0][1]) / D, (M[0][0] * b[1] - M[1][0] * b[0]) / D] : null;
      if (!col) {
        [[0, BLUE], [1, GREEN]].forEach(function (q) {
          var r = M[q[0]], rhs = b[q[0]], P = [];
          if (Math.abs(r[1]) > 1e-9) P = [[-20, (rhs - r[0] * -20) / r[1]], [20, (rhs - r[0] * 20) / r[1]]]; else if (Math.abs(r[0]) > 1e-9) P = [[rhs / r[0], -20], [rhs / r[0], 20]];
          if (P.length) el('line', { x1: ax.X(P[0][0]), y1: ax.Y(P[0][1]), x2: ax.X(P[1][0]), y2: ax.Y(P[1][1]), stroke: q[1], 'stroke-width': 2.4 }, ax.g);
        });
        if (sol) el('circle', { cx: ax.X(sol[0]), cy: ax.Y(sol[1]), r: 6, fill: RED }, ax.g);
      } else {
        var c1 = [M[0][0], M[1][0]], c2 = [M[0][1], M[1][1]];
        vec(svg, ax, [0, 0], c1, BLUE, 1.6, 'col 1', fs, 22); vec(svg, ax, [0, 0], c2, GREEN, 1.6, 'col 2', fs, 22);
        if (sol) { var p = [sol[0] * c1[0], sol[0] * c1[1]]; el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, ax.g); el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, ax.g); }
        vec(ax.g, ax, [0, 0], b, RED, 2.8, 'b', fs);
      }
      var eq = function (i) { return sg(M[i][0], 1) + 'x ' + (M[i][1] < 0 ? '− ' + sg(-M[i][1], 1) : '+ ' + sg(M[i][1], 1)) + 'y = ' + b[i]; };
      var msg = sol ? 'Solution x = <strong>' + sg(sol[0]) + '</strong>, y = <strong>' + sg(sol[1]) + '</strong>. ' + (col ? 'Column picture: ' + sg(sol[0]) + ' × column 1 + ' + sg(sol[1]) + ' × column 2 reaches b = (4, 5) (dashed path).' : 'Row picture: each equation is a line and the solution is where they cross.')
        : '<strong>The lines are parallel</strong> (the columns point the same way): ' + (Math.abs(M[0][0] * b[1] - M[1][0] * b[0]) + Math.abs(M[0][1] * b[1] - M[1][1] * b[0]) < 1e-9 ? 'they coincide, giving infinitely many solutions.' : 'there is no solution, because b is not on the line spanned by the columns.');
      out.innerHTML = 'Equations: ' + eq(0) + ' and ' + eq(1) + '. ' + msg + NOTE + 'Two ways to see the same system Ax = b: lines meeting (rows), or a combination of columns reaching b (columns). Make the rows proportional to see what goes wrong.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gaussian elimination step by step
     ----------------------------------------------------------------------- */
  FIG['fig-la3-elim'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SYS = [
      { name: 'One solution', A: [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]] },
      { name: 'No solution', A: [[1, 2, 1, 4], [2, 4, 3, 9], [3, 6, 4, 14]] },
      { name: 'Infinitely many', A: [[1, 2, 1, 4], [2, 4, 3, 9], [3, 6, 4, 13]] }
    ];
    var si = 0, step = 0, steps = [];
    function fr(x) { if (Math.abs(x) < 1e-9) return '0'; var r = Math.round(x * 100) / 100; return num(r, Number.isInteger(r) ? 0 : 2).replace(/0$/, ''); }
    function build() {
      var A = SYS[si].A.map(function (r) { return r.slice(); }), S = [{ A: A.map(function (r) { return r.slice(); }), text: 'Start: the augmented matrix [A | b], one row per equation.', hi: -1, piv: null }];
      var row = 0, pivc = [];
      for (var col = 0; col < 3 && row < 3; col++) {
        var p = -1; for (var r = row; r < 3; r++) if (Math.abs(A[r][col]) > 1e-9) { p = r; break; }
        if (p < 0) continue;
        if (p !== row) { var t = A[p]; A[p] = A[row]; A[row] = t; S.push({ A: A.map(function (r) { return r.slice(); }), text: 'Swap rows ' + (row + 1) + ' and ' + (p + 1) + ' to get a non-zero pivot.', hi: row, piv: [row, col] }); }
        for (r = row + 1; r < 3; r++) {
          var m = A[r][col] / A[row][col]; if (Math.abs(m) < 1e-12) continue;
          for (var k = 0; k < 4; k++) A[r][k] -= m * A[row][k];
          S.push({ A: A.map(function (r) { return r.slice(); }), text: 'Subtract ' + fr(m) + ' × row ' + (row + 1) + ' from row ' + (r + 1) + ' to clear the entry below the pivot ' + fr(A[row][col]) + '.', hi: r, piv: [row, col] });
        }
        pivc.push(col); row++;
      }
      var bad = -1; for (r = 0; r < 3; r++) if (Math.abs(A[r][0]) + Math.abs(A[r][1]) + Math.abs(A[r][2]) < 1e-9 && Math.abs(A[r][3]) > 1e-9) bad = r;
      if (bad >= 0) S.push({ A: A, text: '<strong>Row ' + (bad + 1) + ' now says 0 = ' + fr(A[bad][3]) + ', which is impossible: no solution.</strong> The three planes have no common point.', hi: bad, piv: null });
      else if (pivc.length < 3) S.push({ A: A, text: '<strong>A row has become 0 = 0, and there are only ' + pivc.length + ' pivots:</strong> one unknown is free, so there are infinitely many solutions, a whole line of them.', hi: -1, piv: null });
      else {
        var x = [0, 0, 0], names = ['x', 'y', 'z'];
        for (r = 2; r >= 0; r--) { var s = A[r][3]; for (k = r + 1; k < 3; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; S.push({ A: A, text: 'Back substitution: row ' + (r + 1) + ' gives <strong>' + names[r] + ' = ' + fr(x[r]) + '</strong>.', hi: r, piv: null, x: x.slice(), upto: r }); }
        S[S.length - 1].text += ' Solution (x, y, z) = (' + x.map(fr).join(', ') + ').';
      }
      steps = S; step = 0;
    }
    var act = buttons(container, SYS.map(function (q) { return q.name; }), function (k) { si = k; act(k); build(); draw(); });
    var tbl = div('', container); tbl.style.cssText = 'overflow-x:auto;margin:0.6rem 0;';
    var nav = div('', container); nav.style.cssText = ROW_CSS;
    btn('◀ Back', nav).addEventListener('click', function () { if (step > 0) step--; draw(); });
    btn('Next step ▶', nav).addEventListener('click', function () { if (step < steps.length - 1) step++; draw(); });
    btn('Restart', nav).addEventListener('click', function () { step = 0; draw(); });
    var out = readout(container);
    function draw() {
      var S = steps[step], c = C(), h = '<table style="border-collapse:collapse;margin:0 auto;font-family:var(--font-mono,monospace);font-size:1rem;">';
      S.A.forEach(function (r, i) {
        h += '<tr' + (i === S.hi ? ' style="background:rgba(220,38,38,0.12)"' : '') + '>';
        r.forEach(function (v, k) {
          var piv = S.piv && S.piv[0] === i && S.piv[1] === k;
          h += '<td style="padding:0.35rem 0.7rem;text-align:right;' + (k === 3 ? 'border-left:2px solid ' + c.muted + ';' : '') + (piv ? 'font-weight:700;color:' + BLUE + ';' : '') + '">' + fr(v) + '</td>';
        });
        h += '</tr>';
      });
      tbl.innerHTML = h + '</table>';
      out.innerHTML = 'Step ' + step + ' of ' + (steps.length - 1) + '. ' + S.text + NOTE + 'Columns are the coefficients of x, y and z, then (after the bar) the right-hand side. Blue marks the pivot in use; the shaded row has just changed. Elimination makes the matrix upper triangular, then back substitution reads off the unknowns from the bottom up.</span>';
    }
    act(0); build(); draw();
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ill-conditioning
     ----------------------------------------------------------------------- */
  FIG['fig-la3-cond'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eps = 0.2, del = 0.05;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la3-co-e', label: 'How different the lines are: ε', min: 0.02, max: 1.5, step: 0.01, value: eps, unit: '', onChange: function (v) { eps = v; draw(); } });
    FIG.slider(ctr, { id: 'la3-co-d', label: 'Small change in the data: δ', min: -0.1, max: 0.1, step: 0.005, value: del, unit: '', onChange: function (v) { del = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la3-co-e', sg(eps)); setVal(container, 'la3-co-d', sg(del, 3));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Two nearly parallel lines whose crossing point moves a lot when the data change slightly'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 270, x0: -3, x1: 7, y0: -3, y1: 4 };
      var ax = plane(svg, c, fs, o);
      function ln(a, bb, r, col, dash) { el('line', { x1: ax.X(-20), y1: ax.Y((r - a * -20) / bb), x2: ax.X(20), y2: ax.Y((r - a * 20) / bb), stroke: col, 'stroke-width': 2.2, 'stroke-dasharray': dash || '' }, ax.g); }
      ln(1, 1, 2, BLUE); ln(1, 1 + eps, 2, GREEN, '5 4'); ln(1, 1 + eps, 2 + del, GREEN);
      var y = del / eps, x = 2 - y;
      el('circle', { cx: ax.X(2), cy: ax.Y(0), r: 6, fill: 'none', stroke: c.ink, 'stroke-width': 2 }, ax.g);
      el('circle', { cx: ax.X(x), cy: ax.Y(y), r: 6, fill: RED }, ax.g);
      var a = 1, b = 1, cc = 1, d = 1 + eps, tr = a * a + b * b + cc * cc + d * d, dt = Math.abs(a * d - b * cc), s1 = Math.sqrt((tr + Math.sqrt(tr * tr - 4 * dt * dt)) / 2), s2 = dt / s1;
      out.innerHTML = 'Equations x + y = 2 and x + ' + sg(1 + eps) + 'y = 2 + δ. With δ = 0 the solution is (2, 0) (open circle). With δ = ' + sg(del, 3) + ' it is <strong>(' + sg(x) + ', ' + sg(y) + ')</strong> (red): a change of ' + sg(Math.abs(del), 3) + ' in the data moved the answer by <strong>' + sg(Math.abs(y) * Math.SQRT2) + '</strong>. ' +
        'Condition number ≈ <strong>' + p3(s1 / s2) + '</strong>. ' + (s1 / s2 > 50 ? 'Nearly parallel lines: the system is <strong>ill-conditioned</strong>.' : s1 / s2 > 8 ? 'The lines are fairly close, so errors are amplified several times.' : 'Well-separated lines: small errors stay small.') +
        NOTE + 'The condition number, the ratio of the largest to the smallest stretching of the matrix, bounds how much relative errors in the data can be amplified in the answer.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: iterative methods
     ----------------------------------------------------------------------- */
  FIG['fig-la3-iter'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MET = [
      { name: 'Jacobi', A: [[4, 1], [2, 5]], b: [9, 12], gs: false },
      { name: 'Gauss–Seidel', A: [[4, 1], [2, 5]], b: [9, 12], gs: true },
      { name: 'Jacobi, weak diagonal', A: [[1, 2], [3, 1]], b: [5, 5], gs: false }
    ];
    var mi = 0, K = 6;
    var svgWrap = div('', container);
    var act = buttons(container, MET.map(function (q) { return q.name; }), function (k) { mi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la3-it-k', label: 'Number of sweeps', min: 0, max: 20, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la3-it-k', String(K));
      var m = MET[mi], A0 = m.A, b = m.b, D = det2(A0), sol = [(b[0] * A0[1][1] - b[1] * A0[0][1]) / D, (A0[0][0] * b[1] - A0[1][0] * b[0]) / D];
      var c = C(), Av = newSVG(svgWrap, container, 300, 'The path of an iterative method approaching (or leaving) the crossing point of two lines'), W = Av.W, svg = Av.svg, fs = Av.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 270, x0: -1, x1: 4.5, y0: -1, y1: 4.5 };
      var ax = plane(svg, c, fs, o);
      [[0, BLUE], [1, GREEN]].forEach(function (q) { var r = A0[q[0]], rh = b[q[0]]; el('line', { x1: ax.X(-20), y1: ax.Y((rh - r[0] * -20) / r[1]), x2: ax.X(20), y2: ax.Y((rh - r[0] * 20) / r[1]), stroke: q[1], 'stroke-width': 2 }, ax.g); });
      var x = [0, 0], P = [x.slice()];
      for (var k = 0; k < K; k++) {
        var nx = (b[0] - A0[0][1] * x[1]) / A0[0][0];
        if (m.gs) { P.push([nx, x[1]]); x = [nx, (b[1] - A0[1][0] * nx) / A0[1][1]]; }
        else x = [nx, (b[1] - A0[1][0] * x[0]) / A0[1][1]];
        P.push(x.slice());
      }
      poly(ax.g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6, fill: 'none' });
      P.forEach(function (p, i) { if (!m.gs || i % 2 === 0) el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3.5, fill: RED }, ax.g); });
      el('circle', { cx: ax.X(sol[0]), cy: ax.Y(sol[1]), r: 6, fill: 'none', stroke: c.ink, 'stroke-width': 2 }, ax.g);
      var err = Math.hypot(x[0] - sol[0], x[1] - sol[1]);
      out.innerHTML = 'After ' + K + ' sweep' + (K === 1 ? '' : 's') + ': guess (' + sg(x[0], 3) + ', ' + sg(x[1], 3) + '), true solution (' + sg(sol[0], 3) + ', ' + sg(sol[1], 3) + '), error <strong>' + p3(err) + '</strong>. ' +
        (mi === 2 ? '<strong>The guesses run away:</strong> the diagonal entries are smaller than the others, so each update overshoots.' : mi === 1 ? 'Gauss–Seidel uses each new value at once, and here converges about twice as fast as Jacobi.' : 'Each sweep solves equation 1 for x and equation 2 for y using the previous guess.') +
        NOTE + 'Start from (0, 0). Iterative methods never form the full elimination; they suit huge sparse systems, and converge when the diagonal dominates.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In the row picture, a system of two equations in x and y is…', options: ['Two lines; the solution is where they cross', 'Two points', 'One parabola', 'Two planes in space'], answer: 0, explanation: 'Each linear equation is a line in the plane.' },
      { question: 'In the column picture, Ax = b asks…', options: ['Which rows add to zero', 'Which combination of the columns of A gives b', 'Whether A is square', 'For the determinant'], answer: 1, explanation: 'x supplies the weights for the columns.' },
      { question: 'A system of two equations whose lines are parallel and distinct has…', options: ['One solution', 'No solution', 'Infinitely many', 'Two solutions'], answer: 1, explanation: 'Parallel lines never meet.' },
      { question: 'Gaussian elimination turns the matrix into…', options: ['The identity', 'An upper triangular matrix', 'A diagonal of zeros', 'Its transpose'], answer: 1, explanation: 'Then back substitution solves from the bottom up.' },
      { question: 'The method of elimination appears in…', options: ['Only modern textbooks', 'The Chinese Nine Chapters, around the first century', 'Euclid’s Elements', 'Newton’s Principia'], answer: 1, explanation: 'Gauss systematised it much later.' },
      { question: 'A row that reads 0 = 3 after elimination means…', options: ['x = 3', 'No solution', 'Infinitely many solutions', 'A calculation error'], answer: 1, explanation: 'The equations contradict each other.' },
      { question: 'Elimination on an n × n system costs about…', options: ['n operations', 'n² operations', 'n³/3 multiplications', '2ⁿ operations'], answer: 2, explanation: 'Doubling n multiplies the work by about eight.' },
      { question: 'A large condition number means…', options: ['The system is easy', 'Small errors in the data can cause large errors in the answer', 'There is no solution', 'The matrix is diagonal'], answer: 1, explanation: 'Nearly parallel lines are the picture.' },
      { question: 'Who introduced the term “condition number” in 1948?', options: ['Gauss', 'Alan Turing', 'Jacobi', 'Cayley'], answer: 1, explanation: 'In a paper on rounding errors in matrix processes.' },
      { question: 'Iterative methods such as Jacobi’s are useful mainly for…', options: ['Tiny systems', 'Huge sparse systems', 'Systems with no solution', 'Determinants'], answer: 1, explanation: 'They only need to multiply by the matrix, never fill it in.' }
    ]);
  };
})();
