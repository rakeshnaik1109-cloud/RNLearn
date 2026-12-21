/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Linear Algebra at Work, Part 8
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
  var SER_PART = 8;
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
    { name: 'Physics and codes', color: '#d97706' },
    { name: 'Images and learning', color: '#dc2626' },
    { name: 'The web and beyond', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1930', icon: '⚛️', era: 0, sec: 6, title: 'Dirac’s Principles', text: 'Paul Dirac’s textbook presents quantum mechanics in the language of vectors and linear operators, with the bra–ket notation still used today.' },
    { year: '1950', icon: '📡', era: 0, sec: 7, title: 'Hamming codes', text: 'Richard Hamming publishes error-correcting codes built from a matrix over just the numbers 0 and 1, so that single errors can be located and fixed.' },
    { year: '1958', icon: '🧠', era: 1, sec: 5, title: 'The perceptron', text: 'Frank Rosenblatt describes the perceptron, a model neuron that weighs its inputs, adds them and applies a threshold, and learns its weights from examples.' },
    { year: '1973', icon: '🩻', era: 1, sec: 7, title: 'CT scanning', text: 'Godfrey Hounsfield reports computed tomography: an image of the inside of the body reconstructed from X-ray measurements by solving a very large linear system.' },
    { year: '1986', icon: '🔁', era: 1, sec: 5, title: 'Backpropagation', text: 'David Rumelhart, Geoffrey Hinton and Ronald Williams popularise training multi-layer networks by propagating errors backwards through their weight matrices.' },
    { year: '1992', icon: '🖥️', era: 1, sec: 4, title: 'OpenGL', text: 'The OpenGL graphics standard is released. Like the graphics hardware that followed, it moves and projects every vertex with 4 × 4 matrices.' },
    { year: '1998', icon: '🔍', era: 2, sec: 3, title: 'PageRank', text: 'Sergey Brin and Larry Page describe the search engine that became Google, ranking pages by the dominant eigenvector of the web’s link matrix.' },
    { year: '2012', icon: '🖼️', era: 2, sec: 5, title: 'Deep learning on GPUs', text: 'A deep convolutional network trained on graphics processors wins the ImageNet image-recognition challenge by a wide margin, launching the deep-learning boom.' },
    { year: '2019', icon: '🧊', era: 2, sec: 6, title: 'A 53-qubit processor', text: 'Researchers run random circuits on a 53-qubit superconducting processor, whose state is a vector with about 9 × 10¹⁵ complex entries.' }
  ];
  FIG['fig-la8-timeline'] = function (figEl) {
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
     Figure: PageRank on a tiny web
     ----------------------------------------------------------------------- */
  FIG['fig-la8-pagerank'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAMES = ['A', 'B', 'C', 'D', 'E', 'F'], POS = [[0.15, 0.25], [0.5, 0.12], [0.85, 0.25], [0.82, 0.78], [0.5, 0.9], [0.18, 0.75]];
    var LINKS = [[0, 1], [0, 5], [1, 2], [1, 4], [2, 1], [2, 3], [3, 4], [4, 1], [4, 2], [5, 4], [5, 0], [3, 2]];
    var d = 0.85, K = 3;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la8-pr-k', label: 'Iterations of the surfer', min: 0, max: 30, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    FIG.slider(ctr, { id: 'la8-pr-d', label: 'Damping (chance of following a link)', min: 0.5, max: 0.99, step: 0.01, value: d, unit: '', onChange: function (v) { d = v; draw(); } });
    var out = readout(container);
    var outd = NAMES.map(function (_, i) { return LINKS.filter(function (l) { return l[0] === i; }).length; });
    function step(x) { var n = x.length, y = x.map(function () { return (1 - d) / n; }); LINKS.forEach(function (l) { y[l[1]] += d * x[l[0]] / outd[l[0]]; }); return y; }
    function draw() {
      setVal(container, 'la8-pr-k', K); setVal(container, 'la8-pr-d', sg(d));
      var x = NAMES.map(function () { return 1 / 6; }); for (var k = 0; k < K; k++) x = step(x);
      var xs = NAMES.map(function () { return 1 / 6; }); for (k = 0; k < 300; k++) xs = step(xs);
      var c = C(), A = newSVG(svgWrap, container, 290, 'Six web pages with links, sized by their PageRank, and a bar chart of the ranks'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, gw = narrow ? W * 0.56 : Math.min(W * 0.5, 420), gx = narrow ? 6 : (W / 2 - gw) / 2 + 10, gy = 18, gh = 250;
      function P(i) { return [gx + POS[i][0] * gw, gy + POS[i][1] * gh]; }
      var rad0 = function (i) { return 9 + 70 * Math.sqrt(x[i] / 6) * (narrow ? 0.75 : 1); };
      LINKS.forEach(function (l) { var p = P(l[0]), q = P(l[1]), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), r1 = rad0(l[0]), r2 = rad0(l[1]) + 3; var both = LINKS.some(function (m) { return m[0] === l[1] && m[1] === l[0]; }), ox = both ? -dy / L * 6 : 0, oy = both ? dx / L * 6 : 0; arrow(svg, p[0] + dx / L * r1 + ox, p[1] + dy / L * r1 + oy, q[0] - dx / L * r2 + ox, q[1] - dy / L * r2 + oy, c.muted, 1.4, 6); });
      NAMES.forEach(function (nm, i) { var p = P(i); el('circle', { cx: p[0], cy: p[1], r: rad0(i), fill: TEAL, 'fill-opacity': 0.25, stroke: TEAL, 'stroke-width': 1.6 }, svg); txt(svg, p[0], p[1] + fs(5), nm, { size: fs(13), fill: c.ink, weight: 700 }); });
      var o = narrow ? { L: W * 0.6 + 20, R: W - 8, T: 20, B: 250 } : { L: W / 2 + 60, R: W - 20, T: 20, B: 250 };
      Object.assign(o, { x0: 0, x1: 6, y0: 0, y1: 0.4, xt: [], yt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3'], [0.4, '0.4']], yl: narrow ? '' : 'rank' });
      var ax = plotAxes(svg, c, fs, o), bw = (ax.X(1) - ax.X(0)) * 0.62;
      NAMES.forEach(function (nm, i) { var xc = ax.X(i + 0.5); el('rect', { x: xc - bw / 2, y: ax.Y(x[i]), width: bw, height: ax.Y(0) - ax.Y(x[i]), fill: TEAL, 'fill-opacity': 0.75 }, svg); el('line', { x1: xc - bw / 2 - 3, y1: ax.Y(xs[i]), x2: xc + bw / 2 + 3, y2: ax.Y(xs[i]), stroke: c.ink, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg); txt(svg, xc, o.B + fs(13), nm, { size: fs(11), fill: c.ink2, weight: 600 }); });
      var order = NAMES.map(function (_, i) { return i; }).sort(function (a, b) { return xs[b] - xs[a]; });
      var dist = x.reduce(function (s, v, i) { return s + Math.abs(v - xs[i]); }, 0);
      out.innerHTML = 'After ' + K + ' step' + (K === 1 ? '' : 's') + ', distance from the final ranking: <strong>' + sg(dist, 3) + '</strong>. Final order: <strong>' + order.map(function (i) { return NAMES[i]; }).join(' &gt; ') + '</strong> (top score ' + sg(xs[order[0]], 3) + '). ' +
        'A page ranks highly when highly ranked pages link to it, not merely when many do.' +
        NOTE + 'A random surfer follows a link with probability ' + sg(d) + ' and otherwise jumps to a random page. The ranks are the steady state of this Markov chain: the eigenvector with eigenvalue 1, found by power iteration. Dashed marks show the limit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a 3D model through rotation and perspective
     ----------------------------------------------------------------------- */
  FIG['fig-la8-graphics'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var yaw = 30, pitch = 15, dist = 6;
    var V = [[-1, -1, -1], [1, -1, -1], [1, 0.4, -1], [-1, 0.4, -1], [-1, -1, 1], [1, -1, 1], [1, 0.4, 1], [-1, 0.4, 1], [0, 1.3, -1], [0, 1.3, 1], [-0.3, -1, 1], [0.3, -1, 1], [0.3, -0.2, 1], [-0.3, -0.2, 1]];
    var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7], [3, 8], [2, 8], [7, 9], [6, 9], [8, 9], [10, 13], [13, 12], [12, 11]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la8-gr-y', label: 'Turn (about the vertical axis)', min: -180, max: 180, step: 1, value: yaw, unit: '', onChange: function (v) { yaw = v; draw(); } });
    FIG.slider(ctr, { id: 'la8-gr-p', label: 'Tilt (about the horizontal axis)', min: -60, max: 60, step: 1, value: pitch, unit: '', onChange: function (v) { pitch = v; draw(); } });
    FIG.slider(ctr, { id: 'la8-gr-d', label: 'Camera distance', min: 3, max: 20, step: 0.1, value: dist, unit: '', onChange: function (v) { dist = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la8-gr-y', yaw + '°'); setVal(container, 'la8-gr-p', pitch + '°'); setVal(container, 'la8-gr-d', sg(dist, 1));
      var cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));
      var Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]];
      var R = [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { return Rx[i][0] * Ry[0][j] + Rx[i][1] * Ry[1][j] + Rx[i][2] * Ry[2][j]; }); });
      var c = C(), A = newSVG(svgWrap, container, 300, 'A wireframe house rotated by a matrix and drawn in perspective'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W, 520) * 0.24, cx = W / 2, cyy = 150;
      var Pj = V.map(function (v) { var r = [0, 1, 2].map(function (i) { return R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2]; }), z = r[2] + dist; return [cx + S * r[0] / z * Math.min(dist, 8) * 0.55, cyy - S * (r[1] - 0.15) / z * Math.min(dist, 8) * 0.55, z]; });
      var gC = clipG(svg, cx - W * 0.45, 6, W * 0.9, 288);
      el('rect', { x: cx - W * 0.45, y: 6, width: W * 0.9, height: 288, fill: 'none', stroke: c.border, 'stroke-dasharray': '3 4' }, svg);
      E.forEach(function (e, k) { var p = Pj[e[0]], q = Pj[e[1]]; el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: k >= 17 ? AMBER : k >= 12 ? RED : BLUE, 'stroke-width': 2 }, gC); });
      Pj.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.6, fill: c.ink }, gC); });
      out.innerHTML = 'Rotation matrix R = ' + mstr(R, 2) + '. Each corner (x, y, z) is multiplied by R, then divided by its distance from the camera for perspective. ' +
        (dist < 4.5 ? 'Close up, perspective is strong: near edges look much bigger than far ones.' : dist > 14 ? 'Far away, perspective is weak and the view is almost a parallel projection.' : '') +
        NOTE + 'Graphics hardware does this for millions of vertices per frame. With homogeneous coordinates (x, y, z, 1), rotation, translation, scaling and perspective all become 4 × 4 matrices that can be multiplied into one.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a neural-network layer as a matrix and a bend
     ----------------------------------------------------------------------- */
  FIG['fig-la8-layer'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var stage = 0, Wm = [[1, 0.3], [-1, 0.3]], b = [-1, -1];
    var r = rng(808), P = []; for (var i = 0; i < 220; i++) P.push([-2.5 + 5 * r(), -2.5 + 5 * r()]);
    function h(p) { return [Wm[0][0] * p[0] + Wm[0][1] * p[1] + b[0], Wm[1][0] * p[0] + Wm[1][1] * p[1] + b[1]]; }
    var lab = P.map(function (p) { var q = h(p); return q[0] > 0 || q[1] > 0; });
    var svgWrap = div('', container);
    var act = buttons(container, ['1. Input', '2. Matrix and shift', '3. Bend (ReLU)'], function (k) { stage = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 330, 'Points of two classes passed through a matrix, a shift and a ReLU, after which a straight line separates them'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -4, x1: 4, y0: -4, y1: 4 };
      var ax = plane(svg, c, fs, o);
      var Q = P.map(function (p) { if (stage === 0) return p; var q = h(p); return stage === 1 ? q : [Math.max(0, q[0]), Math.max(0, q[1])]; });
      if (stage === 0) { var vy = function (x) { return (1 - Math.abs(x)) / 0.3; }; poly(ax.g, [[-4, vy(-4)], [0, vy(0)], [4, vy(4)]], ax.X, ax.Y, { fill: 'none', stroke: PURPLE, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }); }
      if (stage === 1) { el('line', { x1: ax.X(0), y1: ax.Y(-4), x2: ax.X(0), y2: ax.Y(4), stroke: PURPLE, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, ax.g); el('line', { x1: ax.X(-4), y1: ax.Y(0), x2: ax.X(4), y2: ax.Y(0), stroke: PURPLE, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, ax.g); el('rect', { x: ax.X(-4), y: ax.Y(0), width: ax.X(0) - ax.X(-4), height: ax.Y(-4) - ax.Y(0), fill: BLUE, 'fill-opacity': 0.07 }, ax.g); }
      if (stage === 2) el('line', { x1: ax.X(-1), y1: ax.Y(1.1), x2: ax.X(1.1), y2: ax.Y(-1), stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, ax.g);
      Q.forEach(function (q, i) { el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[1]), r: 3, fill: lab[i] ? RED : BLUE, 'fill-opacity': 0.7 }, ax.g); });
      var nb = lab.filter(function (x) { return !x; }).length;
      var msg = ['Red and blue points are split by a wedge-shaped boundary (dashed). No single straight line can separate them.',
        'Multiply by W = ' + mstr(Wm, 1) + ' and add b = (−1, −1). This is a linear map plus a shift: the wedge is still a wedge, now lying along the two axes (blue points fill the lower-left quarter).',
        'Apply ReLU: replace each negative coordinate by 0. The whole blue quarter collapses onto the origin (all ' + nb + ' blue points), while red points stay positive. Now a straight line separates the classes.'][stage];
      out.innerHTML = msg + NOTE + 'A network layer computes ReLU(Wx + b). The matrix moves and stretches; the bend folds space, so stacking layers can carve out curved boundaries. Training adjusts the entries of W and b. Points are synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a qubit as a unit vector
     ----------------------------------------------------------------------- */
  FIG['fig-la8-qubit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 30, st = null, hist = [];
    var svgWrap = div('', container);
    var GATES = { 'Hadamard H': [[Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]], 'NOT (X)': [[0, 1], [1, 0]], 'Phase flip (Z)': [[1, 0], [0, -1]] };
    var names = Object.keys(GATES).concat(['Reset']);
    var act = buttons(container, names, function (k) { if (k === 3) { st = null; hist = []; } else { var s = cur(); st = mv(GATES[names[k]], s); hist.push(names[k].split(' ')[0].replace('Phase', 'Z').replace('Hadamard', 'H').replace('NOT', 'X')); } draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la8-qu-t', label: 'Starting angle θ: state cos θ |0⟩ + sin θ |1⟩', min: -180, max: 180, step: 1, value: th, unit: '', onChange: function (v) { th = v; st = null; hist = []; draw(); } });
    var out = readout(container);
    function cur() { return st || [Math.cos(rad(th)), Math.sin(rad(th))]; }
    function draw() {
      setVal(container, 'la8-qu-t', th + '°');
      var s = cur(), c = C(), A = newSVG(svgWrap, container, 290, 'A qubit state as a unit vector, with gate matrices acting on it and measurement probabilities'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560;
      var o1 = narrow ? { L: 26, R: W * 0.62, T: 14, B: 266 } : { L: 40, R: W / 2 - 10, T: 14, B: 276 };
      Object.assign(o1, { x0: -1.4, x1: 1.4, y0: -1.4, y1: 1.4 });
      var ax = plane(svg, c, fs, o1), circ = [];
      for (var k = 0; k <= 96; k++) { var t = 2 * Math.PI * k / 96; circ.push([Math.cos(t), Math.sin(t)]); }
      poly(ax.g, circ, ax.X, ax.Y, { fill: 'none', stroke: c.faint, 'stroke-width': 1.4 });
      txt(svg, ax.X(1.12), ax.Y(0) - 6, '|0⟩', { size: fs(11), fill: c.ink2, weight: 600 }); txt(svg, ax.X(0) + 14, ax.Y(1.18), '|1⟩', { size: fs(11), fill: c.ink2, weight: 600 });
      el('line', { x1: ax.X(s[0]), y1: ax.Y(s[1]), x2: ax.X(s[0]), y2: ax.Y(0), stroke: BLUE, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, ax.g);
      el('line', { x1: ax.X(s[0]), y1: ax.Y(s[1]), x2: ax.X(0), y2: ax.Y(s[1]), stroke: GREEN, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, ax.g);
      vec(svg, ax, [0, 0], s, RED, 2.8, 'ψ', fs);
      var o2 = narrow ? { L: W * 0.62 + 30, R: W - 8, T: 30, B: 250 } : { L: W / 2 + 60, R: W - 30, T: 30, B: 250 };
      Object.assign(o2, { x0: 0, x1: 2, y0: 0, y1: 1, xt: [], yt: [[0, '0'], [0.5, '½'], [1, '1']], yl: narrow ? '' : 'probability' });
      var ax2 = plotAxes(svg, c, fs, o2), bw = (ax2.X(1) - ax2.X(0)) * 0.55, pr = [s[0] * s[0], s[1] * s[1]];
      [BLUE, GREEN].forEach(function (col, i) { var xc = ax2.X(i + 0.5); el('rect', { x: xc - bw / 2, y: ax2.Y(pr[i]), width: bw, height: ax2.Y(0) - ax2.Y(pr[i]), fill: col, 'fill-opacity': 0.75 }, svg); txt(svg, xc, o2.B + fs(14), i ? '1' : '0', { size: fs(12), fill: c.ink2, weight: 700 }); txt(svg, xc, ax2.Y(pr[i]) - 6, sg(pr[i]), { size: fs(10), fill: c.ink2 }); });
      out.innerHTML = 'State ψ = <strong>' + sg(s[0], 3) + '</strong> |0⟩ + <strong>' + sg(s[1], 3) + '</strong> |1⟩' + (hist.length ? ' after gates ' + hist.join(', ') : '') + '. Measuring gives 0 with probability ' + sg(pr[0], 3) + ' and 1 with probability ' + sg(pr[1], 3) + '. ' +
        (hist.length >= 2 && hist[hist.length - 1] === 'H' && hist[hist.length - 2] === 'H' ? '<strong>Applying H twice undoes it:</strong> H × H = I.' : Math.abs(s[0]) > 0.999 && hist.length ? 'The amplitudes have interfered to give a certain result.' : '') +
        NOTE + 'A qubit’s state is a unit vector (here with real amplitudes); gates are rotations and reflections, matrices that preserve length. Probabilities are squared components. Real qubits use complex amplitudes, a sphere rather than a circle.</span>';
    }
    act(-1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'PageRank scores are…', options: ['The number of links to each page', 'The entries of the dominant eigenvector of a link matrix', 'The pages’ ages', 'Random numbers'], answer: 1, explanation: 'The steady state of a random surfer.' },
      { question: 'The damping factor in PageRank models…', options: ['The surfer occasionally jumping to a random page', 'Slow internet connections', 'Deleted pages', 'Advertising'], answer: 0, explanation: 'It guarantees a unique steady state.' },
      { question: 'Why do graphics systems use 4 × 4 matrices for 3D points?', options: ['Homogeneous coordinates let translation and perspective be matrices too', 'Screens have four colours', 'It is faster to use bigger matrices', 'For no reason'], answer: 0, explanation: 'All steps combine into one product.' },
      { question: 'A neural-network layer typically computes…', options: ['A determinant', 'σ(Wx + b): a matrix, a shift and a non-linear bend', 'An eigenvalue', 'A sort'], answer: 1, explanation: 'Without the bend, stacked layers would be one matrix.' },
      { question: 'Why are many linear layers without non-linearity no better than one?', options: ['The product of matrices is a single matrix', 'They overflow', 'They are slower', 'They forget'], answer: 0, explanation: 'W₂W₁ is just another matrix.' },
      { question: 'Why are GPUs good for deep learning?', options: ['They multiply large matrices very quickly in parallel', 'They have more memory than CPUs always', 'They run Python', 'They store images'], answer: 0, explanation: 'Training is dominated by matrix products.' },
      { question: 'In quantum computing, a gate acting on a qubit is…', options: ['A unitary matrix', 'A random number', 'A determinant', 'A polynomial'], answer: 0, explanation: 'It preserves length, so probabilities still add to 1.' },
      { question: 'Measurement probabilities of a qubit come from…', options: ['The squared sizes of the components of its state vector', 'The trace', 'The determinant', 'The angle in degrees'], answer: 0, explanation: 'The Born rule.' },
      { question: 'A CT scanner reconstructs an image by…', options: ['Solving a huge linear system from X-ray measurements', 'Taking a photograph', 'Sorting pixels', 'Using sound'], answer: 0, explanation: 'Each measurement is a sum of unknown absorptions along a line.' },
      { question: 'Hamming codes detect and correct errors using…', options: ['A parity-check matrix over 0 and 1', 'Eigenvalues', 'The SVD', 'Determinants of real matrices'], answer: 0, explanation: 'The syndrome locates the error.' }
    ]);
  };
})();
